"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { evaluateFilm } from "@/lib/dot/clips";
import { DotPlayer } from "@/lib/dot/player";
import { paintContents, renderContents, type RenderOptions } from "@/lib/dot/render";
import { EffectBoundary } from "./effect-boundary";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FILM_SPEED = 1.4;
const ARTWORK: RenderOptions = { stage: "transparent", effects: true };
const POSTER = { __html: renderContents(evaluateFilm(0), ARTWORK) };

function subscribeToMotionPreference(onChange: () => void) {
  try {
    const preference = window.matchMedia(MOTION_QUERY);
    // Safari before 14 has the query but not addEventListener on it.
    if (typeof preference.addEventListener !== "function") return () => {};
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  } catch {
    return () => {};
  }
}

/* A browser that cannot answer is treated as asking for stillness. */
function prefersReducedMotion() {
  try {
    return window.matchMedia(MOTION_QUERY).matches;
  } catch {
    return true;
  }
}

function staticServerSnapshot() {
  return true;
}

/* The film needs an observer to stop it off screen, an observer to size its
   canvas, and a canvas to paint on. A browser missing any of them keeps the
   first frame. Asked once; the answer cannot change while the page is open. */
let filmSupport: boolean | null = null;

function canPlayFilm() {
  if (filmSupport === null) {
    try {
      filmSupport =
        typeof IntersectionObserver === "function" &&
        typeof ResizeObserver === "function" &&
        typeof requestAnimationFrame === "function" &&
        document.createElement("canvas").getContext("2d") !== null;
    } catch {
      filmSupport = false;
    }
  }
  return filmSupport;
}

function subscribeToNothing() {
  return () => {};
}

function neverOnServer() {
  return false;
}

/* The artwork's box, in its own units: the SVG's viewBox and the canvas's frame. */
const BOX = { x: -70, y: -80, w: 140, h: 150 };

/**
 * The complete Dot Studio v2 film. One visible-only clock preserves the
 * authored sequence and pause position.
 *
 * The first frame is the film's own SVG, in the server's markup, and it is
 * all that reduced motion ever shows. The film itself is painted on a canvas
 * laid over it, from the same poses and the same paths (paintContents). It
 * used to replace the SVG's contents every frame, which had the browser
 * style and lay the page out sixty times a second while the footer was on
 * screen: about a quarter of the main thread. Painting a canvas does
 * neither. The clock still stops when the mascot is off screen, when the tab
 * is hidden and when it is paused.
 *
 * Dot is decoration, so nothing here may take the page down. Where the film
 * cannot run, or stops with an error, the first frame stays and the button
 * stops offering to play it.
 */
function FooterDotFilm() {
  const stageRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<DotPlayer | null>(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    staticServerSnapshot,
  );
  const supported = useSyncExternalStore(subscribeToNothing, canPlayFilm, neverOnServer);
  const still = reducedMotion || !supported || failed;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    if (still) {
      // The first frame is the picture again, with nothing painted over it.
      delete stage.dataset.painted;
      stage.dataset.running = "false";
      return;
    }
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;
    const pen = ctx;
    const player = (playerRef.current ??= new DotPlayer());
    player.clip = "film";
    player.speed = FILM_SPEED;
    player.loop = true;
    player.setReduced(false);
    player.playing = !paused;
    let intersecting = false;
    let frame: number | null = null;
    let lastTime: number | null = null;
    let width = 0;
    let height = 0;
    let stopped = false;
    const undo: (() => void)[] = [];
    const stop = () => {
      stopped = true;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      while (undo.length) {
        try {
          undo.pop()?.();
        } catch {
          /* a failed disconnect leaves nothing worth reporting */
        }
      }
    };
    /* Any error while the film runs ends the film, quietly, on its first frame. */
    const guarded = <A extends unknown[]>(run: (...args: A) => void) => (...args: A) => {
      if (stopped) return;
      try {
        run(...args);
      } catch {
        stop();
        setFailed(true);
      }
    };
    const draw = () => {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, width, height);
      // The same fit as the SVG: the whole box, centred, never stretched.
      const scale = Math.min(width / BOX.w, height / BOX.h);
      pen.setTransform(scale, 0, 0, scale, (width - BOX.w * scale) / 2 - BOX.x * scale, (height - BOX.h * scale) / 2 - BOX.y * scale);
      paintContents(pen, player.pose(), ARTWORK);
    };
    /* The canvas takes the button's size and the screen's density once, and again only
       when the button's size changes: never inside a frame. */
    const fit = guarded(() => {
      const box = stage.getBoundingClientRect();
      const density = Math.min(3, window.devicePixelRatio || 1);
      width = Math.max(1, Math.round(box.width * density));
      height = Math.max(1, Math.round(box.height * density));
      canvas.width = width;
      canvas.height = height;
      draw();
    });
    const animate = guarded((now: number) => {
      frame = null;
      if (!player.needsFrame) return;
      if (lastTime !== null) player.tick((now - lastTime) / 1000);
      lastTime = now;
      draw();
      frame = requestAnimationFrame(animate);
    });
    const updatePlayback = guarded(() => {
      player.visible = intersecting && !document.hidden;
      stage.dataset.running = String(player.needsFrame);
      stage.dataset.filmTime = player.time.toFixed(3);
      if (player.needsFrame && frame === null) {
        lastTime = null;
        frame = requestAnimationFrame(animate);
      } else if (!player.needsFrame) {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastTime = null;
      }
    });
    guarded(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          intersecting = entry?.isIntersecting ?? false;
          updatePlayback();
        },
        { threshold: 0.25 },
      );
      undo.push(() => observer.disconnect());
      observer.observe(stage);
      const resize = new ResizeObserver(() => fit());
      undo.push(() => resize.disconnect());
      resize.observe(stage);
      document.addEventListener("visibilitychange", updatePlayback);
      undo.push(() => document.removeEventListener("visibilitychange", updatePlayback));
      fit();
      // From here the canvas is the picture and the SVG under it steps back.
      if (!stopped) stage.dataset.painted = "true";
      updatePlayback();
    })();

    return () => {
      stop();
      player.visible = false;
      stage.dataset.running = "false";
      stage.dataset.filmTime = player.time.toFixed(3);
    };
  }, [paused, still]);

  const label = still
    ? "Dot, the Signal Studio mascot"
    : paused
      ? "Play Dot animation"
      : "Pause Dot animation";

  return (
    <button
      ref={stageRef}
      type="button"
      className="footer-dot"
      data-running="false"
      data-film-time="0"
      data-playback-rate={FILM_SPEED}
      aria-label={label}
      title={label}
      disabled={still}
      onClick={() => setPaused((value) => !value)}
    >
      <svg
        viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`}
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={POSTER}
      />
      <canvas ref={canvasRef} aria-hidden="true" />
    </button>
  );
}

/** Dot in the footer. If the film cannot even be drawn, the footer goes on without it. */
export function FooterDot() {
  return (
    <EffectBoundary fallback={null}>
      <FooterDotFilm />
    </EffectBoundary>
  );
}
