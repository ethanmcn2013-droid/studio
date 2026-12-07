/**
 * The decks' Signal Timeline sample component, for the weddings scenes. Hand-placed, not from the canvas
 * port. Keep this file when re-porting.
 *
 * The component (public/landing/timeline/, copied verbatim from the funding request deck, but for its words:
 * it says dates where the deck says milestones, a word BRAND.md keeps off every surface) is loaded once,
 * only when a scene that shows it comes near, and never before the hero's entrance. It is a protected object with its own tokens, so each mount
 * goes in a shadow root with the component's own sheet: none of the page's rules reach it and it looks
 * exactly as it does on the decks. (Its @font-face is also loaded on the document, where the browser
 * looks for fonts.)
 */

export type Timeline = {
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

/** Which page, which phone: the funding deck's choice (Master 4, dark, a returning visit, the redesigned phone). */
const SHOW = { design: "m4", moment: "back", phone: "redesign", theme: "dark" } as const;

let loading: Promise<TimelineApi> | null = null;

/**
 * Never with the page's own first second: the component (263 KB of script, a sheet and a font) waits for
 * the hero to finish rising (the page's data-ready, or 4 seconds at most) and then for a quiet moment.
 * Loaded with the page on a phone, it held up the main thread by about a quarter of a second.
 */
function afterEntrance(): Promise<void> {
  return new Promise((resolve) => {
    const quiet = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout: 1200 });
      else window.setTimeout(resolve, 200);
    };
    const root = document.querySelector(".ss");
    if (!root || root.hasAttribute("data-ready")) return quiet();
    let cap = 0;
    const mo = new MutationObserver(() => {
      if (!root.hasAttribute("data-ready")) return;
      mo.disconnect();
      window.clearTimeout(cap);
      quiet();
    });
    cap = window.setTimeout(() => {
      mo.disconnect();
      quiet();
    }, 4000);
    mo.observe(root, { attributes: true, attributeFilter: ["data-ready"] });
  });
}

export function loadTimeline(): Promise<TimelineApi> {
  const w = window as unknown as { SignalTimeline?: TimelineApi };
  if (w.SignalTimeline) return Promise.resolve(w.SignalTimeline);
  if (loading) return loading;
  loading = afterEntrance().then(() => new Promise<TimelineApi>((resolve, reject) => {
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
  }));
  return loading;
}

/**
 * Mount one view of the sample in host's shadow root, settled (animate: false). Resolves once it is
 * built, or with null if it could not be (the scene then shows its frame without the sample).
 */
export async function mountTimeline(host: HTMLElement, view: "stage" | "phone"): Promise<Timeline | null> {
  try {
    const api = await loadTimeline();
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
    if (!host.isConnected) return null;
    const t = api.mount(box, { ...SHOW, view, animate: false, fit: "none" });
    await t.ready;
    return t;
  } catch (e) {
    console.error(`timeline: the ${view} did not mount`, e);
    return null;
  }
}
