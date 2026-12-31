import { test } from "node:test";
import assert from "node:assert/strict";
import { batteryOf, cableOf, needOf, networkOf, wifiOf } from "../src/steam/status.ts";

const wifi = (estrength: number, state = 5) => ({ type: 2, state, wirelessAPInfo: { estrength } });

test("the network shown is the connected one, the cable first", () => {
  assert.deepEqual(networkOf({ accessPoints: [wifi(4, 2), wifi(2)] }, true), { kind: "wifi", level: 2 });
  assert.deepEqual(networkOf({ accessPoints: [wifi(3), { type: 1, state: 5 }] }, true), { kind: "wired" });
  assert.deepEqual(networkOf({ accessPoints: [wifi(3, 2)] }, false), { kind: "offline" });
  assert.deepEqual(networkOf(undefined, true), { kind: "online" });
});

test("the battery is left out where there is none", () => {
  assert.deepEqual(batteryOf({ batteryState: { bHasBattery: true, flLevel: 0.854, eACState: 2 } }), {
    percent: 85,
    charging: true,
  });
  assert.equal(batteryOf({ batteryState: { bHasBattery: false, flLevel: 0 } }), null);
  assert.equal(
    batteryOf({ batteryState: { bHasBattery: true, flLevel: 1, eACState: 2, eBatteryState: 2 } })?.percent,
    99,
    "Steam waits for full",
  );
  assert.equal(
    batteryOf({ batteryState: { bHasBattery: true, flLevel: 0.97, eACState: 2, eBatteryState: 3 } })?.percent,
    100,
  );
  assert.equal(batteryOf(undefined), null);
});

test("Wi-Fi: connected first, then the strongest, each name once", () => {
  const point = (ssid: string, estrength: number, isConnected = false, deviceWapId = 1) => ({
    type: 2,
    deviceId: 3,
    deviceWapId,
    isConnected,
    isConnectable: !isConnected,
    showAsLocked: true,
    wirelessAPInfo: { ssid, estrength },
  });
  const list = wifiOf({
    presentAccessPoints: [
      point("Cafe", 4),
      point("Home", 1, true),
      point("Cafe", 2, false, 9),
      point("", 4),
      { type: 1 },
      point("Bus", 1),
    ],
  });
  assert.deepEqual(
    list.map(({ name, id, state }) => [name, id, state]),
    [
      ["Home", 1, "connected"],
      ["Cafe", 1, null],
      ["Bus", 1, null],
    ],
  );
  assert.deepEqual(wifiOf(undefined), []);
});

test("the cable: which socket is in use, how fast, and whether it is plugged in at all", () => {
  const socket = (state: number, wired?: object) => ({ type: 1, state, m_DeviceInfo: { wired } });
  assert.equal(cableOf({ accessPoints: [{ type: 2, state: 5 }] }), null);
  assert.equal(cableOf(undefined), null);
  assert.deepEqual(cableOf({ accessPoints: [socket(0), socket(5, { is_cable_present: true, speed_mbit: 2500 })] }), {
    state: "connected",
    speed: 2500,
  });
  assert.deepEqual(cableOf({ accessPoints: [socket(4, { is_cable_present: true, speed_mbit: 1000 })] }), {
    state: "busy",
    speed: 0,
  });
  assert.deepEqual(cableOf({ accessPoints: [socket(2, { is_cable_present: false })] }), {
    state: "unplugged",
    speed: 0,
  });
  assert.deepEqual(cableOf({ accessPoints: [socket(2)] }), { state: "idle", speed: 0 });
});

test("the battery asks for a charger in three steps", () => {
  assert.deepEqual(
    [20, 19, 10, 9, 6, 5, 1].map((percent) => needOf({ percent, charging: false })),
    [0, 1, 1, 2, 2, 3, 3],
  );
  assert.equal(needOf({ percent: 3, charging: true }), 0);
  assert.equal(needOf(null), 0);
});
