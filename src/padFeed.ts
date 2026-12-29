import * as DFL from "@decky/ui";
import type { Feed } from "./buttons";
import { note } from "./log";
import { padsOf } from "./pads";

let service: any;
/** Steam's service that sends what a controller does. */
export function padFeed(): Feed | undefined {
  try {
    service ??= (DFL as any).findModuleExport?.((one: any) => typeof one?.StartControllerStateFlow === "function" && typeof one.RegisterForNotifyAxesStateChanged === "function");
  } catch (error) {
    note("controller feed", error);
  }
  if (!service) note("controller feed", new Error("Steam's service was not found"));
  return service && { service, pads: () => padsOf((globalThis as any).ControllerStore).map((pad) => pad.index) };
}
