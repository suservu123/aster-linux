// Gyro and motion tab.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ./shared.tsx
// Used by: ../ControllerLab.tsx

import { useRef, useState } from "react";
import { hasMotion, type Reading } from "../lab";
import { useEvery, useFrame, type Hub } from "../labStage";
import { l } from "../labWords";
import { Live, sgn, type Tool } from "./shared";

function Axis({
  hub,
  name,
  of,
  top,
  unit,
}: {
  hub: Hub;
  name: string;
  of: (r: Reading) => number;
  top: number;
  unit: string;
}) {
  const at = useRef<HTMLDivElement>(null);
  useFrame(hub, () => at.current?.style.setProperty("--far", String(Math.max(-1, Math.min(1, of(hub.reading) / top)))));
  return (
    <div className="lab-axis" ref={at}>
      <span>{name}</span>
      <div>
        <i />
      </div>
      <b>
        <Live hub={hub} of={(r) => sgn(of(r), unit === "g" ? 2 : 0) + unit} />
      </b>
    </div>
  );
}

export function Motion({ hub }: Tool) {
  const [there, setThere] = useState(() => hasMotion(hub.reading));
  useEvery(400, () => setThere(hasMotion(hub.reading)));
  if (!there)
    return (
      <div className="lab-card at-foot">
        <h3>{l("noMotion")}</h3>
        <p className="lab-dim">{l("noMotionNote")}</p>
      </div>
    );
  return (
    <>
      <div className="lab-card at-left">
        <h3>{l("gyro")}</h3>
        {(["pitch", "yaw", "roll"] as const).map((name, i) => (
          <Axis key={name} hub={hub} name={l(name)} of={(r) => r.gyro[i]} top={360} unit="°/s" />
        ))}
      </div>
      <div className="lab-card at-right">
        <h3>{l("accel")}</h3>
        {["X", "Y", "Z"].map((name, i) => (
          <Axis key={name} hub={hub} name={name} of={(r) => r.gravity[i]} top={1.5} unit="g" />
        ))}
      </div>
    </>
  );
}
