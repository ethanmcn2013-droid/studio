/**
 * The weddings page's motion clock, ported from the engine the three Signal decks share
 * (What it is, Market entry, Funding request; December 2026). Hand-placed, not from the canvas port.
 *
 * One easing and five durations. A scene plays beats: functions that fire at fixed times, can be
 * stopped at once, and always leave the scene at a settled rest picture. `?slow=N` runs every clock
 * N times slower, for filming; `?rest` shows every scene settled, for checking.
 */

/** The one easing, for everything that lands. */
export const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/** The deck's five durations, in ms. Moves between stations take 1200 to 1400. */
export const T = { press: 80, hover: 140, select: 220, land: 360, move: 560 } as const;

/** A CSS cubic-bezier solved in script, so a track on a linear clock can ease inside its own window. */
export function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = ((ax * t + bx) * t + cx) * t - x;
      if (Math.abs(e) < 1e-5) break;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}

export const ease = bezier(0.23, 1, 0.32, 1);

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** A whole number partway between two counts, for a count that rolls (48 days to 39). */
export const roll = (from: number, to: number, p: number) => Math.round(lerp(from, to, clamp(p, 0, 1)));

export type Switches = { slow: number; rest: boolean };

/** `?slow=4` slows every clock four times (1 to 20). `?rest` (or `?rest=1`) settles every scene. */
export function readSwitches(search: string): Switches {
  const q = new URLSearchParams(search);
  const n = Number.parseFloat(q.get("slow") ?? "");
  const slow = Number.isFinite(n) ? clamp(n, 1, 20) : 1;
  const r = q.get("rest");
  return { slow, rest: r !== null && r !== "0" && r !== "false" };
}

/** Time and frames, injectable so the beats can be tested without a browser. */
export type Scheduler = {
  now(): number;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(id: unknown): void;
  frame(fn: () => void): unknown;
  cancelFrame(id: unknown): void;
};

export const browserScheduler: Scheduler = {
  now: () => performance.now(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (id) => window.clearTimeout(id as number),
  frame: (fn) => window.requestAnimationFrame(fn),
  cancelFrame: (id) => window.cancelAnimationFrame(id as number),
};

/**
 * What a beat is given. `animate` is false when the scene is shown at rest: then every `at` runs at
 * once and every `clock` jumps to its end, so the same code draws the settled picture.
 */
export type Ctx = {
  animate: boolean;
  /** Run fn at ms after the beat starts. */
  at(ms: number, fn: () => void): void;
  /** Call frame(p, t) every frame for ms, p from 0 to 1 on a linear clock; frame(1, ms) exactly once at the end. */
  clock(ms: number, frame: (p: number, t: number) => void): void;
  /** Keep the beat open until the returned function is called (an animation's own end, say). */
  hold(): () => void;
};

export type Beat = {
  readonly ctx: Ctx;
  /** "running", "done" (every part ended by itself) or "cancelled". */
  readonly state: "running" | "done" | "cancelled";
  /** Stop every timer and clock now. The scene then puts itself at rest. */
  cancel(): void;
};

function safe(fn: () => void) {
  try {
    fn();
  } catch (e) {
    console.error(e);
  }
}

/** Start a beat. onDone runs once, when every part has ended by itself (not on cancel). */
export function startBeat(
  run: (ctx: Ctx) => void,
  opts: { slow?: number; scheduler?: Scheduler; onDone?: () => void } = {},
): Beat {
  const slow = opts.slow ?? 1;
  const s = opts.scheduler ?? browserScheduler;
  const timers: unknown[] = [];
  const clocks: Array<() => void> = [];
  let pending = 1;
  let state: Beat["state"] = "running";

  const settle = () => {
    if (state !== "running" || pending > 0) return;
    state = "done";
    if (opts.onDone) safe(opts.onDone);
  };

  const ctx: Ctx = {
    animate: true,
    at(ms, fn) {
      pending++;
      timers.push(
        s.setTimeout(() => {
          if (state !== "running") return;
          safe(fn);
          pending--;
          settle();
        }, Math.max(0, ms) * slow),
      );
    },
    clock(ms, frame) {
      pending++;
      const t0 = s.now();
      let id: unknown = null;
      let over = false;
      const tick = () => {
        if (over || state !== "running") return;
        const t = ms > 0 ? Math.min(ms, (s.now() - t0) / slow) : 0;
        safe(() => frame(ms > 0 ? t / ms : 1, t));
        if (t >= ms) {
          over = true;
          pending--;
          settle();
          return;
        }
        id = s.frame(tick);
      };
      clocks.push(() => {
        over = true;
        if (id !== null) s.cancelFrame(id);
      });
      tick();
    },
    hold() {
      pending++;
      let open = true;
      return () => {
        if (!open || state !== "running") return;
        open = false;
        pending--;
        settle();
      };
    },
  };

  safe(() => run(ctx));
  pending--;
  settle();

  return {
    ctx,
    get state() {
      return state;
    },
    cancel() {
      if (state !== "running") return;
      state = "cancelled";
      timers.forEach((id) => s.clearTimeout(id));
      clocks.forEach((stop) => stop());
    },
  };
}

/** The settled ctx: the same beat code, drawn at its end at once. */
export function restCtx(): Ctx {
  return {
    animate: false,
    at: (_ms, fn) => safe(fn),
    clock: (ms, frame) => safe(() => frame(1, ms)),
    hold: () => () => {},
  };
}

/**
 * Which station of a pinned scene is current. scrolled: how far the reader has scrolled since the
 * scene pinned (px; negative before it pins). span: the scroll one station takes (px). A station
 * starts once the reader is `lead` of a span past the one before, so a small scroll never flips it.
 */
export function stationAt(scrolled: number, span: number, count: number, lead = 0.4): number {
  if (count <= 1 || !(span > 0)) return 0;
  return clamp(Math.floor((scrolled - lead * span) / span) + 1, 0, count - 1);
}
