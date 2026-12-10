import type { ReactNode } from "react";
import { RingDotMark } from "@/components/brand/ring-dot-mark";
import { SYSTEM_PAGE_CSS } from "./system-page-styles";

/**
 * The body of the two pages a visitor meets when something goes wrong: page
 * not found and the route error screen. One heading, one sentence, then
 * whatever actions the page passes in.
 *
 * It sits inside the root layout's chrome: the short landing-only header
 * (src/components/legal/site-header.tsx) above it on every address but the
 * home page, and the page's own footer below. Its styles also take that
 * chrome into the device's theme, so header, body and footer read as one page.
 *
 * It is plain markup carrying its own styles, so it reads without any script
 * and does not depend on the landing page having loaded. Links are ordinary
 * anchors, not client-side ones, on purpose: from the error screen a full page
 * load is the surest way back to a working home page.
 */
export function SystemPage({
  title,
  lede,
  mark = false,
  children,
}: {
  /** The heading, without its full stop: the frame sets that in the accent. */
  title: string;
  lede: string;
  /** Show the name and mark above the heading, for where the layout shows no header (the home page). */
  mark?: boolean;
  children: ReactNode;
}) {
  return (
    <main id="main" tabIndex={-1} className="sx" aria-labelledby="sx-title">
      <style dangerouslySetInnerHTML={{ __html: SYSTEM_PAGE_CSS }} />
      <div className="sx-dots" aria-hidden="true" />
      <div className="sx-wrap sx-body">
        {mark ? (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, see above
          <a className="sx-mark" href="/" aria-label="Signal Studio home">
            <RingDotMark size={20} />
            Signal Studio
          </a>
        ) : null}
        <h1 className="sx-title" id="sx-title">
          {title}
          <em>.</em>
        </h1>
        <p className="sx-lede">{lede}</p>
        {children}
      </div>
    </main>
  );
}

/** The way home, as a full page load. Primary on both pages. */
export function HomeButton() {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, see SystemPage
    <a className="sx-btn sx-btn-solid" href="/">
      Back to the home page
    </a>
  );
}

/**
 * The error screen's footer: the landing-only footer's content as plain
 * literals (src/components/legal/landing-only-footer.tsx). The error screen is
 * a client component and must not lean on anything that could itself fail, so
 * it carries its own copy. Keep the two in step.
 */
export function PlainFooter() {
  return (
    <footer className="sx-foot">
      <div className="sx-wrap">
        <nav aria-label="Footer">
          <ul>
            <li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, see SystemPage */}
              <a href="/">Home</a>
            </li>
            <li>
              <a href="/privacy">Privacy</a>
            </li>
            <li>
              <a href="/terms">Terms</a>
            </li>
            <li>
              <a href="mailto:hello@signalstudio.ie">hello@signalstudio.ie</a>
            </li>
          </ul>
        </nav>
        <p>
          &copy; {new Date().getFullYear()} Signal Studio Limited. Registered in Ireland,{" "}
          <span>CRO 823488</span>.
        </p>
      </div>
    </footer>
  );
}
