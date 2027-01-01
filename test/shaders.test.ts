import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";

// The component's file draws with React, so its two sums are read out of it and run on their own.
const source = readFileSync(new URL("../src/animation/launch/LaunchShaders.tsx", import.meta.url), "utf8");
const take = (name: string) => {
  const from = source.indexOf(`export const ${name} =`),
    body = source
      .slice(from, source.indexOf(";\n", from))
      .replace("export const ", "")
      .replace(/: number/g, "");
  return new Function(`const ${body}; return ${name};`)();
};

test("the time shown while shaders are worked on", () => {
  assert.equal(take("clock")(83), "1:23");
  assert.equal(take("secondsLeft")(2, 50), undefined);
  assert.equal(take("secondsLeft")(30, 60), 20);
});

const stage = readFileSync(new URL("../src/animation/launch/LaunchStage.tsx", import.meta.url), "utf8");

test("the two meet, then the games take turns", () => {
  assert.match(stage, /seconds < 10 \? "meet"/);
  assert.match(stage, /SPORTS\[Math\.floor\(\(seconds - 10\) \/ 5\) % SPORTS\.length\]/);
});

test("the games' things have keys of their own, or the old ones stay on screen", () => {
  // A bare game name as a key was shared by the net and the ball, which can both be on screen.
  assert.doesNotMatch(stage, /key=\{(play|kit)\}/);
  assert.match(stage, /key=\{`\$\{kit\}-ball`\}/);
});
