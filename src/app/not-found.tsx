import type { Metadata } from "next";
import { HomeButton, SystemPage } from "@/components/landing/system-page";

/* A missing page used to carry the home page's title, canonical and share
   text. It names itself and stays out of the index. */
export const metadata: Metadata = {
  title: "Page not found · Signal Studio",
  description: "This page is not here. Start again from the Signal Studio home page.",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

/**
 * 404. The landing page's mark, one heading, one sentence and the way home.
 * It links nowhere else: while the site is the landing page only, every other
 * address redirects to it.
 */
export default function NotFound() {
  return (
    <SystemPage title="This page is not here" lede="The link may be old, or the page may have moved.">
      <div className="sx-actions">
        <HomeButton />
      </div>
    </SystemPage>
  );
}
