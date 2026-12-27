import { test } from "node:test";
import assert from "node:assert/strict";
import { leadingColours } from "../src/colours.ts";

const fill = (...parts: [number, number, number, number][]) => parts.flatMap(([count, ...rgb]) => Array.from({ length: count }, () => [...rgb, 255]).flat());
const hues = (pixels: number[]) => leadingColours(pixels).map((colour) => Number(/\((\d+)/.exec(colour)![1]));

test("a cover's strongest colours come first, and near-equal ones count once", () => {
  assert.deepEqual(hues(fill([60, 20, 60, 200], [30, 230, 180, 20], [20, 20, 80, 200], [200, 15, 15, 15])), [227, 46]);
  // Reds on both sides of zero are one red.
  const [red, ...rest] = hues(fill([50, 200, 10, 20], [50, 200, 20, 10]));
  assert.ok((red < 12 || red > 348) && rest.length === 0);
});

test("a grey cover gives no colour, and a dark one is brightened", () => {
  assert.deepEqual(leadingColours(fill([100, 90, 90, 92], [100, 10, 10, 10])), []);
  assert.match(leadingColours(fill([100, 60, 5, 5]))[0], / 58%\)$/);
});
