/**
 * The sample board's working moment (founder, December 2026: "it looks a bit stale… add some motion,
 * so it feels alive", then "more movement in the board" once the deck's messages fold into it). Hand-placed,
 * not from the canvas port: keep this file, board-life.css, the c13, c14 and c15 cards (each the place a
 * moving card lands) and the life beats in landing-v3.tsx when re-porting.
 *
 * Once the board is at rest and well in view, the team on it does ordinary things, one after another, on the
 * board's own cards, and the work moves along the board one column at a time: a step of the menu tasting is
 * ticked off; the winter menu is signed off, which leaves room in To check; Mara replies and the seating plan
 * goes to To check, which leaves room in Waiting; the tonic and olives are ordered and go to Waiting, which
 * leaves room in In progress; and the welcome sign is picked up from To do. Each card lands where the one before
 * left room, so no column is ever over full. Then the board is the reader's: the late dates light and the first
 * card asks to be ticked. It plays once, never on scroll, and stops for good the moment the reader presses or
 * focuses anything on the board. Reduced motion and ?rest show the board as the server sent it.
 */

/** When each beat starts, in ms after the board is at rest and in view; ?slow stretches them. */
export const LIFE = {
  /** The tasting's next step is ticked: its first face pulses, a dot fills, 2/5 becomes 3/5. */
  step: 500,
  /** The winter menu is signed off: its face pulses, the circle fills and the done count takes it. */
  done: 1500,
  /** Mara replies: the line under the seating plan changes, and its card is outlined once. */
  reply: 2700,
  /** The seating plan is picked up and set down at the top of To check. */
  move: 3700,
  /** The tonic and olives are ordered: its face pulses, and it goes to Waiting, on the wine merchant. */
  wait: 5000,
  /** The welcome sign is picked up: its face pulses, and it goes to In progress. */
  pick: 6600,
  /** From a face's pulse to its card leaving the column. */
  lift: 260,
  /** How long a card is in the air. */
  glide: 1050,
  /** Once down, the card itself fades in under its copy (the card's own 140ms wait and 220ms change), then the copy goes. */
  settle: 380,
  /** Then the board is the reader's: the late dates light and the first card invites a tick. */
  cue: 9100,
} as const;

/** The cards the beats act on in place (ids from CARDS in landing-v3.tsx). */
export const LIFE_CARDS = {
  step: "c5",
  reply: "c7",
  done: "c10",
} as const;

/**
 * The cards that move, each from its own place to the place that waits for it (empty and closed until it
 * lands), and the columns they leave and join. Each is the board's state of the same name: 0 where it was,
 * 1 in the air (its old place closing and its new one opening), 2 landed.
 */
export const CARRIES = {
  moved: { from: "c7", to: "c13", cols: [2, 3] },
  waited: { from: "c4", to: "c15", cols: [1, 2] },
  picked: { from: "c2", to: "c14", cols: [0, 1] },
} as const;
export type Carry = keyof typeof CARRIES;

/** The tasting's steps: done before the beat, and in all. */
export const STEPS = { from: 2, of: 5 } as const;

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IO = "cubic-bezier(0.77, 0, 0.175, 1)";

/**
 * Carries a copy of `card` from where it is to where `to` is, inside `host` (the board's window, which
 * may be scaled as a whole: the copy is placed in its unscaled pixels). Picked up, carried, set down.
 * Resolves when it lands; the caller shows the real card and then calls the returned `drop`.
 */
export function glide(card: HTMLElement, to: HTMLElement, host: HTMLElement, ms: number) {
  const k = host.getBoundingClientRect().width / host.offsetWidth || 1;
  const h = host.getBoundingClientRect();
  const a = card.getBoundingClientRect();
  const ghost = card.cloneNode(true) as HTMLElement;
  // Only the card as it looks now: none of the one-off outlines or invitations it was wearing.
  ghost.classList.remove("bl-heard", "cue", "is-lifted");
  ghost.classList.add("bl-ghost");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  for (const el of Array.from(ghost.querySelectorAll("[tabindex], button"))) el.setAttribute("tabindex", "-1");
  Object.assign(ghost.style, {
    left: `${(a.left - h.left) / k}px`,
    top: `${(a.top - h.top) / k}px`,
    width: `${a.width / k}px`,
  });
  host.appendChild(ghost);
  const drop = () => ghost.remove();
  return {
    drop,
    /** Starts the flight once the landing place has been laid out. */
    fly(): Promise<void> {
      const b = to.getBoundingClientRect();
      const dx = (b.left - a.left) / k;
      const dy = (b.top - a.top) / k;
      const rest = "0 1px 2px rgba(17,17,20,.08)";
      const up = "0 2px 4px rgba(17,17,20,.08), 0 22px 44px -14px rgba(17,17,20,.42)";
      const an = ghost.animate(
        [
          { transform: "translate(0,0) rotate(0deg) scale(1)", boxShadow: rest, easing: EASE_OUT, offset: 0 },
          { transform: "translate(0,-8px) rotate(-1.6deg) scale(1.045)", boxShadow: up, easing: EASE_IO, offset: 0.2 },
          { transform: `translate(${dx}px,${dy - 8}px) rotate(1.2deg) scale(1.045)`, boxShadow: up, easing: EASE_OUT, offset: 0.8 },
          { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(1)`, boxShadow: rest, offset: 1 },
        ],
        { duration: ms, fill: "forwards" },
      );
      return an.finished.then(
        () => undefined,
        () => undefined,
      );
    },
  };
}
