import { test } from "node:test";
import assert from "node:assert/strict";
import { asking, inTime, reason } from "../src/log.ts";

test("an error of the backend is told the same whichever loader brings it", async () => {
  const decky = new Error("");
  decky.stack = "Error\n    at x\n\nPython Traceback (most recent call last):\n  File\nOSError: disk full\n";
  assert.equal(reason(decky), "OSError: disk full");
  assert.equal(reason(new Error("disk full")), "disk full");
  assert.equal(reason("plain"), "plain");
  assert.equal(await inTime(Promise.resolve(1)), 1);
  await assert.rejects(inTime(new Promise(() => {}), 5), /does not answer/);
});

test("pressed twice is one call, and a loader that hangs is sent no second one", async () => {
  let sent = 0, answer = (_: number) => {};
  const ask = asking((_: string) => { sent++; return new Promise<number>((yes) => { answer = yes; }); }, 10);
  const first = ask("a"), again = ask("a");
  answer(1);
  assert.deepEqual([await first, await again, sent], [1, 1, 1]);
  await assert.rejects(ask("b"), /does not answer/);
  for (let i = 0; i < 100; i++) await assert.rejects(ask("c"), /still does not answer/);
  assert.equal(sent, 2);
  answer(2); // the late answer: calls go out again
  await 0; await 0;
  const last = ask("d");
  answer(3);
  assert.deepEqual([await last, sent], [3, 3]);
});
