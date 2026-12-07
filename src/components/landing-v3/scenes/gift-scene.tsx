"use client";
/**
 * Give every couple a private place to plan their wedding: the venue's gift, on flat ink.
 * Hand-placed, not from the canvas port. Keep this file when re-porting.
 *
 * Built in the gift study's language (the venue console, the envelope, the indigo cover) and the
 * what-it-is deck's slide 8 (one sale, many people). Three stations, pinned:
 *
 *   0  At the desk (about 1,400ms): the names type in and the card writes itself; Make their plan
 *      closes the envelope, the shelf's next square flies off and seals it, 57 left becomes 56.
 *   1  On their phone (2,400ms): the envelope arrives sealed, the seal lifts off whole, the envelope
 *      slides away from the card, and the card turns over to its indigo cover (900ms).
 *   2  One sale (slide 8, as it is): the venue dot presses at 520ms, 80 dots fan out over 1,400ms, one
 *      opens into a couple's real timeline page at 2,200ms and closes back.
 *
 * Moving back draws the earlier station at rest. Phones and reduced motion stack the three: each plays
 * once as it comes into view (reduced motion: shown at rest). The server sends station 0 at rest.
 * Sample names throughout; the card carries no code.
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { clamp, ease, lerp, startBeat, type Beat, type Ctx } from "../motion/clock";
import { readMotion, useFit, useStations } from "../motion/scene";
import { mountTimeline, type Timeline } from "./timeline-embed";
import "./gift-scene.css";

const NAMES = "Mara & Finn";
/** Where the monogram's three marks appear as the names are typed: M, &, F. */
const MONO_AT = [1, 6, 8];
const SHELF = 80;
const GIVEN = 23; // plans already given: square 24 is the next, and seals this one

/** Desk: ms from the beat's first frame. */
const DESK = { type: 46, typed: 560, press: 640, env: 720, shut: 860, fly: [900, 1460], count: [1240, 1400] } as const;
/** Phone: the gift in the hand. */
const GIFT = { total: 2400, rise: [0, 560], fade: [0, 220], seal: [640, 1000], sealOut: [760, 1000], flap: [860, 1220], away: [1100, 1660], awayOut: [1300, 1660], turn: [1500, 2400], cta: [2160, 2400] } as const;
/** Slide 8's beat, unchanged. */
const FAN = { press: 520, fan: 1400, openAt: 2200, open: 900, hold: 1800, close: 560, pick: 3 * 10 + 4 } as const;
/** The move between stations (desktop): the stage hands over in the deck's move time. */
const MOVE = 560;
const DIM = 0.32;

const win = (ms: number, w: readonly [number, number]) => ease(clamp((ms - w[0]) / (w[1] - w[0]), 0, 1));
const lin = (ms: number, w: readonly [number, number]) => clamp((ms - w[0]) / (w[1] - w[0]), 0, 1);

/* ── the parts ──────────────────────────────────────────────────────────── */

function Card() {
  return (
    <div className="gv-card">
      <p className="gv-c-from">With warm wishes from</p>
      <p className="gv-c-venue">The Orchard</p>
      <p className="gv-mono">
        <i>M</i>
        <i className="gv-amp">&amp;</i>
        <i>F</i>
      </p>
      <p className="gv-c-names" data-names>
        {NAMES}
      </p>
      <p className="gv-c-date">2 October 2027</p>
      <p className="gv-c-foot">
        <span>A private wedding plan</span>
        <b>signal studio.</b>
      </p>
    </div>
  );
}

function Cover() {
  return (
    <div className="gv-cover">
      <p className="gv-cv-mark">signal studio.</p>
      <p className="gv-cv-for">For</p>
      <p className="gv-cv-names">{NAMES}</p>
      <p className="gv-cv-from">From The Orchard</p>
      <span className="gv-cv-tile">&amp;</span>
      <p className="gv-cv-foot">A private wedding plan</p>
    </div>
  );
}

/** The envelope around a card: back, card, front pocket, flap, seal. `turn` adds the indigo cover behind the card. */
function Envelope({ turn = false }: { turn?: boolean }) {
  return (
    <div className="gv-env">
      <i className="gv-e-back" />
      <i className="gv-e-flap" />
      <div className="gv-flip">
        <Card />
        {turn ? <Cover /> : null}
      </div>
      <div className="gv-e-front">
        <p className="gv-e-for">For</p>
        <p className="gv-e-names">{NAMES}</p>
      </div>
      <i className="gv-e-seal">&amp;</i>
    </div>
  );
}

