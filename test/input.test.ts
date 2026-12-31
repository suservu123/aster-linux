import assert from "node:assert/strict";
import test from "node:test";
import {
  closeOutside,
  followInput,
  handShown,
  inputNow,
  menuZoom,
  setPads,
  signFor,
  watchInput,
  type Used,
} from "../src/input/input.ts";

const used = (more: Partial<Used>): Used => ({ way: null, pads: 1, tapped: false, ...more });
test("without a controller the buttons are there from the start, and no choice takes them from a hand that taps", () => {
  assert.equal(handShown("auto", used({ pads: 0 })), true);
  assert.equal(handShown("auto", used({})), false);
  for (const way of ["touch", "mouse"] as const) {
    assert.equal(handShown("auto", used({ way })), true);
    assert.equal(handShown("pad", used({ way })), false);
    assert.equal(handShown("pad", used({ way, tapped: true })), true);
  }
  for (const chosen of ["touch", "mouse", "stream"] as const)
    assert.equal(handShown(chosen, used({ way: "pad" })), true);
});

test("a key is not taken for the controller Steam makes of it, and a still mouse is no mouse", async () => {
  const doc = new EventTarget() as Document;
  let now = 0,
    told = 0;
  const send = (name: string, more = {}) => doc.dispatchEvent(Object.assign(new Event(name), more));
  const unwatch = watchInput(() => told++),
    stop = followInput(doc, () => now);
  send("keydown");
  now = 5;
  send("vgp_ondirection");
  assert.equal(inputNow().way, "keys");
  now = 900;
  send("vgp_ondirection");
  assert.equal(inputNow().way, "pad");
  send("pointermove", { pointerType: "mouse", movementX: 0, movementY: 0 });
  assert.equal(inputNow().way, "pad");
  const over = Object.assign(doc, { closest: (): unknown => ({}) }),
    move = { pointerType: "mouse", movementX: 3, movementY: 0 };
  send("pointermove", move);
  assert.equal(inputNow().way, "pad", "nothing moves under a mouse that is on a button");
  over.closest = () => null;
  send("pointermove", move);
  assert.equal(inputNow().way, "pad", "nor on its way to one");
  await new Promise((done) => setTimeout(done, 300));
  assert.equal(inputNow().way, "mouse");
  now = 1200;
  send("vgp_ondirection");
  send("pointerdown", { pointerType: "touch" });
  send("pointerup");
  send("click");
  assert.equal(inputNow().way, "pad", "nothing moves under the finger before its click");
  await new Promise((done) => setTimeout(done, 5));
  assert.deepEqual([inputNow().way, inputNow().tapped], ["touch", true]);
  setPads(2);
  setPads(2);
  assert.equal(told, 6);
  send("pointerdown", { pointerType: "mouse" });
  send("pointerup");
  send("click");
  now = 2000;
  send("vgp_ondirection");
  await new Promise((done) => setTimeout(done, 5));
  assert.equal(inputNow().way, "pad", "what came after the press wins");
  stop();
  unwatch();
  send("keydown");
  assert.equal(inputNow().way, "pad");
});

test("a press beside Steam's menu closes it and does nothing else, a press in it is left alone", () => {
  const doc = new EventTarget() as Document;
  let open = true,
    inside = true,
    reached = 0;
  const stop = closeOutside(
    doc,
    () => open,
    () => {
      open = false;
    },
  );
  Object.assign(doc, { closest: () => (inside ? {} : null) });
  const tap = () => {
    doc.dispatchEvent(new Event("pointerdown"));
    if (doc.dispatchEvent(new Event("click", { cancelable: true }))) reached++;
  };
  tap();
  assert.deepEqual([open, reached], [true, 1]);
  inside = false;
  tap();
  assert.deepEqual([open, reached], [false, 1]);
  tap();
  assert.equal(reached, 2);
  stop();
  open = true;
  tap();
  assert.equal(open, true);
});

test("a button is named after what is held: the controller, the key Steam takes for it, or nothing for a hand", () => {
  const onPad = (type: number | undefined, name: string) => `${type}:${name}`;
  assert.equal(signFor(used({ way: "pad", type: 45 }), "y", onPad), "45:y");
  assert.equal(signFor(used({ type: 4, pads: 0 }), "l1", onPad), "4:l1");
  assert.equal(signFor(used({ pads: 0 }), "l1", onPad), "");
  assert.deepEqual(
    (["a", "b", "x", "y", "l1", "r1", "l2", "r2"] as const).map((name) =>
      signFor(used({ way: "keys", type: 45 }), name, onPad),
    ),
    ["Enter", "Esc", "F3", "F4", "F6", "F7", "PgUp", "PgDn"],
  );
  for (const way of ["mouse", "touch"] as const) assert.equal(signFor(used({ way, type: 45 }), "y", onPad), "");
});

test("one controller for another is told, though their number stays", () => {
  setPads(1, 45);
  let told = 0;
  const stop = watchInput(() => told++);
  setPads(1, 45);
  setPads(1, 32);
  stop();
  assert.deepEqual([told, inputNow().type], [1, 32]);
  setPads(0);
  assert.equal(
    signFor(inputNow(), "y", () => "Y"),
    "",
  );
});

test("the Steam menu grows for a stream only, to entries as high as Aster's buttons, and leaves the page some room", () => {
  assert.equal(menuZoom("auto", 1920, 1080), 1);
  assert.equal(menuZoom("stream", 1920, 1080), 2.54);
  assert.equal(menuZoom("stream", 3840, 2160), 5.09);
  assert.equal(menuZoom("stream", 640, 320), 1, "never smaller than Steam draws it");
  assert.equal(menuZoom("stream", 390, 844), 1, "a narrow screen keeps its page in reach");
  assert.equal(menuZoom("stream", 0, 0), 1);
});
