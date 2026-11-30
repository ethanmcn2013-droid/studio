"use client";

/**
 * Who it's for · In practice. Two landing sections rebranded one-to-one from a reference clip and
 * taken through the elevation lab (signal-studio-workspace docs/design/labs/landing-sections-2026-10,
 * master.html is the source of truth for geometry and motion).
 *
 * The markup renders complete on the server. One effect then takes each section over imperatively:
 * the diagonal wave on first sight of the grid, the accordion, the working sample's story (one
 * timeline, started on the first animation frame) and the lit satin behind the card. React never
 * re-renders these nodes, so the imperative updates and the DOM stay in agreement.
 *
 * Both sections are extras to the page around them, so neither may take it down. Every effect is
 * guarded where it can fail, the satin falls back to a painted gradient, and each export is fenced
 * by an error boundary whose fallback is the same section as plain markup.
 */
import React, { useEffect, useRef } from "react";
import { EffectBoundary } from "../landing/effect-boundary";
import "./landing-sections.css";

type Pill = readonly [kind: "solid" | "muted" | "line", label: string];
/* A note is two short lines: what the board knows, then what happens next. */
type Note = readonly [fact: string, next: string];
type Story = {
  label: string; title: string; body: string; points: readonly string[];
  card: string; meta: readonly [before: string, after: string];
  rows: readonly (readonly [task: string, before: Pill, after: Pill | null])[];
  note: readonly [before: Note, after: Note]; act: readonly [before: string, after: string];
};

const ICON: Record<string, string> = {
  venue: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-5a3 3 0 0 1 6 0v5"/>',
  planner: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  trades: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  crew: '<path d="M4 17h16M6 17v-3a6 6 0 0 1 12 0v3M10 8V6h4v2"/><path d="M4 17v2h16v-2"/>',
  design: '<path d="M12 3l6 7-6 11-6-11z"/><circle cx="12" cy="11" r="1.5"/>',
  photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  teach: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  study: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>',
  community: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.2a6 6 0 0 1 3.5 5.3"/>',
  shop: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  club: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
};

const PEOPLE: readonly (readonly [icon: string, name: string, sub: string])[] = [
  ["venue", "Wedding venues", "Every couple’s plan"], ["planner", "Event planners", "The run-sheet"],
  ["trades", "Trades", "Jobs and deposits"], ["crew", "Building crews", "Who is on site"],
  ["design", "Designers", "Every client, one view"], ["photo", "Photographers", "Shoots and deliveries"],
  ["teach", "Teachers", "Staff and parents"], ["study", "Students", "Thesis and deadlines"],
  ["food", "Restaurants", "The week’s prep"], ["community", "Community groups", "Rotas and events"],
  ["shop", "Shops", "Orders and suppliers"], ["club", "Club coaches", "Fixtures and kit"],
];

/* Each story has its own sample world, in the words of that trade. The button is the cause; the
   changed pill, the meta and the note are the effect.

   Story 01 is the same Friday at The Orchard as the hero board (landing-v3.tsx): the seating plan
   waits on Mara, the band's arrival time is due Tuesday and the florist deposit has waited 7 days.
   Change one and change the other. The other three are invented, name no real business and hold
   nothing about pupils or anyone's health. */
