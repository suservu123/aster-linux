// Always there: tells the pages what the player steers with.
import { useEffect, useRef } from "react";
import { every } from "./front";
import { followInput, setPads } from "./input";
import { padsOf } from "./pads";
import { padInUse } from "./panes";
import { useSettings } from "./settings";

export function InputWatch() {
  const settings = useSettings(), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!settings.enabled) return;
    const unfollow = followInput(root.current!.ownerDocument);
    const look = () => setPads(padsOf((globalThis as any).ControllerStore).length, padInUse()?.eControllerType);
    look();
    const rest = every(300, look);
    return () => { unfollow(); rest(); };
  }, [settings.enabled]);
  return <div ref={root} />;
}
