import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LIFE, LIFE_CARDS, STEPS } from "./board-life";

describe("the sample board's working moment", () => {
  it("plays its beats one after another, each landed before the next", () => {
    assert.ok(LIFE.step > 0);
    assert.ok(LIFE.reply > LIFE.step + 1000);
    // Mara's reply is read before the card is picked up.
    assert.ok(LIFE.move - LIFE.reply >= 1000);
    // The card is down a beat before the next one starts.
    assert.ok(LIFE.done > LIFE.move + LIFE.glide + 1000);
    // The sign-off has landed in the done count before the board is the reader's.
    assert.ok(LIFE.cue > LIFE.done + 1500);
    // Short enough to watch: the whole moment is under ten seconds.
    assert.ok(LIFE.cue < 10_000);
  });

  it("acts on four different cards and one step of the tasting", () => {
    assert.equal(new Set(Object.values(LIFE_CARDS)).size, 4);
    assert.ok(STEPS.from >= 0);
    assert.ok(STEPS.from + 1 <= STEPS.of);
  });
});
