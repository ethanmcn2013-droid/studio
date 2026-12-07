"use client";
/**
 * A gift from the venue: the funding request deck's slide 3 (December 2026), on the weddings page.
 * Hand-placed, not from the canvas port. Keep this file when re-porting.
 *
 * The real shared timeline page is mounted twice, a page and a phone, from the deck's own component
 * (public/landing/timeline/, loaded only as the scene comes near). Two stations, as the slide's two steps:
 *
 *   0  The page alone, centred, playing its own entrance once it is in view (the count rolls to 39).
 *   1  The move, one clock: the page glides 641px aside (0 to 1200ms), the phone comes out from under it
 *      (200 to 1100ms, showing the page's settled count, then playing on), the price lands row by row
 *      (560ms, 40ms apart), the caption last (720ms).
 *
 * Moving back draws station 0 at rest. Phones and reduced motion get the deck's stack: everything shown,
 * each view playing once in view (reduced motion: settled). The rest picture, station 1, is what the
 * server sends.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { clamp, ease, lerp, type Ctx } from "../motion/clock";
import { readMotion, useFit, useStations } from "../motion/scene";
import "./gift-timeline.css";

type Timeline = {
  play(): Promise<unknown>;
  settle(): unknown;
  seek(ms: number): unknown;
  destroy(): void;
  el: HTMLElement;
  duration: number;
  choreography: number;
  ready: Promise<unknown>;
};
type TimelineApi = { mount(el: HTMLElement, opts: Record<string, unknown>): Timeline };

const SRC = { css: "/landing/timeline/timeline.css", js: "/landing/timeline/timeline.js" };

/** The move's windows, in ms from its first frame: the deck's FORWARD, unchanged. */
const FORWARD = { total: 1200, page: [0, 1200], phoneX: [200, 1100], phoneO: [280, 420], rows: [560, 920], stagger: 40, cap: [720, 1080], out: 200, rise: 12 } as const;
/** The phone's own instant with its count at rest and its list not yet moving (measured on the deck). */
const PHONE_AT = 1650;
/** Which page, which phone: the deck's choice (Master 4, dark, a returning visit, the redesigned phone). */
const SHOW = { design: "m4", moment: "back", phone: "redesign", theme: "dark" } as const;

