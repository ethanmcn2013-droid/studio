import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CARRIES, LIFE, LIFE_CARDS, STEPS } from "./board-life";

const page = readFileSync(new URL("../landing-v3.tsx", import.meta.url), "utf8");
const cards = JSON.parse(page.match(/const CARDS = (\[.*?\]);/)![1]) as { id: string; col: number }[];
const col = (id: string) => cards.find((c) => c.id === id)!.col;

describe("the sample board's working moment", () => {
  it("plays its beats one after another, each landed before the next", () => {
    const flight = LIFE.lift + LIFE.glide;
    assert.ok(LIFE.step > 0);
    // The sign-off has gone into the done count before Mara replies.
    assert.ok(LIFE.reply > LIFE.done + 1000);
    // Mara's reply is read before the card is picked up.
    assert.ok(LIFE.move - LIFE.reply >= 1000);
    // Each card is down before the next is picked up.
    assert.ok(LIFE.wait > LIFE.move + LIFE.glide);
    assert.ok(LIFE.pick > LIFE.wait + flight);
    // The last card has landed a beat before the board is the reader's.
    assert.ok(LIFE.cue > LIFE.pick + flight + 1000);
    // Short enough to watch: the whole moment is under ten seconds.
    assert.ok(LIFE.cue < 10_000);
  });

  it("moves the work along the board, one column at a time, each card into room the one before left", () => {
    const order: (keyof typeof CARRIES)[] = ["moved", "waited", "picked"];
    // To check loses the winter menu before the seating plan lands in it.
    assert.equal(col(LIFE_CARDS.done), CARRIES.moved.cols[1]);
    assert.ok(LIFE.done < LIFE.move);
    order.forEach((key, i) => {
      const c = CARRIES[key];
      assert.equal(col(c.from), c.cols[0], `${c.from} starts in column ${c.cols[0]}`);
      assert.equal(col(c.to), c.cols[1], `${c.to} waits in column ${c.cols[1]}`);
      assert.equal(c.cols[1], c.cols[0] + 1, "one column along");
      // It lands in the column the card before it left.
      if (i > 0) assert.equal(c.cols[1], CARRIES[order[i - 1]].cols[0]);
    });
    assert.equal(CARRIES.moved.from, LIFE_CARDS.reply);
  });

  it("acts on different cards, and one step of the tasting", () => {
    const ids = [...Object.values(LIFE_CARDS), ...Object.values(CARRIES).flatMap((c) => [c.from, c.to])];
    assert.equal(new Set(ids).size, ids.length - 1, "only the seating plan is both replied to and moved");
    assert.ok(STEPS.from >= 0);
    assert.ok(STEPS.from + 1 <= STEPS.of);
  });
});
