import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
const component = read("../../../../public/landing/timeline/timeline.js");

/** Every quoted string in the component's code, leaving its comments out. */
const strings = (src: string) =>
  src
    .split("\n")
    .map((line) => line.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/\s.*$/, ""))
    .flatMap((line) => line.match(/'(?:[^'\\]|\\.)*'/g) ?? []);

test("the sample timeline says dates, in the house words, wherever it shows or announces them", () => {
  const all = strings(component);
  assert.ok(all.length > 500, "the component's strings were read");
  for (const s of all) assert.doesNotMatch(s, /\b(milestones?|kanban)\b/i, s);
  assert.match(component, /itemNoun: \['date', 'dates'\], doneVerb: 'done', listHeading: 'Dates'/);
});

test("the sample loads as its scene comes near and never before the hero's entrance", () => {
  const embed = read("./timeline-embed.ts");
  assert.match(embed, /loading = afterEntrance\(\)\.then\(/);
  assert.match(embed, /data-ready/);
  // The phones' stack waits for the views; only nearness (or a station's beat) asks for them.
  const slide = read("./gift-timeline.tsx");
  const stack = slide.slice(slide.indexOf("stack() {"), slide.indexOf("destroy() {"));
  assert.match(stack, /builtLater\.then\(/);
  assert.doesNotMatch(stack, /ensure\(\)/);
  // The venues section no longer mounts the sample; only the timeline slide does.
  assert.doesNotMatch(read("./gift-scene.tsx"), /timeline-embed|mountTimeline/);
});
