import assert from "node:assert/strict";
import { test } from "node:test";
import { hasSlept, isTooHeavy, isTv, partsOf, screenOf, smallerThan } from "../src/core/machine.ts";
import { batteryOf, networkOf } from "../src/steam/status.ts";
import { defaults, mended } from "../src/core/prefs.ts";

const display = (is_internal: boolean, width_mm: number, height_mm: number, more = {}) => ({
  is_internal,
  is_enabled: true,
  is_primary: true,
  width_mm,
  height_mm,
  ...more,
});

test("a TV is known by its size and never guessed", () => {
  const deck = screenOf({ displays: [display(true, 151, 95)] }),
    tv = screenOf({ displays: [display(true, 151, 95, { is_enabled: false }), display(false, 1210, 680)] });
  assert.deepEqual([deck.external, deck.inches], [false, 7]);
  assert.equal(isTv("auto", deck), false);
  assert.equal(isTv("auto", tv), true);
  assert.equal(isTv("handheld", tv), false, "the player's own choice wins");
  assert.equal(isTv("tv", deck), true);
  assert.equal(isTv("auto", screenOf({ displays: [display(false, 600, 340)] })), false, "a desk monitor");
  for (const nothing of [null, {}, { displays: [] }, { displays: [display(false, 0, 0)] }, { displays: [{}, {}] }])
    assert.equal(isTv("auto", screenOf(nothing)), false);
});

test("sleep shows in the wall clock only", () => {
  assert.equal(hasSlept({ wall: 0, page: 0 }, { wall: 5010, page: 5000 }), false);
  assert.equal(hasSlept({ wall: 0, page: 0 }, { wall: 65_000, page: 5000 }), true);
  assert.equal(hasSlept({ wall: 0, page: 0 }, { wall: 60_000, page: 60_000 }), false, "a slowed timer is not sleep");
});

test("a video is judged only on enough pictures", () => {
  assert.equal(isTooHeavy(30, 40), false);
  assert.equal(isTooHeavy(10, 200), false);
  assert.equal(isTooHeavy(60, 200), true);
  assert.deepEqual([2160, 1080, 720, 480].map(smallerThan), [1080, 720, 480, 480]);
});

test("what is missing is not known, not absent, and shows no figure", () => {
  assert.deepEqual(partsOf({}), { battery: null, wifi: null, ethernet: null });
  assert.deepEqual(
    partsOf({
      SystemPowerStore: { batteryState: { bHasBattery: false } },
      SystemNetworkStore: { hasWirelessDevice: false, accessPoints: [{ type: 1 }] },
    }),
    { battery: false, wifi: false, ethernet: true },
  );
  assert.equal(batteryOf(undefined), null);
  assert.equal(batteryOf({ batteryState: { bHasBattery: true } }), null, "the battery service went away");
  assert.deepEqual(networkOf(undefined, true), { kind: "online" });
});

test("settings of an older or broken file are mended, one by one", () => {
  const all = mended({
    scale: 900,
    safe: -3,
    glass: "x",
    theme: "gone",
    mode: 7,
    wakings: null,
    trailers: false,
    fromLater: 1,
    volume: NaN,
    screen: "tv",
  }) as any;
  assert.deepEqual(
    [all.scale, all.safe, all.glass, all.theme, all.mode, all.trailers, all.fromLater, all.volume, all.screen],
    [120, 0, defaults.glass, defaults.theme, defaults.mode, false, 1, defaults.volume, "tv"],
  );
  assert.deepEqual(all.wakings, []);
  assert.deepEqual(mended({}), defaults);
});
