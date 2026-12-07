"use client";
/**
 * The venues we are for: the market entry deck's cover and its slide 5 (December 2026), on the weddings
 * page. Hand-placed, not from the canvas port. Keep this file when re-porting.
 *
 * One square per Irish county and UK postcode area (reach-tiles.ts, the deck's own map data), at the
 * deck's own place on the slide. Three stations, as the cover and the slide's three presses:
 *
 *   0  On ink, the cover. The outlines draw out from Limerick 4ms a square (from 40ms), the indigo 24
 *      lands with them, Limerick lights alone at 760ms and a ring leaves it (900ms).
 *   1  The ground turns white (560ms). The 24 settles into the first row as the rows land under the
 *      headline, which holds its place; Ireland lights out from Limerick from 600ms, each county 18ms after
 *      the one nearer to it: 919.
 *   2  The UK follows, 4ms a square: 11,533.
 *
 * Moving back draws the earlier station at rest. Phones get the slide in one column, the map lighting
 * from Limerick outwards once it is in view; reduced motion and ?rest show it lit. The rest picture,
 * station 2, is what the server sends. The counts are the size of who we are for, nothing else: no
 * dates, no list.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { clamp, ease, lerp, startBeat, type Beat, type Ctx } from "../motion/clock";
import { readMotion, useFit, useStations } from "../motion/scene";
import { GRID, HOME, order, RAMP, REACH_TILES, shade, stage } from "./reach-tiles";
import "./venue-map.css";

/** The move to station 1, in ms from its first frame. */
const MOVE = { total: 1300, glide: [0, 800], fade: [0, 220], hero: [560, 800], num: [560, 800], rows: [240, 600], stagger: 40, rise: 12, side: [600, 960], ripple: 600 } as const;
/** The cover's beat (the deck's own). */
const COVER = { drawn: 40, gap: 4, lit: 760, out: 900, clear: 1500 } as const;
/** The ripples: ms between one square and the next, Ireland then the UK. */
const STEP = { ireland: 18, uk: 4 } as const;
/** Phones: Limerick alone, then Ireland, then the UK, as the market deck's close lights its map. */
const PHONE = { ireland: 700, uk: 1300, done: 2100 } as const;
const FIRST_UK = REACH_TILES.filter((t) => stage(t) < 2).length;

const LIT = [
  "Map of Ireland and the UK, one square for each county or postcode area. Only Limerick is lit, in colour.",
  "Map of wedding venues in Ireland and the UK, one square for each county or postcode area, shaded by how many each holds. The Republic of Ireland is lit, Limerick in colour.",
  "Map of wedding venues in Ireland and the UK, one square for each county or postcode area, shaded by how many each holds. The Republic of Ireland and the UK are lit, Limerick in colour.",
];

const TILES = REACH_TILES.map((t) => ({ t, s: shade(t.v), st: stage(t), o: order(t) }));

