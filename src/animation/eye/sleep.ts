// Dozing off, waking up, and the small things the eye does while nobody touches anything.
//
// Uses: ./context.ts, ./signals.ts, ./timing.ts, ../../core/settings.ts, ../../video/player/pause.ts,
//   ../../video/quality.ts
// Used by: ./context.ts, ./useEyeLife.ts

import { onBattery, ASLEEP_MS, BLEND_MS, CRAB_MS, DROWSY_MS, SPENT, STILL_MS, TIRED } from "./timing.ts";
import { lowPower } from "../../video/quality.ts";
import { sleepTrailers } from "../../video/player/pause.ts";
import { currentSettings } from "../../core/settings.ts";
import { person } from "./signals.ts";
import type { EyeContext } from "./context.ts";

export function createSleep(e: EyeContext) {
  const { eye, doc, s } = e;
  let idleTimer: ReturnType<typeof setTimeout>;

  const doze = (depth: number) => {
    if (depth === s.sleepDepth) return;
    s.sleepDepth = depth;
    eye.classList.toggle("is-drowsy", depth > 0);
    eye.classList.toggle("is-asleep", depth > 1);
    e.setAsleep(depth > 1);
    eye.classList.remove("is-still");
    sleepTrailers(depth > 1);
  };

  /** The player did something. */
  const wake = () => {
    s.lastTouchAt = performance.now();
    const hides = e.crab.hide();
    e.stir();
    if (!s.sleepDepth) return;
    const deep = s.sleepDepth > 1;
    doze(0);
    if (deep && !hides) e.mood.feel("startle");
    else e.gaze.blink();
  };

  /** Runs every few seconds: get sleepy, blink, glance around. */
  const idle = () => {
    const now = performance.now(),
      quiet = (now - s.lastTouchAt) * (lowPower() ? SPENT : onBattery() ? TIRED : 1);
    if (s.heldMood && s.heldMood !== "field" && quiet > DROWSY_MS) e.mood.toEye(BLEND_MS);
    if (now > s.busyUntil && !s.crabIsPlaying) {
      if (quiet > DROWSY_MS && !s.sleepDepth && e.crab.mayCome()) {
        doze(1);
        s.noddingUntil = now + CRAB_MS;
        setTimeout(() => {
          if (s.sleepDepth === 1 && !s.crabIsOut && e.crab.mayCome()) e.crab.invite();
        }, CRAB_MS);
      } else if (now > s.noddingUntil) doze(s.crabIsOut || quiet > ASLEEP_MS ? 2 : quiet > DROWSY_MS ? 1 : 0);
    }
    // Asleep for long: stop all movement, unless a video is showing.
    if (s.sleepDepth > 1 && quiet > ASLEEP_MS + STILL_MS)
      eye.classList.toggle("is-still", !doc.querySelector(".film.is-shown, .youtube.is-shown"));
    const { blinks, idle: lively } = currentSettings(),
      { wait, far: wide, often } = person();
    if (blinks) e.gaze.blink();
    if (blinks && Math.random() < 0.2) setTimeout(e.gaze.blink, 320);
    if (lively && !s.sleepDepth && !s.crabIsPlaying && now > s.busyUntil && now - s.lastMoveAt > 1500) {
      const far = now - s.lastMoveAt > 6000 && Math.random() < often ? wide : 0.14;
      e.gaze.glance((Math.random() - 0.5) * 1.6 * far, (Math.random() - 0.5) * far, 700);
    }
    idleTimer = setTimeout(idle, ((2000 + Math.random() * 3500) * wait * 100) / (blinks || 100));
  };

  const startIdle = () => {
    idleTimer = setTimeout(idle, 1500);
  };
  const stopIdle = () => clearTimeout(idleTimer);

  return { doze, wake, startIdle, stopIdle };
}
