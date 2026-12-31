// Buttons tab.
//
// Uses: ../labStage.tsx, ../labWords.ts, ../padPlans.ts, ./Overview.tsx, ./shared.tsx, ../../input/buttons.ts
// Used by: ../ControllerLab.tsx, ./Diagnostics.tsx

import { signOf, type Key } from "../../input/buttons";
import { useChanges, type Hub } from "../labStage";
import { l } from "../labWords";
import type { PadKind } from "../padPlans";
import { wantedOf, type Tool, Fact } from "./shared";
import { Ways } from "./Overview";

export function Keys({ hub, kind, only }: { hub: Hub; kind: PadKind; only?: Key[] }) {
  return (
    <div className="lab-keys">
      {(only ?? wantedOf(kind)).map((key) => (
        <span
          key={key}
          className={`${hub.buttons.seen.has(key) ? "is-seen" : ""}${hub.reading.keys.has(key) ? " is-now" : ""}`}
        >
          {signOf(kind, key)}
        </span>
      ))}
    </div>
  );
}

export function Buttons({ hub, kind }: Tool) {
  useChanges(hub);
  const left = wantedOf(kind).filter((key) => !hub.buttons.seen.has(key)).length;
  return (
    <>
      <div className="lab-card at-left">
        <h3>{left ? l("left", { n: left }) : l("all")}</h3>
        <Keys hub={hub} kind={kind} />
      </div>
      <div className="lab-card at-right">
        <h4>{l("dpad")}</h4>
        <Ways hub={hub} />
        <Fact name={l("together")}>{hub.buttons.most}</Fact>
      </div>
      <div className="lab-card lab-history at-foot">
        <h4>{l("history")}</h4>
        {hub.buttons.history.length ? (
          hub.buttons.history.slice(0, 14).map((one) => (
            <p key={`${one.at}${one.key}${one.down}`} className={one.down ? "is-down" : ""}>
              <b>{signOf(kind, one.key)}</b>
              {one.long === undefined ? l("down") : `${Math.round(one.long)} ms`}
            </p>
          ))
        ) : (
          <p className="is-none">{l("noHistory")}</p>
        )}
      </div>
    </>
  );
}
