"use client";
/**
 * Pick the plan that fits, entering on the decks' rules. Hand-placed, not from the canvas port. Keep this
 * file, and its element after the #pricing section, when re-porting.
 *
 * The section's markup is the generated page's. Its parts carry data-m: the heading and its line land as
 * words (rise 12px), each card as a window (rise 24px, 80ms apart) and its rows one by one, 40ms apart,
 * as the funding deck's price rows do. The kit plays the entrance once, as the section comes into view;
 * reduced motion and ?rest show it in place. This replaces the canvas port's own card entrance.
 */
import { useEffect, useLayoutEffect } from "react";
import { useScene } from "../motion/scene";
import "./pricing.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function PricingEnter({ id = "pricing" }: { id?: string }) {
  const { ref } = useScene<HTMLElement>({});
  // The section is rendered by the generated page: point the scene at it before the kit's effect runs.
  useIsoLayoutEffect(() => {
    ref.current = document.getElementById(id);
  }, [id, ref]);
  return null;
}
