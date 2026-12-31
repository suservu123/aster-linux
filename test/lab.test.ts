import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BeatLog,
  HEARS,
  judged,
  STEPS,
  TraceLog,
  buttonsVerdict,
  ButtonLog,
  circleVerdict,
  driftVerdict,
  hasMotion,
  readingOf,
  StickLog,
  triggerVerdict,
  TriggerLog,
  turnBy,
  wayOf,
} from "../src/controller/lab.ts";
import type { Key } from "../src/input/buttons.ts";

test("nothing passes that was not measured", () => {
  assert.equal(driftVerdict(new StickLog()), "untested");
  assert.equal(circleVerdict(new StickLog()), "untested");
  assert.equal(triggerVerdict(new TriggerLog()), "untested");
  assert.equal(buttonsVerdict(new ButtonLog(), ["a"]), "untested");
  assert.equal(new BeatLog().found, null);
  assert.equal(hasMotion(readingOf({ sLeftStickX: 900 })), false);
});
test("a stick: its rest, its turns, its edge and its dead zone", () => {
  const good = new StickLog(),
    square = new StickLog();
  for (let i = 0; i < 30; i++) good.still([0.01, 0]);
  assert.equal(driftVerdict(good), "passed");
  for (let i = 0; i < 30; i++) square.still([0.2, 0]);
  assert.equal(driftVerdict(square), "warning");
  good.add([0, 0]);
  good.add([0.18, 0]);
  assert.ok(Math.abs(good.first - 0.18) < 1e-9);
  for (let i = 0; i <= 300; i++) {
    const a = (i / 100) * 2 * Math.PI;
    good.add([Math.cos(a), Math.sin(a)]);
    square.add([Math.cos(a) * 0.7, Math.sin(a) * 0.7]);
  }
  assert.ok(Math.abs(good.turns - 3) < 0.02);
  assert.equal(circleVerdict(good), "passed");
  assert.equal(circleVerdict(square), "warning");
});
test("a trigger passes only when it went all the way and came back", () => {
  const one = new TriggerLog();
  one.add(0.6);
  assert.equal(triggerVerdict(one), "warning");
  one.add(1);
  assert.equal(triggerVerdict(one), "warning");
  one.add(0);
  assert.equal(triggerVerdict(one), "passed");
});
test("buttons: together, one after the other, and those that never came", () => {
  const log = new ButtonLog(),
    keys = (...all: Key[]) => new Set(all);
  log.add(keys("up"), 0);
  log.add(keys("up", "right"), 10);
  log.add(keys(), 60);
  assert.equal(log.most, 2);
  assert.deepEqual([...log.ways], ["up", "up+right"]);
  assert.equal(log.history[0].long, 50);
  assert.equal(buttonsVerdict(log, ["up", "a"]), "untested");
  assert.equal(buttonsVerdict(log, ["up", "a"], true), "failed");
  assert.equal(buttonsVerdict(log, ["up", "right"]), "passed");
  for (let i = 0; i < 200; i++) log.add(keys(...((i % 2 ? ["a"] : []) as Key[])), 100 + i);
  assert.equal(log.history.length, 40);
  assert.equal(wayOf(keys("a")), null);
});
test("a quarter turn each second is a quarter turn after one", () => {
  let q: [number, number, number, number] = [1, 0, 0, 0];
  for (let i = 0; i < 100; i++) q = turnBy(q, [0, 90, 0], 0.01);
  assert.ok(Math.abs(q[0] - Math.SQRT1_2) < 1e-6 && Math.abs(q[2] - Math.SQRT1_2) < 1e-6);
});

test("leaving, skipping and steering are no answers to the test", () => {
  const log = new ButtonLog(["a"]),
    keys = (...all: Key[]) => new Set(all);
  log.add(keys("a"), 0);
  log.add(keys(), 10);
  assert.equal(log.seen.size, 0);
  log.add(keys("a"), 20);
  log.add(keys(), 30);
  log.add(keys("b"), 40);
  log.drop("b");
  log.add(keys("b"), 50);
  log.add(keys(), 60);
  assert.deepEqual([...log.seen], ["a"]);
  assert.equal(log.history.length, 2);
  log.add(keys("b"), 70);
  log.add(keys(), 80);
  log.add(keys("b"), 90);
  log.drop("b");
  assert.ok(log.seen.has("b"));
  const ended = { rest: "done", left: "skipped" } as const;
  assert.deepEqual(
    STEPS.map((step) => judged(ended, step, () => "passed")),
    ["passed", "skipped", ...Array(7).fill("untested")],
  );
  assert.deepEqual(
    STEPS.filter((step) => HEARS[step].includes("buttons")),
    ["buttons", "ways"],
  );
});
test("the graphs keep the newest signals and forget the rest", () => {
  const log = new TraceLog(),
    one = readingOf({});
  assert.equal(log.value(4, 0), null);
  for (let i = 0; i < 400; i++) log.add({ ...one, l2: i / 400 });
  assert.ok(Math.abs(log.value(4, 0)! - 399 / 400) < 1e-6 && Math.abs(log.value(4, 179)! - 220 / 400) < 1e-6);
  assert.equal(log.value(4, 180), null);
});
