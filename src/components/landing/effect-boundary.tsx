"use client";

import { Component, type ReactNode } from "react";

type Props = {
  /** What stands in when the children throw: static markup, or nothing. */
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * A fence around one decorative or sample part of the landing page.
 *
 * The satin behind the working sample, the tile wave and Dot's film are
 * extras. Without this, an error in any of them (a browser without WebGL or
 * the observers they use, a graphics context lost mid-frame) travels up to
 * the route's error screen and takes the headline and the waitlist form with
 * it. Here the failed part is swapped for its fallback and the rest of the
 * page never notices.
 *
 * Keep the fallback plain: it must not be able to throw. Where it is real
 * markup, wrap this in a second boundary whose fallback is `null`.
 */
export class EffectBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
