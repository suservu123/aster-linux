import assert from "node:assert/strict";
import { test } from "node:test";
import { heldOf, watchFeed } from "../src/input/buttons.ts";
import { drivesOf } from "../src/steam/drives.ts";
import { lookCss, THEMES } from "../src/theme/look.ts";
import { soften } from "../src/animation/moods.ts";

const plain = {
  theme: "dynamic",
  accent: "",
  dynamic: false,
  glass: 100,
  bright: 100,
  scale: 100,
  round: 100,
  focus: "glow",
  shade: 100,
  safe: 0,
  notch: 0,
  tempo: 100,
  bounce: 0,
  text: 100,
  contrast: false,
  fade: 1100,
  eyeSize: 100,
} as any;

test("the approved look stays as it was until something is changed", () => {
  const css = lookCss(plain);
  assert.equal(css.split("\n").length, 2);
  assert.match(css, /--cut-y: max\(0vh, .*--cut-l: max\(0vw, .*--cut-r: max\(0vw, /);
  assert.match(css, /--aster-accent: #ffcf12;.*--aster-base: 11 11 12;.*--aster-glass: 1;/);
  assert.doesNotMatch(css, /--aster-[ru]:|--aster-t-page|--aster-rail/);
});

test("a look changes size, edge and accent, and an unknown theme does no harm", () => {
  const css = lookCss({ ...plain, theme: "oled", safe: 4, scale: 110, tempo: 200 });
  assert.match(css, new RegExp(THEMES.oled.accent));
  assert.match(css, /--aster-u: min\(.*\* 1\.0120, /);
  assert.match(css, /--cut-y: max\(4vh, .*--cut-l: max\(4vw, /);
  assert.match(lookCss({ ...plain, notch: 7 }), /--cut-y: max\(0vh, .*--cut-l: max\(7vw, /);
  assert.match(css, /--aster-t-page: 0\.190s/);
  assert.match(lookCss({ ...plain, theme: "gone" }), /#ffcf12/);
});

test("a pad's state becomes buttons, sticks and triggers", () => {
  const held = heldOf({
    unControllerIndex: 2,
    ulButtons: (1 << 7) | (1 << 8) | 1,
    ulUpperButtons: 1 << 9,
    sLeftStickX: 32767,
    sLeftStickY: 32767,
    sTriggerR: 16384,
  });
  assert.deepEqual([...held.keys].sort(), ["a", "l4", "r2", "up"]);
  assert.deepEqual(held.left, [1, -1]);
  assert.ok(Math.abs(held.r2 - 0.5) < 0.01);
});

test("a drive adds up, whether Steam sends numbers or text", () => {
  const [drive] = drivesOf([
    {
      nFolderIndex: 0,
      strDriveName: "/dev/mmcblk0",
      nCapacity: 1000,
      nFreeSpace: 400,
      vecApps: [
        { nAppID: 1, strAppName: "A", nUsedSize: 100 },
        { nAppID: 2, strAppName: "B", nUsedSize: 300 },
      ],
    },
    { bIsMounted: false },
  ]);
  assert.deepEqual([drive.games, drive.other, drive.apps[0].id, drive.card], [400, 200, 2, true]);
  assert.equal(drivesOf([{ strCapacity: "1000", strFreeSpace: "250", vecApps: [] }])[0].free, 250);
  assert.deepEqual(drivesOf(undefined), []);
});

test("a softer expression moves less far, and none not at all", () => {
  assert.equal(
    soften("translateY(12%) scale(1.2, .8) rotate(10deg)", 0.5),
    "translateY(6%) scale(1.1, 0.9) rotate(5deg)",
  );
  assert.equal(soften("none", 0.5), "none");
});

test("the version shown is the one that is packed", async () => {
  const { readFileSync } = await import("node:fs");
  assert.equal(
    JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version,
    (await import("../src/core/version.ts")).version,
  );
});

test("Steam's own service tells the state between Start and End, for controllers that come later too", async () => {
  const heard = new Map<string, (message: any) => number>(),
    asked: string[] = [],
    told: any[] = [];
  const hear = (name: string) => (f: any) => (
    heard.set(name, heard.get(name) ?? f),
    { unregister: () => heard.get(name) === f && heard.delete(name) }
  );
  const service = {
    RegisterForNotifyButtonStateChanged: hear("buttons"),
    RegisterForNotifyAxesStateChanged: hear("axes"),
    StartControllerStateFlow: async (one: any) => asked.push(`+${one.controller_index}${one.flow_mode}`),
    EndControllerStateFlow: async (one: any) => {
      asked.push(`-${one.controller_index}${one.flow_mode}`);
      throw new Error("gone");
    },
  };
  const send = (name: string, body: any) => heard.get(name)!({ Body: () => ({ toObject: () => body }) });
  let pads = [3];
  const stop = watchFeed({ service, pads: () => pads }, (state) => told.push(state));
  assert.deepEqual(asked, ["+30", "+31", "+32", "+33", "+34"]);
  watchFeed({ service, pads: () => pads }, () => {})();
  assert.equal(asked.length, 5, "a second listener neither starts nor ends what the first still uses");
  send("buttons", { controller_index: 3, button_south: true, dpad_left: true });
  send("axes", { controller_index: 3, joystick_left: { x: 1, y: 1 }, trigger_right: 0.5 });
  const held = heldOf(told.at(-1));
  assert.deepEqual([held.index, [...held.keys].sort(), held.left, held.r2], [3, ["a", "left"], [1, -1], 0.5]);
  pads = [3, 0];
  await new Promise((done) => setTimeout(done, 1100));
  assert.ok(asked.includes("+01"));
  stop();
  assert.equal(heard.size, 0);
  assert.equal(asked.filter((one) => one[0] === "-").length, 10);
});
