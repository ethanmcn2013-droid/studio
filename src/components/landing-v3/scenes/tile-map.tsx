/**
 * The market entry deck's tile map (December 2026), for the weddings page: one square per Irish county
 * or UK postcode area, from reach-tiles.ts. Hand-placed, not from the canvas port. Keep this file when
 * re-porting.
 *
 * A square is <i class="d-mt"><b /></i>: the <i> is the outline, the <b> the ink, its opacity the
 * shade. Limerick is the home square, in indigo. data-lit on the map says how far it is lit: 0 Limerick
 * alone, 1 the Republic of Ireland, 2 the UK as well. The rest stay outlines. Scenes light it with
 * mapHandle: a delay per square (--w) in ripple order, then the new data-lit.
 */
import type { CSSProperties } from "react";
import { GRID, HOME, order, RAMP, REACH_TILES, shade, stage } from "./reach-tiles";
import "./tile-map.css";

const TILES = REACH_TILES.map((t) => ({ t, s: shade(t.v), st: stage(t), o: order(t) }));

/** The ripple order of the first UK square: everything before it is Ireland. */
export const FIRST_UK = REACH_TILES.filter((t) => stage(t) < 2).length;

export type Lit = 0 | 1 | 2;

export function TileMap({ className = "", label, lit = 2 }: { className?: string; label: string; lit?: Lit }) {
  return (
    <div
      className={`rc-tiles ${className}`}
      role="img"
      aria-label={label}
      data-lit={lit}
      style={{ "--cols": GRID.cols, "--rows": GRID.rows } as CSSProperties}
    >
      {TILES.map(({ t, s, st, o }) => (
        <i
          key={t.name}
          className={`d-mt${t === HOME ? " is-home" : ""}${s === 0 ? " is-z" : ""}`}
          data-s={st}
          data-o={o}
          style={{ "--x": t.x - GRID.x0, "--y": t.y - GRID.y0, "--o": RAMP[s] } as CSSProperties}
        >
          <b />
        </i>
      ))}
    </div>
  );
}

/** The shading key: Fewer, the five steps, More. */
export function MapKey({ className = "" }: { className?: string }) {
  return (
    <div className={`rc-key ${className}`} aria-hidden="true">
      <span className="d-label">Fewer</span>
      {RAMP.slice(1).map((o) => (
        <i key={o}>
          <b style={{ "--o": o } as CSSProperties} />
        </i>
      ))}
      <span className="d-label">More</span>
    </div>
  );
}

/** A built map, for script: give each square a delay in ripple order, then light it further. */
export function mapHandle(map: HTMLElement) {
  const tiles = Array.from(map.querySelectorAll<HTMLElement>(".d-mt")).map((el) => ({ el, o: Number(el.dataset.o), st: Number(el.dataset.s) }));
  /** Every square's delay before its next change: ms(order, stage) in ms, or none (null). */
  const wave = (ms: (o: number, st: number) => number | null) => {
    for (const { el, o, st } of tiles) {
      const w = ms(o, st);
      if (w === null) el.style.removeProperty("--w");
      else el.style.setProperty("--w", `${Math.max(0, Math.round(w))}ms`);
    }
  };
  return {
    el: map,
    wave,
    calm: () => wave(() => null),
    lit: (n: Lit) => map.setAttribute("data-lit", String(n)),
  };
}
