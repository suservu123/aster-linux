// Overview tab.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ./shared.tsx, ../../core/words.ts, ../../input/buttons.ts,
//   ../../input/pads.ts, ../../pages/settings/Controller.tsx
// Used by: ../ControllerLab.tsx, ./Buttons.tsx, ./Diagnostics.tsx

import { type CSSProperties } from "react";
import { signOf } from "../../input/buttons";
import { STILL, WAYS, wayOf } from "../lab";
import { type Hub } from "../labStage";
import { l } from "../labWords";
import { padNames } from "../../pages/settings/Controller";
import { chargeColour, padsOf } from "../../input/pads";
import { w } from "../../core/words";
import { type Tool, steam, Fact, Live } from "./shared";

export function Overview({ hub, kind, raw }: Tool) {
  const pad = padsOf(steam.ControllerStore).find(({ index }) => index === raw?.nControllerIndex),
    dead = [raw?.nLStickDeadzone, raw?.nRStickDeadzone].filter((v) => Number.isFinite(v));
  return (
    <div className="lab-card at-right">
      <h2>{raw ? raw.strName || padNames()[kind] : w("noPad")}</h2>
      <p className={raw ? "lab-on" : "lab-dim"}>
        {raw ? (
          <>
            <i />
            {w("connected")}
          </>
        ) : (
          w("noPadNote")
        )}
      </p>
      <div className="lab-facts">
        <Fact name={l("link")}>
          {!raw
            ? "–"
            : kind === "deck"
              ? w("builtIn")
              : raw.bBluetooth
                ? w("bluetooth")
                : raw.bWireless
                  ? w("wireless")
                  : w("usb")}
        </Fact>
        <Fact name={l("battery")}>
          {pad?.percent != null ? (
            <span style={{ color: chargeColour(pad.percent) }}>{pad.percent}%</span>
          ) : (
            l("unknown")
          )}
        </Fact>
        <Fact name={l("live")} wide>
          <Live
            hub={hub}
            of={({ keys, left, right, l2, r2 }) =>
              [...keys]
                .map((key) => signOf(kind, key))
                .concat(
                  Math.hypot(...left) > 0.15 ? "L" : [],
                  Math.hypot(...right) > 0.15 ? "R" : [],
                  l2 > 0.02 && !keys.has("l2") ? "L2" : [],
                  r2 > 0.02 && !keys.has("r2") ? "R2" : [],
                )
                .join("  ") || l("waiting")
            }
          />
        </Fact>
        <Fact name={l("source")}>
          <Live hub={hub} of={() => (hub.reading === STILL ? "–" : l(hub.whole ? "steamState" : "messages"))} />
        </Fact>
        <Fact name={l("dead")}>{dead.length ? dead.join(" / ") : l("unknown")}</Fact>
      </div>
      <p className="lab-dim">{l("steamNote")}</p>
    </div>
  );
}

export function Ways({ hub }: { hub: Hub }) {
  const now = wayOf(hub.reading.keys);
  return (
    <div className="lab-ways">
      {WAYS.map((way, i) => (
        <i
          key={way}
          style={{ "--turn": `${i * 45}deg` } as CSSProperties}
          className={`${hub.buttons.ways.has(way) ? "is-seen" : ""}${now === way ? " is-now" : ""}`}
        />
      ))}
      <b>{hub.buttons.ways.size}/8</b>
    </div>
  );
}