const STORIES: readonly Story[] = [
  { label: "Venues and planners", title: "See what is waiting, and who has it.",
    body: "Every wedding in one place. See who has replied, what is late and which supplier has gone quiet.",
    points: ["A private plan for every couple", "Every waiting task shows who you are waiting on", "Dates go straight to their calendar"],
    card: "Mara & Finn", meta: ["Fri 24 Sep", "Fri 24 Sep"],
    rows: [["Approve the seating plan", ["muted", "Waiting on Mara"], null],
           ["Confirm the band’s arrival time", ["muted", "Due Tue"], null],
           ["Chase florist deposit", ["line", "Waiting 7 days"], ["muted", "Nudged today"]]],
    note: [["With Fern and Furrow for 7 days.", "A nudge is ready to send."], ["Nudge sent to Fern and Furrow.", "It stays here until they reply."]],
    act: ["Send the nudge", "Nudged today"] },
  { label: "Trades and crews", title: "Every job, every deposit.",
    body: "See which jobs start this week, who is on site and which deposits have not landed.",
    points: ["This week’s jobs on one page", "Who is on site, and when", "Deposits that have not landed"],
    card: "This week", meta: ["5 of 9 done", "6 of 9 done"],
    rows: [["Tile the Ennis bathroom", ["solid", "Done"], null],
           ["Kitchen worktop delivery", ["line", "2 days late"], ["solid", "Done"]],
           ["Deposit for the Killaloe attic", ["muted", "Not in yet"], null]],
    note: [["The worktop came in this morning.", "It was due on Wednesday."], ["Done. That is 6 of 9 for the week.", "Next: fit the worktop on Monday."]],
    act: ["Mark as done", "Marked done"] },
  { label: "Studios and freelancers", title: "Know which project is behind.",
    body: "Keep each client’s work side by side. See what is on pace, what is close and which client needs a call.",
    points: ["Every client on one page", "On pace, close or behind, in plain words", "Share a timeline with one link"],
    card: "Client work", meta: ["3 projects", "3 projects"],
    rows: [["Bakery website", ["solid", "On pace"], null],
           ["Hotel brochure", ["muted", "Close"], null],
           ["Gym rebrand", ["line", "Behind"], null]],
    note: [["The gym rebrand is behind.", "Show Declan the dates before he asks."], ["Timeline shared with Declan.", "He can follow the dates from it."]],
    act: ["Share this timeline", "Shared with Declan"] },
  { label: "Schools and teachers", title: "See who has replied.",
    body: "Coordinate staff and parents without chasing each one. Everyone sees only the part that is theirs.",
    points: ["Each person sees their own part", "Replies counted as they come in", "Dates on one shared page"],
    card: "Open night", meta: ["Thu 21 Oct", "Thu 21 Oct"],
    rows: [["Book the hall", ["solid", "Done"], null],
           ["Staff rota", ["line", "14 of 18 replied"], ["muted", "Nudged today"]],
           ["Parent volunteers", ["muted", "9 of 20 replied"], null]],
    note: [["Four staff have yet to reply.", "One nudge reaches all four."], ["Nudge sent to the four.", "They stay listed until they reply."]],
    act: ["Send the nudge", "Nudged today"] },
];

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const TICK_DRAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const SAMPLE_BEFORE = "A working sample. Nothing here is sent.";
const SAMPLE_AFTER = "Nothing here was sent.";
/* What the footer says where the sample cannot be pressed (the plain fallback). */
const SAMPLE_STILL = "A sample. Nothing here is sent.";
/* With scripting off nothing here can be pressed, so the server's markup is shown the way the
   plain fallback is: every story open, the rows at rest, and no button that would do nothing.
   (The panels are closed with data-open, not the hidden attribute, because the site's base styles
   make hidden unbeatable: this could not open them.) */
const NOSCRIPT_CSS = ".ss .lsx .lsx-acc-panel[data-open=false]{display:block}.ss .lsx .lsx-acc-btn{cursor:default;pointer-events:none}"
  + ".ss .lsx .lsx-acc-btn .dot,.ss .lsx .lsx-act,.ss .lsx .lsx-sample{display:none}.ss .lsx .lsx-card{padding-bottom:var(--pad)}"
  + ".ss .lsx .lsx-stage{align-self:start;min-height:clamp(360px,40.5cqw,486px)}";
/* How long the status line keeps the last announcement before it is emptied, so a screen reader
   reading down the page does not meet the note a second time. */
const ANNOUNCE_MS = 5000;

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="lsx-chip"><span className="ring" aria-hidden="true"><i /></span>{children}</span>
);

const reducedMotion = () => {
  try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return true; }
};

/* ── Who it's for ─────────────────────────────────────────── */

function WhoItsForView({ gridRef }: { gridRef?: React.Ref<HTMLUListElement> }) {
  return (
    <section className="sec lsx" id="who" aria-labelledby="lsx-who-title">
      <div className="wrap"><div className="lsx-c">
        <div className="lsx-head lsx-s1">
          <Chip>Who it’s for</Chip>
          <h2 className="h2 lsx-title" id="lsx-who-title">Built for the work, <span>not the job title.</span></h2>
          <div className="lsx-lede-col">
            <p className="lsx-lede">Signal Studio is for the people the work runs through. Venues, crews, schools and studios. It{" "}opens ready to use, in plain English, with nothing to set up.</p>
            <a className="btn btn-solid lsx-btn" href="#waitlist">Join the waitlist
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
          </div>
        </div>
        <ul className="lsx-grid" ref={gridRef}>
          {PEOPLE.map(([icon, name, sub]) => (
            <li className="lsx-tile" key={name}>
              <span className="lsx-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICON[icon] }} /></span>
              <span><b>{name}</b><small>{sub}</small></span>
            </li>
          ))}
        </ul>
      </div></div>
    </section>
  );
}

