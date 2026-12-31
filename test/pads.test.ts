import assert from "node:assert/strict";
import { test } from "node:test";
import { chargeColour, flight, padsOf } from "../src/input/pads.ts";

const store = (...all: object[]) => ({ GetControllers: () => all });

test("pads: the Deck's own controls are left out, and only a battery Steam trusts is shown", () => {
  assert.deepEqual(padsOf(undefined), []);
  const pads = padsOf(
    store(
      { eControllerType: 4, nControllerIndex: 0, strSerialNumber: "deck" },
      {
        eControllerType: 45,
        nControllerIndex: 1,
        strSerialNumber: "ps5",
        bBluetooth: true,
        ucBatteryLevel: 70,
        bCharging: false,
      },
      { eControllerType: 45, nControllerIndex: 2, strSerialNumber: "", ucBatteryLevel: 70 },
      { eControllerType: 32, nControllerIndex: 3, strSerialNumber: "xbox", bBluetooth: true, ucBatteryLevel: 70 },
    ),
  );
  assert.deepEqual(
    pads.map(({ id, percent }) => [id, percent]),
    [
      ["ps5", 70],
      ["45-2", null],
      ["xbox", null],
    ],
  );
});

test("the ring goes from green over yellow to red", () => {
  assert.deepEqual(
    [100, 70, 40, 10, 2].map((percent) => chargeColour(percent).match(/\d+/)![0]),
    ["130", "130", "65", "0", "0"],
  );
});

test("the kicked pad hits the bar, rolls back and ends in its place", () => {
  const { frames, hit } = flight({ x: 90, y: 40, width: 60 }, { x: 900, y: 30, width: 30 }, 50);
  const offsets = frames.map(({ offset }) => offset as number);
  assert.deepEqual(
    offsets,
    [...offsets].sort((a, b) => a - b),
  );
  assert.match(String(frames.find(({ offset }) => offset === hit)!.transform), /^translate\(50\.0px, 0\.0px\)/);
  assert.equal(frames.at(-1)!.transform, "translate(0.0px, 0.0px) scale(1.000, 1.000) rotate(720.0deg)");
});
