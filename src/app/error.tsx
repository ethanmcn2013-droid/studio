"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  HomeButton,
  PlainFooter,
  SystemPage,
} from "@/components/landing/system-page";

const ERROR_TITLE = "This page did not load · Signal Studio";
let titleBefore: string | null = null;
let screensUp = 0;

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
  /* The layout shows no header on the home page (src/components/legal/site-header.tsx),
     so there the page names itself. */
  const pathname = usePathname();
  const bare = pathname === "/" || !!pathname?.startsWith("/hq");

  useEffect(() => {
    console.error("[studio-error]", error);
  }, [error]);

  /* An error screen cannot export metadata, so the tab would keep the failed
     page's title. It names itself while it is up and hands the title back.
     The layout's own title can be written again by React after this runs, so
     the head is watched while the screen is up (a few times at most). React
     can also mount a second copy before the first unmounts, so the title is
     handed back only when the last copy goes. */
  useEffect(() => {
    if (document.title !== ERROR_TITLE) titleBefore = document.title;
    document.title = ERROR_TITLE;
    screensUp += 1;
    let reclaims = 0;
    let watch: MutationObserver | null = null;
    try {
      watch = new MutationObserver(() => {
        if (document.title !== ERROR_TITLE && reclaims < 5) {
          reclaims += 1;
          document.title = ERROR_TITLE;
        }
      });
      watch.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    } catch {
      watch = null;
    }
    return () => {
      watch?.disconnect();
      screensUp -= 1;
      if (
        screensUp === 0 &&
        document.title === ERROR_TITLE &&
        titleBefore !== null
      ) {
        document.title = titleBefore;
      }
    };
  }, []);

  return (
    <>
      <SystemPage
        title="This page did not load"
        lede="Try again, or go back to the home page."
        mark={bare}
      >
        <div className="sx-actions">
          <HomeButton />
          <button
            type="button"
            className="sx-btn sx-btn-line"
            onClick={() => (retry ?? reset)()}
          >
            Try again
          </button>
        </div>
        <p className="sx-contact">
          Or write to{" "}
          <a href="mailto:hello@signalstudio.ie">hello@signalstudio.ie</a>.
        </p>
        {error.digest ? (
          <p className="sx-ref">Reference {error.digest}</p>
        ) : null}
      </SystemPage>
      <PlainFooter />
    </>
  );
}
