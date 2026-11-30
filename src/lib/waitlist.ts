import "server-only";

import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  WAITLIST_USE_CASES,
  waitlistEntries,
  type WaitlistEntry,
} from "@/lib/db/schema";
import { normalizeEmailShape } from "@/lib/email-shape";

/**
 * What a waitlist entry holds, and nothing else: the address, the answer to
 * "What do you run?", and a few short labels that say which form and which
 * campaign it came through. The privacy notice (src/app/privacy/page.tsx,
 * "The waitlist") states this list; change the two together.
 *
 * Deliberately absent: the browser's user agent and the referrer. Neither is
 * needed to tell someone their access is ready, and the referrer a server
 * action sees is the page the form is on, never where the visitor came from.
 * The two columns stay in the table and are written as null.
 */
export type WaitlistInput = {
  email: string;
  name?: string | null;
  useCase?: string | null;
  note?: string | null;
  source?: string | null;
  campaign?: string | null;
  audience?: string | null;
  artifact?: string | null;
  touch?: string | null;
  path?: string | null;
};

export type WaitlistWriteResult = {
  id: string;
  email: string;
  created: boolean;
};

/**
 * The segments the list records. `schools` is the answer "School" on the
 * landing page; it is new here and not yet in the schema's own list. The
 * column is plain text, so accepting it needs no migration, and HQ prints
 * whatever value it reads.
 */
export const WAITLIST_SEGMENTS = [...WAITLIST_USE_CASES, "schools"] as const;
export type WaitlistSegment = (typeof WAITLIST_SEGMENTS)[number];

/** The longest label kept for where an entry came from. */
export const WAITLIST_LABEL_MAX = 120;

// Letters, digits and the few marks a label or a path is written with. A
// value with anything else in it is not a label and is not kept.
const LABEL = /^[A-Za-z0-9][A-Za-z0-9 _.:/-]*$/;
const PATH = /^\/[A-Za-z0-9_.:/-]*$/;

/**
 * The address as the list keys it: valid in shape, and wholly lower case so
 * one person is one entry however they capitalise it.
 */
export function normalizeEmail(raw: unknown): string | null {
  return normalizeEmailShape(raw)?.toLowerCase() ?? null;
}

export function normalizeWaitlistUseCase(raw: unknown): WaitlistSegment | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!WAITLIST_SEGMENTS.includes(value as WaitlistSegment)) return null;
  return value as WaitlistSegment;
}

export function cleanText(raw: unknown, max = 240): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim().replace(/\s+/g, " ");
  if (!value) return null;
  return value.slice(0, max);
}

/** A short attribution label: trimmed, capped, and from a plain character set. */
export function cleanLabel(raw: unknown, max = WAITLIST_LABEL_MAX): string | null {
  const value = cleanText(raw, max);
  return value && LABEL.test(value) ? value : null;
}

/** The path of the page a form is on: a label that starts with a slash. */
export function cleanPath(raw: unknown, max = WAITLIST_LABEL_MAX): string | null {
  const value = cleanText(raw, max);
  return value && PATH.test(value) ? value : null;
}

export async function joinWaitlist(
  input: WaitlistInput,
): Promise<WaitlistWriteResult> {
  const email = normalizeEmail(input.email);
  if (!email) {
    throw new Error("Enter a real email address.");
  }

  // What the person told us. Kept from an earlier entry when this one leaves
  // it blank (see the update below).
  const said = {
    name: cleanText(input.name, 120),
    useCase: normalizeWaitlistUseCase(input.useCase),
    note: cleanText(input.note, 1000),
    audience: cleanLabel(input.audience),
    campaign: cleanLabel(input.campaign),
  };
  // Which form this submission came through. Always the latest.
  const through = {
    source: cleanLabel(input.source) ?? "waitlist",
    artifact: cleanLabel(input.artifact),
    touch: cleanLabel(input.touch),
    path: cleanPath(input.path),
    referrer: null,
    userAgent: null,
  };

  const now = Date.now();
  const existing = await db
    .select({ id: waitlistEntries.id })
    .from(waitlistEntries)
    .where(eq(waitlistEntries.email, email))
    .limit(1);
  const id = existing[0]?.id ?? `wl-${randomUUID().replace(/-/g, "").slice(0, 18)}`;

  // Joining twice must not erase the first answer: someone who chose "Venue"
  // and later types their address into the other form sends no answer the
  // second time. Only what arrives non-empty replaces what is there.
  const saidAgain = Object.fromEntries(
    Object.entries(said).filter(([, value]) => value !== null),
  ) as Partial<typeof said>;

  await db
    .insert(waitlistEntries)
    .values({
      id,
      email,
      ...said,
      ...through,
      status: "waiting",
      createdAt: now,
      updatedAt: now,
      lastSubmittedAt: now,
    })
    .onConflictDoUpdate({
      target: waitlistEntries.email,
      set: {
        ...saidAgain,
        ...through,
        updatedAt: now,
        lastSubmittedAt: now,
      },
    });

  return { id, email, created: !existing[0] };
}

export async function getWaitlistEntries(limit = 200): Promise<WaitlistEntry[]> {
  return db
    .select()
    .from(waitlistEntries)
    .orderBy(desc(waitlistEntries.lastSubmittedAt))
    .limit(limit);
}
