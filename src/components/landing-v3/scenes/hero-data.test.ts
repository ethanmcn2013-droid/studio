import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { T } from "../motion/clock";
import { ARRIVE, CAPTION_RULE, FOLD, HERO_BOOT, HERO_STYLE_ID, MESSAGES, PILE, WAIT, fromOthers } from "./hero-data";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
const page = read("../landing-v3.tsx");

const kept = MESSAGES.filter((m) => m.to);

test("the hero has the deck's twelve messages in its three looks, landing faster and faster", () => {
  assert.equal(MESSAGES.length, 12);
  assert.equal(kept.length, 7, "seven become cards");
  // The seven come first; the five that only show how it piles up come last, and none of them is kept.
  MESSAGES.forEach((m, i) => assert.equal(!!m.to, i < 7, m.text));
  assert.deepEqual(new Set(MESSAGES.map((m) => m.look)), new Set(["im", "wa", "mail", "call"]));
  for (const m of MESSAGES) {
    if (m.look === "wa") assert.ok(m.who && m.meta && !m.out, `${m.text}: a group chat names its sender and time`);
    if (m.look === "mail") assert.ok(m.meta && !m.out, `${m.text}: an email says who sent it`);
    // Every message sits inside the deck's pile, give or take its own size.
    assert.ok(m.bx >= 0 && m.bx < PILE.w && m.by >= 0 && m.by < PILE.h, m.text);
  }
  assert.equal(MESSAGES[MESSAGES.length - 1].text, "Can someone just make a list?");
  assert.equal(ARRIVE.land.length, MESSAGES.length);
  assert.equal(ARRIVE.land[0], 760);
  assert.equal(ARRIVE.land[ARRIVE.land.length - 1], 2640);
  const gaps = ARRIVE.land.slice(1).map((t, i) => t - ARRIVE.land[i]);
  for (let i = 2; i < gaps.length; i++) assert.ok(gaps[i] <= gaps[i - 1], `gap ${i} is no longer than the one before`);
  assert.equal(ARRIVE.settle, T.land);
  // Typed messages need room for their dots ahead of them.
  for (let i = 0; i < ARRIVE.typed; i++) if (fromOthers(MESSAGES[i])) assert.ok(ARRIVE.land[i] - ARRIVE.typeLead >= 0);
});

test("the pile straightens into one list on a 64px pitch, inside the move", () => {
  MESSAGES.forEach((m, i) => assert.equal(m.fy, i * 64, m.text));
  assert.equal(FOLD.total, 1200);
  assert.equal(FOLD.fold, T.move);
  const lastLands = FOLD.fly[1] + (kept.length - 1) * FOLD.stagger;
  assert.ok(lastLands + FOLD.fade[1] <= FOLD.total, "the last message has given way before the move ends");
  // The five extras are gone before the seven start to fly; a card's answer is a landing's length or two.
  assert.ok(FOLD.extras < FOLD.fly[0]);
  assert.ok(FOLD.answer >= T.land && FOLD.answer <= 2 * T.land);
  assert.ok(FOLD.plate[1] <= FOLD.total && FOLD.show <= FOLD.plate[0]);
  // A page loaded with the place already high on the screen shows the board; one below plays when reached.
  assert.ok(WAIT.away > 0 && WAIT.away < WAIT.desk && WAIT.desk < WAIT.phone && WAIT.phone < 1);
  assert.ok(WAIT.dwell > 0);
});

test("each message becomes one of Mara & Finn's cards on the sample board", () => {
  const cards = new Set(kept.map((m) => m.to));
  assert.equal(cards.size, kept.length, "no two messages share a card");
  for (const m of kept) {
    const at = page.indexOf(`data-card="${m.to}"`);
    assert.ok(at > -1, `${m.to} is on the board`);
    const next = page.indexOf("data-card=", at + 1);
    const card = page.slice(at, next > -1 ? next : undefined);
    assert.match(card, /Mara &amp; Finn/, `${m.to}, for "${m.text}", is Mara & Finn's`);
  }
});

test("the messages are written in the house style", () => {
  for (const m of MESSAGES) {
    assert.doesNotMatch(m.text, /[!—]/, m.text);
    assert.doesNotMatch(m.text, /\b(kanban|milestones?)\b/i, m.text);
  }
});

test("the boot holds only the hero's first frame, and steps aside for reduced motion and ?rest", () => {
  assert.match(HERO_BOOT, new RegExp(`"${HERO_STYLE_ID}"`));
  assert.match(HERO_BOOT, /prefers-reduced-motion: reduce/);
  assert.match(HERO_BOOT, /get\("rest"\)/);
  assert.match(HERO_BOOT, /setTimeout\(/, "it takes itself away if the page never goes live");
  assert.doesNotMatch(HERO_BOOT, /#[0-9a-f]{3,8}\b/i, "no raw colours");
  assert.match(read("../landing-page.tsx"), /__html: HERO_BOOT/);
});

test("the caption waits by its words alone, and the fold takes that rule away by its selector", () => {
  // Hiding the caption itself while its entrance played crashed Chromium's renderer later on.
  assert.equal(CAPTION_RULE, ".ss .hero .win-cap{color:transparent}");
  assert.ok(HERO_BOOT.includes(CAPTION_RULE));
  const caption = HERO_BOOT.match(/[^}]*\.win-cap\{[^}]*\}/g) ?? [];
  assert.equal(caption.length, 1, "one caption rule");
  assert.doesNotMatch(caption[0], /visibility|opacity|display/);
  assert.match(read("./hero-messages.tsx"), /dropCaptionRule\(boot\)/);
});

test("the scene sits in the board's place, ahead of the board, which it never edits", () => {
  assert.match(page, /<div className="win-wrap rise d4" id="sample">\n<HeroMessages \/>\n<div className="win"/);
  const scene = read("./hero-messages.tsx");
  // It writes only motion properties, and takes every one of them away at rest.
  assert.doesNotMatch(scene, /\.(innerHTML|textContent|className)\s*=/);
  assert.doesNotMatch(scene, /\bwin\.(classList|setAttribute)/);
});
