// The crab that comes to play when the eye gets drowsy, and hides when the player is back.
// Drawing: ../NapCrab.tsx.
//
// Uses: ./context.ts, ./timing.ts, ../../core/settings.ts, ../../video/quality.ts
// Used by: ./context.ts, ./useEyeLife.ts

import { lowPower } from "../../video/quality.ts";
import { currentSettings } from "../../core/settings.ts";
import { CAUGHT_MS, HIDE_MS, LAND_MS, PLAY, PLAY_ASLEEP_MS, PLAY_DROWSY_MS } from "./timing.ts";
import type { EyeContext } from "./context.ts";

export function createNapCrab(e: EyeContext) {
  const { eye, s } = e;

  const mayCome = () =>
    !lowPower() &&
    currentSettings().eye === "full" &&
    !eye.classList.contains("is-loading") &&
    !!eye.closest(".aster-home:not(.is-library, .is-covered, .is-visitor, .is-downloads, .is-settings, .is-calm)");

  const invite = () => {
    s.crabIsPlaying = s.crabIsOut = true;
    e.setCrab("here");
    s.crabTimers = PLAY.map(([ms, x, y, mood]) =>
      setTimeout(() => {
        e.gaze.look(x, y);
        if (mood) e.mood.feel(mood);
      }, ms),
    );
    s.crabTimers.push(
      setTimeout(() => {
        e.sleep.doze(0);
        e.gaze.blink();
      }, LAND_MS),
      setTimeout(() => e.sleep.doze(1), PLAY_DROWSY_MS),
      setTimeout(() => {
        s.crabIsPlaying = false;
        e.sleep.doze(2);
      }, PLAY_ASLEEP_MS),
    );
  };

  /** Sends the crab away from where it is now. True if there was a crab. */
  const hide = () => {
    if (!s.crabIsOut) return false;
    const lid = eye.querySelector(".eye-lid")!,
      [from, turn, lidNow] = [".nap-way", ".nap-fall", ".eye-lid"].map((part) => {
        const it = eye.querySelector(part);
        return it ? getComputedStyle(it).transform : "none";
      });
    const asleep = s.sleepDepth > 1,
      late = asleep ? 0 : CAUGHT_MS,
      lasts = HIDE_MS - late;
    s.crabTimers.forEach(clearTimeout);
    s.crabIsPlaying = s.crabIsOut = false;
    e.setCrab(asleep ? "wakes" : { from, turn });
    if (!s.sleepDepth && performance.now() > s.busyUntil)
      lid.animate([{ transform: lidNow }, {}], { duration: 340, delay: 180, fill: "backwards", easing: "ease-out" });
    s.crabHidingUntil = performance.now() + lasts;
    const glances = [
      [550, 1, 0.3],
      [2500, 0.7, -0.7],
      [3700, 0, 0],
    ] as const;
    s.crabTimers = [
      setTimeout(() => e.setCrab(null), lasts),
      ...glances.map(([ms, x, y]) => setTimeout(() => e.gaze.look(x, y), Math.max(0, ms - late))),
    ];
    return true;
  };

  return { mayCome, invite, hide };
}
