import assert from "node:assert/strict";
import { test } from "node:test";
import { NAMES, pickFinale } from "../src/animation/finales.ts";
import { isDue } from "../src/animation/intro.ts";

test("the eye wakes once, and only while Steam is starting", () => {
  assert.equal(isDue(false, 8_000), true);
  assert.equal(isDue(true, 8_000), false);
  assert.equal(isDue(false, 600_000), false);
});

test("each way of waking comes once before any comes again, and never twice in a row", () => {
  let seen: string[] = [],
    last = "";
  for (let round = 0; round < 6; round++) {
    const names = NAMES.map(() => {
      const next = pickFinale(seen);
      seen = next.seen;
      assert.notEqual(next.name, last);
      return (last = next.name);
    });
    assert.equal(new Set(names).size, NAMES.length);
  }
});
