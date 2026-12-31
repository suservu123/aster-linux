// The bigger performances: the eye + crab act (../duo.ts) and the kick that opens a game.
//
// Uses: ../duo.ts, ../duoActs.ts, ./context.ts, ./timing.ts, ../moods.ts, ../../core/front.ts, ../../core/settings.ts,
//   ../../input/pads.ts
// Used by: ./context.ts, ./useEyeLife.ts

import { currentSettings } from "../../core/settings.ts";
import { isSeen } from "../../core/front.ts";
import { FORM_MS } from "../../input/pads.ts";
import { playDuet } from "../duo.ts";
import { pose } from "../duoActs.ts";
import { MOODS, type MoodName } from "../moods.ts";
import { SETTLE_MS } from "./timing.ts";
import type { EyeContext } from "./context.ts";

export function createActs(e: EyeContext) {
  const { eye, doc, s } = e;

  const leave = () => {
    clearTimeout(s.duetTimer);
    s.duet?.stop();
  };

  const mayPlay = () =>
    e.crab.mayCome() && currentSettings().duo && isSeen(doc) && !eye.closest(".eye-button.is-focused");

  /** Plays the act of a genre. Returns how long it lasts, or 0 if it cannot play now. */
  const duet = (name: MoodName) => {
    const now = performance.now(),
      wait = now < s.busyUntil ? SETTLE_MS : 0;
    if (s.heldMood || s.sleepDepth || s.crabIsPlaying || now < s.lockedUntil || !mayPlay()) return 0;
    const ms = pose(name, 0).T * 1000 + wait;
    leave();
    if (wait) e.mood.toEye(SETTLE_MS);
    clearTimeout(s.relaxTimer);
    clearTimeout(s.holdTimer);
    s.busyUntil = now + ms;
    s.duetTimer = setTimeout(() => {
      s.duet = playDuet(eye, name, mayPlay, () => {
        s.duet = null;
        s.busyUntil = performance.now();
      });
    }, wait);
    return ms;
  };

  /** The eye kicks. `thrown` gets the eye's place when the kick lands, or null if it cannot kick. */
  const kick = (thrown: (from: DOMRect | null) => void) => {
    const now = performance.now();
    if (now < s.lockedUntil || s.heldMood === "field" || eye.classList.contains("is-loading") || !isSeen(doc))
      return thrown(null);
    leave();
    s.lastTouchAt = now;
    e.crab.hide();
    e.sleep.doze(0);
    clearTimeout(s.dizzyTimer);
    const wait = now < s.busyUntil ? SETTLE_MS : 0;
    if (wait) e.mood.toEye(wait);
    s.lockedUntil = now + wait + MOODS.kick.ms;
    s.kickTimers = [
      setTimeout(() => {
        s.lockedUntil = 0;
        e.mood.feel("kick", true);
        s.lockedUntil = performance.now() + MOODS.kick.ms - 30;
        s.kickTimers.push(setTimeout(() => thrown(eye.getBoundingClientRect()), FORM_MS));
      }, wait),
    ];
  };

  return { leave, duet, kick };
}
