/**
 * The hero's messages: their words, their places in the pile and the beat's timings, from the what it is
 * deck (slide 4, chats, and the move to slide 5, product; December 2026), and the boot that lets the
 * first frame be the right one. Hand-placed, not from the canvas port. Keep this file, the script in
 * landing-page.tsx and hero-messages.tsx when re-porting.
 *
 * No React and no styles here, so the unit tests can read it.
 */

export type Kind = "in" | "out" | "call" | "mail";

/**
 * One message. bx, by and r place it in the deck's pile (768 by 300); fy is its place in the list it
 * straightens into, on a 64px pitch. `to` is the card on the sample board it becomes: each is one of
 * Mara & Finn's.
 */
export type Message = { kind: Kind; text: string; bx: number; by: number; r: number; fy: number; to: string };

export const MESSAGES: readonly Message[] = [
  { kind: "in", text: "Did anyone pay the florist?", bx: 16, by: 30, r: -3, fy: 0, to: "c8" },
  { kind: "out", text: "Who’s ringing the band about Saturday", bx: 300, by: 0, r: 2.4, fy: 64, to: "c9" },
  { kind: "in", text: "Resend the guest list, I can’t find it", bx: 10, by: 76, r: 1.8, fy: 128, to: "c12" },
  { kind: "in", text: "What time is the menu tasting?", bx: 396, by: 100, r: -2.2, fy: 192, to: "c5" },
  { kind: "out", text: "I thought you booked the bus", bx: 150, by: 150, r: -1.2, fy: 256, to: "c6" },
  { kind: "call", text: "Missed call · Mam (3)", bx: 440, by: 190, r: 3.4, fy: 320, to: "c4" },
  { kind: "mail", text: "Re: Re: Re: Final final seating plan", bx: 60, by: 236, r: -1.8, fy: 384, to: "c7" },
];

/**
 * The arrival, in ms. The first messages from others are typed (three dots where the message will
 * land, 400ms ahead, a dot every 80ms); after that nobody waits for anybody. On phones they come one
 * after another, untyped, as the deck's stacked slide has them.
 */
export const ARRIVE = {
  land: [760, 1120, 1600, 1840, 2000, 2120, 2240],
  typed: 3,
  typeLead: 400,
  dot: 80,
  stack: { first: 120, step: 120 },
  settle: 360,
} as const;

/**
 * The fold, 1200ms, as the deck's move from chats to product: the pile straightens into one list over
 * the move time (each message a little after the one above), the messages fly onto their cards, 24ms
 * apart, and each gives way to its card as it lands; the board comes up 24px under them.
 */
export const FOLD = {
  total: 1200,
  fold: 560,
  lag: 0.025,
  fly: [400, 960],
  stagger: 24,
  show: 600,
  plate: [640, 1040],
  lift: 24,
  fade: [200, 40],
} as const;

/**
 * When it plays. The messages start as soon as their place shows: 64px of it on a computer, where the
 * first of them sit at its top, and its top within the first 92% of the screen on a phone (at 80% a phone's
 * first screen ended in an empty place for them; blind review, December 2026). They fold
 * once the board's place has risen to 40% of the way down the screen, or, where the whole of it is
 * already on screen and nothing is left to scroll to, 1600ms after the last message lands.
 */
export const WAIT = { edge: 64, phone: 0.92, at: 0.4, dwell: 1600 } as const;

/** The style element the boot writes, and the page takes over (or takes away) once it is live. */
export const HERO_STYLE_ID = "hm-boot";

/*
 * Where the messages will play, the board starts out of sight (and out of its own observer, so the
 * page's cue on the late dates waits for it) and the messages' place shows. The caption's words wait
 * for the board as clear text; the caption itself is never hidden. Hidden by visibility or opacity
 * while its entrance played, it made Chromium's renderer crash later on (a phone, scrolled back up to
 * the hero, December 2026). The fold takes this one rule away, by its selector, as the board comes up.
 */
export const CAPTION_RULE = ".ss .hero .win-cap{color:transparent}";
const RULES =
  ".ss .hero .win-wrap{overflow:clip;overflow-clip-margin:48px}" +
  ".ss .hero .win{visibility:hidden;transform:translateY(200%)}" +
  CAPTION_RULE +
  ".ss .hero .hm{display:block}";

/**
 * The boot. It runs as the page is parsed, before the hero is drawn, and writes one style element into
 * the head, which React leaves alone when it hydrates. Reduced motion and ?rest skip it: the server's
 * board is the picture. If the page's script never takes it over, it takes itself away after 8 seconds.
 */
export const HERO_BOOT = `(function(){try{var r=new URLSearchParams(location.search).get("rest");if(r!==null&&r!=="0"&&r!=="false")return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var s=document.createElement("style");s.id="${HERO_STYLE_ID}";s.textContent="${RULES}";document.head.appendChild(s);setTimeout(function(){if(!s.hasAttribute("data-own")&&s.parentNode)s.parentNode.removeChild(s)},8000)}catch(e){}})();`;
