// Analog stick tab.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ../padPlans.ts, ./shared.tsx, ../../input/buttons.ts
// Used by: ../ControllerLab.tsx, ./Advanced.tsx, ./Diagnostics.tsx, ./Triggers.tsx

import { useRef } from "react";
import { signOf } from "../../input/buttons";
import { STILL, TRACES } from "../lab";
import { useEvery, useFrame, type Hub } from "../labStage";
import { l } from "../labWords";
import type { PadKind } from "../padPlans";
import { Live, Fact, sgn, percent, type Tool } from "./shared";

export function Plot({ hub, side, dead = 0 }: { hub: Hub; side: 0 | 1; dead?: number }) {
  const at = useRef<HTMLCanvasElement>(null);
  useFrame(hub, () => {
    const canvas = at.current,
      g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const size = canvas.width,
      r = size * 0.455,
      log = hub.sticks[side],
      [x, y] = side ? hub.reading.right : hub.reading.left,
      accent = getComputedStyle(canvas).color,
      dot = (a: number) => size / 2 + a * r;
    g.clearRect(0, 0, size, size);
    const ring = (far: number, style: string, wide: number, fill?: string) => {
      g.beginPath();
      g.arc(size / 2, size / 2, r * far, 0, 7);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      g.strokeStyle = style;
      g.lineWidth = wide;
      g.stroke();
    };
    ring(1, "rgb(214 226 250 / .6)", 3, "rgb(6 14 30 / .66)");
    ring(0.5, "rgb(214 226 250 / .14)", 2);
    g.fillStyle = "rgb(214 226 250 / .14)";
    g.fillRect(size / 2 - r, size / 2 - 1, r * 2, 2);
    g.fillRect(size / 2 - 1, size / 2 - r, 2, r * 2);
    if (dead) ring(dead, "rgb(255 207 106 / .75)", 2.5, "rgb(255 207 106 / .16)");
    g.fillStyle = g.strokeStyle = accent;
    log.reach.forEach((far, i) => {
      if (!far) return;
      const a = ((i + 0.5) / log.reach.length) * 2 * Math.PI;
      g.beginPath();
      g.arc(dot(Math.cos(a) * far), dot(Math.sin(a) * far), 4.5, 0, 7);
      g.fill();
    });
    const long = log.trail.length / 2,
      count = Math.min(log.steps, long);
    g.lineCap = "round";
    for (let i = 1; i < count; i++) {
      const a = ((log.steps - count + i - 1) % long) * 2,
        b = ((log.steps - count + i) % long) * 2,
        new_ = i / count;
      g.globalAlpha = new_ ** 1.8 * 0.85;
      g.lineWidth = 2 + new_ * 7;
      g.beginPath();
      g.moveTo(dot(log.trail[a]), dot(log.trail[a + 1]));
      g.lineTo(dot(log.trail[b]), dot(log.trail[b + 1]));
      g.stroke();
    }
    g.globalAlpha = 0.28;
    g.beginPath();
    g.arc(dot(x), dot(y), size * 0.052, 0, 7);
    g.fill();
    g.globalAlpha = 1;
    g.beginPath();
    g.arc(dot(x), dot(y), size * 0.028, 0, 7);
    g.fillStyle = "#fff";
    g.fill();
  });
  return <canvas ref={at} className="lab-plot" width={640} height={640} />;
}

function Numbers({ hub, side }: { hub: Hub; side: 0 | 1 }) {
  const log = () => hub.sticks[side],
    live = (of: () => string) => <Live hub={hub} of={of} />;
  return (
    <div className={`lab-numbers ${side ? "at-right" : "at-left"}`}>
      <h3>{l(side ? "rightStick" : "leftStick")}</h3>
      <Fact name="X  Y">
        <Live
          hub={hub}
          of={(r) => {
            const [x, y] = side ? r.right : r.left;
            return `${sgn(x)}  ${sgn(-y)}`;
          }}
        />
      </Fact>
      <Fact name={l("rest")}>
        {live(() => {
          const { drift } = log();
          return drift ? `${sgn(drift.x)}  ${sgn(-drift.y)}` : "–";
        })}
      </Fact>
      <Fact name={l("circle")}>
        {live(() => {
          const { error, seen } = log().circle;
          return error === null || seen < 0.9 ? "–" : percent(error);
        })}
      </Fact>
      <Fact name={l("edge")}>{live(() => percent(log().circle.seen))}</Fact>
      <Fact name={l("range")} wide>
        {live(() => `X ${sgn(log().min[0])} … ${sgn(log().max[0])}\nY ${sgn(-log().max[1])} … ${sgn(-log().min[1])}`)}
      </Fact>
    </div>
  );
}

