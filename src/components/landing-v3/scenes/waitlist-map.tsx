"use client";
/**
 * Join the waitlist, as the market entry deck's close (slide 10, December 2026): the words and the form
 * on the left, the map on the right. Hand-placed, not from the canvas port. Keep this file, and its
 * element in the #waitlist grid, when re-porting.
 *
 * The form is the generated page's own, unchanged: the early-typing boot script, the server action, the
 * offline and slow messages and the privacy line all stay as they are. This is the map, and the section's
 * ink (waitlist.css). As the map comes into view it lights from Limerick outwards:
 *
 *   0 to 700ms   Limerick alone
 *   from 700ms   the Republic of Ireland, 4ms a county
 *   from 1200ms  the UK, 4ms an area
 *
 * Reduced motion and ?rest show it lit. When someone joins, the confirmation's line draws in (CSS).
 */
import { useRef } from "react";
import type { Ctx } from "../motion/clock";
import { useScene } from "../motion/scene";
import { FIRST_UK, MapKey, mapHandle, TileMap } from "./tile-map";
import "./waitlist.css";

const CLOSE = { ireland: 700, uk: 1200, step: 4, done: 1900 } as const;

export function WaitlistMap() {
  const handle = useRef<ReturnType<typeof mapHandle> | null>(null);
  const seen = useRef<IntersectionObserver | null>(null);
  const get = () => {
    const el = ref.current?.querySelector<HTMLElement>(".rc-tiles");
    if (!handle.current && el) handle.current = mapHandle(el);
    return handle.current;
  };
  const stop = () => {
    seen.current?.disconnect();
    seen.current = null;
  };
  const { ref } = useScene<HTMLDivElement>({
    prime() {
      stop();
      get()?.calm();
      get()?.lit(0);
    },
    enter(ctx: Ctx) {
      const m = get();
      if (!m) return;
      m.calm();
      m.lit(0);
      // The scene arrives with its top; Limerick sits halfway down. Light it once the map is well in view.
      const done = ctx.hold();
      stop();
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          stop();
          ctx.at(CLOSE.ireland, () => {
            m.wave((o, st) => (st === 1 ? (o - 1) * CLOSE.step : 0));
            m.lit(1);
          });
          ctx.at(CLOSE.uk, () => {
            m.wave((o, st) => (st === 2 ? (o - FIRST_UK) * CLOSE.step : 0));
            m.lit(2);
          });
          ctx.at(CLOSE.done, m.calm);
          done();
        },
        { threshold: 0.5 },
      );
      seen.current = io;
      io.observe(m.el);
    },
    settle() {
      stop();
      get()?.calm();
      get()?.lit(2);
    },
  });

  return (
    <div ref={ref} className="wl-side dk g-ink">
      <p className="d-label wl-cap" aria-hidden="true">
        Wedding venues by area
      </p>
      <TileMap
        className="wl-map"
        label="Map of wedding venues in Ireland and the UK, one square for each county or postcode area, every one lit, lighter where there are more. Limerick in colour."
      />
      <MapKey className="wl-key" />
    </div>
  );
}
