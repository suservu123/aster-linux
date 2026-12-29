import assert from "node:assert/strict";
import test from "node:test";
import { followInput, handShown, inputNow, setPads, watchInput, type Used } from "../src/input.ts";

const used = (more: Partial<Used>): Used => ({ way: null, pads: 1, tapped: false, ...more });
test("without a controller the buttons are there from the start, and no choice takes them from a hand that taps", () => {
  assert.equal(handShown("auto", used({ pads: 0 })), true);
  assert.equal(handShown("auto", used({})), false);
  for (const way of ["touch", "mouse"] as const) {
    assert.equal(handShown("auto", used({ way })), true);
    assert.equal(handShown("pad", used({ way })), false);
    assert.equal(handShown("pad", used({ way, tapped: true })), true);
  }
  for (const chosen of ["touch", "mouse", "stream"] as const) assert.equal(handShown(chosen, used({ way: "pad" })), true);
});

test("a key is not taken for the controller Steam makes of it, and a still mouse is no mouse", () => {
  const doc = new EventTarget() as Document;
  let now = 0, told = 0;
  const send = (name: string, more = {}) => doc.dispatchEvent(Object.assign(new Event(name), more));
  const unwatch = watchInput(() => told++), stop = followInput(doc, () => now);
  send("keydown"); now = 5; send("vgp_ondirection");
  assert.equal(inputNow().way, "keys");
  now = 900; send("vgp_ondirection");
  assert.equal(inputNow().way, "pad");
  send("pointermove", { pointerType: "mouse", movementX: 0, movementY: 0 });
  assert.equal(inputNow().way, "pad");
  send("pointerdown", { pointerType: "touch" });
  assert.deepEqual([inputNow().way, inputNow().tapped], ["touch", true]);
  setPads(2); setPads(2);
  assert.equal(told, 4);
  stop(); unwatch();
  send("keydown");
  assert.equal(inputNow().way, "touch");
});
