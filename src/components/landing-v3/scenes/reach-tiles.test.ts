import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { HOME, order, REACH, REACH_TILES, shade, stage } from "./reach-tiles";

const scene = readFileSync(path.join(process.cwd(), "src", "components", "landing-v3", "scenes", "venue-map.tsx"), "utf8");
const sum = (nation?: string[]) => REACH_TILES.filter((t) => !nation || nation.includes(t.nation)).reduce((a, t) => a + t.v, 0);

describe("the venues we are for: the map's data and the page's counts", () => {
  it("keeps the market deck's tiles as they are: 137 areas placing 10,738 venues", () => {
    assert.equal(REACH_TILES.length, 137);
    assert.equal(sum(), 10738);
    assert.equal(new Set(REACH_TILES.map((t) => `${t.x},${t.y}`)).size, 137, "no two areas share a square");
  });

  it("adds the full counts up: 919 in Ireland and 11,533 in the UK make 12,452", () => {
    assert.equal(REACH.ireland + REACH.uk, REACH.all);
    assert.deepEqual(REACH, { limerick: 24, ireland: 919, uk: 11533, all: 12452 });
  });

  it("places no more venues on the map than each count holds", () => {
    assert.equal(HOME.v, REACH.limerick, "Limerick's square is the 24");
    assert.ok(sum(["IE"]) <= REACH.ireland);
    assert.ok(sum(["NI", "GB"]) <= REACH.uk);
  });

  it("ripples from Limerick: Limerick first, then Ireland's 25 other counties, then the UK", () => {
    assert.equal(order(HOME), 0);
    assert.equal(stage(HOME), 0);
    const ireland = REACH_TILES.filter((t) => stage(t) === 1);
    assert.equal(ireland.length, 25);
    assert.ok(ireland.every((t) => order(t) >= 1 && order(t) <= 25));
    assert.ok(REACH_TILES.filter((t) => stage(t) === 2).every((t) => order(t) >= 26));
  });

  it("shades five steps, and leaves an area with no venue unshaded", () => {
    assert.equal(shade(0), 0);
    const steps = new Set(REACH_TILES.filter((t) => t.v > 0).map((t) => shade(t.v)));
    assert.deepEqual([...steps].sort(), [1, 2, 3, 4, 5]);
  });

  it("shows the full counts on the page, never a list or a CRM", () => {
    for (const n of ["12,452", "11,533", "919", "24"]) assert.ok(scene.includes(n), `${n} is on the page`);
    assert.ok(scene.includes("12,452 wedding venues.") && scene.includes("We start with 24."), "the headline");
    const copy = scene.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    assert.doesNotMatch(copy, /\bCRM\b/);
    assert.doesNotMatch(copy, /\b(19|20)\d\d\b/, "no dates on the map: Limerick first, then Ireland, then the UK");
  });
});