function WhoItsForLive() {
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = grid.current;
    if (!el || typeof IntersectionObserver !== "function" || reducedMotion()) return;
    const tiles = Array.from(el.children) as HTMLElement[];
    const smooth = (x: number) => x * x * (3 - 2 * x);
    let raf = 0;
    let io: IntersectionObserver | null = null;
    /* The wave is a flourish: if any frame of it fails, the tiles simply rest. */
    const rest = () => {
      cancelAnimationFrame(raf); raf = 0;
      io?.disconnect();
      el.classList.remove("waving");
      tiles.forEach((tile) => tile.style.removeProperty("--lit"));
    };
    /* The source's wave, to its measured timing: +0.17s per column, row two one column behind,
       each flip 0.6s (0.15 up, 0.15 held, 0.3 down). It runs once, on first sight. */
    const wave = (t: number) => {
      const n = getComputedStyle(el).gridTemplateColumns.split(" ").length;
      let live = false;
      tiles.forEach((tile, i) => {
        const p = t - 0.17 * ((i % n) + Math.floor(i / n));
        let lit = 0;
        if (p > 0 && p < 0.15) lit = smooth(p / 0.15);
        else if (p >= 0.15 && p < 0.3) lit = 1;
        else if (p >= 0.3 && p < 0.6) lit = 1 - smooth((p - 0.3) / 0.3);
        if (p < 0.6) live = true;
        if (lit > 0) tile.style.setProperty("--lit", lit.toFixed(3)); else tile.style.removeProperty("--lit");
      });
      return live;
    };
    try {
      io = new IntersectionObserver(([e]) => {
        if (!e?.isIntersecting) return;
        io?.disconnect();
        let at: number | null = null;
        el.classList.add("waving");
        const step = (now: number) => {
          try {
            if (at === null) at = now;
            if (wave((now - at) / 1000 - 0.3) || now - at < 600) raf = requestAnimationFrame(step);
            else { el.classList.remove("waving"); raf = 0; }
          } catch { rest(); }
        };
        raf = requestAnimationFrame(step);
      }, { threshold: 0.35 });
      io.observe(el);
    } catch { rest(); }
    return rest;
  }, []);
  return <WhoItsForView gridRef={grid} />;
}

/** Who it's for. If its script fails the grid stands as plain markup; if even that fails the page goes on without it. */
export function WhoItsFor() {
  return (
    <EffectBoundary fallback={null}>
      <EffectBoundary fallback={<WhoItsForView />}>
        <WhoItsForLive />
      </EffectBoundary>
    </EffectBoundary>
  );
}

/* ── The satin ────────────────────────────────────────────── */

const SATIN_VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
/* Domain-warped noise lit as satin: broad folds, a neutral sheen mixed over deep indigo (never
   added, so it cannot turn lavender), a soft luminance shoulder so nothing clips. */
