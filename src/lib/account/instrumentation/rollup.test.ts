import assert from "node:assert/strict";
import { test } from "node:test";

import type { SponsoredProduct } from "./event-schema";
import {
  DEFAULT_ACCOUNT_TIME_ZONE,
  isLocalDayClosed,
  localDatesBetween,
  toLocalDate,
} from "./local-date";
import {
  ALL_PRODUCTS,
  mergeLifecycle,
  rollupDaily,
  type RollupEvent,
  type RollupInput,
} from "./rollup";

const SPONSOR = "sp_1";
const EPOCH = "abcd1234";
const DAY = 86_400_000;
const D1 = Date.UTC(2026, 5, 1, 10);

function event(overrides: Partial<RollupEvent> = {}): RollupEvent {
  const occurredAt = overrides.occurredAt ?? D1;
  return {
    eventId: `evt_${Math.abs(occurredAt)}_${overrides.workspaceIdHash ?? "w1"}_${overrides.product ?? "tasks"}`,
    sponsorId: SPONSOR,
    product: "tasks",
    kind: "task_completed",
    occurredAt,
    subjectIdHash: "s1",
    workspaceIdHash: "w1",
    hashSaltEpoch: EPOCH,
    localDate: new Date(occurredAt).toISOString().slice(0, 10),
    ...overrides,
  };
}

function input(events: RollupEvent[], overrides: Partial<RollupInput> = {}): RollupInput {
  const dates = localDatesBetween(D1, D1 + 2 * DAY);
  return {
    sponsorId: SPONSOR,
    hashSaltEpoch: EPOCH,
    dates,
    events,
    coveredProducts: ALL_PRODUCTS,
    eligibleByDate: Object.fromEntries(dates.map((d) => [d, 10])),
    ...overrides,
  };
}

test("one workspace acting ten times counts once as active", () => {
  const events = Array.from({ length: 10 }, (_, i) =>
    event({ eventId: `evt_${i}`, occurredAt: D1 + i * 60_000 }),
  );
  const { daily } = rollupDaily(input(events));
  const day = daily.find((d) => d.localDate === "2026-06-01");
  assert.equal(day?.activeWorkspaces, 1);
  assert.equal(day?.meaningfulActions, 10);
});

test("a replayed event id is dropped rather than summed", () => {
  const one = event({ eventId: "evt_same" });
  const { daily, rejected } = rollupDaily(input([one, { ...one }, { ...one }]));
  assert.equal(daily[0].meaningfulActions, 1);
  assert.equal(rejected.filter((r) => r.reason === "duplicate-event-id").length, 2);
});

test("a quiet day inside the window still gets a row", () => {
  const { daily } = rollupDaily(input([event()]));
  assert.equal(daily.length, 3);
  const quiet = daily.find((d) => d.localDate === "2026-06-02");
  assert.equal(quiet?.activeWorkspaces, 0);
  assert.equal(quiet?.meaningfulActions, 0);
});

test("an uninstrumented product is null, never zero", () => {
  const { daily } = rollupDaily(
    input([event()], { coveredProducts: ["tasks"], expectedProducts: ALL_PRODUCTS }),
  );
  const day = daily[0];
  assert.notEqual(day.perProduct.tasks, null);
  assert.equal(day.perProduct.notes, null, "notes was not instrumented, so it is unknown");
  assert.equal(day.perProduct.timeline, null);
  assert.equal(day.perProduct.signal, null);
});

test("an instrumented product with no activity is a measured zero", () => {
  const { daily } = rollupDaily(input([event({ product: "tasks" })]));
  assert.deepEqual(daily[0].perProduct.notes, { actions: 0, workspaces: 0 });
});

test("the coverage mask records what was instrumented against what was expected", () => {
  const { daily } = rollupDaily(
    input([event()], { coveredProducts: ["notes", "tasks"], expectedProducts: ALL_PRODUCTS }),
  );
  assert.equal(daily[0].coverageMask, 1 | 2);
  assert.equal(daily[0].expectedMask, 1 | 2 | 4 | 8);
});

test("events from another sponsor never join this venue", () => {
  const { daily, rejected } = rollupDaily(
    input([event(), event({ eventId: "other", sponsorId: "sp_2" })]),
  );
  assert.equal(daily[0].activeWorkspaces, 1);
  assert.ok(rejected.some((r) => r.reason === "sponsor-mismatch"));
});

