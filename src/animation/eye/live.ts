// What other files can ask of an eye on screen (see ./signals.ts).
//
// Uses: ./context.ts, ./signals.ts, ./timing.ts
// Used by: ./useEyeLife.ts

import type { Live } from "./signals.ts";
import { RELAX_MS } from "./timing.ts";
import type { EyeContext } from "./context.ts";

export function createLive(e: EyeContext): Live {
  const { s } = e;
  const recent = (times: number[], ms: number) => times.filter((time) => performance.now() - time < ms);
  return {
    leave: e.acts.leave,
    duet: e.acts.duet,
    kick: e.acts.kick,
    rest: () => {
      if (s.heldMood && s.heldMood !== s.standingMood) e.mood.relax();
    },
    stand: (name) => {
      const was = s.standingMood;
      s.standingMood = name;
      if (s.heldMood ? s.heldMood === was : name === "field" || performance.now() > s.busyUntil) e.mood.relax();
    },
    look: (x, y) => {
      e.sleep.wake();
      e.gaze.glance(x, y);
      clearTimeout(s.relaxTimer);
      if (!s.standingMood || s.heldMood !== s.standingMood) s.relaxTimer = setTimeout(e.mood.relax, RELAX_MS);
      s.recentLooks = [...recent(s.recentLooks, 2500), performance.now()];
      if (Math.random() < 0.15) e.gaze.blink();
      // Looking around very fast makes it dizzy.
      if (s.recentLooks.length > 13)
        s.dizzyTimer = setTimeout(() => {
          s.recentLooks = [];
          e.mood.feel("dizzy");
        }, 350);
    },
    feel: (name) => {
      e.sleep.wake();
      clearTimeout(s.dizzyTimer);
      e.mood.feel(name);
    },
    // Pushing against the edge again and again makes it cross.
    refuse: () => {
      s.recentPushes = [...recent(s.recentPushes, 2500), performance.now()];
      if (s.recentPushes.length < 4) return e.mood.feel("refuse");
      s.recentPushes = [];
      e.mood.feel("glare");
    },
  };
}