let loading: Promise<TimelineApi> | null = null;
function loadTimeline(): Promise<TimelineApi> {
  const w = window as unknown as { SignalTimeline?: TimelineApi };
  if (w.SignalTimeline) return Promise.resolve(w.SignalTimeline);
  if (loading) return loading;
  loading = new Promise<TimelineApi>((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = SRC.css;
    const styled = new Promise<void>((r) => {
      css.onload = () => r();
      css.onerror = () => r();
    });
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = SRC.js;
    s.async = true;
    s.onload = () => styled.then(() => (w.SignalTimeline ? resolve(w.SignalTimeline) : reject(new Error("timeline: no component"))));
    s.onerror = () => {
      loading = null;
      reject(new Error("timeline: the component did not load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** The slide's own logic, over the section's DOM. Every style it sets is inline and it takes them all off again. */
function makeSlide(root: HTMLElement) {
  const q = <E extends HTMLElement>(sel: string) => root.querySelector(sel) as E;
  const frame = q(".tl-frame");
  const view = q(".tl-view");
  const device = q(".tl-device");
  const cap = q(".tl-cap");
  const price = q(".tl-price");
  const fitPhone = q(".tl-fit-phone");
  const rows = Array.from(root.querySelectorAll<HTMLElement>(".tl-row"));
  const MOVED = [frame, device, cap, ...rows];
  const film = () => readMotion().slow > 1;

  let page: Timeline | null = null;
  let phone: Timeline | null = null;
  let built: Promise<void> | null = null;
  let dead = false;
  let gen = 0;
  let primed = false;
  let waits: Array<() => void> = [];

  const look = (i: number) => {
    root.setAttribute("data-at", String(i));
    for (const n of [device, cap, price]) {
      if (i === 0) n.setAttribute("aria-hidden", "true");
      else n.removeAttribute("aria-hidden");
    }
  };
  const bare = () => {
    for (const n of MOVED) for (const p of ["transform", "opacity", "transition", "will-change"]) n.style.removeProperty(p);
  };
  const measure = () => {
    const w = phone?.el ? Number.parseFloat(getComputedStyle(phone.el).width) : 0;
    if (w > 0) fitPhone.style.setProperty("--tl-pw", String(w));
    flowFit();
  };
  /** The stack sizes both views to the column: the phone to its box, the page to the column's width, whole. */
  const flowFit = () => {
    const pw = Number.parseFloat(fitPhone.style.getPropertyValue("--tl-pw")) || 418;
    const sw = page?.el ? Number.parseFloat(getComputedStyle(page.el).width) || 1440 : 1440;
    if (device.clientWidth > 0) device.style.setProperty("--tl-fz", (device.clientWidth / pw).toFixed(4));
    if (view.clientWidth > 0) view.style.setProperty("--tl-sz", (view.clientWidth / sw).toFixed(4));
  };
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(flowFit);
  ro?.observe(device);
  ro?.observe(view);

  /**
   * The component is a protected object with its own tokens: it mounts in a shadow root with its own
   * sheet, so none of the page's rules reach it and it looks exactly as it does on the deck. (The font's
   * @font-face is also loaded on the document, where the browser looks for it.)
   */
  const mount = async (api: TimelineApi, sel: string, viewName: "stage" | "phone") => {
    try {
      const host = q(sel);
      const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
      const sheet = document.createElement("link");
      sheet.rel = "stylesheet";
      sheet.href = SRC.css;
      const box = document.createElement("div");
      box.style.cssText = "all: initial; display: block;";
      const styled = new Promise<void>((r) => {
        sheet.onload = () => r();
        sheet.onerror = () => r();
      });
      shadow.replaceChildren(sheet, box);
      await styled;
      if (dead) return null;
      return api.mount(box, { ...SHOW, view: viewName, animate: false, fit: "none" });
    } catch (e) {
      console.error(`timeline: the ${viewName} did not mount`, e);
      return null;
    }
  };
  const ensure = () => {
    if (built) return built;
    built = loadTimeline().then(
      async (api) => {
        if (dead) return;
        [page, phone] = await Promise.all([mount(api, ".tl-host-page", "stage"), mount(api, ".tl-host-phone", "phone")]);
        if (dead) return;
        await Promise.all([page?.ready, phone?.ready]);
        if (dead) return;
        measure();
        // Still waiting out of view: show the page's first frame, so its entrance never starts from the end.
        if (primed && page) page.seek(0);
      },
      (e) => {
        built = null;
        console.error(e);
      },
    );
    return built;
  };

  /** Everything at rest, now. Safe at any time, any number of times. */
  const still = () => {
    gen += 1;
    for (const w of waits) w();
    waits = [];
    bare();
    page?.settle();
    phone?.settle();
  };
  /** Run fn once both views are built, inside the beat that asked, unless that beat has been stopped. */
  const whenBuilt = (ctx: Ctx, fn: () => void) => {
    const g = gen;
    const done = ctx.hold();
    ensure().then(() => {
      if (g === gen && !dead) fn();
      done();
    }, done);
  };
  /** Hold the beat until el is well in view (a pinned scene arrives before its middle can be seen). */
  const whenSeen = (ctx: Ctx, el: HTMLElement, fn: () => void) => {
    const g = gen;
    const done = ctx.hold();
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (g === gen && !dead) fn();
        done();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    waits.push(() => io.disconnect());
  };
  /**
   * Play one view's own animation, as part of the beat. With `from`, it starts at that instant of its own
   * clock, held there for `wait` ms first; then (and under ?slow) it is stepped from the beat's clock.
   */
  const run = (c: Timeline, ctx: Ctx, from = 0, wait = 0) => {
    from = Math.max(0, Math.min(from, c.choreography || 0));
    wait = from > 0 ? Math.max(0, wait) : 0;
    const g = gen;
    const total = c.duration - from + wait;
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      if (g === gen) c.settle();
    };
    if ((film() || from > 0) && total > 0) {
      if (from > 0) c.seek(from);
      ctx.clock(total, (_p, ms) => {
        if (g !== gen || over) return;
        if (ms >= total) end();
        else c.seek(from + Math.max(0, ms - wait));
      });
      return;
    }
    const done = ctx.hold();
    c.play().then(
      () => {
        end();
        done();
      },
      () => {
        end();
        done();
      },
    );
  };

  /** The move to station 1, one clock, by FLIP: the classes go to the destination, a transform brings the page from where it was. */
  const glide = (ctx: Ctx) => {
    const g = gen;
    const x0 = frame.offsetLeft;
    bare();
    look(1);
    const dx = x0 - frame.offsetLeft;
    for (const n of MOVED) n.style.transition = "none";
    frame.style.willChange = "transform";
    const e = (ms: number, w: readonly [number, number]) => ease(clamp((ms - w[0]) / (w[1] - w[0]), 0, 1));
    const draw = (ms: number) => {
      frame.style.transform = `translateX(${(dx * (1 - e(ms, FORWARD.page))).toFixed(2)}px)`;
      device.style.transform = `translateX(${(FORWARD.out * (1 - e(ms, FORWARD.phoneX))).toFixed(2)}px)`;
      device.style.opacity = lerp(0, 1, e(ms, FORWARD.phoneO)).toFixed(3);
      cap.style.opacity = lerp(0, 1, e(ms, FORWARD.cap)).toFixed(3);
      rows.forEach((r, i) => {
        const p = e(ms, [FORWARD.rows[0] + i * FORWARD.stagger, FORWARD.rows[1] + i * FORWARD.stagger]);
        r.style.opacity = p.toFixed(3);
        r.style.transform = `translateY(${lerp(FORWARD.rise, 0, p).toFixed(2)}px)`;
      });
    };
    draw(0);
    ctx.clock(FORWARD.total, (_p, ms) => {
      if (g !== gen) return;
      if (ms >= FORWARD.total) bare();
      else draw(ms);
    });
  };

  return {
    ensure,
    flowFit,
    look,
    prime() {
      still();
      look(0);
      primed = true;
      if (page && built) page.seek(0);
    },
    step(i: number, ctx: Ctx) {
      primed = false;
      if (!ctx.animate) {
        still();
        look(i);
        return;
      }
      if (i === 0) {
        still();
        look(0);
        whenBuilt(ctx, () => {
          page?.seek(0);
          whenSeen(ctx, frame, () => {
            if (page) run(page, ctx);
          });
        });
        return;
      }
      // Station 1. Arriving from a cut-short station 0, the kit has already settled it at rest.
      still();
      glide(ctx);
      whenBuilt(ctx, () => {
        if (phone && root.getAttribute("data-at") === "1") run(phone, ctx, PHONE_AT, FORWARD.phoneX[1]);
      });
    },
    /** The stack: everything shown; each view plays once, as it comes into view (settled under reduced motion or ?rest). */
    stack() {
      still();
      look(1);
      primed = false;
      const m = readMotion();
      const ios: IntersectionObserver[] = [];
      let off = false;
      ensure().then(() => {
        if (off || dead) return;
        flowFit();
        if (m.rest || m.reduced) return;
        for (const [c, el] of [
          [page, frame],
          [phone, device],
        ] as const) {
          if (!c) continue;
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) continue; // already in view: it stays settled
          c.seek(0);
          const io = new IntersectionObserver(
            (es) => {
              if (!es.some((e) => e.isIntersecting)) return;
              io.disconnect();
              c.play();
            },
            { threshold: 0.3 },
          );
          io.observe(el);
          ios.push(io);
        }
      });
      return () => {
        off = true;
        for (const io of ios) io.disconnect();
      };
    },
    destroy() {
      dead = true;
      still();
      ro?.disconnect();
      page?.destroy();
      phone?.destroy();
    },
  };
}

type Slide = ReturnType<typeof makeSlide>;

export function GiftTimeline() {
  const slide = useRef<Slide | null>(null);
  const get = () => {
    const el = ref.current;
    if (!slide.current && el) slide.current = makeSlide(el);
    return slide.current;
  };
  const { ref, stacked } = useStations<HTMLElement>(
    {
      count: 2,
      prime: () => get()?.prime(),
      step: (i, ctx) => get()?.step(i, ctx),
    },
    { span: 0.7, lead: 0.7 },
  );
  const fitRef = useFit<HTMLDivElement>();

  // Load the component as the scene comes near (a screen and a half ahead), not with the page.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        get()?.ensure();
      },
      { rootMargin: "150% 0px 150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!stacked) return;
    return get()?.stack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stacked]);

  useEffect(
    () => () => {
      slide.current?.destroy();
      slide.current = null;
    },
    [],
  );

  return (
    <section ref={ref} className="tls m-stations" id="timeline" aria-labelledby="tl-title" data-at="1">
      <div className="m-stage dk g-ink">
        <div className="dk-fit" ref={fitRef}>
          <div className="dk-canvas">
            <p className="d-kicker d-label" data-m="">
              How venues pay
            </p>
            <h2 className="d-head d-headline tl-head" id="tl-title" data-m="">
              A gift from the venue.
            </h2>

            <div className="tl-frame" data-m="window" style={{ "--d": "80ms" } as CSSProperties}>
              <div className="tl-bar">
                <p className="tl-tag">Sample data. Pre-launch.</p>
                <p className="d-label tl-url" aria-hidden="true">
                  signalstudio.ie/t/k7Qm2v
                </p>
              </div>
              <div
                className="tl-view"
                role="img"
                aria-label="Sample of the shared timeline page for Mara & Finn: 39 days until the wedding day, Saturday 2 October 2027, at The Orchard, Adare. 5 of 9 dates are done."
              >
                <div className="tl-fit tl-fit-page">
                  <div className="tl-host tl-host-page" aria-hidden="true" inert />
                </div>
              </div>
            </div>

            <p className="d-small tl-cap" id="timeline-cap">
              The same page, opened on a phone.
            </p>
            <div className="tl-device" role="img" aria-labelledby="timeline-cap">
              <div className="tl-fit tl-fit-phone">
                <div className="tl-host tl-host-phone" aria-hidden="true" inert />
              </div>
            </div>

            <div className="d-zone tl-zone">
              <ol className="d-ledger is-lead tl-price">
                <li className="tl-row tl-row-fig">
                  <span className="d-ledger-n tl-k">The venue pays</span>
                  <span className="tl-figline">
                    <b className="d-figure d-hang-euro tl-fig">€125</b> <span className="d-small tl-unit">a month</span>
                  </span>
                </li>
                <li className="tl-row">
                  <span className="d-ledger-n tl-k">Couples included</span>
                  <span className="d-ledger-a">up to 80</span>
                </li>
                <li className="tl-row">
                  <span className="d-ledger-n tl-k">Couples pay</span>
                  <span className="d-ledger-a">nothing</span>
                </li>
              </ol>
            </div>

            <p className="d-foot d-small" data-m="fade" style={{ "--d": "240ms" } as CSSProperties}>
              The Orchard and Mara &amp; Finn are the product’s own sample, not customers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