const SATIN_FS = `precision highp float;uniform vec2 R;uniform float T;uniform vec2 C;uniform vec2 OFF;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.55;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n(p);p=m*p;a*=.38;}return v;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float H(vec2 p,vec2 c){vec2 q=vec2(fbm(p+c),fbm(p+vec2(5.2,1.3)+vec2(-c.y,c.x)*.8));return fbm(p+2.2*q+c*.5);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec2 p=uv*.4+OFF;
  float e=.004;
  float h=H(p,C),hx=H(p+vec2(e,0.),C),hy=H(p+vec2(0.,e),C);
  vec3 nr=normalize(vec3((h-hx)/e*.75,(h-hy)/e*.75,1.));
  vec3 Ld=normalize(vec3(-.55,.6,.6));
  float dif=max(dot(nr,Ld),0.);
  float spec=pow(max(dot(reflect(-Ld,nr),vec3(0.,0.,1.)),0.),6.);
  float k=smoothstep(-.8,.2,h);
  vec3 base=mix(vec3(.004,.004,.016),vec3(.27,.24,.8),k);
  vec3 col=mix(base*(.22+1.9*dif*dif),vec3(.86,.87,.92),smoothstep(.3,.95,spec)*.75*k);
  float lum=dot(col,vec3(.2126,.7152,.0722));col*=1./(1.+max(lum-.8,0.)*1.5);col=pow(col,vec3(1.15));
  col+=(hash(gl_FragCoord.xy+fract(T))-.5)/170.;
  gl_FragColor=vec4(col,1.);
}`;
/* Where the field sits in noise space: chosen in the lab so a lit fold passes behind the card. */
const SATIN_OFFSET = [-0.25, 1.0] as const;
/* Noise units per second, matched to the source's measured drift. */
const SATIN_SPEED = 0.4;
const SATIN_PERIOD = 24;
/* Where in its loop the field rests when nothing moves, in seconds. */
const SATIN_STILL = 3;
/* The satin drifts for this long in total, counting only time on screen, slowing over the last
   part until it rests. It stays under five seconds on purpose: motion that starts by itself and
   runs longer needs a visible pause control (WCAG 2.2.2), and a background does not earn one. */
const SATIN_PLAY_MS = 4600;
const SATIN_EASE_MS = 1600;
/* At most thirty frames a second, at no more than one and a half device pixels per pixel. */
const SATIN_FRAME_MS = 1000 / 30;
const SATIN_MAX_DPR = 1.5;
/* A frame slower than this means the device is struggling; this many in a row and the satin rests. */
const SATIN_SLOW_MS = 66;
const SATIN_SLOW_FRAMES = 4;

/* Seconds into the loop after `ms` of play: steady, then easing to a stop at SATIN_PLAY_MS. */
function satinTime(ms: number) {
  const run = SATIN_PLAY_MS - SATIN_EASE_MS;
  if (ms <= run) return SATIN_STILL + ms / 1000;
  const u = Math.min(1, (ms - run) / SATIN_EASE_MS);
  return SATIN_STILL + (run + SATIN_EASE_MS * (u - (u * u) / 2)) / 1000;
}

type Satin = { settle: () => void; dispose: () => void };

/**
 * The lit satin behind the card. It is decoration over a painted gradient that is always there
 * (.lsx-fallback), so every way this can fail ends the same way: the canvas steps aside and the
 * gradient shows. No WebGL, a software-only renderer, a shader that will not compile, a context
 * lost mid-frame or any thrown error all take that path, and none of them reaches the page.
 *
 * It starts only as the panel nears the screen, moves only while the panel is on screen, and
 * rests for good after SATIN_PLAY_MS of play, on the visitor's first touch of the sample, when
 * frames come too slowly, or at once where the device asks for reduced motion.
 */
