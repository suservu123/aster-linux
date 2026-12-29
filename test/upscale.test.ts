import { test } from "node:test";
import assert from "node:assert/strict";
import { MEDIUM, SMALL } from "../src/anime4k.ts";
import { isBehind, sharpPlan, stepsOf } from "../src/upscale.ts";

test("trailers are enlarged to the screen they are on, and only where it shows more than they have", () => {
  assert.deepEqual(sharpPlan(940, 528, 1920, 1080), { size: [1923, 1080], passes: 1 });
  assert.deepEqual(sharpPlan(960, 540, 3840, 2160), { size: [3840, 2160], passes: 2 });
  assert.deepEqual(sharpPlan(1280, 720, 3840, 2160), { size: [3840, 2160], passes: 1 });
  assert.deepEqual(sharpPlan(1920, 1080, 2560, 1440), { size: [2560, 1440], passes: 1 });
  assert.deepEqual(sharpPlan(1920, 1080, 7680, 4320), { size: [3840, 2160], passes: 1 });
  assert.equal(sharpPlan(1920, 1080, 1920, 1200), null);
  assert.equal(sharpPlan(2560, 1440, 7680, 4320), null);
  assert.equal(sharpPlan(0, 0, 1920, 1080), null);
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

test("a slow screen is not taken for a slow chip", () => {
  assert.equal(isBehind(120, 120, 2, 60), false);
  assert.equal(isBehind(120, 240, 4, 60), true);
  // Every second picture of a 60 fps trailer is all that a 30 Hz television shows.
  assert.equal(isBehind(120, 240, 4, 30), false);
  assert.equal(isBehind(120, 240, 4, 144), true);
});

test("a tint in the shadows is noticed, and sharper edges are not one", async () => {
  const { isTinted, tones } = await import("../src/upscale.ts"), picture = (shadow: number[]) => [...shadow, 255, 200, 200, 200, 255];
  const green = tones(picture([30, 50, 30]));
  assert.deepEqual(green, [30, 50, 30, 200, 200, 200]);
  assert.ok(isTinted(green, tones(picture([42, 44, 32]))));
  assert.ok(!isTinted(green, tones(picture([32, 51, 29]))));
});