test("hashes from a different salt epoch are refused", () => {
  const { daily, rejected } = rollupDaily(
    input([event(), event({ eventId: "rotated", hashSaltEpoch: "ffff0000" })]),
  );
  assert.equal(daily[0].activeWorkspaces, 1);
  assert.ok(rejected.some((r) => r.reason === "salt-epoch-mismatch"));
});

test("an event outside the window is rejected rather than folded in", () => {
  const { rejected } = rollupDaily(
    input([event({ eventId: "old", occurredAt: D1 - 30 * DAY })]),
  );
  assert.ok(rejected.some((r) => r.reason === "outside-window"));
});

test("first action counts only the first time a workspace appears", () => {
  const { daily } = rollupDaily(
    input([
      event({ eventId: "a", workspaceIdHash: "w1", occurredAt: D1 }),
      event({ eventId: "b", workspaceIdHash: "w1", occurredAt: D1 + DAY }),
      event({ eventId: "c", workspaceIdHash: "w2", occurredAt: D1 + DAY }),
    ]),
  );
  assert.equal(daily[0].firstActionWorkspaces, 1);
  assert.equal(daily[1].firstActionWorkspaces, 1);
});

test("a workspace already known from an earlier window is not a first action", () => {
  const { daily } = rollupDaily(
    input([event({ workspaceIdHash: "w1" })], {
      knownWorkspaces: new Set(["w1"]),
    }),
  );
  assert.equal(daily[0].firstActionWorkspaces, 0);
  assert.equal(daily[0].activeWorkspaces, 1);
});

test("lifecycle records the earliest and latest day a workspace acted", () => {
  const { lifecycle } = rollupDaily(
    input([
      event({ eventId: "a", occurredAt: D1 }),
      event({ eventId: "b", occurredAt: D1 + 2 * DAY }),
    ]),
  );
  assert.equal(lifecycle.length, 1);
  assert.equal(lifecycle[0].firstActionLocalDate, "2026-06-01");
  assert.equal(lifecycle[0].lastActionLocalDate, "2026-06-03");
});

test("lifecycle tracks the last day per product", () => {
  const { lifecycle } = rollupDaily(
    input([
      event({ eventId: "a", product: "notes", kind: "note_created", occurredAt: D1 }),
      event({ eventId: "b", product: "tasks", occurredAt: D1 + 2 * DAY }),
    ]),
  );
  assert.equal(lifecycle[0].productLastActionLocalDate.notes, "2026-06-01");
  assert.equal(lifecycle[0].productLastActionLocalDate.tasks, "2026-06-03");
});

test("merging lifecycle only ever widens the span", () => {
  const stored = {
    workspaceIdHash: "w1",
    hashSaltEpoch: EPOCH,
    firstActionLocalDate: "2026-05-10",
    lastActionLocalDate: "2026-05-20",
    productLastActionLocalDate: { tasks: "2026-05-20" } as Partial<
      Record<SponsoredProduct, string>
    >,
  };
  const merged = mergeLifecycle(stored, {
    workspaceIdHash: "w1",
    hashSaltEpoch: EPOCH,
    firstActionLocalDate: "2026-06-01",
    lastActionLocalDate: "2026-06-03",
    productLastActionLocalDate: { notes: "2026-06-02" },
  });
  assert.equal(merged.firstActionLocalDate, "2026-05-10", "the earliest first action wins");
  assert.equal(merged.lastActionLocalDate, "2026-06-03", "the latest last action wins");
  assert.equal(merged.productLastActionLocalDate.tasks, "2026-05-20");
  assert.equal(merged.productLastActionLocalDate.notes, "2026-06-02");
});

test("merging a delta into nothing yields the delta", () => {
  const delta = {
    workspaceIdHash: "w1",
    hashSaltEpoch: EPOCH,
    firstActionLocalDate: "2026-06-01",
    lastActionLocalDate: "2026-06-01",
    productLastActionLocalDate: { tasks: "2026-06-01" },
  };
  assert.deepEqual(mergeLifecycle(undefined, delta), delta);
});

test("no raw content or identity can reach a daily row", () => {
  const { daily, lifecycle } = rollupDaily(input([event()]));
  const dump = JSON.stringify({ daily, lifecycle });
  for (const forbidden of ["task_completed", "title", "email", "@"]) {
    if (forbidden === "task_completed") {
      // The kind is an allowlisted verb, not content, but it must not be stored
      // on the aggregate row either.
      assert.ok(!JSON.stringify(daily).includes(forbidden));
      continue;
    }
    assert.ok(!dump.includes(forbidden), `${forbidden} must not appear`);
  }
});

