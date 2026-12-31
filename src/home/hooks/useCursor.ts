// The chosen item on a game page: action button, screenshot, menu option.
//
// Uses: ../../input/input.ts
// Used by: ./useHomeState.ts

import type { RefObject } from "react";
import { useEffect, useState } from "react";

import { inputNow, watchInput } from "../../input/input";

export function useCursor(root: RefObject<HTMLDivElement | null>) {
  const [button, setButton] = useState(0);
  const [shot, setShot] = useState(0);
  const [option, setOption] = useState(0);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const { pads } = inputNow(),
      doc = root.current!.ownerDocument,
      forget = () => setArmed(false);
    const stop = watchInput(() => {
      if (inputNow().pads !== pads) forget();
    });
    doc.addEventListener("visibilitychange", forget);
    return () => {
      stop();
      doc.removeEventListener("visibilitychange", forget);
    };
  }, [armed]);
  return { button, setButton, shot, setShot, option, setOption, armed, setArmed };
}
