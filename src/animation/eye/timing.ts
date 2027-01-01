// Every number that sets how fast or how long the eye does something.
//
// Uses: ../moods.ts, ../../steam/status.ts
// Used by: ../Eye.tsx, ./acts.ts, ./gaze.ts, ./listen.ts, ./live.ts, ./mood.ts, ./napCrab.ts, ./sleep.ts,
//   ./useLidColours.ts, ../mascots/BuildCrew.tsx

import { batteryOf } from "../../steam/status.ts";
import { type MoodName } from "../moods.ts";

export const DEAD = 0.18;

export const REACH = 14;

export const SMALL = new Set<MoodName>(["refuse", "glare", "greet"]);

export const MOVING = [
  [".eye-lid", "transform", "opacity"],
  [".eye-lid path", "d"],
  [".eye-tool", "transform", "transformOrigin"],
  [".eye-morph", "d", "opacity"],
  [".eye-extra", "opacity"],
  [".eye-dot", "transform"],
  [".eye-pupil", "r"],
  ["mask .eye-dot", "r"],
  [":scope > .eye-face", "transform"],
];

export const FLOW = "cubic-bezier(.5, 0, .2, 1)";

export const BLEND_MS = 460;

export const SETTLE_MS = 220;

export const REST_MS = 4000;

export const RELAX_MS = 420;

export const DROWSY_MS = 90_000;

export const STILL_MS = 12_000;

export const TIRED = 3,
  SPENT = 6;

export const onBattery = () => batteryOf((globalThis as any).SystemPowerStore)?.charging === false;

export const ASLEEP_MS = 150_000;

export const PLAY: [ms: number, x: number, y: number, mood?: MoodName][] = [
  [650, 0, 0.6],
  [1050, -0.9, 0],
  [1350, 0.9, 0],
  [1700, 0, -1],
  [7850, 0.7, -0.4],
  [8350, 0, 0],
  [8600, 0, 0, "startle"],
  [10_400, 0.9, 0.6],
  [11_400, 1, 0.4],
];

export const HIDE_MS = 4200,
  CAUGHT_MS = 900;

export const CRAB_MS = 2200,
  LAND_MS = 600,
  PLAY_DROWSY_MS = 13_000,
  PLAY_ASLEEP_MS = 16_400;

export const NEAR = 90;

export const NOTES = [
  "M8 18a3 2.400 0 1 1-1-2V5l9-2v3L9 8",
  "M7 18a2.600 2.200 0 1 1-1-1.800V6l12-3v12.500a2.600 2.200 0 1 1-1-1.800V7L7 9.500",
];