// --- local day bucketing (merged from local-date.test.ts) ---
/** 2026-06-15 22:30 UTC. In Dublin summer time this is already the 15th at 23:30. */
const SUMMER_LATE_UTC = Date.UTC(2026, 5, 15, 22, 30);
/** 2026-06-15 23:30 UTC — Dublin has rolled over to the 16th. */
const SUMMER_ROLLOVER_UTC = Date.UTC(2026, 5, 15, 23, 30);
/** 2026-01-15 23:30 UTC. Dublin runs UTC in winter, so it is still the 15th. */
const WINTER_LATE_UTC = Date.UTC(2026, 0, 15, 23, 30);

test("the default zone is the one the account contract names", () => {
  assert.equal(DEFAULT_ACCOUNT_TIME_ZONE, "Europe/Dublin");
});

test("a local date is the venue's day, not the UTC day", () => {
  // The bug this prevents: late-evening summer activity filed under the day before.
  assert.equal(toLocalDate(SUMMER_LATE_UTC), "2026-06-15");
  assert.equal(toLocalDate(SUMMER_ROLLOVER_UTC), "2026-06-16");
  assert.notEqual(
    toLocalDate(SUMMER_ROLLOVER_UTC),
    new Date(SUMMER_ROLLOVER_UTC).toISOString().slice(0, 10),
  );
});

test("winter timestamps agree with UTC, because Dublin is UTC then", () => {
  assert.equal(toLocalDate(WINTER_LATE_UTC), "2026-01-15");
  assert.equal(
    toLocalDate(WINTER_LATE_UTC),
    new Date(WINTER_LATE_UTC).toISOString().slice(0, 10),
  );
});

test("dates are returned as YYYY-MM-DD", () => {
  assert.match(toLocalDate(Date.UTC(2026, 10, 3, 9)), /^\d{4}-\d{2}-\d{2}$/);
});

test("a non-finite timestamp is refused rather than silently bucketed", () => {
  assert.throws(() => toLocalDate(Number.NaN), /finite timestamp/);
});

test("a window lists every local day inclusively, oldest first", () => {
  const days = localDatesBetween(
    Date.UTC(2026, 5, 1, 12),
    Date.UTC(2026, 5, 5, 12),
  );
  assert.deepEqual(days, [
    "2026-06-01",
    "2026-06-02",
    "2026-06-03",
    "2026-06-04",
    "2026-06-05",
  ]);
});

test("the spring-forward day is not skipped", () => {
  // Ireland springs forward on 2026-03-29; that local day is only 23 hours long.
  const days = localDatesBetween(
    Date.UTC(2026, 2, 28, 12),
    Date.UTC(2026, 2, 30, 12),
  );
  assert.deepEqual(days, ["2026-03-28", "2026-03-29", "2026-03-30"]);
});

test("the autumn-back day appears exactly once", () => {
  // 2026-10-25 is 25 hours long locally; it must not be counted twice.
  const days = localDatesBetween(
    Date.UTC(2026, 9, 24, 12),
    Date.UTC(2026, 9, 26, 12),
  );
  assert.deepEqual(days, ["2026-10-24", "2026-10-25", "2026-10-26"]);
});

test("an inverted window yields nothing", () => {
  assert.deepEqual(localDatesBetween(Date.UTC(2026, 5, 5), Date.UTC(2026, 5, 1)), []);
});

test("today is never closed, so a partial day cannot be reported as whole", () => {
  const now = Date.UTC(2026, 5, 15, 14);
  assert.equal(isLocalDayClosed(toLocalDate(now), now), false);
});

test("a future day is never closed", () => {
  const now = Date.UTC(2026, 5, 15, 14);
  assert.equal(isLocalDayClosed("2026-06-16", now), false);
});

test("yesterday closes only after the local grace hour", () => {
  const beforeGrace = Date.UTC(2026, 0, 16, 3); // 03:00 Dublin, winter
  const afterGrace = Date.UTC(2026, 0, 16, 8); // 08:00 Dublin
  assert.equal(isLocalDayClosed("2026-01-15", beforeGrace), false);
  assert.equal(isLocalDayClosed("2026-01-15", afterGrace), true);
});

test("older days are closed regardless of the grace hour", () => {
  const early = Date.UTC(2026, 0, 16, 1);
  assert.equal(isLocalDayClosed("2026-01-10", early), true);
});