function Desk() {
  const shelf: ReactNode[] = [];
  for (let i = 0; i < SHELF; i++)
    shelf.push(<i key={i} className={i < GIVEN + 1 ? "is-given" : undefined} data-slot={i === GIVEN ? "" : undefined} />);
  return (
    <div className="gv-vis gv-desk" role="img" aria-label="The Orchard's desk: a plan for Mara & Finn, sealed in its envelope with one of the venue's 80 plans. 56 are left.">
      <div className="gv-d-in" aria-hidden="true" inert>
        <div className="gv-bar">
          <p className="gv-bar-tag">The Orchard</p>
          <p className="gv-bar-l">Give a plan</p>
        </div>
        <div className="gv-d-body">
          <div className="gv-form">
            <p className="gv-l">Plan 24 of 80</p>
            <p className="gv-h">
              A plan for
              <span className="gv-h-n">
                <span data-hname>{NAMES}</span>
                <span data-hdot>.</span>
              </span>
            </p>
            <p className="gv-f-k">Their names</p>
            <p className="gv-input">
              <span data-type>{NAMES}</span>
              <i className="gv-caret" />
            </p>
            <p className="gv-f-k">Wedding date</p>
            <p className="gv-input">Saturday 2 October 2027</p>
            <p className="gv-btn">Make their plan</p>
            <p className="gv-f-note">One square of your 80 seals it.</p>
          </div>
          <div className="gv-hold">
            <Envelope />
            <i className="gv-fly" />
          </div>
          <div className="gv-shelf">
            <p className="gv-l">Your plans</p>
            <p className="gv-count">
              <b data-count>56</b>
              <i />
            </p>
            <p className="gv-l">Left of 80</p>
            <div className="gv-grid">{shelf}</div>
            <p className="gv-f-note">One square is one plan.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Phone() {
  return (
    <div className="gv-vis gv-phone" role="img" aria-label="Mara & Finn's phone: their plan arrives from The Orchard, sealed, and opens to its cover.">
      <div className="gv-p-in" aria-hidden="true" inert>
        <i className="gv-island" />
        <p className="gv-p-time">9:41</p>
        <p className="gv-p-from">From The Orchard</p>
        <p className="gv-p-h">The Orchard has given you a wedding plan.</p>
        <div className="gv-gift">
          <Envelope turn />
        </div>
        <div className="gv-p-end">
          <p className="gv-p-btn">Start your plan</p>
          <p className="gv-p-note">The Orchard sees that you opened it, never what is in it.</p>
        </div>
      </div>
    </div>
  );
}

/** Slide 8's fan: one venue, 80 dots. The deck's two drawings (wide and phone) are generated, not typed. */
function Field() {
  const deck: ReactNode[] = [];
  const flow: ReactNode[] = [];
  const dots: ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 10; c++) {
      deck.push(<line key={`d${r}-${c}`} x1="24" y1="152" x2={272 + c * 40} y2={12 + r * 40} pathLength={1} />);
      flow.push(<line key={`f${r}-${c}`} x1="160" y1="14" x2={16 + c * 32} y2={76 + r * 32} pathLength={1} />);
      dots.push(<i key={`c${r}-${c}`} className="gv-dot" style={{ "--c": c, "--r": r } as CSSProperties} />);
    }
  return (
    <div className="gv-vis gv-field" role="img" aria-label="One venue, The Orchard, with 80 dots fanned out from it, one for each couple's own plan.">
      <div className="gv-f-in" aria-hidden="true">
        <svg className="gv-fan gv-fan-deck" viewBox="0 0 632 320">
          {deck}
        </svg>
        <svg className="gv-fan gv-fan-flow" viewBox="0 0 320 310" preserveAspectRatio="none">
          {flow}
        </svg>
        <i className="gv-pulse" />
        {dots}
        <i className="gv-venue">
          <b />
        </i>
        <p className="gv-l gv-f-venue">The Orchard</p>
        <p className="gv-l gv-f-plans">Up to 80 couples</p>
        <div className="gv-open" inert>
          <div className="gv-open-page">
            <div className="gv-open-zoom" />
          </div>
          <p className="gv-open-lab">
            <b>Example</b> · Sample couple, Mara &amp; Finn
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── the motion ─────────────────────────────────────────────────────────── */

type Parts = ReturnType<typeof parts>;
function parts(root: HTMLElement) {
  const q = <E extends Element = HTMLElement>(sel: string, from: ParentNode = root) => from.querySelector(sel) as unknown as E;
  const qa = <E extends Element = HTMLElement>(sel: string, from: ParentNode = root) => Array.from(from.querySelectorAll(sel)) as unknown as E[];
  const desk = q(".gv-desk");
  const phone = q(".gv-phone");
  const field = q(".gv-field");
  const envOf = (box: HTMLElement) => ({
    env: q(".gv-env", box),
    back: q(".gv-e-back", box),
    flap: q(".gv-e-flap", box),
    front: q(".gv-e-front", box),
    seal: q(".gv-e-seal", box),
    flip: q(".gv-flip", box),
  });
  return {
    root,
    desk,
    phone,
    field,
    d: {
      desk,
      hold: q(".gv-hold", desk),
      ...envOf(desk),
      type: q("[data-type]", desk),
      caret: q(".gv-caret", desk),
      hname: q("[data-hname]", desk),
      hdot: q("[data-hdot]", desk),
      names: q("[data-names]", desk),
      mono: qa(".gv-mono i", desk),
      btn: q(".gv-btn", desk),
      count: q("[data-count]", desk),
      slot: q("[data-slot]", desk),
      fly: q(".gv-fly", desk),
    },
    p: { gift: q(".gv-gift", phone), ...envOf(phone), end: q(".gv-p-end", phone) },
    f: {
      field,
      dots: qa(".gv-dot", field),
      deckLines: qa<SVGLineElement>(".gv-fan-deck line", field),
      flowLines: qa<SVGLineElement>(".gv-fan-flow line", field),
      venue: q(".gv-venue", field),
      pulse: q(".gv-pulse", field),
      open: q(".gv-open", field),
      host: q(".gv-open-zoom", field),
      in: q(".gv-f-in", field),
    },
  };
}

const flowing = () => window.matchMedia("(max-width: 1080px)").matches;
const px = (el: Element, prop: "left" | "top") => Number.parseFloat(getComputedStyle(el)[prop]) || 0;
/** The size el is drawn at over the size it is laid out at: the stage's scale, or a stack's zoom. */
const drawn = (el: HTMLElement) => (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1);

function clearStyle(nodes: Array<HTMLElement | SVGElement | null | undefined>, props = ["transform", "opacity", "z-index", "stroke-dashoffset", "transform-origin", "visibility"]) {
  for (const n of nodes) if (n) for (const p of props) n.style.removeProperty(p);
}

/* Desk */
function deskRest(P: Parts) {
  const d = P.d;
  d.type.textContent = NAMES;
  d.hname.textContent = NAMES;
  d.names.textContent = NAMES;
  d.count.textContent = "56";
  d.slot.classList.add("is-given");
  d.desk.classList.remove("is-typing", "is-press", "is-open");
  clearStyle([d.env, d.back, d.flap, d.front, d.seal, d.fly, d.count, d.hdot, d.flip, ...d.mono]);
}
function deskPrime(P: Parts) {
  const d = P.d;
  deskRest(P);
  d.type.textContent = "";
  d.hname.textContent = "";
  d.names.textContent = "";
  d.hdot.style.opacity = "0";
  d.count.textContent = "57";
  d.slot.classList.remove("is-given");
  d.desk.classList.add("is-open"); // the card stands out of its envelope, waiting
  for (const m of d.mono) {
    m.style.opacity = "0";
    m.style.transform = "translateY(12px)";
  }
}
function deskBeat(P: Parts, ctx: Ctx) {
  const d = P.d;
  d.desk.classList.add("is-typing");
  for (let k = 1; k <= NAMES.length; k++)
    ctx.at(k * DESK.type, () => {
      const s = NAMES.slice(0, k);
      d.type.textContent = s;
      d.hname.textContent = s;
      d.names.textContent = s;
      MONO_AT.forEach((at, i) => {
        if (k === at) {
          d.mono[i].style.removeProperty("opacity");
          d.mono[i].style.removeProperty("transform");
        }
      });
    });
  ctx.at(DESK.typed, () => {
    d.desk.classList.remove("is-typing");
    d.hdot.style.removeProperty("opacity");
  });
  ctx.at(DESK.press, () => d.desk.classList.add("is-press"));
  ctx.at(DESK.press + 120, () => d.desk.classList.remove("is-press"));
  // The envelope closes: its pocket comes up round the card, then the flap folds down over it.
  ctx.at(DESK.env, () => {
    d.seal.style.opacity = "0";
    d.desk.classList.remove("is-open");
  });
  // The shelf's next square flies to the flap's point and becomes the seal.
  let from = { x: 0, y: 0 };
  ctx.at(DESK.fly[0], () => {
    const k = drawn(d.hold) || 1;
    const a = d.slot.getBoundingClientRect();
    const b = d.seal.getBoundingClientRect();
    const h = d.hold.getBoundingClientRect();
    const to = { x: (b.left + b.width / 2 - h.left) / k, y: (b.top + b.height / 2 - h.top) / k };
    from = { x: (a.left + a.width / 2 - h.left) / k - to.x, y: (a.top + a.height / 2 - h.top) / k - to.y };
    d.fly.style.left = `${to.x}px`;
    d.fly.style.top = `${to.y}px`;
    d.slot.classList.add("is-given");
  });
  ctx.clock(DESK.fly[1], (_p, ms) => {
    if (ms < DESK.fly[0]) return;
    const t = lin(ms, DESK.fly);
    const e = ease(t);
    const lift = Math.sin(Math.PI * t) * -56; // an arc over the card
    const s = 1 + 0.9 * Math.sin(Math.PI * Math.min(1, t * 1.1));
    if (t >= 1) {
      d.fly.style.removeProperty("opacity");
      d.fly.style.removeProperty("transform");
      d.seal.style.removeProperty("opacity");
      return;
    }
    d.fly.style.opacity = "1";
    d.fly.style.transform = `translate(-50%, -50%) translate(${(from.x * (1 - e)).toFixed(2)}px, ${(from.y * (1 - e) + lift).toFixed(2)}px) scale(${s.toFixed(3)})`;
  });
  // 57 left becomes 56: the old figure rises out, the new one rises in.
  ctx.clock(DESK.count[1], (_p, ms) => {
    if (ms < DESK.count[0]) return;
    const t = lin(ms, DESK.count);
    if (t < 0.5) {
      d.count.style.opacity = (1 - t * 2).toFixed(3);
      d.count.style.transform = `translateY(${(-10 * ease(t * 2)).toFixed(2)}px)`;
    } else {
      d.count.textContent = "56";
      d.count.style.opacity = ((t - 0.5) * 2).toFixed(3);
      d.count.style.transform = `translateY(${(10 * (1 - ease((t - 0.5) * 2))).toFixed(2)}px)`;
    }
    if (t >= 1) clearStyle([d.count]);
  });
}

/* Phone: the gift in the hand, drawn from one clock. */
function giftDraw(P: Parts, ms: number) {
  const p = P.p;
  const rise = win(ms, GIFT.rise);
  p.gift.style.opacity = lin(ms, GIFT.fade).toFixed(3);
  p.gift.style.transform = `translateY(${(24 * (1 - rise)).toFixed(2)}px)`;
  const s = win(ms, GIFT.seal);
  p.seal.style.opacity = (1 - lin(ms, GIFT.sealOut)).toFixed(3);
  p.seal.style.transform = `translate(-50%, -50%) translateY(${(-30 * s).toFixed(2)}px) rotate(${(-10 * s).toFixed(2)}deg) scale(${(1 + 0.12 * s).toFixed(3)})`;
  const f = win(ms, GIFT.flap);
  const fy = 1 - 2 * f; // 1 shut, -1 open
  p.flap.style.transform = `scaleY(${fy.toFixed(4)})`;
  p.flap.style.zIndex = fy > 0 ? "3" : "0";
  const away = win(ms, GIFT.away);
  const out = 1 - lin(ms, GIFT.awayOut);
  for (const n of [p.back, p.front]) n.style.opacity = out.toFixed(3);
  // The flap folds back and away as it opens, so it never stands up over the words above it.
  p.flap.style.opacity = (out * (fy >= 0 ? 1 : Math.max(0, 1 + fy * 1.4))).toFixed(3);
  const drop = `translateY(${(78 * away).toFixed(2)}%)`;
  p.back.style.transform = drop;
  p.front.style.transform = drop;
  p.flap.style.transform = `${drop} scaleY(${fy.toFixed(4)})`;
  p.flip.style.transform = `rotateY(${(180 * win(ms, GIFT.turn)).toFixed(2)}deg)`;
  const c = win(ms, GIFT.cta);
  p.end.style.opacity = c.toFixed(3);
  p.end.style.transform = `translateY(${(8 * (1 - c)).toFixed(2)}px)`;
}
function giftRest(P: Parts) {
  const p = P.p;
  clearStyle([p.gift, p.seal, p.flap, p.back, p.front, p.flip, p.end]);
}
function giftBeat(P: Parts, ctx: Ctx, delay = 0) {
  giftDraw(P, 0);
  ctx.clock(GIFT.total + delay, (_p, ms) => {
    if (ms >= GIFT.total + delay) giftRest(P);
    else giftDraw(P, Math.max(0, ms - delay));
  });
}

/* One sale: slide 8, ported. */
function fieldRest(P: Parts) {
  const f = P.f;
  f.field.classList.remove("is-pre", "is-open");
  clearStyle([...f.dots, ...f.deckLines, ...f.flowLines, f.venue, f.pulse, f.open]);
}
function fieldPrime(P: Parts) {
  fieldRest(P);
  P.f.field.classList.add("is-pre");
}
function fieldBeat(P: Parts, ctx: Ctx, opens: boolean) {
  const f = P.f;
  fieldPrime(P);
  const lines = flowing() ? f.flowLines : f.deckLines;
  const vx = px(f.venue, "left");
  const vy = px(f.venue, "top");
  const geo = f.dots.map((d, i) => {
    const r = Math.floor(i / 10);
    const c = i % 10;
    return { dx: vx - px(d, "left"), dy: vy - px(d, "top"), delay: Math.round(Math.max(0, Math.abs(r - 3.5) - 0.5) * 24 + c * 12) };
  });
  ctx.at(FAN.press, () => {
    ctx.clock(FAN.fan, (_p, ms) => {
      const s = ms < 140 ? 1 - 0.16 * ease(ms / 140) : ms < 280 ? 0.84 + 0.34 * ease((ms - 140) / 140) : 1.18 - 0.18 * ease(clamp((ms - 280) / 560, 0, 1));
      f.venue.style.transform = `scale(${s.toFixed(4)})`;
      const q = (ms - 140) / 900;
      f.pulse.style.opacity = q <= 0 || q >= 1 ? "0" : (0.9 * (1 - ease(q))).toFixed(3);
      f.pulse.style.transform = `scale(${(1 + 5 * ease(clamp(q, 0, 1))).toFixed(3)})`;
      for (let i = 0; i < f.dots.length; i++) {
        const g = geo[i];
        const t = clamp((ms - 140 - g.delay) / 900, 0, 1);
        const e = ease(t);
        const pop = t > 0.45 && t < 0.8 ? 1 + 0.35 * Math.sin((Math.PI * (t - 0.45)) / 0.35) : 1;
        f.dots[i].style.transform = `translate(${((1 - e) * g.dx).toFixed(2)}px, ${((1 - e) * g.dy).toFixed(2)}px) scale(${((0.35 + 0.65 * e) * pop).toFixed(4)})`;
        f.dots[i].style.opacity = t <= 0 ? "0" : String(Math.min(1, t * 6));
        if (lines[i]) lines[i].style.strokeDashoffset = (1 - e).toFixed(4);
      }
    });
  });
  ctx.at(FAN.press + FAN.fan, () => fieldRest(P));
  if (!opens) return;
  // One of the 80 opens into a couple's own plan, then closes back into its dot.
  const od = f.dots[FAN.pick];
  let s0 = 0.03;
  ctx.at(FAN.openAt, () => {
    f.field.classList.add("is-open");
    const w = f.open.offsetWidth || 336;
    if (flowing()) f.open.style.setProperty("--gv-oz", (w / 1440).toFixed(5));
    s0 = 10 / w;
    f.open.style.transformOrigin = `${(px(od, "left") - px(f.open, "left")).toFixed(1)}px ${(px(od, "top") - px(f.open, "top")).toFixed(1)}px`;
    f.open.style.transform = `scale(${s0})`;
    f.open.style.opacity = "0";
    ctx.clock(FAN.open, (_p, ms) => {
      od.style.transform = `scale(${(1 + 0.8 * ease(clamp(ms / 220, 0, 1))).toFixed(3)})`;
      od.style.opacity = String(1 - ease(clamp((ms - 120) / 220, 0, 1)));
      const e = ease(clamp((ms - 80) / 820, 0, 1));
      f.open.style.transform = `scale(${(s0 + (1 - s0) * e).toFixed(4)})`;
      f.open.style.opacity = String(clamp((ms - 80) / 140, 0, 1));
    });
  });
  ctx.at(FAN.openAt + FAN.open + FAN.hold, () => {
    ctx.clock(FAN.close, (p) => {
      const e = ease(p);
      f.open.style.transform = `scale(${(1 - (1 - s0) * e).toFixed(4)})`;
      f.open.style.opacity = String(p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4);
      od.style.opacity = String(clamp((p - 0.5) / 0.3, 0, 1));
      od.style.transform = `scale(${(1 + 0.8 * (1 - e)).toFixed(3)})`;
    });
  });
  ctx.at(FAN.openAt + FAN.open + FAN.hold + FAN.close + 20, () => fieldRest(P));
}

/* The stage: which picture each station shows (CSS, by data-at), and the move between them. */
function stageClear(P: Parts) {
  clearStyle([P.desk, P.phone, P.field]);
}
function moveTo(P: Parts, i: number, ctx: Ctx) {
  const { desk, phone, field } = P;
  const drawMove = (ms: number) => {
    const e = win(ms, [0, MOVE]);
    const o = lin(ms, [0, 220]);
    if (i === 1) {
      desk.style.opacity = lerp(1, DIM, e).toFixed(3);
      phone.style.opacity = o.toFixed(3);
      phone.style.transform = `translateY(${(32 * (1 - e)).toFixed(2)}px)`;
    } else if (i === 2) {
      const fade = 1 - lin(ms, [0, 360]);
      desk.style.opacity = (DIM * fade).toFixed(3);
      phone.style.opacity = fade.toFixed(3);
      for (const n of [desk, phone]) n.style.transform = `translateX(${(-40 * e).toFixed(2)}px)`;
      field.style.opacity = lin(ms, [200, 420]).toFixed(3);
      field.style.transform = `translateY(${(24 * (1 - win(ms, [200, 200 + MOVE]))).toFixed(2)}px)`;
    }
  };
  drawMove(0);
  const end = i === 2 ? 200 + MOVE : MOVE;
  ctx.clock(end, (_p, ms) => {
    if (ms >= end) stageClear(P);
    else drawMove(ms);
  });
}

export function GiftScene() {
  const P = useRef<Parts | null>(null);
  const gen = useRef(0);
  const waits = useRef<Array<() => void>>([]);
  const fieldTl = useRef<Timeline | null>(null);
  const get = () => {
    if (!P.current && ref.current) P.current = parts(ref.current);
    return P.current;
  };
  const look = (i: number) => ref.current?.setAttribute("data-at", String(i));
  /** Everything at rest, now, with nothing transitioning while it is drawn. */
  const still = () => {
    const p = get();
    if (!p) return;
    gen.current += 1;
    for (const w of waits.current) w();
    waits.current = [];
    const r = p.root;
    const had = r.classList.contains("m-still");
    if (!had) r.classList.add("m-still");
    stageClear(p);
    deskRest(p);
    giftRest(p);
    fieldRest(p);
    if (!had) {
      void r.offsetWidth;
      r.classList.remove("m-still");
    }
  };
  /** Hold the beat until el is well in view (a pinned scene arrives before its middle can be seen). */
  const whenSeen = (ctx: Ctx, el: HTMLElement, fn: () => void) => {
    const g = gen.current;
    const done = ctx.hold();
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (g === gen.current) fn();
        done();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    waits.current.push(() => io.disconnect());
  };

  const { ref, stacked } = useStations<HTMLElement>(
    {
      count: 3,
      prime: () => {
        const p = get();
        if (!p) return;
        still();
        look(0);
        deskPrime(p);
      },
      step: (i, ctx) => {
        const p = get();
        if (!p) return;
        still();
        look(i);
        if (!ctx.animate) return;
        if (i === 0) {
          deskPrime(p);
          whenSeen(ctx, p.desk, () => deskBeat(p, ctx));
        } else if (i === 1) {
          moveTo(p, 1, ctx);
          giftBeat(p, ctx, 240);
        } else {
          moveTo(p, 2, ctx);
          fieldBeat(p, ctx, !!fieldTl.current);
        }
      },
    },
    { span: 0.7, lead: 0.5 },
  );
  const fitRef = useFit<HTMLDivElement>();

  // The example page inside the fan, mounted as its station (the field) comes within a screen, not with the
  // page: the scene's top is only a screen below the hero.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const near = el.querySelector<HTMLElement>(".gv-field") ?? el;
    let off = false;
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const host = el.querySelector<HTMLElement>(".gv-open-zoom");
        if (host)
          mountTimeline(host, "stage").then((t) => {
            if (off) t?.destroy();
            else fieldTl.current = t;
          });
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    io.observe(near);
    return () => {
      off = true;
      io.disconnect();
      fieldTl.current?.destroy();
      fieldTl.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The stack: each of the three plays once as it comes into view (at rest under reduced motion or ?rest).
  useEffect(() => {
    if (!stacked) return;
    const p = get();
    if (!p) return;
    still();
    look(0);
    const m = readMotion();
    if (m.rest || m.reduced) return;
    const beats: Beat[] = [];
    const ios: IntersectionObserver[] = [];
    const plays: Array<[HTMLElement, () => void, (ctx: Ctx) => void]> = [
      [p.desk, () => deskPrime(p), (ctx) => deskBeat(p, ctx)],
      [p.phone, () => giftDraw(p, 0), (ctx) => giftBeat(p, ctx)],
      [p.field, () => fieldPrime(p), (ctx) => fieldBeat(p, ctx, !!fieldTl.current)],
    ];
    for (const [el, prime, beat] of plays) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) continue; // already in view: it stays at rest
      prime();
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          io.disconnect();
          beats.push(startBeat(beat, { slow: m.slow }));
        },
        { threshold: 0.35 },
      );
      io.observe(el);
      ios.push(io);
    }
    return () => {
      for (const io of ios) io.disconnect();
      for (const b of beats) b.cancel();
      still();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stacked]);

  return (
    <section ref={ref} className="gv m-stations" id="venues" aria-labelledby="venue-title" data-at="0">
      <div className="m-stage dk g-ink">
        <div className="dk-fit" ref={fitRef}>
          <div className="dk-canvas">
            <p className="d-kicker d-label" data-m="">
              For venues
            </p>
            <h2 className="d-head d-headline gv-head" id="venue-title" data-m="" style={{ "--d": "80ms" } as CSSProperties}>
              Give every couple a private place to plan their wedding.
            </h2>
            <ol className="gv-steps" data-m="fade" style={{ "--d": "160ms" } as CSSProperties}>
              <li className="gv-st">
                <i className="gv-st-bar" aria-hidden="true" />
                <p className="gv-st-k">
                  <span className="gv-st-n">01</span> At your desk
                </p>
                <p className="gv-st-say">When a couple books, you make their plan: their names, their date. One of your 80 seals it.</p>
                <Desk />
              </li>
              <li className="gv-st">
                <i className="gv-st-bar" aria-hidden="true" />
                <p className="gv-st-k">
                  <span className="gv-st-n">02</span> On their phone
                </p>
                <p className="gv-st-say">It arrives from you, sealed. You see that they opened it, never what is in it.</p>
                <Phone />
              </li>
              <li className="gv-st">
                <i className="gv-st-bar" aria-hidden="true" />
                <p className="gv-st-k">
                  <span className="gv-st-n">03</span> One sale
                </p>
                <p className="gv-st-say">One subscription covers up to 80 couples. Each gets a plan of their own, free for them.</p>
                <Field />
              </li>
            </ol>
            <div className="gv-ask" data-m="fade" style={{ "--d": "240ms" } as CSSProperties}>
              <a href="mailto:hello@signalstudio.ie?subject=Venues" className="gv-ask-btn">
                Ask us a question
              </a>
              <p className="d-small gv-ask-s">A person at Signal Studio replies.</p>
            </div>
            <p className="d-foot d-small" data-m="fade" style={{ "--d": "320ms" } as CSSProperties}>
              The Orchard and Mara &amp; Finn are the product’s own sample, not customers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
