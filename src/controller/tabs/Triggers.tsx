// Triggers tab.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ./Analog.tsx, ./shared.tsx, ../../input/buttons.ts
// Used by: ../ControllerLab.tsx

import { useRef } from "react";
import { signOf } from "../../input/buttons";
import { type Reading } from "../lab";
import { useFrame, type Hub } from "../labStage";
import { l } from "../labWords";
import { type Tool, Live, percent } from "./shared";
import { Chart } from "./Analog";

export function Triggers({ hub, kind }: Tool) {
  return (
    <>
      <Pull hub={hub} side={0} name={signOf(kind, "l2")} />
      <Pull hub={hub} side={1} name={signOf(kind, "r2")} />
      <div className="lab-card at-foot">
        <Chart hub={hub} kind={kind} of={[4, 5]} title={l("triggers")} peaks />
      </div>
    </>
  );
}

function Pull({ hub, side, name }: { hub: Hub; side: 0 | 1; name: string }) {
  const bar = useRef<HTMLDivElement>(null),
    value = (r: Reading) => (side ? r.r2 : r.l2),
    log = () => hub.triggers[side];
  useFrame(hub, () => {
    bar.current?.style.setProperty("--pull", String(value(hub.reading)));
    bar.current?.style.setProperty("--most", String(log().max));
  });
  return (
    <div className={`lab-card lab-pull ${side ? "at-right" : "at-left"}`} ref={bar}>
      <h3>{name}</h3>
      <div className="lab-tube">
        <i />
        <u />
      </div>
      <p className="lab-big">
        <Live hub={hub} of={(r) => percent(value(r))} />
      </p>
      <dl>
        <dt>{l("most")}</dt>
        <dd>
          <Live hub={hub} of={() => percent(log().max)} />
        </dd>
        <dt>{l("back")}</dt>
        <dd>
          <Live hub={hub} of={() => l(log().released ? "yes" : "notYet")} />
        </dd>
        <dt>{l("steps")}</dt>
        <dd>
          <Live hub={hub} of={() => String(log().levels.size)} />
        </dd>
      </dl>
    </div>
  );
}
