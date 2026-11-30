"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { LANDING_ONLY } from "@/lib/landing-only";
import { LandingOnlyHeader } from "./landing-only-header";

/**
 * The shared header, chosen by address in the root layout.
 *
 * The estate nav (components/layout/site-nav.tsx) carries the motion library
 * for its phone menu. It used to be imported by the root layout, so its code
 * went to every visitor of every page, including the landing page, where it
 * renders nothing. It is now a separate chunk that a browser asks for only
 * on a page that shows it.
 *
 *   - The landing page and HQ carry their own chrome: nothing here.
 *   - While the launch boundary is up (src/lib/landing-only.ts), the pages
 *     that still take a shared header (the privacy notice, the terms, a page
 *     that is not found) get the short one. The estate nav's links only
 *     redirect, so it is never rendered and never fetched.
 *   - With the boundary down, the estate nav renders on the server as before
 *     and its chunk loads with the page. It still decides for itself where
 *     else it steps aside.
 */
const EstateNav = dynamic(() =>
  import("@/components/layout/site-nav").then((mod) => mod.SiteNav),
);

export function SiteHeader() {
  const pathname = usePathname();

  if (pathname === "/" || pathname?.startsWith("/hq")) return null;
  if (LANDING_ONLY) return <LandingOnlyHeader />;
  return <EstateNav />;
}