export function Analog({ hub, raw }: Tool) {
  const dead = [raw?.nLStickDeadzone, raw?.nRStickDeadzone].map((v) => (v > 0 && v < 32767 ? v / 32767 : 0));
  return (
    <>
      <Numbers hub={hub} side={0} />
      <Plot hub={hub} side={0} dead={dead[0]} />
      <Plot hub={hub} side={1} dead={dead[1]} />
      <Numbers hub={hub} side={1} />
      <p className="lab-dim at-foot">
        {dead[0] > 0 && (
          <span className="lab-dead">
            <i />
            {l("deadShown")} {percent(dead[0])}
          </span>
        )}
        {l("stickNote")} {l("raw")}: <b>{l("rawNo")}</b>
      </p>
    </>
  );
}

const TONES = ["#38e8ff", "#8fb4ff", "#ffcf6a", "#ff9d6c", "#63e6af", "#d8a2ff"];

export function Chart({
  hub,
  kind,
  of,
  low = 0,
  title,
  peaks,
}: {
  hub: Hub;
  kind: PadKind;
  of: number[];
  low?: -1 | 0;
  title: string;
  peaks?: boolean;
}) {
  const at = useRef<HTMLCanvasElement>(null),
    still = useRef({ of: STILL, for: 0 });
  useEvery(33, () => {
    const canvas = at.current,
      g = canvas?.getContext("2d"),
      { reading, trace } = hub;
    if (!canvas || !g) return;
    const same =
      reading === still.current.of ||
      ((["left", "right"] as const).every((k) =>
        reading[k].every((v, i) => Math.abs(v - still.current.of[k][i]) < 0.004),
      ) &&
        reading.l2 === still.current.of.l2 &&
        reading.r2 === still.current.of.r2);
    still.current = same ? { ...still.current, for: still.current.for + 1 } : { of: reading, for: 0 };
    if (still.current.for > trace.long && trace.at) return;
    trace.add(reading);
    const { clientWidth, clientHeight } = canvas,
      sharp = Math.min(2, canvas.ownerDocument.defaultView!.devicePixelRatio || 1),
      W = Math.round(clientWidth * sharp),
      H = Math.round(clientHeight * sharp),
      em = H * 0.06,
      pad = em * 1.4;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    g.clearRect(0, 0, W, H);
    const y = (v: number) => H - pad - ((v - low) / (1 - low)) * (H - pad * 2.4),
      x = (ago: number) => W - pad - (ago / (trace.long - 1)) * (W - pad * 2);
    g.fillStyle = "rgb(214 226 250 / .15)";
    for (const v of low ? [-1, 0, 1] : [0, 0.5, 1]) g.fillRect(pad, y(v), W - pad * 2, sharp);
    g.lineJoin = "round";
    g.lineWidth = Math.max(2, H * 0.013);
    for (const one of of) {
      g.strokeStyle = g.fillStyle = TONES[one];
      g.beginPath();
      let top = 0,
        when = 0,
        count = 0;
      for (let ago = 0; ago < trace.long; ago++) {
        const v = trace.value(one, ago);
        if (v === null) break;
        g.lineTo(x(ago), y(v));
        count = ago;
        if (v > top) {
          top = v;
          when = ago;
        }
      }
      g.stroke();
      if (!low && count) {
        g.lineTo(x(count), y(0));
        g.lineTo(x(0), y(0));
        g.globalAlpha = 0.13;
        g.fill();
        g.globalAlpha = 1;
      }
      if (peaks && top > 0.03) {
        g.beginPath();
        g.arc(x(when), y(top), H * 0.026, 0, 7);
        g.fill();
        g.font = `600 ${Math.round(H * 0.085)}px ${getComputedStyle(canvas).fontFamily}`;
        g.textAlign = when > trace.long * 0.9 ? "left" : when < trace.long * 0.1 ? "right" : "center";
        g.fillText(percent(top), x(when), y(top) - H * 0.045);
      }
    }
  });
  return (
    <figure className="lab-chart">
      <figcaption>
        <b>{title}</b>
        {of.map((one) => (
          <span key={one} style={{ color: TONES[one] }}>
            <i />
            {one > 3 ? signOf(kind, one > 4 ? "r2" : "l2") : TRACES[one]}
          </span>
        ))}
        <em>{l("lastSeconds")}</em>
      </figcaption>
      <canvas ref={at} />
    </figure>
  );
}
