// Brings the eye to life: builds its parts when it appears and stops everything when it goes.
//
// Uses: ./acts.ts, ./context.ts, ./gaze.ts, ./listen.ts, ./live.ts, ./mood.ts, ./napCrab.ts, ./signals.ts, ./sleep.ts,
//   ./state.ts, ../../video/player/pause.ts
// Used by: ../Eye.tsx

import { useEffect, type RefObject } from "react";
import { sleepTrailers } from "../../video/player/pause.ts";
import { eyes, greeted, markGreeted, setEyeNow, setSulkSoon, sulkSoon } from "./signals.ts";
import { newEyeState, type Crab } from "./state.ts";
import type { EyeContext } from "./context.ts";
import { createGaze } from "./gaze.ts";
import { createMood } from "./mood.ts";
import { createSleep } from "./sleep.ts";
import { createNapCrab } from "./napCrab.ts";
import { createActs } from "./acts.ts";
import { createLive } from "./live.ts";
import { listen } from "./listen.ts";

export function useEyeLife(
  root: RefObject<HTMLDivElement | null>,
  stir: RefObject<() => void>,
  setAsleep: (asleep: boolean) => void,
  setCrab: (crab: Crab) => void,
) {
  useEffect(() => {
    const eye = root.current!,
      doc = eye.ownerDocument;
    const e = {
      eye,
      doc,
      win: doc.defaultView!,
      s: newEyeState(),
      stir: () => stir.current(),
      setAsleep,
      setCrab,
      // The five parts are added just below; they only call each other later.
    } as unknown as EyeContext;
    e.gaze = createGaze(e);
    e.mood = createMood(e);
    e.sleep = createSleep(e);
    e.crab = createNapCrab(e);
    e.acts = createActs(e);

    const mine = createLive(e);
    setEyeNow(mine);
    eyes.push(mine);
    if (sulkSoon) e.mood.feel("sulk");
    const hello = greeted || sulkSoon ? undefined : setTimeout(() => e.mood.feel("greet"), 1100);
    markGreeted();
    setSulkSoon(false);
    const stopListening = listen(e);

    return () => {
      eyes.splice(eyes.indexOf(mine), 1);
      setEyeNow(eyes[eyes.length - 1] ?? null);
      sleepTrailers(false);
      e.acts.leave();
      const { s } = e;
      [...s.crabTimers, ...s.kickTimers, s.settleTimer, s.dizzyTimer, hello, s.relaxTimer, s.holdTimer].forEach(
        clearTimeout,
      );
      stopListening();
    };
  }, []);
}
