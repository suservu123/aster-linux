import { test } from "node:test";
import assert from "node:assert/strict";
import { batteryOf, networkOf } from "../src/status.ts";

const wifi = (estrength: number, state = 5) => ({ type: 2, state, wirelessAPInfo: { estrength } });

test("the network shown is the connected one, the cable first", () => {
  assert.deepEqual(networkOf({ accessPoints: [wifi(4, 2), wifi(2)] }, true), { kind: "wifi", level: 2 });
  assert.deepEqual(networkOf({ accessPoints: [wifi(3), { type: 1, state: 5 }] }, true), { kind: "wired" });
  assert.deepEqual(networkOf({ accessPoints: [wifi(3, 2)] }, false), { kind: "offline" });
  assert.deepEqual(networkOf(undefined, true), { kind: "online" });
});

test("the battery is left out where there is none", () => {
  assert.deepEqual(batteryOf({ batteryState: { bHasBattery: true, flLevel: 0.854, eACState: 2 } }), { percent: 85, charging: true });
  assert.equal(batteryOf({ batteryState: { bHasBattery: false, flLevel: 0 } }), null);
  assert.equal(batteryOf(undefined), null);
});
