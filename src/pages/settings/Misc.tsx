// Accessibility, logs and about.
//
// Uses: ../../animation/Crab.tsx, ../../animation/eye/signals.ts, ../../components/notice.tsx, ../../core/log.ts,
//   ../../core/machine.ts, ../../core/update.ts, ../../core/version.ts, ../../core/words.ts,
//   ../../home/hooks/useColours.ts, ../../input/input.ts, ./Companion.tsx, ./shared.tsx, ../../steam/steam.ts
// Used by: ../../index.tsx, ../panes.tsx
// Python: export_log (main.py)

import { Navigation } from "@decky/ui";
import { useRef, type CSSProperties } from "react";
import { feel } from "../../animation/eye/signals";
import { useColours } from "../../home/hooks/useColours";
import { callable } from "@decky/api";
import { asking, lines, note, reason } from "../../core/log";
import { Crab } from "../../animation/Crab";
import { INPUTS } from "../../input/input";
import { SCREENS } from "../../core/machine";
import { showText, updateNow, useUpdate } from "../../components/notice";
import { lookForUpdate } from "../../core/update";
import { version } from "../../core/version";
import { readShelf } from "../../steam/steam";
import { w } from "../../core/words";
import { type Pane, useRows, percent, useSample } from "./shared";
import { BigEye } from "./Companion";

export function Accessibility(): Pane {
  const { settings, toggle, slider, choice } = useRows();
  return {
    art: (
      <div className={`read-view${settings.contrast ? " is-strong" : ""}`}>
        <span>Aa</span>
        <div>
          <h2>{w("sample")}</h2>
          <p>{w("sampleNote")}</p>
          <b>{w("apply")}</b>
        </div>
      </div>
    ),
    rows: [
      slider("text", "text"),
      toggle("contrast", "contrast", "contrastNote"),
      slider("scale", "scale"),
      toggle("calm", "calm", "calmNote"),
      choice("input", "input", INPUTS, ["auto", "inputPad", "inputTouch", "inputMouse", "inputStream"], "inputNote"),
      choice("screen", "screenKind", SCREENS, ["auto", "handheld", "tv"], "screenNote"),
      slider("safe", "safe", percent, "safeNote"),
      slider("notch", "notch", percent, "notchNote"),
    ],
  };
}

export const showLog = () => showText(lines.slice(0, 24).join("\n"));

const saveLog = asking(callable<[string], string>("export_log"));

export const exportLog = () =>
  void saveLog([`Aster ${version}`, new Date().toLocaleString(), navigator.userAgent, "", ...lines].join("\n")).then(
    (file) => showText(`${w("exported")}\n${file}`),
    (error) => {
      note("log export failed", error);
      showText(`${w("exportFailed")}\n${reason(error)}`);
    },
  );

const LAYERS = ["enabled", "downloads", "settings", "media", "friends", "store"] as const;

export function Advanced(): Pane {
  const { settings, toggle } = useRows(),
    { scene } = useSample();
  return {
    art: (
      <div className="layers">
        {LAYERS.map((key, i) => (
          <div key={key} className={`layer${settings[key] ? " is-on" : ""}`} style={{ "--i": i } as CSSProperties}>
            {scene?.hero && <img src={scene.hero} alt="" />}
            <b>{w(key === "enabled" ? "home" : key)}</b>
          </div>
        ))}
      </div>
    ),
    rows: [
      toggle("enabled", "home", "homeOff"),
      ...(["downloads", "settings", "media", "friends", "store", "menus"] as const).map((key) =>
        toggle(key, key, undefined, !settings.enabled),
      ),
      { kind: "press", id: "log", label: w("log"), run: showLog },
      { kind: "press", id: "exportLog", label: w("exportLog"), note: w("exportNote"), run: exportLog },
    ],
  };
}

export function About(): Pane {
  const found = useUpdate();
  const host = useRef<HTMLDivElement>(null),
    colours = useColours(readShelf()[0], host);
  return {
    art: (
      <div ref={host} className="about">
        <div className="stage" style={{ "--stage-eye": 0.82, "--aster-eye": 1 } as CSSProperties}>
          <BigEye colours={colours}>
            <Crab />
          </BigEye>
        </div>
        <div className="view-side">
          <h1>Aster</h1>
          <p>
            {w("version")} {version} · Linux
          </p>
          <p>{w("by")}</p>
          <p>{w("builtWith")}</p>
          <small>{w("licence")}</small>
        </div>
      </div>
    ),
    rows: [
      found.at === "newer"
        ? {
            kind: "press",
            id: "update",
            label: `${w("update")} v${found.release.version}`,
            note: w("updateNote"),
            run: () => updateNow(),
          }
        : {
            kind: "press",
            id: "update",
            label: w("updateCheck"),
            value: found.at === "unknown" ? undefined : w(found.at),
            run: () => void lookForUpdate(true),
          },
      {
        kind: "press",
        id: "play",
        label: w("play"),
        run: () => feel((["cheer", "party", "curious", "startle", "smile"] as const)[(Math.random() * 5) | 0]),
      },
      {
        kind: "press",
        id: "source",
        label: w("source"),
        value: "github.com/suservu123/aster-linux",
        run: () => Navigation.NavigateToExternalWeb("https://github.com/suservu123/aster-linux"),
      },
    ],
  };
}
