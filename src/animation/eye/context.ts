// Everything the parts of the eye share: its element, its memory and each other.
//
// Uses: ./acts.ts, ./gaze.ts, ./mood.ts, ./napCrab.ts, ./sleep.ts, ./state.ts
// Used by: ./acts.ts, ./gaze.ts, ./listen.ts, ./live.ts, ./mood.ts, ./napCrab.ts, ./sleep.ts, ./useEyeLife.ts

import type { EyeState, Crab } from "./state.ts";
import type { createGaze } from "./gaze.ts";
import type { createMood } from "./mood.ts";
import type { createSleep } from "./sleep.ts";
import type { createNapCrab } from "./napCrab.ts";
import type { createActs } from "./acts.ts";

export interface EyeContext {
  eye: HTMLDivElement;
  doc: Document;
  win: Window;
  s: EyeState;
  /** Restarts the slow colour flow of the lid. */
  stir: () => void;
  setAsleep: (asleep: boolean) => void;
  setCrab: (crab: Crab) => void;
  gaze: ReturnType<typeof createGaze>;
  mood: ReturnType<typeof createMood>;
  sleep: ReturnType<typeof createSleep>;
  crab: ReturnType<typeof createNapCrab>;
  acts: ReturnType<typeof createActs>;
}
