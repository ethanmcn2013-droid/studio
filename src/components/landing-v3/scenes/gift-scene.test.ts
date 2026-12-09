import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
const scene = read("./gift-scene.tsx");
const css = read("./gift-scene.css");
const FILM = new URL("../../../../public/landing/gift/gift-film.html", import.meta.url);

test("the venues section embeds the real gift film, waiting, at the reading pace, venue first", () => {
  assert.ok(existsSync(FILM), "the film is served from public/landing/gift");
  assert.match(scene, /FILM_SRC = "\/landing\/gift\/gift-film\.html"/);
  assert.match(scene, /FILM_PACE = 0\.8/);
  assert.match(scene, /#side=\$\{side\}&pace=\$\{FILM_PACE\}&wait`/);
  assert.ok(scene.indexOf('side: "venue"') < scene.indexOf('side: "couple"'), "the venue's side comes first");
  // The film itself holds for the host and answers only its parent.
  const film = readFileSync(FILM, "utf8");
  assert.match(film, /<html lang="en" class="film">/);
  assert.match(film, /on: !HP\.wait/);
  assert.match(film, /e\.source !== window\.parent/);
});

test("the frames load lazily and play only while well in view", () => {
  // No src in the markup: the src is set as a frame comes within a screen.
  assert.doesNotMatch(scene, /<iframe[^>]*\ssrc=/);
  assert.match(scene, /setAttribute\("src", filmSrc\(/);
  assert.match(scene, /rootMargin: "100% 0px 100% 0px"/);
  assert.match(scene, /PLAY_AT = 0\.5/);
  // A film someone asked to play with its button still plays if its button scrolled half of it away.
  assert.match(scene, /ASKED_AT = 0\.25/);
  // So does a film whose own button has focus: tabbing to it can scroll half of a tall frame away.
  assert.match(scene, /const near = asked\.current\[i\] \|\| focused === i;/);
  assert.match(scene, /ratio\[i\] < \(near \? ASKED_AT : PLAY_AT\)/);
  assert.match(scene, /postMessage\(\{ gift: "film", on: value \}, window\.location\.origin\)/);
  // Reduced motion and ?rest start nothing by themselves.
  assert.match(scene, /if \(m\.rest \|\| m\.reduced\)/);
});

test("the films are a demonstration, not a form", () => {
  const frame = scene.slice(scene.indexOf("<iframe"), scene.indexOf("/>", scene.indexOf("<iframe")));
  assert.match(frame, /tabIndex=\{-1\}/);
  assert.match(frame, /aria-hidden="true"/);
  assert.match(frame, /title=\{f\.title\}/);
  assert.match(scene, /className="gf-frame" aria-hidden="true"/);
  assert.match(scene, /<p className="sr" id=\{`gf-says-\$\{f\.side\}`\}>/);
  assert.match(css, /\.gf-frame iframe \{[^}]*pointer-events: none;/);
});

test("a playing film never keeps the page's focus", () => {
  // The film's pointer presses real controls that take focus; the page hands it back.
  assert.match(scene, /document\.addEventListener\("focusin", onFocusIn\)/);
  assert.match(scene, /window\.addEventListener\("blur", onBlur\)/);
  assert.match(scene, /window\.setTimeout\(\(\) => holdFocus\(els, last\), 0\)/);
  assert.match(scene, /document\.removeEventListener\("focusin", onFocusIn\)/);
  assert.match(scene, /window\.removeEventListener\("blur", onBlur\)/);
  const hold = scene.slice(scene.indexOf("export function holdFocus"), scene.indexOf("export function GiftScene"));
  assert.match(hold, /if \(!active \|\| !films\.includes\(active as HTMLIFrameElement\)\) return;/);
  assert.match(hold, /window\.focus\(\);/);
  assert.match(hold, /last\.focus\(\{ preventScroll: true \}\)/);
  assert.match(hold, /\.blur\(\)/);
  // The page only remembers its own elements, never a film.
  assert.match(scene, /if \(!\(t instanceof HTMLElement\) \|\| els\.includes\(t as HTMLIFrameElement\)\) return;\s+last = t;/);
});

test("the section keeps its place, its words and its sample line, and drops the old stations", () => {
  assert.match(scene, /id="venues"/);
  assert.match(scene, /For venues/);
  assert.match(scene, /Give every couple a private place to plan their wedding\./);
  assert.match(scene, /Ask us a question/);
  assert.match(scene, /Glenmara House and Orla &amp; Conor are the product’s own sample, not customers\./);
  for (const gone of ["At your desk", "On their phone", "One sale", "The Orchard", "Mara &amp; Finn"]) assert.ok(!scene.includes(gone), gone);
  // Plain words: no exclamation marks and no prices in this section.
  const words = scene.match(/"[^"]*"/g) ?? [];
  for (const w of words) {
    assert.doesNotMatch(w, /!|€|\d+\/month/, w);
    assert.doesNotMatch(w, / [–—-] /, w);
  }
});

test("each film's button says what it will do and which film it is for, with no pressed state", () => {
  const button = scene.slice(scene.indexOf('className="gf-play"'), scene.indexOf("</button>"));
  assert.doesNotMatch(button, /aria-pressed/);
  assert.match(button, /\{paused\[i\] \? `Play \$\{f\.film\}` : `Pause \$\{f\.film\}`\}/);
  assert.match(scene, /film: "the venue's film"/);
  assert.match(scene, /film: "the couple's film"/);
});

test("the foot line keeps its distance from the question on narrow screens", () => {
  const narrow = css.slice(css.indexOf("@media (max-width: 1080px)"));
  assert.match(narrow, /\.gv-ask \{[^}]*margin-bottom: 24px;/);
});
