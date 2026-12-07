import assert from "node:assert/strict";
import { test } from "node:test";
import { EASE, T, bezier, ease, readSwitches, restCtx, roll, startBeat, stationAt, type Scheduler } from "./clock";

/** A hand-wound clock: time moves only when the test says so. */
function fakeTime() {
  let now = 0;
  let seq = 0;
  const timers = new Map<number, { at: number; fn: () => void }>();
  const frames = new Map<number, () => void>();
  const scheduler: Scheduler = {
    now: () => now,
    setTimeout: (fn, ms) => {
      const id = ++seq;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout: (id) => void timers.delete(id as number),
    frame: (fn) => {
      const id = ++seq;
      frames.set(id, fn);
      return id;
    },
    cancelFrame: (id) => void frames.delete(id as number),
  };
  /** Move time forward in 16 ms frames, firing timers and frames in order. */
  function advance(ms: number) {
    const end = now + ms;
    while (now < end) {
      now = Math.min(end, now + 16);
      for (const [id, t] of [...timers].sort((a, b) => a[1].at - b[1].at)) {
        if (t.at <= now) {
          timers.delete(id);
          t.fn();
        }
      }
      const due = [...frames];
      frames.clear();
      due.forEach(([, fn]) => fn());
    }
  }
  return { scheduler, advance, pending: () => timers.size + frames.size };
}

test("the tokens are the decks' own", () => {
  assert.equal(EASE, "cubic-bezier(0.23, 1, 0.32, 1)");
  assert.deepEqual({ ...T }, { press: 80, hover: 140, select: 220, land: 360, move: 560 });
});

test("the easing starts and ends where it should and only moves forward", () => {
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  let last = 0;
  for (let x = 0.01; x < 1; x += 0.01) {
    const y = ease(x);
    assert.ok(y >= last, `ease goes back at ${x}`);
    last = y;
  }
  // An ease-out: most of the distance is covered early.
  assert.ok(ease(0.25) > 0.6, `ease(0.25) is ${ease(0.25)}`);
  // A linear bezier is the identity.
  const lin = bezier(0, 0, 1, 1);
  assert.ok(Math.abs(lin(0.37) - 0.37) < 1e-4);
});

test("a count rolls by whole numbers and stops at its ends", () => {
  assert.equal(roll(48, 39, 0), 48);
  assert.equal(roll(48, 39, 0.5), 44);
  assert.equal(roll(48, 39, 1), 39);
  assert.equal(roll(48, 39, 2), 39);
});

test("the switches read ?slow and ?rest", () => {
  assert.deepEqual(readSwitches(""), { slow: 1, rest: false });
  assert.deepEqual(readSwitches("?slow=4"), { slow: 4, rest: false });
  assert.deepEqual(readSwitches("?slow=0.5"), { slow: 1, rest: false });
  assert.deepEqual(readSwitches("?slow=999"), { slow: 20, rest: false });
  assert.deepEqual(readSwitches("?slow=fast"), { slow: 1, rest: false });
  assert.deepEqual(readSwitches("?rest"), { slow: 1, rest: true });
  assert.deepEqual(readSwitches("?rest=1&slow=2"), { slow: 2, rest: true });
  assert.deepEqual(readSwitches("?rest=0"), { slow: 1, rest: false });
});

test("a beat fires its parts at their times, in order, and ends once", () => {
  const time = fakeTime();
  const seen: string[] = [];
  let ended = 0;
  const beat = startBeat(
    (ctx) => {
      ctx.at(760, () => seen.push("first"));
      ctx.at(1120, () => seen.push("second"));
      ctx.at(0, () => seen.push("now"));
    },
    { scheduler: time.scheduler, onDone: () => ended++ },
  );
  assert.equal(beat.state, "running");
  time.advance(700);
  assert.deepEqual(seen, ["now"]);
  time.advance(100);
  assert.deepEqual(seen, ["now", "first"]);
  time.advance(400);
  assert.deepEqual(seen, ["now", "first", "second"]);
  assert.equal(beat.state, "done");
  assert.equal(ended, 1);
});

test("?slow stretches every time in the beat", () => {
  const time = fakeTime();
  const seen: number[] = [];
  startBeat((ctx) => ctx.at(360, () => seen.push(360)), { slow: 4, scheduler: time.scheduler });
  time.advance(1400);
  assert.deepEqual(seen, []);
  time.advance(60);
  assert.deepEqual(seen, [360]);
});

test("a clock runs from 0 to 1 and calls its end exactly once", () => {
  const time = fakeTime();
  const ps: number[] = [];
  const beat = startBeat((ctx) => ctx.clock(560, (p) => ps.push(p)), { scheduler: time.scheduler });
  assert.equal(ps[0], 0);
  time.advance(1000);
  assert.equal(ps.at(-1), 1);
  assert.equal(ps.filter((p) => p === 1).length, 1);
  assert.ok(ps.every((p, i) => i === 0 || p >= ps[i - 1]));
  assert.equal(beat.state, "done");
  assert.equal(time.pending(), 0);
});

test("cancel stops every part at once and nothing fires after it", () => {
  const time = fakeTime();
  const seen: string[] = [];
  let ended = 0;
  const beat = startBeat(
    (ctx) => {
      ctx.at(200, () => seen.push("a"));
      ctx.at(900, () => seen.push("b"));
      ctx.clock(1400, () => seen.push("tick"));
    },
    { scheduler: time.scheduler, onDone: () => ended++ },
  );
  time.advance(300);
  beat.cancel();
  const before = seen.length;
  time.advance(3000);
  assert.equal(seen.length, before);
  assert.ok(!seen.includes("b"));
  assert.equal(beat.state, "cancelled");
  assert.equal(ended, 0);
  assert.equal(time.pending(), 0);
});

test("hold keeps a beat open until it is released", () => {
  const time = fakeTime();
  let release = () => {};
  const beat = startBeat((ctx) => (release = ctx.hold()), { scheduler: time.scheduler });
  time.advance(5000);
  assert.equal(beat.state, "running");
  release();
  release();
  assert.equal(beat.state, "done");
});

test("a beat with nothing scheduled ends at once", () => {
  let ended = 0;
  const beat = startBeat(() => {}, { scheduler: fakeTime().scheduler, onDone: () => ended++ });
  assert.equal(beat.state, "done");
  assert.equal(ended, 1);
});

test("the rest ctx draws the end of a beat at once", () => {
  const ctx = restCtx();
  const seen: Array<string | number> = [];
  ctx.at(2240, () => seen.push("last message"));
  ctx.clock(1200, (p, t) => seen.push(p, t));
  ctx.hold()();
  assert.equal(ctx.animate, false);
  assert.deepEqual(seen, ["last message", 1, 1200]);
});

test("a station starts a little way into its span and never runs past the last", () => {
  const span = 700;
  assert.equal(stationAt(-500, span, 3), 0);
  assert.equal(stationAt(0, span, 3), 0);
  assert.equal(stationAt(279, span, 3), 0);
  assert.equal(stationAt(280, span, 3), 1);
  assert.equal(stationAt(979, span, 3), 1);
  assert.equal(stationAt(980, span, 3), 2);
  assert.equal(stationAt(99999, span, 3), 2);
  assert.equal(stationAt(500, span, 1), 0);
  assert.equal(stationAt(500, 0, 3), 0);
});