/** The scene's own logic, over the section's DOM. Every style it sets is inline and it takes them all off again. */
function makeMap(root: HTMLElement) {
  const q = <E extends HTMLElement>(sel: string) => root.querySelector(sel) as E;
  const stageEl = q(".m-stage");
  const canvas = q(".dk-canvas");
  const map = q(".rc-map");
  const hero = q(".rc-hero");
  const heroN = q(".rc-hero-n");
  const dot = q(".rc-hero-dot");
  const unit = q(".rc-unit");
  const lede = q(".rc-lede");
  const steps = q(".rc-steps");
  const rows = Array.from(root.querySelectorAll<HTMLElement>(".rc-st"));
  const num0 = q(".rc-st .rc-n");
  const side = [q(".rc-note"), q(".rc-cap"), q(".rc-key")];
  const tiles = Array.from(map.querySelectorAll<HTMLElement>(".d-mt")).map((el) => ({ el, o: Number(el.dataset.o), st: Number(el.dataset.s) }));
  const MOVED = [hero, dot, unit, lede, num0, ...rows, ...side];
  const BEAT = ["rc-beat", "rc-drawn", "rc-lit", "rc-out", "rc-turn"];

  let gen = 0;
  let waits: Array<() => void> = [];

  const look = (at: number, lit = at) => {
    root.setAttribute("data-at", String(at));
    root.setAttribute("data-lit", String(lit));
    stageEl.classList.toggle("g-ink", at === 0);
    stageEl.classList.toggle("g-white", at !== 0);
    const hide = (n: HTMLElement, h: boolean) => (h ? n.setAttribute("aria-hidden", "true") : n.removeAttribute("aria-hidden"));
    for (const n of [unit, lede]) hide(n, at !== 0);
    for (const n of [steps, side[0]]) hide(n, at === 0);
    map.setAttribute("aria-label", LIT[lit]);
  };
  const bare = () => {
    for (const n of MOVED) for (const p of ["transform", "opacity", "transform-origin", "will-change"]) n.style.removeProperty(p);
  };
  /** Give every square a delay before its next change: ms(order, stage), or none. */
  const wave = (ms: (o: number, st: number) => number | null) => {
    for (const { el, o, st } of tiles) {
      const w = ms(o, st);
      if (w === null) el.style.removeProperty("--w");
      else el.style.setProperty("--w", `${Math.max(0, Math.round(w))}ms`);
    }
  };
  const calm = () => wave(() => null);
  /** Change the map with nothing in it moving (the scene's own parts keep their transitions). */
  const quiet = (fn: () => void) => {
    for (const n of [map, hero]) n.classList.add("m-still");
    fn();
    void map.offsetWidth;
    for (const n of [map, hero]) n.classList.remove("m-still");
  };

  /** Everything at rest, now. Safe at any time, any number of times. */
  const still = () => {
    gen += 1;
    for (const w of waits) w();
    waits = [];
    bare();
    calm();
    root.classList.remove(...BEAT);
  };
  /** Hold the beat until el is well in view (a pinned scene arrives before its middle can be seen). */
  const whenSeen = (ctx: Ctx, el: HTMLElement, fn: () => void) => {
    const g = gen;
    const done = ctx.hold();
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (g === gen) fn();
        done();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    waits.push(() => {
      io.disconnect();
      done();
    });
  };

  /** The cover: outlines out from Limerick, the 24 with them, then Limerick alone. */
  const cover = (ctx: Ctx) => {
    const g = gen;
    const at = (ms: number, fn: () => void) => ctx.at(ms, () => g === gen && fn());
    wave((o) => o * COVER.gap);
    void map.offsetWidth;
    at(COVER.drawn, () => root.classList.add("rc-drawn"));
    at(COVER.lit, () => {
      root.classList.add("rc-lit");
      calm();
    });
    at(COVER.out, () => root.classList.add("rc-out"));
    at(COVER.clear, () => root.classList.remove("rc-beat", "rc-drawn", "rc-lit", "rc-out"));
  };

  /** The move to station 1, one clock. The parts go to station 1 by class; a transform takes the 24 from where it was into its row. */
  const move = (ctx: Ctx) => {
    const g = gen;
    const k = canvas.getBoundingClientRect().width / canvas.offsetWidth || 1;
    const from = { box: hero.getBoundingClientRect(), n: heroN.getBoundingClientRect() };
    wave((o, st) => (st === 1 ? MOVE.ripple + (o - 1) * STEP.ireland : 0));
    root.classList.add("rc-turn");
    look(1);
    const to = num0.getBoundingClientRect();
    const s = to.height / (from.n.height || 1);
    const tx = (to.left - from.box.left) / k - (s * (from.n.left - from.box.left)) / k;
    const ty = (to.top - from.box.top) / k - (s * (from.n.top - from.box.top)) / k;
    hero.style.transformOrigin = "0 0";
    hero.style.willChange = "transform";
    const e = (ms: number, w: readonly [number, number]) => ease(clamp((ms - w[0]) / (w[1] - w[0]), 0, 1));
    const draw = (ms: number) => {
      const p = e(ms, MOVE.glide);
      hero.style.transform = `translate(${(tx * p).toFixed(2)}px, ${(ty * p).toFixed(2)}px) scale(${lerp(1, s, p).toFixed(4)})`;
      hero.style.opacity = (1 - e(ms, MOVE.hero)).toFixed(3);
      num0.style.opacity = e(ms, MOVE.num).toFixed(3);
      const out = (1 - e(ms, MOVE.fade)).toFixed(3);
      unit.style.opacity = out;
      dot.style.opacity = out;
      lede.style.opacity = out;
      rows.forEach((r, i) => {
        const q = e(ms, [MOVE.rows[0] + i * MOVE.stagger, MOVE.rows[1] + i * MOVE.stagger]);
        r.style.opacity = q.toFixed(3);
        r.style.transform = `translateY(${lerp(MOVE.rise, 0, q).toFixed(2)}px)`;
      });
      const sp = e(ms, MOVE.side).toFixed(3);
      for (const n of side) n.style.opacity = sp;
    };
    draw(0);
    ctx.clock(MOVE.total, (_p, ms) => {
      if (g !== gen) return;
      if (ms < MOVE.total) return draw(ms);
      bare();
      calm();
      root.classList.remove("rc-turn");
    });
  };

  return {
    prime() {
      still();
      look(0);
      root.classList.add("rc-beat");
    },
    step(i: number, ctx: Ctx) {
      if (!ctx.animate) {
        still();
        look(i);
        return;
      }
      if (i === 0) {
        quiet(() => {
          still();
          look(0);
          root.classList.add("rc-beat");
        });
        whenSeen(ctx, map, () => cover(ctx));
        return;
      }
      if (i === 1) {
        still();
        look(0);
        move(ctx);
        return;
      }
      still();
      const g = gen;
      wave((o, st) => (st === 2 ? (o - FIRST_UK) * STEP.uk : 0));
      look(2);
      ctx.at(900, () => g === gen && calm());
    },
    /** The stack: the slide lit, in one column; the map lights from Limerick outwards once, in view. */
    stack() {
      still();
      look(2);
      const m = readMotion();
      if (m.rest || m.reduced) return () => {};
      const r = map.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return () => {};
      quiet(() => look(2, 0));
      let beat: Beat | null = null;
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          beat = startBeat(
            (ctx) => {
              ctx.at(PHONE.ireland, () => {
                wave((o, st) => (st === 1 ? (o - 1) * STEP.ireland : 0));
                look(2, 1);
              });
              ctx.at(PHONE.uk, () => {
                wave((o, st) => (st === 2 ? (o - FIRST_UK) * STEP.uk : 0));
                look(2, 2);
              });
              ctx.at(PHONE.done, calm);
            },
            { slow: m.slow },
          );
        },
        { threshold: 0.3 },
      );
      io.observe(map);
      return () => {
        io.disconnect();
        beat?.cancel();
        still();
        look(2);
      };
    },
    destroy() {
      still();
    },
  };
}

