// Where the pupil looks, and blinking.
//
// Uses: ./context.ts, ./timing.ts
// Used by: ./context.ts, ./useEyeLife.ts

import { REACH } from "./timing.ts";
import type { EyeContext } from "./context.ts";

export function createGaze(e: EyeContext) {
  const { eye, win, s } = e;
  const dots = eye.querySelectorAll<SVGElement>(".eye-dot");

  /** x and y are directions; 1 or more means as far as the pupil can go. */
  const look = (x: number, y: number) => {
    s.lastMoveAt = performance.now();
    clearTimeout(s.settleTimer);
    const far = Math.max(1, Math.hypot(x, y));
    const to = `translate(${Math.round((x / far) * REACH)}px, ${Math.round((y / far) * REACH)}px)`;
    if (to === s.gazeCss) return;
    s.gazeCss = to;
    dots.forEach((dot) => {
      dot.style.transform = to;
    });
    eye.style.setProperty("--aster-lead", `translate(${(x / far) * 3}px, ${(y / far) * 3}px)`);
  };

  /** Look toward a point of the screen. */
  const lookToward = (x: number, y: number) => {
    const box = eye.getBoundingClientRect(),
      near = win.innerWidth * 0.12;
    look((x - box.x - box.width / 2) / near, (y - box.y - box.height / 2) / near);
  };

  /** Back to the middle, unless a stick is still held. */
  const settle = () => {
    if (!s.stickIsHeld) look(0, 0);
  };

  /** A short look that settles back by itself. */
  const glance = (x: number, y: number, ms = 450) => {
    if (s.stickIsHeld) return;
    clearTimeout(s.dizzyTimer);
    look(x, y);
    s.settleTimer = setTimeout(settle, ms);
  };

  const blink = () => {
    if (performance.now() < s.busyUntil || s.sleepDepth) return;
    eye.classList.add("is-blinking");
    setTimeout(() => eye.classList.remove("is-blinking"), 110);
  };

  return { look, lookToward, settle, glance, blink };
}
