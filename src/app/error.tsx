"use client";

import { useEffect } from "react";
import { HomeButton, SystemPage } from "@/components/landing/system-page";

/**
 * Root error screen, Studio.
 *
 * Voice: calm, and it never leads with "error" or "fail". The way home is a
 * full page load, so it cannot simply re-run whatever just failed in this
 * tab; "Try again" asks the router to fetch and render the page afresh; and
 * the email address is there for when neither helps.
 */
export default function RootError({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  /** Next 16: re-fetches and re-renders the failed segment. Preferred over reset. */
  retry?: () => void;
}) {
  useEffect(() => {
    console.error("[studio-error]", error);
  }, [error]);

  /* An error screen cannot export metadata, so the tab would keep the failed
     page's title. It names itself while it is up and hands the title back. */
  useEffect(() => {
    const previous = document.title;
    document.title = "This page did not load · Signal Studio";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <SystemPage title="This page did not load" lede="Try again, or go back to the home page.">
      <div className="sx-actions">
        <HomeButton />
        <button type="button" className="sx-btn sx-btn-line" onClick={() => (retry ?? reset)()}>
          Try again
        </button>
      </div>
      <p className="sx-contact">
        Or write to <a href="mailto:hello@signalstudio.ie">hello@signalstudio.ie</a>.
      </p>
      {error.digest ? <p className="sx-ref">Reference {error.digest}</p> : null}
    </SystemPage>
  );
}
