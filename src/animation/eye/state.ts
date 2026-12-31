// What the eye remembers from one moment to the next, shared by the files of this folder.
//
// Uses: ../NapCrab.tsx, ../moods.ts
// Used by: ../Eye.tsx, ./context.ts, ./useEyeLife.ts

import type { MoodName } from "../moods.ts";
import type { Caught } from "../NapCrab.tsx";

export type Crab = "here" | "wakes" | Caught | null;
export type Timer = ReturnType<typeof setTimeout> | undefined;

export function newEyeState() {
  const now = performance.now();
  return {
    // moods
    mood: null as MoodName | null,
    animations: [] as Animation[],
    isActing: false,
    heldMood: null as MoodName | null,
    standingMood: null as MoodName | null,
    busyUntil: 0,
    lockedUntil: 0,
    relaxTimer: undefined as Timer,
    holdTimer: undefined as Timer,
    // gaze
    lastMoveAt: now,
    lastTouchAt: now,
    gazeCss: "",
    stickIsHeld: false,
    stickWasUsed: false,
    settleTimer: undefined as Timer,
    dizzyTimer: undefined as Timer,
    recentLooks: [] as number[],
    recentPushes: [] as number[],
    // sleep: 0 awake, 1 drowsy, 2 asleep
    sleepDepth: 0,
    noddingUntil: 0,
    // the crab that visits while the eye sleeps
    crabIsOut: false,
    crabIsPlaying: false,
    crabHidingUntil: 0,
    crabTimers: [] as Timer[],
    // eye + crab act, and the kick
    duet: null as { stop: () => void } | null,
    duetTimer: undefined as Timer,
    kickTimers: [] as Timer[],
  };
}

export type EyeState = ReturnType<typeof newEyeState>;
