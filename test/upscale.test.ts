import { test } from "node:test";
import assert from "node:assert/strict";
import { MEDIUM, SMALL } from "../src/anime4k.ts";
import { sharpSize, stepsOf } from "../src/upscale.ts";

test("trailers are doubled only where the screen shows more than they have", () => {
  assert.deepEqual(sharpSize(940, 528, 1920, 1080), [1880, 1056]);
  assert.deepEqual(sharpSize(1920, 1080, 3456, 2160), [3840, 2160]);
  assert.equal(sharpSize(1920, 1080, 1920, 1200), null);
  assert.equal(sharpSize(2560, 1440, 7680, 4320), null);
  assert.equal(sharpSize(0, 0, 1920, 1080), null);
});

test("every pass of a network reads only what an earlier one wrote", () => {
  for (const network of [MEDIUM, SMALL]) {
    const known = new Set(["MAIN"]);
    const steps = stepsOf(network);
    for (const { inputs, output } of steps) {
      assert.ok(inputs.length && inputs.every((name) => known.has(name)));
      if (output) known.add(output);
    }
    assert.equal(steps.filter(({ output }) => output === null).length, 1);
    assert.ok(known.size > 3);
  }
});
