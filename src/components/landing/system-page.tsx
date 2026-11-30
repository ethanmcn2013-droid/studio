import type { ReactNode } from "react";
import { SYSTEM_PAGE_CSS } from "./system-page-styles";

/**
 * The frame for the two pages a visitor meets when something goes wrong: page
 * not found and the route error screen. The landing page's header mark, one
 * heading, one sentence, then whatever actions the page passes in.
 *
 * It is plain markup carrying its own styles, so it reads without any script
 * and does not depend on the landing page having loaded. The mark is an
 * ordinary link, not a client-side one, on purpose: from the error screen a
 * full page load is the surest way back to a working home page.
 */
export function SystemPage({
  title,
  lede,
  children,
}: {
  /** The heading, without its full stop: the frame sets that in the accent. */
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div className="sx">
      <style dangerouslySetInnerHTML={{ __html: SYSTEM_PAGE_CSS }} />
      <div className="sx-dots" aria-hidden="true" />
      <header className="sx-top">
        <div className="sx-wrap">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load, see above */}
          <a className="sx-mark" href="/" aria-label="Signal Studio, home">
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="8" cy="8" r="2.87" fill="currentColor" />
            </svg>
            Signal Studio
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="sx-main" aria-labelledby="sx-title">
        <div className="sx-wrap sx-body">
          <h1 className="sx-title" id="sx-title">
            {title}
            <em>.</em>
          </h1>
          <p className="sx-lede">{lede}</p>
          {children}
        </div>
      </main>
    </div>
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
