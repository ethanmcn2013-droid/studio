import type { Metadata } from "next";
import { HomeButton, SystemPage } from "@/components/landing/system-page";
import { LandingOnlyFooter } from "@/components/legal/landing-only-footer";

/* A missing page used to carry the home page's title, canonical and share
   text. It names itself and stays out of the index. */
export const metadata: Metadata = {
  title: "Page not found · Signal Studio",
  description: "This page is not here. Start again from the Signal Studio home page.",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

/**
 * 404. One heading, one sentence and the way home, between the layout's
 * short header and the landing-only footer. While the site is the landing
 * page only, those are the only addresses worth offering.
 */
export default function NotFound() {
  return (
    <>
      <SystemPage title="This page is not here" lede="The link may be old, or the page may have moved.">
        <div className="sx-actions">
          <HomeButton />
        </div>
      </SystemPage>
      <LandingOnlyFooter />
    </>
  );
}
