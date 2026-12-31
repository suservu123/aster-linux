// Vibration tab. Every test here has a stop.
//
// Uses: ../labStage.tsx, ../labWords.ts
// Used by: ../ControllerLab.tsx, ./Advanced.tsx

import { useRef } from "react";
import { useEvery, type Hub } from "../labStage";
import { l } from "../labWords";

export function Vibration({
  how,
  buzz,
  strength,
}: {
  how: "pad" | "steam" | null;
  buzz: [number, number] | null;
  strength: number;
}) {
  if (!how)
    return (
      <div className="lab-card at-foot">
        <h3>{l("noRumble")}</h3>
        <p className="lab-dim">{l("noRumbleNote")}</p>
      </div>
    );
  return (
    <>
      {([0, 1] as const).map((side) => (
        <div
          key={side}
          className={`lab-card lab-motor ${side ? "at-right" : "at-left"}${buzz?.[side] ? " is-on" : ""}`}
        >
          <h3>{l(side ? "rightMotor" : "leftMotor")}</h3>
          <p className="lab-big">{buzz?.[side] ? `${strength}%` : l("quiet")}</p>
          <div className="lab-meter">
            <i style={{ transform: `scaleX(${buzz?.[side] ? strength / 100 : 0})` }} />
          </div>
        </div>
      ))}
      <p className="lab-dim at-foot">
        {l(how === "pad" ? "viaPad" : "viaSteam")}. {l("limit")}
      </p>
    </>
  );
}

export function Gaps({ hub }: { hub: Hub }) {
  const at = useRef<HTMLCanvasElement>(null),
    drawn = useRef(-1);
  useEvery(100, () => {
    const canvas = at.current,
      g = canvas?.getContext("2d"),
      { gaps, last } = hub.beat;
    if (!canvas || !g || last === drawn.current) return;
    drawn.current = last;
    const sharp = Math.min(2, canvas.ownerDocument.defaultView!.devicePixelRatio || 1),
      W = (canvas.width = canvas.clientWidth * sharp),
      H = (canvas.height = canvas.clientHeight * sharp),
      shown = gaps.slice(-120),
      top = Math.max(20, ...shown);
    g.fillStyle = getComputedStyle(canvas).color;
    shown.forEach((gap, i) => {
      const h = Math.max(2, (gap / top) * H);
      g.fillRect((i / 120) * W, H - h, W / 120 - 2, h);
    });
  });
  return <canvas ref={at} className="lab-gaps" />;
}