function startSatin(stage: HTMLElement, canvas: HTMLCanvasElement, reduce: boolean): Satin {
  let gl: WebGLRenderingContext | null = null;
  let draw: ((t: number) => void) | null = null;
  let dead = false;
  let settled = reduce;
  let onScreen = false;
  let raf = 0, played = 0, lastTick = 0, slow = 0, resizeTimer = 0;
  const undo: (() => void)[] = [];

  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const fail = () => { dead = true; stop(); canvas.hidden = true; };
  const paint = () => {
    if (!gl || !draw || dead) return;
    try {
      if (gl.isContextLost()) { fail(); return; }
      draw(satinTime(played));
    } catch { fail(); }
  };

  const init = () => {
    if (gl || dead) return;
    try {
      /* failIfMajorPerformanceCaveat: a software renderer gets the gradient, not a slow satin. */
      const ctx = canvas.getContext("webgl", {
        antialias: false, premultipliedAlpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true,
      }) as WebGLRenderingContext | null;
      if (!ctx) { fail(); return; }
      const compile = (type: number, src: string) => {
        const s = ctx.createShader(type);
        if (!s) return null;
        ctx.shaderSource(s, src); ctx.compileShader(s);
        return ctx.getShaderParameter(s, ctx.COMPILE_STATUS) ? s : null;
      };
      const vs = compile(ctx.VERTEX_SHADER, SATIN_VS), fs = compile(ctx.FRAGMENT_SHADER, SATIN_FS);
      const program = ctx.createProgram(), buffer = ctx.createBuffer();
      if (!vs || !fs || !program || !buffer) { fail(); return; }
      ctx.attachShader(program, vs); ctx.attachShader(program, fs); ctx.linkProgram(program);
      if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) { fail(); return; }
      ctx.useProgram(program);
      ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const loc = ctx.getAttribLocation(program, "p");
      if (loc < 0) { fail(); return; }
      ctx.enableVertexAttribArray(loc); ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
      const uR = ctx.getUniformLocation(program, "R"), uT = ctx.getUniformLocation(program, "T"),
        uC = ctx.getUniformLocation(program, "C"), uO = ctx.getUniformLocation(program, "OFF");
      ctx.uniform2f(uO, SATIN_OFFSET[0], SATIN_OFFSET[1]);
      const onLost = () => fail();
      canvas.addEventListener("webglcontextlost", onLost);
      undo.push(() => canvas.removeEventListener("webglcontextlost", onLost));
      gl = ctx;
      draw = (t: number) => {
        const d = Math.min(window.devicePixelRatio || 1, SATIN_MAX_DPR);
        const w = Math.max(1, Math.round(canvas.clientWidth * d)), h = Math.max(1, Math.round(canvas.clientHeight * d));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.viewport(0, 0, w, h);
        /* A closed circular path through noise space, so the drift never jumps. */
        const a = (2 * Math.PI * (t % SATIN_PERIOD)) / SATIN_PERIOD, r = (SATIN_SPEED * SATIN_PERIOD) / (2 * Math.PI);
        ctx.uniform2f(uR, w, h); ctx.uniform1f(uT, (t % SATIN_PERIOD) + 40);
        ctx.uniform2f(uC, Math.cos(a) * r, Math.sin(a) * r); ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      };
      paint();
    } catch { fail(); }
  };

  const tick = (now: number) => {
    raf = 0;
    if (dead || settled || !onScreen) return;
    const gap = now - lastTick;
    if (gap >= SATIN_FRAME_MS - 2) {
      /* A long gap is a hidden tab or a stalled page. It is neither play time nor a slow frame. */
      const stalled = gap > 250;
      slow = !stalled && gap > SATIN_SLOW_MS ? slow + 1 : 0;
      played = Math.min(SATIN_PLAY_MS, played + (stalled ? SATIN_FRAME_MS : gap));
      lastTick = now;
      paint();
      if (played >= SATIN_PLAY_MS || slow >= SATIN_SLOW_FRAMES) { settled = true; return; }
    }
    if (!dead) raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (raf || dead || settled || !draw || !onScreen) return;
    lastTick = performance.now() - SATIN_FRAME_MS; slow = 0;
    raf = requestAnimationFrame(tick);
  };
  const settle = () => { settled = true; stop(); };

  try {
    /* The resting frame is redrawn at the panel's new size, a moment after the size stops changing,
       so it never lands inside the visitor's own tap. */
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { if (!raf) paint(); }, 160);
    };
    undo.push(() => window.clearTimeout(resizeTimer));
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(onResize);
      ro.observe(stage);
      undo.push(() => ro.disconnect());
    } else {
      window.addEventListener("resize", onResize);
      undo.push(() => window.removeEventListener("resize", onResize));
    }
    if (typeof IntersectionObserver === "function") {
      const near = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect(); init();
      }, { rootMargin: "600px 0px" });
      near.observe(stage);
      undo.push(() => near.disconnect());
      const seen = new IntersectionObserver((entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        if (onScreen) { init(); play(); } else stop();
      });
      seen.observe(stage);
      undo.push(() => seen.disconnect());
    } else {
      /* No way to know when the panel is on screen: draw the resting frame and leave it. */
      settled = true;
      init();
    }
  } catch { fail(); }

  return {
    settle,
    dispose: () => {
      stop();
      while (undo.length) { try { undo.pop()?.(); } catch { /* nothing to report */ } }
    },
  };
}

/* ── In practice ──────────────────────────────────────────── */

