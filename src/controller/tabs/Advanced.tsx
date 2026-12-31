// Raw data tab.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ./Analog.tsx, ./Vibration.tsx, ./shared.tsx
// Used by: ../ControllerLab.tsx

import { useRef } from "react";
import { type BeatLog } from "../lab";
import { useFrame } from "../labStage";
import { l } from "../labWords";
import { type Tool, Live, Fact, Badge } from "./shared";
import { Chart } from "./Analog";
import { Gaps } from "./Vibration";

export function Advanced({ hub, kind, light, touch }: Tool & { light: string | null | undefined; touch: boolean }) {
  const area = useRef<HTMLDivElement>(null);
  const beat = (of: (found: NonNullable<BeatLog["found"]>) => string) => (
    <Live
      hub={hub}
      of={() => {
        const { found } = hub.beat;
        return found ? of(found) : "–";
      }}
    />
  );
  useFrame(hub, () =>
    area.current?.querySelectorAll<HTMLElement>("i").forEach((dot, i) => {
      const at = hub.reading.touch[i];
      dot.style.opacity = at ? "1" : "0";
      if (at) {
        dot.style.left = `${50 + at[0] * 50}%`;
        dot.style.top = `${50 - at[1] * 50}%`;
      }
    }),
  );
  return (
    <>
      <div className="lab-card at-left">
        <Chart hub={hub} kind={kind} of={[0, 1, 2, 3, 4, 5]} low={-1} title={l("signals")} />
      </div>
      <div className="lab-card at-foot">
        <div className="lab-facts">
          <Fact name={l("rate")}>{beat(({ rate }) => `${rate.toFixed(0)} / s`)}</Fact>
          <Fact name={l("between")}>{beat(({ middle }) => `${middle.toFixed(1)} ms`)}</Fact>
          <Fact name={l("slowest")}>{beat(({ slowest }) => `${slowest.toFixed(1)} ms`)}</Fact>
        </div>
        <div className="lab-gap">
          <small>{l("gaps")}</small>
          <Gaps hub={hub} />
        </div>
        <p className="lab-dim">{l("rateNote")}</p>
      </div>
      <div className="lab-card at-right">
        <h4>
          {l("touchpad")}
          {!touch && <Badge of="unsupported" />}
        </h4>
        {touch && (
          <div className="lab-touch" ref={area}>
            <i />
            <i />
          </div>
        )}
        <h4>
          {l("light")}
          {light === undefined && <Badge of="unsupported" />}
        </h4>
        {light !== undefined && (
          <>
            <div className="lab-light" style={{ background: light ?? "transparent" }} />
            <p className="lab-dim">{l("lightNote")}</p>
          </>
        )}
        <h4>
          {l("adaptive")}
          <Badge of="unsupported" />
        </h4>
        <h4>
          {l("raw")}
          <Badge of="unsupported" />
        </h4>
        <p className="lab-dim">{l("needsBackend")}</p>
      </div>
    </>
  );
}
