import assert from "node:assert/strict";
import { test } from "node:test";
import { advance, waitFor } from "../src/core/beat.ts";

test("what moves is set to be drawn with the video's next picture", () => {
  assert.equal(Math.round(waitFor(8, 1000 / 24, 1000 / 120) * 10) / 10, 37.2);
  assert.equal(waitFor(0, 1000 / 60, 1000 / 60), 0);
  assert.ok(waitFor(8, 90_000, 8) <= 108 && waitFor(8, -5000, 8) === 0);
});

test("a held animation goes on at its own rate, and ends as if left alone", () => {
  let ended = 0;
  const move = {
    currentTime: 100,
    playbackRate: 0,
    effect: { getComputedTiming: () => ({ endTime: 200 }) } as any,
    finish: () => void ended++,
  };
  assert.ok(advance(move, 2, 40));
  assert.deepEqual([move.currentTime, move.playbackRate, ended], [180, 0, 0]);
  assert.ok(!advance(move, 2, 40));
  assert.deepEqual([move.playbackRate, ended], [2, 1]);
  assert.ok(advance({ ...move, effect: { getComputedTiming: () => ({ endTime: Infinity }) } as any }, 1, 1e6));
});
