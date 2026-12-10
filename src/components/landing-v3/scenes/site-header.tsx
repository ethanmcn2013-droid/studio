"use client";
/**
 * The header's ground (founder, December 2026). Hand-placed, not from the canvas port. Keep this file, and
 * its element in the page's header, when re-porting.
 *
 * Once the page moves, the header floats as an island (site-header.css), and it takes on what it floats
 * over: white glass on the white page, ink glass over an ink scene. The page's phone button at the foot of
 * the screen does the same over ink (its data-overband). One thin band at each place watches which grounds
 * pass under it; the map scene's ground changes from ink to white within its stage, so its class is
 * watched as well.
 */
import { useEffect } from "react";
import "./site-header.css";

/** Grounds that can be ink: the hero, the deck scenes' stages, the waitlist, and (for the phone button) the Venues card. */
const STAGES = ".hero-ink, .m-stage.dk, #waitlist.wl-ink";
const CARDS = ".plan-feature";

/** A stage is ink while it says so; the waitlist and the Venues card always are. */
const isInk = (el: Element) => !el.classList.contains("dk") || el.classList.contains("g-ink");

export function HeaderGround() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ss");
    if (!root || typeof IntersectionObserver === "undefined") return;
    const stages = Array.from(root.querySelectorAll(STAGES));
    const cards = Array.from(root.querySelectorAll(CARDS));
    const top = new Set<Element>();
    const foot = new Set<Element>();
    const apply = () => {
      root.toggleAttribute("data-under-ink", Array.from(top).some(isInk));
      root.toggleAttribute("data-overband", Array.from(foot).some(isInk));
    };
    const band = (set: Set<Element>, rootMargin: string) =>
      new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) set.add(e.target);
            else set.delete(e.target);
          }
          apply();
        },
        { rootMargin, threshold: 0 },
      );
    // The header's middle line (about 36px down) and the phone button's (the screen's last eighth).
    const head = band(top, "-4% 0px -95% 0px");
    const tail = band(foot, "-88% 0px 0px 0px");
    stages.forEach((s) => {
      head.observe(s);
      tail.observe(s);
    });
    cards.forEach((c) => tail.observe(c));
    const mo = new MutationObserver(apply);
    stages.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["class"] }));
    return () => {
      head.disconnect();
      tail.disconnect();
      mo.disconnect();
      root.removeAttribute("data-under-ink");
      root.removeAttribute("data-overband");
    };
  }, []);
  return null;
}
