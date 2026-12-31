// Raw controller data from Steam.
//
// Uses: ../core/log.ts, ./buttons.ts, ./pads.ts
// Used by: ../controller/ControllerLab.tsx, ../controller/PadStage.tsx

import * as DFL from "@decky/ui";
import type { Feed } from "./buttons.ts";
import { note } from "../core/log.ts";
import { padsOf } from "./pads.ts";

let service: any;
export function padFeed(): Feed | undefined {
  try {
    service ??= (DFL as any).findModuleExport?.(
      (one: any) =>
        typeof one?.StartControllerStateFlow === "function" &&
        typeof one.RegisterForNotifyAxesStateChanged === "function",
    );
  } catch (error) {
    note("controller feed", error);
  }
  if (!service) note("controller feed", new Error("Steam's service was not found"));
  return service && { service, pads: () => padsOf((globalThis as any).ControllerStore).map((pad) => pad.index) };
}
