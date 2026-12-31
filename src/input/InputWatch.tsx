// Invisible component that notices which controller type is in use.
//
// Uses: ../core/front.ts, ../core/settings.ts, ./input.ts, ./pads.ts, ../pages/settings/Controller.tsx
// Used by: ../index.tsx

import { useEffect, useRef } from "react";
import { every } from "../core/front";
import { followInput, setPads } from "./input";
import { padsOf } from "./pads";
import { padInUse } from "../pages/settings/Controller";
import { useSettings } from "../core/settings";

export function InputWatch() {
  const settings = useSettings(),
    root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!settings.enabled) return;
    const unfollow = followInput(root.current!.ownerDocument);
    const look = () => setPads(padsOf((globalThis as any).ControllerStore).length, padInUse()?.eControllerType);
    look();
    const rest = every(300, look);
    return () => {
      unfollow();
      rest();
    };
  }, [settings.enabled]);
  return <div ref={root} />;
}
