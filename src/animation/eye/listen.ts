// What the eye watches by itself: mouse, clicks, controller sticks and whether the page is visible.
// Returns a function that stops all of it.
//
// Uses: ./context.ts, ./signals.ts, ./timing.ts, ../../core/beat.ts, ../../core/front.ts, ../../core/settings.ts
// Used by: ./useEyeLife.ts

import { currentSettings } from "../../core/settings.ts";
import { isSeen, watchSeen } from "../../core/front.ts";
import { stirred } from "../../core/beat.ts";
import { DEAD } from "./timing.ts";
import { activePad, feel, setActivePad } from "./signals.ts";
import type { EyeContext } from "./context.ts";

export function listen(e: EyeContext) {
  const { eye, doc, s } = e;

  const onVisibility = () => {
    const visible = isSeen(doc);
    for (const move of eye.getAnimations({ subtree: true }))
      if (!("animationName" in move)) visible ? move.playState === "paused" && move.play() : move.pause();
    if (!visible) return;
    e.sleep.wake();
    setTimeout(() => e.mood.feel("greet"), 700);
  };
  const onMouse = (event: PointerEvent) => {
    if (!currentSettings().mouse) return;
    e.sleep.wake();
    e.gaze.lookToward(event.clientX, event.clientY);
    s.settleTimer = setTimeout(e.gaze.settle, 1200);
  };
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest(".aster-home :is(.shelf-slot, .lib-card, .btn, .shot, .option)"))
      feel("cheer");
  };
  const onPress = () => e.sleep.wake();

  /** The eye follows a stick; let go, and it looks at what is chosen. */
  const onSticks = (changes: any[]) => {
    for (const change of changes) {
      const { unControllerIndex, sLeftStickX = 0, sLeftStickY = 0, sRightStickX = 0, sRightStickY = 0 } = change;
      setActivePad(unControllerIndex ?? activePad);
      const [x, y] = [
        [sRightStickX, sRightStickY],
        [sLeftStickX, sLeftStickY],
      ]
        .map(([a, b]) => [a / 32767, -b / 32767])
        .find(([a, b]) => Math.hypot(a, b) > DEAD) ?? [0, 0];
      if (x || y) stirred();
      if ((x || y) && currentSettings().sticks) {
        e.sleep.wake();
        s.stickIsHeld = true;
        e.gaze.look(x, y);
      } else if (s.stickWasUsed) {
        s.stickIsHeld = false;
        const chosen = doc.querySelector(".aster-home .is-focused")?.getBoundingClientRect();
        if (chosen?.width) e.gaze.lookToward(chosen.x + chosen.width / 2, chosen.y + chosen.height / 2);
        s.settleTimer = setTimeout(e.gaze.settle, chosen?.width ? 650 : 0);
      }
      s.stickWasUsed = !!(x || y);
    }
  };

  let sticks: { unregister?: () => void } | undefined;
  /** Sticks and idle behaviour run only while the page is visible. */
  const liveWhenSeen = () => {
    e.sleep.stopIdle();
    sticks?.unregister?.();
    sticks = undefined;
    if (!isSeen(doc)) return;
    sticks = (globalThis as any).SteamClient?.Input?.RegisterForControllerStateChanges?.(onSticks);
    e.sleep.startIdle();
  };

  const unwatch = watchSeen(doc, onVisibility);
  doc.addEventListener("pointermove", onMouse);
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("pointerdown", onPress, true);
  liveWhenSeen();
  const unwatchLive = watchSeen(doc, liveWhenSeen);

  return () => {
    unwatch();
    unwatchLive();
    doc.removeEventListener("pointermove", onMouse);
    doc.removeEventListener("pointerdown", onPress, true);
    doc.removeEventListener("click", onClick, true);
    sticks?.unregister?.();
    e.sleep.stopIdle();
  };
}
