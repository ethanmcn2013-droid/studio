/**
 * The styles for the two pages a visitor meets when something goes wrong:
 * page not found (src/app/not-found.tsx) and the route error screen
 * (src/app/error.tsx).
 *
 * They are a string, set inline by SystemPage, and not a .css file, for two
 * reasons. A stylesheet imported by the root error screen is preloaded on
 * every page of the site and never used there, which costs each visitor a
 * request and puts a warning in the browser console. And the error screen may
 * be showing because the network or the landing page failed, so it should not
 * need to fetch anything more to look right.
 *
 * Nothing here depends on the landing page's stylesheet: that palette only
 * exists inside .ss. The handful of landing colours these pages use are
 * restated below, dark first and light where the device asks for it.
 */
export const SYSTEM_PAGE_CSS = `
.sx {
  /* landing-v3.css, .ss.dark: --bg, --surface, --ink, --ink-2, --ink-3,
     --line-2, --accent, --btn, --btn-fg, --btn-hover, --dot; the mark's indigo. */
  --sx-bg: rgb(11, 11, 14);
  --sx-surface: rgb(22, 22, 27);
  --sx-ink: rgb(241, 241, 244);
  --sx-ink-2: rgb(179, 179, 189);
  --sx-ink-3: rgb(143, 143, 154);
  --sx-line: rgb(52, 52, 61);
  --sx-accent: rgb(142, 134, 255);
  --sx-mark: rgb(139, 135, 248);
  --sx-btn: rgb(241, 241, 244);
  --sx-btn-ink: rgb(11, 11, 14);
  --sx-btn-hover: rgb(217, 217, 224);
  --sx-line-hover: rgb(30, 30, 37);
  --sx-dot: rgb(36, 36, 44);
  --sx-ease: cubic-bezier(0.23, 1, 0.32, 1);

  position: relative;
  isolation: isolate;
  flex: 1 0 auto;
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: var(--sx-bg);
  color: var(--sx-ink);
  font-family: var(--font-geist-sans), "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 16px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

@media (prefers-color-scheme: light) {
  .sx {
    /* landing-v3.css, .ss: the same tokens in the light theme. */
    --sx-bg: rgb(250, 250, 247);
    --sx-surface: rgb(255, 255, 255);
    --sx-ink: rgb(17, 17, 20);
    --sx-ink-2: rgb(74, 74, 82);
    --sx-ink-3: rgb(106, 106, 114);
    --sx-line: rgb(215, 214, 208);
    --sx-accent: rgb(79, 70, 229);
    --sx-mark: rgb(104, 96, 255);
    --sx-btn: rgb(17, 17, 20);
    --sx-btn-ink: rgb(255, 255, 255);
    --sx-btn-hover: rgb(42, 42, 49);
    --sx-line-hover: rgb(241, 240, 236);
    --sx-dot: rgb(214, 213, 207);
  }
}

/* The root layout paints every document white and light, and puts the retired
   marketing header above each page that is not the landing page. On these two
   pages the document takes the page's own floor, so the scrollbar, the
   overscroll area and the browser's own controls match, and that header steps
   aside: every link in it only leads back to the home page. */
html:has(.sx) { background: rgb(11, 11, 14); color-scheme: dark; }
html:has(.sx) body { background: transparent; }
body:has(.sx) > .site-nav { display: none; }
@media (prefers-color-scheme: light) {
  html:has(.sx) { background: rgb(250, 250, 247); color-scheme: light; }
}

.sx *, .sx *::before, .sx *::after { box-sizing: border-box; }
.sx :where(h1, p) { margin: 0; }
.sx :where(a) { color: inherit; text-decoration: none; }
.sx :focus-visible { outline: 2px solid var(--sx-accent); outline-offset: 3px; }
/* The skip link lands here; the page itself needs no ring. */
.sx-main:focus { outline: none; }

/* The landing hero's dotted field, clear where the words sit. */
.sx-dots {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background-image: radial-gradient(var(--sx-dot) 1.1px, transparent 1.2px);
  background-size: 18px 18px;
  -webkit-mask-image: radial-gradient(ellipse 52% 46% at 50% 46%, transparent 38%, black 86%);
  mask-image: radial-gradient(ellipse 52% 46% at 50% 46%, transparent 38%, black 86%);
}

.sx-wrap { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 24px; }

/* The header is the landing page's: the ring-and-dot mark and the name, at the same height. */
.sx-top .sx-wrap { display: flex; align-items: center; height: 72px; }
.sx-mark {
  display: inline-flex; align-items: center; gap: 9px; min-height: 44px; border-radius: 6px;
  font-size: 18px; font-weight: 600; letter-spacing: -0.02em; white-space: nowrap;
}
.sx-mark svg { width: 20px; height: 20px; flex: none; color: var(--sx-mark); }

.sx-main { display: grid; align-items: center; padding: 32px 0 clamp(88px, 18vh, 220px); }
.sx-body { display: flex; flex-direction: column; align-items: center; text-align: center; }
.sx-title {
  font-size: clamp(40px, 5.6vw, 76px); font-weight: 600; line-height: 1; letter-spacing: -0.04em;
  text-wrap: balance; max-width: 16ch;
}
/* The full stop takes the accent, as it does on the landing page's headline. */
.sx-title em { font-style: normal; color: var(--sx-accent); }
.sx-lede { margin-top: 20px; max-width: 38ch; font-size: 18px; color: var(--sx-ink-2); text-wrap: balance; }

.sx-actions { margin-top: 32px; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.sx-btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 48px; padding: 0 20px; border: 1px solid transparent; border-radius: 10px;
  font: inherit; font-size: 15px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer;
  transition: background 140ms var(--sx-ease), border-color 140ms var(--sx-ease), transform 140ms var(--sx-ease);
}
.sx-btn:active { transform: scale(0.98); }
.sx-btn-solid { background: var(--sx-btn); color: var(--sx-btn-ink); }
.sx-btn-solid:hover { background: var(--sx-btn-hover); }
.sx-btn-line { background: var(--sx-surface); border-color: var(--sx-line); color: var(--sx-ink); }
.sx-btn-line:hover { background: var(--sx-line-hover); }

.sx-contact { margin-top: 20px; font-size: 15px; color: var(--sx-ink-3); }
/* The address is a full touch target tall, and underlined so it reads as a link without colour. */
.sx-contact a {
  display: inline-flex; align-items: center; min-height: 44px; border-radius: 4px;
  color: var(--sx-ink-2); text-decoration: underline; text-decoration-color: var(--sx-line); text-underline-offset: 4px;
  transition: color 140ms var(--sx-ease), text-decoration-color 140ms var(--sx-ease);
}
.sx-contact a:hover { color: var(--sx-ink); text-decoration-color: currentColor; }
.sx-ref {
  margin-top: 4px; color: var(--sx-ink-3); font-size: 12px; letter-spacing: 0.01em;
  font-family: var(--font-geist-mono), "Geist Mono", ui-monospace, monospace; overflow-wrap: anywhere;
}

@media (max-width: 760px) {
  .sx-top .sx-wrap { height: 64px; }
  .sx-main { padding-top: 24px; }
  .sx-lede { margin-top: 16px; }
}
@media (max-width: 480px) {
  .sx-actions { flex-direction: column; align-self: stretch; gap: 10px; }
  .sx-btn { width: 100%; min-height: 52px; font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .sx-btn, .sx-contact a { transition: none; }
  .sx-btn:active { transform: none; }
}
`;
