/**
 * The hero's messages: their words, their looks, their places in the pile and the beat's timings, from the what
 * it is deck (slide 4, chats, and the move to slide 5, product), as the deck was updated on 7 and 8 December 2026
 * (collateral, design/what-is-signal-deck, master/src/slides/04-chats). Hand-placed, not from the canvas port.
 * Keep this file, the script in landing-page.tsx and hero-messages.tsx when re-porting.
 *
 * No React and no styles here, so the unit tests can read it.
 */

/**
 * The three places messages really arrive, each with one toned-down cue and no app's name or marks: a phone's own
 * messages ("im": sent in a blue bubble, received in a grey one), a group chat ("wa": a pale green card, the
 * sender's name, a time and two ticks) and email ("mail": a white card, an envelope, the subject in bold and who
 * sent it). A missed call is a white card too ("call").
 */
export type Look = "im" | "wa" | "mail" | "call";

/**
 * One message. bx, by and r place it in the deck's pile (808 by 500); fy is its place in the list it straightens
 * into, on a 64px pitch. `to` is the card on the sample board it becomes: each is one of Mara & Finn's. The five
 * without one arrive last, faster, to show how it piles up, and give way as the pile folds: seven make the list.
 */
export type Message = {
  look: Look;
  out?: boolean;
  text: string;
  /** a group chat's sender */
  who?: string;
  /** a group chat's time, or an email's sender and time */
  meta?: string;
  /** what shows under the last message you sent */
  seen?: string;
  bx: number;
  by: number;
  r: number;
  fy: number;
  to?: string;
};

export const MESSAGES: readonly Message[] = [
  { look: "wa", who: "Aoife", meta: "14:02", text: "Did anyone pay the florist?", bx: 0, by: 0, r: -2.2, fy: 0, to: "c8" },
  { look: "im", out: true, text: "Who’s ringing the band about Saturday?", bx: 380, by: 4, r: 2.2, fy: 64, to: "c9" },
  { look: "wa", who: "Declan", meta: "14:05", text: "Resend the guest list, I can’t find it", bx: 40, by: 94, r: 1.6, fy: 128, to: "c12" },
  { look: "im", text: "What time is the menu tasting?", bx: 480, by: 104, r: -2.4, fy: 192, to: "c5" },
  { look: "im", out: true, text: "I thought you booked the bus", bx: 96, by: 186, r: -1.6, fy: 256, to: "c6" },
  { look: "call", text: "Missed call · Mam (3)", bx: 500, by: 190, r: 3, fy: 320, to: "c4" },
  { look: "mail", meta: "Declan · 09:14", text: "Re: Re: Re: Final final seating plan", bx: 8, by: 274, r: -1.8, fy: 384, to: "c7" },
  { look: "wa", who: "Mam", meta: "14:09", text: "Is the deposit due Friday?", bx: 452, by: 274, r: 2, fy: 448 },
  { look: "im", text: "Who has the rings?", bx: 40, by: 356, r: 2.6, fy: 512 },
  { look: "mail", meta: "Mam · 13:58", text: "Fwd: Fwd: Florist invoice", bx: 388, by: 384, r: -2.8, fy: 576 },
  { look: "wa", who: "Aoife", meta: "14:11", text: "Which hotel are we in again?", bx: 0, by: 440, r: -1.4, fy: 640 },
  { look: "im", out: true, seen: "Delivered", text: "Can someone just make a list?", bx: 470, by: 476, r: 1.8, fy: 704 },
];

/** The pile's box in the deck, the origin of every message's bx and by. */
export const PILE = { w: 808, h: 500 } as const;

/** Someone else's message: the grey bubbles, the group chats and the cards. Only these are ever typed. */
export const fromOthers = (m: Message) => !m.out;

/**
 * The arrival, in ms. The first messages from others are typed (three dots where the message will land, 400ms
 * ahead, a dot every 80ms); after that nobody waits for anybody, and it only gets faster: nine more in 800ms. On
 * phones they come one after another, 100ms apart and untyped, as the deck's stacked slide has them.
 */
export const ARRIVE = {
  land: [760, 1120, 1600, 1840, 2000, 2120, 2230, 2330, 2420, 2500, 2570, 2640],
  typed: 3,
  typeLead: 400,
  dot: 80,
  stack: { first: 120, step: 100 },
  settle: 360,
} as const;

/**
 * The fold, 1200ms, as the deck's move from chats to product: the five extra messages give way (280ms) while the
 * pile straightens into one list over the move time (each message a little after the one above), the seven fly
 * onto their cards, 24ms apart, and each gives way to its card as it lands; the board comes up 24px under them.
 * As each lands, its card answers with a ring of the page's indigo (`answer`), so the board comes alive under them.
 */
export const FOLD = {
  total: 1200,
  fold: 560,
  lag: 0.025,
  extras: 280,
  fly: [400, 960],
  stagger: 24,
  show: 600,
  plate: [640, 1040],
  lift: 24,
  fade: [200, 40],
  answer: 640,
} as const;

/**
 * When it plays. The messages start once their place is well in view: its top within the first 72% of
 * the screen on a computer, where the first of them sit at its top, and within the first 85% on a phone,
 * where they come one under another. They fold on their own 1600ms after the last message lands, never on
 * the scroll (founder, December 2026). A page that loads with the place already 40% of the way up the
 * screen, or past it, shows the board at once.
 */
export const WAIT = { desk: 0.72, phone: 0.85, away: 0.4, dwell: 1600 } as const;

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