function InPracticeView({ rootRef, live = true }: { rootRef?: React.Ref<HTMLElement>; live?: boolean }) {
  const first = STORIES[0];
  return (
    <section className="sec lsx" id="in-practice" aria-labelledby="lsx-practice-title" ref={rootRef}>
      <div className="wrap"><div className="lsx-c">
        {live ? <noscript><style dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} /></noscript> : null}
        <div className="lsx-head lsx-s2">
          <Chip>In practice</Chip>
          <h2 className="h2 lsx-title" id="lsx-practice-title">One place, <span>every kind of work.</span></h2>
          <div className="lsx-lede-col">
            <p className="lsx-lede">Tasks, dates, files and chat sit together. Everyone sees what is theirs to do, in words they already use.</p>
          </div>
        </div>
        <div className={live ? "lsx-practice" : "lsx-practice lsx-still"}>
          <div className="lsx-acc">
            {STORIES.map((s, i) => (
              <div className="lsx-acc-item" key={s.label}>
                {live ? (
                  <h3><button className="lsx-acc-btn" id={`lsx-acc-b${i}`} type="button" aria-expanded={i === 0} aria-disabled={i === 0} aria-controls={`lsx-acc-p${i}`}>
                    <span className="n" aria-hidden="true">0{i + 1}</span><span>{s.label}</span><span className="dot" aria-hidden="true" />
                  </button></h3>
                ) : (
                  /* The plain fallback: nothing to press, so every story is open and no row poses as a button. */
                  <h3 className="lsx-acc-btn lsx-acc-still" id={`lsx-acc-b${i}`}>
                    <span className="n" aria-hidden="true">0{i + 1}</span><span>{s.label}</span>
                  </h3>
                )}
                <div className="lsx-acc-panel" id={`lsx-acc-p${i}`} role="region" aria-labelledby={`lsx-acc-b${i}`} data-open={!live || i === 0}>
                  <h4>{s.title}</h4><p>{s.body}</p>
                  <ul>{s.points.map((p) => <li key={p}><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: TICK }} style={{ display: "contents" }} />{p}</li>)}</ul>
                </div>
              </div>
            ))}
          </div>
          <div className="lsx-stage">
            <div className="lsx-fallback" aria-hidden="true" />
            {live ? <canvas aria-hidden="true" /> : null}
            <div className="lsx-card" role="group" aria-label={live ? "Working sample" : "Sample"}>
              <div className="lsx-card-h"><span className="lsx-app" aria-hidden="true"><i /></span><b>{first.card}</b><small>{first.meta[0]}</small></div>
              <ul className="lsx-rows">
                {first.rows.map(([name, [k, label]]) => <li className="lsx-row" key={name}><span>{name}</span><span className="lsx-pill" data-k={k}>{label}</span></li>)}
              </ul>
              <p className="lsx-note"><span className="lsx-note-t"><span>{first.note[0][0]}</span><span>{first.note[0][1]}</span></span></p>
              {live ? <button className="lsx-act" type="button" aria-disabled="false"><span className="lsx-act-t">{first.act[0]}</span></button> : null}
              <p className="lsx-sample"><span>{live ? SAMPLE_BEFORE : SAMPLE_STILL}</span>{live ? <button type="button" hidden><span>Start again</span></button> : null}</p>
            </div>
            {live ? <p className="lsx-sr" role="status" /> : null}
          </div>
        </div>
      </div></div>
    </section>
  );
}

