import assert from "node:assert/strict";
import test from "node:test";
import { every, isSeen, setCovered, watchSeen } from "../src/core/front.ts";

test("a game in front covers the interface even when its window stays visible", () => {
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible" }) as unknown as Document;
  let told = 0,
    running = true;
  const end = watchSeen(doc, () => told++);
  setCovered(true, () => running);
  setCovered(true);
  assert.deepEqual([isSeen(doc), told], [false, 1]);
  running = false;
  assert.equal(isSeen(doc), true, "the game is gone, though Steam said nothing");
  running = true;
  setCovered(false);
  assert.deepEqual([isSeen(doc), told], [true, 2]);
  end();
  setCovered(true);
  assert.equal(told, 2);
  setCovered(false);
});

test("small checks rest behind a game and are done at once after it", (context) => {
  context.mock.timers.enable({ apis: ["setInterval"] });
  let done = 0;
  const end = every(100, () => done++);
  context.mock.timers.tick(200);
  setCovered(true, () => true);
  context.mock.timers.tick(1000);
  assert.equal(done, 2);
  setCovered(false);
  assert.equal(done, 3);
  context.mock.timers.tick(100);
  end();
  context.mock.timers.tick(1000);
  assert.equal(done, 4);
});