type MapScene = ReturnType<typeof makeMap>;

export function VenueMap() {
  const scene = useRef<MapScene | null>(null);
  const get = () => {
    const el = ref.current;
    if (!scene.current && el) scene.current = makeMap(el);
    return scene.current;
  };
  const { ref, stacked } = useStations<HTMLElement>(
    {
      count: 3,
      prime: () => get()?.prime(),
      step: (i, ctx) => get()?.step(i, ctx),
    },
    { span: 0.7, lead: 0.5 },
  );
  const fitRef = useFit<HTMLDivElement>();

  useEffect(() => {
    if (!stacked) return;
    return get()?.stack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stacked]);

  useEffect(
    () => () => {
      scene.current?.destroy();
      scene.current = null;
    },
    [],
  );

  return (
    <section ref={ref} className="rc m-stations" id="reach" aria-labelledby="reach-title" data-at="2" data-lit="2">
      <div className="m-stage dk g-white">
        <div className="dk-fit" ref={fitRef}>
          <div className="dk-canvas">
            <p className="d-kicker d-label" data-m="">
              The venues we are for
            </p>
            <p className="d-hero rc-hero" aria-hidden="true">
              <span className="rc-hero-n">24</span>
              <span className="rc-hero-dot">.</span>
            </p>
            <p className="d-label rc-unit" data-m="" style={{ "--d": "120ms" } as CSSProperties}>
              <span className="sr">24 </span>Wedding venues in Limerick
            </p>
            <h2 className="d-head d-headline d-hang-stem rc-head" id="reach-title" data-m="" style={{ "--d": "40ms" } as CSSProperties}>
              <span className="rc-hl">12,452 wedding venues.</span> <span className="rc-hl">We start with 24.</span>
            </h2>
            <p className="d-body rc-lede" data-m="" style={{ "--d": "160ms" } as CSSProperties}>
              One square for each Irish county and UK postcode area. Limerick first, then the Republic of Ireland, then the UK.
            </p>

            <ol className="rc-steps">
              <li className="rc-st">
                <span className="d-label">First</span>
                <span className="rc-line">
                  <b className="rc-n">24</b> <span className="rc-place">Limerick</span>
                </span>
              </li>
              <li className="rc-st">
                <span className="d-label">Next · Limerick included</span>
                <span className="rc-line">
                  <b className="rc-n">919</b> <span className="rc-place">Republic of Ireland</span>
                </span>
              </li>
              <li className="rc-st">
                <span className="d-label">After that</span>
                <span className="rc-line">
                  <b className="rc-n">11,533</b> <span className="rc-place">The UK</span>
                </span>
              </li>
            </ol>

            <p className="d-label rc-cap" aria-hidden="true">
              Wedding venues by area
            </p>
            <div
              className="rc-map"
              role="img"
              aria-label={LIT[2]}
              style={{ "--cols": GRID.cols, "--rows": GRID.rows } as CSSProperties}
            >
              {TILES.map(({ t, s, st, o }) => (
                <i
                  key={t.name}
                  className={`d-mt${t === HOME ? " is-home" : ""}${s === 0 ? " is-z" : ""}`}
                  data-s={st}
                  data-o={o}
                  style={{ "--x": t.x - GRID.x0, "--y": t.y - GRID.y0, "--o": RAMP[s] } as CSSProperties}
                >
                  <b />
                </i>
              ))}
            </div>
            <p className="d-label rc-home" aria-hidden="true">
              Limerick · 24
            </p>
            <i className="rc-ring" aria-hidden="true" />
            <div className="rc-key" aria-hidden="true">
              <span className="d-label">Fewer</span>
              {RAMP.slice(1).map((o) => (
                <i key={o}>
                  <b style={{ "--o": o } as CSSProperties} />
                </i>
              ))}
              <span className="d-label">More</span>
            </div>

            <p className="d-small rc-note">
              Each square is an Irish county or a UK postcode area, shaded by how many wedding venues it holds. Northern Ireland’s 383 count with the UK. 919 and 11,533 make 12,452.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
