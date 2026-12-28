import assert from "node:assert/strict";
import { test } from "node:test";
import { actsOf, MOODS, verdict, type Mood } from "../src/moods.ts";

// The browser refuses frames out of order, and that would stop the Home, not only the eye.
test("every expression runs forward and ends as it began", () => {
  for (const [name, { ms, parts }] of Object.entries(MOODS) as [string, Mood][]) {
    assert.ok(ms < 3500, `${name} holds the eye too long`);
    for (const [part, frames] of Object.entries(parts)) {
      const at = frames.flatMap(({ offset }) => offset ?? []) as number[];
      assert.deepEqual(at, [...at].sort((a, b) => a - b), `${name} ${part}`);
      assert.ok(at.every((offset) => offset >= 0 && offset <= 1), `${name} ${part}`);
    }
  }
});

test("every shape has the lid's number of points, or it would not flow", async () => {
  const { SHAPES } = await import("../src/shapes.ts");
  for (const [name, d] of Object.entries(SHAPES)) assert.equal(d.split("L").length, 96, name), assert.doesNotMatch(d, /NaN|e-/, name);
});

test("a game's most telling genre comes first", () => {
  assert.deepEqual(actsOf([{ id: "1" }, { id: "25" }, { id: "3" }]), ["rpg", "action", "adventure"]);
  assert.deepEqual(actsOf([], "2020 racing video game,Wikipedia"), ["racing"]);
  assert.deepEqual(actsOf([{ id: "4" }]), []);
});

test("scores are split as Steam splits its reviews", () => {
  assert.deepEqual([95, 70, 69, 40, 39, 0].map(verdict), ["nod", "nod", "soso", "soso", "no", undefined]);
});
