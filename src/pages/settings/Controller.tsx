// Controller settings.
//
// Uses: ../../controller/PadStage.tsx, ../../core/words.ts, ../../input/input.ts, ../../input/pads.ts, ../rows.tsx,
//   ./shared.tsx
// Used by: ../../controller/ControllerLab.tsx, ../../controller/tabs/Overview.tsx, ../../input/InputWatch.tsx,
//   ../panes.tsx

import { Navigation } from "@decky/ui";
import { useRef, type CSSProperties } from "react";
import { chargeColour, padsOf } from "../../input/pads";
import { kindOf, PadStage, type PadKind } from "../../controller/PadStage";
import { INPUTS } from "../../input/input";
import type { Row } from "../rows";
import { w } from "../../core/words";
import { steam, type Shared, type Pane, useRows, useTick } from "./shared";

const allPads = (): any[] => steam.ControllerStore?.GetControllers?.() ?? [];

export const padInUse = () => {
  const pads = padsOf(steam.ControllerStore),
    all = allPads();
  return (
    all.find((one) => one.nControllerIndex === pads[pads.length - 1]?.index) ??
    all.find((one) => one.eControllerType === 4)
  );
};

const BLUETOOTH = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7.500l10 9L12 21V3l5 4.500l-10 9" />
    </svg>
  ),
  PLUG = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 3v5M15 3v5M6.500 8h11v3a5.500 5.500 0 0 1-11 0zM12 16.500V21" />
    </svg>
  );

const openPadSettings = () =>
  steam.SteamUIStore?.WindowStore?.GamepadUIMainWindowInstance?.Navigator?.Settings?.("Controller") ??
  Navigation.Navigate("/settings/controller");

export const padNames = (): Record<PadKind, string> => ({
  dualsense: "DualSense",
  dualshock: "DualShock 4",
  xbox: "Xbox Controller",
  switch: "Switch Pro Controller",
  deck: "Steam Deck",
  generic: w("generic"),
});

export function Controller({ openLab }: Shared): Pane {
  const inputRow = useRows().choice(
    "input",
    "input",
    INPUTS,
    ["auto", "inputPad", "inputTouch", "inputMouse", "inputStream"],
    "inputNote",
  );
  useTick(1000);
  const raw = padInUse(),
    pad = padsOf(steam.ControllerStore).find(({ index }) => index === raw?.nControllerIndex);
  const last = useRef(raw);
  if (raw) last.current = raw;
  const shown = raw ?? last.current,
    kind = kindOf(shown?.eControllerType);
  const line = !raw
    ? w("noPadNote")
    : kind === "deck"
      ? w("builtIn")
      : raw.bBluetooth
        ? w("bluetooth")
        : raw.bWireless
          ? w("wireless")
          : w("usb");
  const rumble = raw?.eRumblePreference;
  return {
    art: (
      <div className={"pad-view"}>
        <PadStage kind={kind} index={raw?.nControllerIndex} away={!raw} />
        <div className="pad-about">
          <h2>{raw ? raw.strName || padNames()[kind] : w("noPad")}</h2>
          {raw ? (
            <p className="pad-on">
              <i />
              {w("connected")}
            </p>
          ) : (
            <p className="pad-line">{line}</p>
          )}
          {raw && (
            <p className="pad-line">
              {raw.bBluetooth || raw.bWireless ? BLUETOOTH : PLUG}
              {line}
              {pad?.percent != null && (
                <>
                  <em />
                  <span className="pad-cell" style={{ "--charge": chargeColour(pad.percent) } as CSSProperties}>
                    <i style={{ transform: `scaleX(${pad.percent / 100})` }} />
                  </span>
                  {pad.percent}%
                </>
              )}
            </p>
          )}
          {raw && kind !== "deck" && (pad?.charging || pad?.percent == null) && (
            <p className="pad-small">{pad?.charging ? w("charging") : w("batteryUnknown")}</p>
          )}
        </div>
      </div>
    ),
    rows: [
      inputRow,
      { kind: "press", id: "test", label: "Controller Lab", note: w("testNote"), run: openLab },
      ...(raw && rumble != null && steam.SteamClient?.Input?.SetControllerRumbleSetting
        ? [
            {
              kind: "toggle",
              id: "rumble",
              label: w("vibration"),
              note: w("vibrationNote"),
              on: rumble === 1,
              set: (on: boolean) => steam.SteamClient.Input.SetControllerRumbleSetting(raw.nControllerIndex, on),
            } as Row,
          ]
        : []),
      { kind: "press", id: "prompts", label: w("prompts"), note: w("inSteam"), run: openPadSettings },
      { kind: "press", id: "steamPad", label: w("steamPad"), note: w("inSteam"), run: openPadSettings },
    ],
  };
}
