import { test } from "node:test";
import assert from "node:assert/strict";
import { batteryOf, networkOf, wifiOf } from "../src/status.ts";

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

test("Wi-Fi: connected first, then the strongest, each name once", () => {
  const point = (ssid: string, estrength: number, isConnected = false, deviceWapId = 1) => ({ type: 2, deviceId: 3, deviceWapId, isConnected, isConnectable: !isConnected, showAsLocked: true, wirelessAPInfo: { ssid, estrength } });
  const list = wifiOf({ presentAccessPoints: [point("Cafe", 4), point("Home", 1, true), point("Cafe", 2, false, 9), point("", 4), { type: 1 }, point("Bus", 1)] });
  assert.deepEqual(list.map(({ name, id, state }) => [name, id, state]), [["Home", 1, "connected"], ["Cafe", 1, null], ["Bus", 1, null]]);
  assert.deepEqual(wifiOf(undefined), []);
});
