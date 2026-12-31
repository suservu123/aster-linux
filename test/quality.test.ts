import assert from "node:assert/strict";
import test from "node:test";
import { Governor, judgeAnew, lateShare, levelOf, Reserve, tooHeavy, videoLines } from "../src/video/quality.ts";

test("one poor move changes nothing, several in a row do, and it does not swing", () => {
  const one = new Governor();
  assert.deepEqual(
    [0.5, 0, 0.5, 0.5].map((late, i) => one.judge(late, i * 1000)),
    [2, 2, 2, 2],
  );
  assert.equal(one.judge(0.5, 5000), 1);
  assert.equal(one.judge(0, 60_000), 1, "too soon");
  assert.equal(one.judge(0, 100_000), 2);
  for (let i = 0; i < 3; i++) one.judge(0.5, 101_000 + i);
  assert.equal(one.judge(0, 900_000), 1, "it has fallen twice: it stays");
});

test("low power wins over a chosen mode; else the choice does", () => {
  assert.equal(levelOf("quality", 0, true), 0);
  assert.equal(levelOf("quality", 0, false), 2);
  assert.equal(levelOf("auto", 2, true), 0);
  assert.equal(levelOf("auto", 2, false), 2);
  assert.equal(levelOf("auto", 1), 1);
});

test("late frames are measured against the screen's own pace", () => {
  const steady = (gap: number) => Array.from({ length: 20 }, (_, i) => i * gap);
  assert.equal(lateShare(steady(8.3)), 0);
  assert.equal(lateShare(steady(33)), 0, "a slow screen is not a slow machine");
  assert.ok(lateShare([0, 8, 16, 40, 48, 80, 88, 96, 130, 138]) > 0.2);
});

test("a loose plug and a wavering figure do not swing the level", () => {
  const one = new Reserve(),
    at = (percent: number, charging: boolean, now: number) => one.judge({ percent, charging }, now);
  assert.equal(at(20, false, 0), false);
  assert.equal(at(19, false, 1000), true);
  assert.equal(at(22, false, 90_000), true, "not at once above the limit");
  assert.equal(at(20, true, 3000), true, "a plug that touched for a moment");
  assert.equal(at(20, true, 95_000), false);
  assert.equal(one.judge(null, 200_000), false, "no battery, nothing to save");
});

test("a video too heavy brings smaller ones, until the machine wakes anew", () => {
  tooHeavy(1080);
  assert.equal(videoLines(), 720);
  tooHeavy(1080);
  assert.equal(videoLines(), 720);
  judgeAnew();
  assert.ok(videoLines() > 1080);
});