function InPracticeLive() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const undo: (() => void)[] = [];
    const cleanup = () => { while (undo.length) { try { undo.pop()?.(); } catch { /* nothing to report */ } } };
    const reduce = reducedMotion();

    /* The satin first. It cannot throw (startSatin ends every failure on the painted gradient),
       and nothing in the sample depends on it. */
    const stage = host.querySelector<HTMLDivElement>(".lsx-stage");
    const canvas = host.querySelector<HTMLCanvasElement>(".lsx-stage canvas");
    const satin = stage && canvas ? startSatin(stage, canvas, reduce) : null;
    if (satin) undo.push(satin.dispose);

    try {
      const q = <T extends Element>(sel: string) => {
        const el = host.querySelector<T>(sel);
        if (!el) throw new Error(`In practice: ${sel} is missing`);
        return el;
      };
      const rows = q<HTMLUListElement>(".lsx-rows"), note = q<HTMLSpanElement>(".lsx-note-t"), act = q<HTMLButtonElement>(".lsx-act"),
        actT = q<HTMLSpanElement>(".lsx-act-t"), meta = q<HTMLElement>(".lsx-card-h small"), title = q<HTMLElement>(".lsx-card-h b"),
        reset = q<HTMLButtonElement>(".lsx-sample button"), sampleT = q<HTMLSpanElement>(".lsx-sample > span"),
        live = q<HTMLParagraphElement>(".lsx-sr"), card = q<HTMLDivElement>(".lsx-card"), practice = q<HTMLDivElement>(".lsx-practice");
      const [noteA, noteB] = Array.from(note.children) as HTMLElement[];
      if (!noteA || !noteB) throw new Error("In practice: the note is missing a line");
      const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>(".lsx-acc-btn"));
      const panels = Array.from(host.querySelectorAll<HTMLDivElement>(".lsx-acc-panel"));
      const smooth = (x: number) => x * x * (3 - 2 * x);
      const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
      let active = 0, done = false, raf = 0, sayTimer = 0;

      const pillHTML = ([k, label]: Pill) => `<span class="lsx-pill" data-k="${k}">${label}</span>`;
      const changedIdx = () => STORIES[active].rows.map((r, i) => (r[2] ? i : -1)).filter((i) => i >= 0);
      /* The status line speaks only when the visitor has pressed the button, and is emptied again
         once it has been read out. */
      const say = (text: string) => {
        window.clearTimeout(sayTimer);
        live.textContent = text;
        if (text) sayTimer = window.setTimeout(() => { live.textContent = ""; }, ANNOUNCE_MS);
      };
      function paint(after: boolean) {
        const s = STORIES[active];
        title.textContent = s.card;
        meta.textContent = s.meta[after ? 1 : 0];
        rows.innerHTML = s.rows.map(([name, before, changed]) =>
          `<li class="lsx-row"><span>${name}</span>${pillHTML(after && changed ? changed : before)}</li>`).join("");
        const [fact, next] = s.note[after ? 1 : 0];
        noteA.textContent = fact; noteB.textContent = next;
        actT.innerHTML = after ? `${TICK_DRAW}${s.act[1]}` : s.act[0];
        [note, actT, meta].forEach((el) => { el.style.opacity = ""; el.style.transform = ""; });
        act.style.transform = "";
        if (!after) { act.style.background = ""; act.style.color = ""; }
        act.setAttribute("aria-disabled", after ? "true" : "false");
        reset.hidden = !after;
        /* After a press the footer says the truth about that press, on one line. */
        sampleT.textContent = after ? SAMPLE_AFTER : SAMPLE_BEFORE;
        done = after;
      }
      const effects = () => [...changedIdx().map((i) => rows.children[i].querySelector(".lsx-pill") as HTMLElement), note, actT,
        ...(STORIES[active].meta[0] !== STORIES[active].meta[1] ? [meta] : [])];

      /* One timeline, lt seconds since the press: press 0 to 0.12 and release to 0.36 give the button
         weight; the effect swaps at 0.34 (out up, in from below with a settle); the tick draws from 0.42. */
      function storyFrame(lt: number) {
        const pr = lt < 0.12 ? easeOut(lt / 0.12) : 1 - easeOut((lt - 0.12) / 0.24);
        act.style.transform = `scale(${(1 - 0.03 * pr).toFixed(4)})`;
        const k = Math.min(1, Math.max(0, (lt - 0.14) / 0.4)), after = k >= 0.5;
        if (after !== done) paint(after);
        effects().forEach((el) => {
          let o, y, sc = 1;
          if (!after) { const j = smooth(Math.min(1, k * 2)); o = 1 - j; y = -3 * j; }
          else { const e = easeOut((k - 0.5) * 2); o = e; y = 4 * (1 - e); sc = 0.96 + 0.04 * e; }
          el.style.opacity = o.toFixed(3); el.style.transform = `translateY(${y.toFixed(2)}px) scale(${sc.toFixed(4)})`;
        });
        /* The button's fill travels from light to glass with the swap, so nothing snaps. */
        const m = smooth(k);
        act.style.background = `color-mix(in oklab, var(--x-cta) ${((1 - m) * 100).toFixed(1)}%, var(--x-glass-well))`;
        act.style.color = `color-mix(in oklab, var(--x-cta-ink) ${((1 - m) * 100).toFixed(1)}%, var(--x-glass-ink))`;
        const tick = actT.querySelector("path");
        if (tick) tick.style.strokeDashoffset = (1 - easeOut((lt - 0.42) / 0.32)).toFixed(3);
        return lt < 0.9;
      }
      const stopStory = () => { cancelAnimationFrame(raf); raf = 0; };
      const finish = () => { paint(true); say(STORIES[active].note[1].join(" ")); };
      /* Only the visitor presses the button. The clock starts on the first animation frame, never
         on the event: a frame timestamp can precede the click, which in the lab once stopped the
         story while still announcing it. A frame that fails jumps straight to the finished state. */
      function press() {
        act.classList.remove("lsx-cue");
        if (done || raf) return;
        if (reduce) { finish(); return; }
        let at: number | null = null;
        const step = (now: number) => {
          try {
            if (at === null) at = now;
            if (storyFrame(Math.max(0, (now - at) / 1000))) raf = requestAnimationFrame(step);
            else { raf = 0; act.style.transform = ""; say(STORIES[active].note[1].join(" ")); }
          } catch { raf = 0; finish(); }
        };
        raf = requestAnimationFrame(step);
      }
      const onReset = () => { stopStory(); paint(false); say(""); act.focus(); };
      /* Opening a row shows that story's sample, unpressed. One story is always open, so the open
         row cannot be closed and says so (aria-disabled). */
      function open(i: number) {
        stopStory(); active = i;
        buttons.forEach((b, j) => { b.setAttribute("aria-expanded", String(j === i)); b.setAttribute("aria-disabled", String(j === i)); });
        panels.forEach((p, j) => { p.dataset.open = String(j === i); });
        paint(false); say("");
      }
      const rowOf = (e: Event) => {
        const b = (e.target as HTMLElement | null)?.closest?.(".lsx-acc-btn");
        return b ? buttons.indexOf(b as HTMLButtonElement) : -1;
      };
      const onAcc = (e: Event) => {
        const i = rowOf(e);
        if (i >= 0 && i !== active) open(i);
      };
      /* Up, Down, Home and End move between the rows; Enter and Space open one, as buttons do. */
      const onKey = (e: KeyboardEvent) => {
        const i = rowOf(e), n = buttons.length;
        if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
        const to = e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowUp" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
        if (to < 0) return;
        e.preventDefault(); buttons[to].focus();
      };
      /* The first touch of the sample rests the satin, so the visitor's own action has the frame. */
      const onFirstTouch = () => {
        satin?.settle();
        practice.removeEventListener("pointerdown", onFirstTouch);
        practice.removeEventListener("keydown", onFirstTouch);
      };
      const onCueEnd = () => act.classList.remove("lsx-cue");

      act.addEventListener("click", press);
      act.addEventListener("animationend", onCueEnd);
      reset.addEventListener("click", onReset);
      host.addEventListener("click", onAcc);
      host.addEventListener("keydown", onKey);
      practice.addEventListener("pointerdown", onFirstTouch, { passive: true });
      practice.addEventListener("keydown", onFirstTouch);
      undo.push(() => {
        stopStory(); window.clearTimeout(sayTimer);
        act.removeEventListener("click", press); act.removeEventListener("animationend", onCueEnd);
        reset.removeEventListener("click", onReset);
        host.removeEventListener("click", onAcc); host.removeEventListener("keydown", onKey);
        practice.removeEventListener("pointerdown", onFirstTouch); practice.removeEventListener("keydown", onFirstTouch);
      });

      /* When the card first comes into view its button gives one soft pulse: an invitation, where
         the page used to press it for the reader. None under reduced motion. */
      if (!reduce && typeof IntersectionObserver === "function") {
        const once = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          once.disconnect();
          if (!done && !raf) act.classList.add("lsx-cue");
        }, { threshold: 0.6 });
        once.observe(card);
        undo.push(() => once.disconnect());
      }
    } catch (error) {
      /* The sample could not be wired up. Undo what was done and hand over to the plain markup. */
      cleanup();
      throw error;
    }
    return cleanup;
  }, []);

  return <InPracticeView rootRef={root} />;
}

/** In practice. If its script fails the section stands as plain markup; if even that fails the page goes on without it. */
export function InPractice() {
  return (
    <EffectBoundary fallback={null}>
      <EffectBoundary fallback={<InPracticeView live={false} />}>
        <InPracticeLive />
      </EffectBoundary>
    </EffectBoundary>
  );
}
