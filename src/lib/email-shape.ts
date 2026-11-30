/**
 * Whether a piece of text has the shape of an email address.
 *
 * One rule for the whole site. It is pure and imports nothing, so the server
 * (src/lib/waitlist.ts) and a form in the browser can share it and can never
 * disagree about the same address.
 *
 * It checks shape only. Whether the mailbox exists is something only a
 * message sent to it can answer.
 *
 * The rules, in order:
 *   - trimmed, at most 254 characters, no whitespace and no control characters;
 *   - exactly one "@";
 *   - before it: 1 to 64 characters from the set mail servers accept unquoted,
 *     with no dot at either end and no two dots together;
 *   - after it: at least two labels separated by dots, so no leading dot, no
 *     trailing dot and no two dots together; each label 1 to 63 letters,
 *     digits or hyphens, with no hyphen at either end;
 *   - the last label is at least two letters (or a punycode label, "xn--…").
 *
 * Angle brackets, quotes, commas, semicolons, parentheses and backslashes are
 * outside both sets, so "Name <a@b.ie>" and a pasted list are turned away.
 * Letters are any script's letters: "seán@…" and "…@müller.de" are addresses.
 */

/** The longest address a mail server will carry (RFC 5321). */
export const EMAIL_MAX_LENGTH = 254;

const LOCAL_MAX_LENGTH = 64;
const LABEL_MAX_LENGTH = 63;

const LOCAL_PART = /^[\p{L}\p{N}!#$%&'*+/=?^_`{|}~-]+(?:\.[\p{L}\p{N}!#$%&'*+/=?^_`{|}~-]+)*$/u;
const DOMAIN_LABEL = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u;
const TOP_LABEL = /^(?:\p{L}{2,}|xn--[a-z0-9-]*[a-z0-9])$/u;

/**
 * The address as it should be kept: trimmed, with the domain in lower case.
 * `null` when the text is not shaped like an address.
 *
 * The part before the "@" is returned as typed. Whether its letter case
 * matters is the receiving server's business, so a caller that wants one
 * entry per person lower-cases the whole result itself.
 */
export function normalizeEmailShape(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // One form for an accented letter, however the keyboard composed it.
  const text = raw.trim().normalize("NFC");
  if (!text || text.length > EMAIL_MAX_LENGTH) return null;

  const at = text.indexOf("@");
  if (at < 1 || at !== text.lastIndexOf("@")) return null;

  const local = text.slice(0, at);
  const domain = text.slice(at + 1).toLowerCase();
  if (local.length > LOCAL_MAX_LENGTH || !LOCAL_PART.test(local)) return null;

  const labels = domain.split(".");
  if (labels.length < 2) return null;
  for (const label of labels) {
    if (label.length > LABEL_MAX_LENGTH || !DOMAIN_LABEL.test(label)) return null;
  }
  if (!TOP_LABEL.test(labels[labels.length - 1])) return null;

  return `${local}@${domain}`;
}

/** True when the text is shaped like an email address. */
export function isEmailShape(raw: unknown): boolean {
  return normalizeEmailShape(raw) !== null;
}
