// The colours of the eyelid: taken from the game, flowing slowly, and resting when nobody is there.
// Returns a ref holding "stir": call it to make the colours flow again.
//
// Uses: ./timing.ts, ../../core/beat.ts, ../../core/front.ts, ../../theme/colours.ts
// Used by: ../Eye.tsx

import { useEffect, useRef, type RefObject } from "react";
import { isSeen } from "../../core/front.ts";
import { tendSoon } from "../../core/beat.ts";
import { colourLoop } from "../../theme/colours.ts";
import { REST_MS } from "./timing.ts";

export function useLidColours(root: RefObject<HTMLDivElement | null>, colours: string[], fixed: string) {
  const fades = useRef<Animation[]>([]);
  const loopsNow = useRef<Animation[]>([]),
    restTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stir = useRef(() => {
    const pace = (rate: number) => loopsNow.current.forEach((one) => one.updatePlaybackRate(rate));
    const slower = (rate: number) => {
      if (rate < 0.1) return loopsNow.current.forEach((one) => one.pause());
      pace(rate);
      restTimer.current = setTimeout(slower, 120, rate - 0.1);
    };
    clearTimeout(restTimer.current);
    if (!root.current || !isSeen(root.current.ownerDocument)) return;
    pace(1);
    loopsNow.current.forEach((one) => one.playState === "paused" && one.play());
    restTimer.current = setTimeout(slower, REST_MS, 0.9);
  });
  useEffect(() => {
    const loop = fixed ? [] : colourLoop(colours),
      stops = [...root.current!.querySelectorAll(".lid-stop")];
    const shown = stops.map((stop) => getComputedStyle(stop).stopColor);
    fades.current.forEach((one) => one.cancel());
    const loops = loop.length
      ? stops.map((stop, i) =>
          stop.animate(
            loop.map((stopColor) => ({ stopColor })),
            { duration: 6000, delay: -2000 * (2 - i), iterations: Infinity },
          ),
        )
      : [];
    fades.current = [
      ...loops,
      ...stops.map((stop, i) => stop.animate([{ stopColor: shown[i] }, {}], { duration: 700, easing: "ease-in-out" })),
    ];
    loopsNow.current = loops;
    tendSoon();
    if (!isSeen(root.current!.ownerDocument)) return loops.forEach((one) => one.pause());
    stir.current();
  }, [colours.join(), fixed]);
  useEffect(
    () => () => {
      clearTimeout(restTimer.current);
      fades.current.forEach((one) => one.cancel());
    },
    [],
  );
  return stir;
}
