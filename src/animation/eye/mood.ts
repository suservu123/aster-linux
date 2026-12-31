// Shows a mood and blends from one to the next. The moods themselves: ../moods/.
//
// Uses: ./context.ts, ./signals.ts, ./timing.ts, ../moods.ts, ../moods/drawing.ts, ../../core/beat.ts,
//   ../../core/front.ts, ../../core/settings.ts
// Used by: ./context.ts, ./useEyeLife.ts

import { currentSettings } from "../../core/settings.ts";
import { isSeen } from "../../core/front.ts";
import { tendSoon } from "../../core/beat.ts";
import { MOODS, RANK, soften, type MoodName } from "../moods.ts";
import { stillAt, type Mood } from "../moods/drawing.ts";
import { BLEND_MS, FLOW, MOVING, SETTLE_MS, SMALL } from "./timing.ts";
import { person } from "./signals.ts";
import type { EyeContext } from "./context.ts";

export function createMood(e: EyeContext) {
  const { eye, doc, s } = e;

  /** Starts keyframes on every element that matches each selector. */
  const run = (parts: Record<string, Keyframe[]>, options: KeyframeAnimationOptions) =>
    Object.entries(parts).flatMap(([selector, frames]) =>
      [...eye.querySelectorAll(selector)].map((part) => {
        tendSoon();
        return part.animate(frames, options);
      }),
    );

  /**
   * Remembers how the eye looks now and returns a function that fades that look out,
   * so the next mood does not jump in. "act" is a mood that changes the eye's shape.
   */
  const blendFromNow = (next: "act" | "eye", duration = BLEND_MS): (() => Animation[]) => {
    const swap = next === "act" ? 0.35 : 0.8;
    const all = MOVING.flatMap(([selector, ...properties]) =>
      [...eye.querySelectorAll(selector)].map((part) => {
        const now = getComputedStyle(part),
          from = Object.fromEntries(properties.map((property) => [property, now[property as "transform"]]));
        const frames: Keyframe[] = [{ ...from, easing: FLOW }];
        if (selector === (next === "eye" ? ".eye-lid" : ".eye-morph"))
          frames.push({ offset: swap - 0.2, opacity: now.opacity }, { offset: swap, opacity: 1 });
        else if (selector === ".eye-lid" || selector === ".eye-morph")
          frames.push({ offset: swap, opacity: now.opacity });
        return { part, frames: [...frames, {}] };
      }),
    );
    const over: Record<string, Keyframe[]> =
      s.isActing && next === "act"
        ? { ".eye-over": [{ opacity: 0 }, { offset: 0.2, opacity: 1 }, { offset: 0.7, opacity: 1 }, { opacity: 0 }] }
        : {};
    return () => {
      tendSoon();
      return [...all.map(({ part, frames }) => part.animate(frames, { duration })), ...run(over, { duration })];
    };
  };

  /** Back to the plain eye. */
  const toEye = (duration: number) => {
    clearTimeout(s.relaxTimer);
    clearTimeout(s.holdTimer);
    const blend = blendFromNow("eye", duration);
    s.animations.forEach((part) => part.cancel());
    s.animations = blend();
    s.isActing = false;
    s.heldMood = null;
    eye.classList.remove("is-held", "is-field");
    s.busyUntil = performance.now() + duration;
  };

  /** Return to what the eye should show when nothing else happens. */
  const relax = () => {
    if (performance.now() < s.lockedUntil) return;
    if (s.standingMood) feel(s.standingMood);
    else if (s.isActing) toEye(BLEND_MS);
  };

  /**
   * Show a mood now, if nothing more important is playing (RANK in ../moods.ts).
   * `settled` means the eye has just been brought back to plain for it.
   */
  const feel = (name: MoodName, settled = false) => {
    const now = performance.now();
    if (now < s.lockedUntil || !isSeen(doc)) return;
    if (s.duet && (RANK[name] ?? 1) < 2) return;
    e.acts.leave();
    const field = name === "field";
    if (now < s.crabHidingUntil && !settled && !field && (RANK[name] ?? 1) < 3) return;
    // Already holding a shape: only nudge it.
    if (s.heldMood && (name === s.heldMood || SMALL.has(name))) {
      clearTimeout(s.relaxTimer);
      const nudge =
        name === s.heldMood
          ? [{ transform: "none" }, { offset: 0.4, transform: "scale(1.14)" }, { transform: "none" }]
          : MOODS.refuse.parts[":scope > .eye-face"];
      run({ ":scope > .eye-face": nudge }, { duration: 420, easing: "ease-in-out" });
      return;
    }
    const less = SMALL.has(name) || (RANK[name] ?? 1) < (RANK[s.mood!] ?? 1);
    if (now < s.busyUntil && !s.heldMood && !field && less) return;

    const { ms, easing, parts: drawn, act, stay }: Mood = MOODS[name];
    const share = currentSettings().mood / 100,
      whole = drawn[":scope > .eye-face"];
    const duration = act ? ms : ms / person().pace;
    // The "mood strength" setting makes the whole face move more or less.
    const parts =
      whole && share !== 1
        ? {
            ...drawn,
            ":scope > .eye-face": whole.map((frame) =>
              typeof frame.transform === "string" ? { ...frame, transform: soften(frame.transform, share) } : frame,
            ),
          }
        : drawn;
    // Switching between a shape and a face: go through the plain eye first.
    if (!settled && now < s.busyUntil && !!act !== s.isActing) {
      toEye(SETTLE_MS);
      s.relaxTimer = setTimeout(() => feel(name, true), SETTLE_MS);
      return;
    }
    const blend = now < s.busyUntil ? blendFromNow(act ? "act" : "eye") : null;
    clearTimeout(s.relaxTimer);
    clearTimeout(s.holdTimer);
    s.mood = name;
    s.lastMoveAt = now;
    e.stir();
    s.busyUntil = stay ? Infinity : now + duration + 200;
    eye.classList.remove("is-blinking", "is-held", "is-field");
    s.animations.forEach((part) => part.cancel());
    s.animations = run(parts, { duration, easing });
    if (stay) {
      // Freeze the mood at its still point and keep it until something else comes.
      const poses = s.animations;
      s.holdTimer = setTimeout(
        () => {
          poses.forEach((part) => {
            part.pause();
            part.currentTime = duration * stillAt(duration);
          });
          eye.classList.add("is-held");
          eye.classList.toggle("is-field", field);
        },
        duration * stillAt(duration),
      );
    }
    if (blend) s.animations = [...s.animations, ...blend()];
    s.isActing = !!act;
    s.heldMood = stay ? name : null;
    if (!stay)
      s.holdTimer = setTimeout(() => {
        s.isActing = false;
        s.mood = null;
        if (s.standingMood) feel(s.standingMood);
      }, duration);
  };

  return { toEye, relax, feel, run };
}
