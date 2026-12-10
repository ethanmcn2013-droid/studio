"use client";
/**
 * The hero's signal: the share card's rings and indigo disc, in motion (founder, December 2026). Hand-
 * placed, not from the canvas port. Keep this file, hero-signal.css and the .hero-ink wrapper in the
 * page's hero when re-porting.
 *
 * As the page opens the disc lands and its three rings are drawn around it, one after another, from the
 * disc outwards. Then, every few seconds, a soft wave leaves the disc and fades past the rings. The wave
 * runs only while the hero is on screen; reduced motion shows the card as it is, still. The whole of it
 * is a picture, hidden from assistive technology.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import "./hero-signal.css";

/** The card's rings, by radius in its own units (the disc's is 74). Each is drawn along its length (--c). */
const RINGS = [180, 310, 450] as const;

export function HeroSignal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // The wave waits for the hero to be on screen, and stops when it leaves.
    const io = new IntersectionObserver((es) => {
      for (const e of es) el.toggleAttribute("data-run", e.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="hs" aria-hidden="true">
      <div className="hs-at">
        <svg className="hs-rings" viewBox="-460 -460 920 920" focusable="false">
          {RINGS.map((r, i) => (
            <circle key={r} className={`hs-ring hs-ring-${i + 1}`} r={r} style={{ "--c": (2 * Math.PI * r).toFixed(1) } as CSSProperties} />
          ))}
        </svg>
        <i className="hs-wave" />
        <i className="hs-disc" />
      </div>
    </div>
  );
}
