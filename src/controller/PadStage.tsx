// The controller picture shown in the middle of the test page.
//
// Uses: ./padPlans.ts, ../input/buttons.ts, ../input/padFeed.ts, ../theme/art.ts
// Used by: ./ControllerLab.tsx, ./labStage.tsx, ../input/hand.tsx, ../pages/settings/Controller.tsx

import { useEffect, useRef } from "react";
import { PAD_ART, STICK } from "../theme/art";
import { watchHeld, type Held, type Key } from "../input/buttons";
import { padFeed } from "../input/padFeed";
import { armPath, partPath, PLANS, shoulderPath, type PadKind } from "./padPlans";

export type { PadKind } from "./padPlans";
export const kindOf = (type: number | undefined): PadKind =>
  type === 45 || type === 48
    ? "dualsense"
    : type === 34
      ? "dualshock"
      : type === 31 || type === 32 || type === 46
        ? "xbox"
        : type === 4
          ? "deck"
          : type !== undefined && ((type >= 38 && type <= 42) || type === 44)
            ? "switch"
            : "generic";

const COLOURS: Partial<Record<PadKind, string[]>> = {
  dualsense: ["#f7faff", "#f7faff", "#f7faff", "#f7faff"],
  dualshock: ["#6fe0b4", "#ff7a86", "#86a8ff", "#f0a0e4"],
  xbox: ["#ffd05a", "#ff7078", "#7fe08c", "#6fb1ff"],
};

const paint = (root: HTMLElement, held: Held) => {
  root
    .querySelectorAll<SVGElement>("[data-key]")
    .forEach((one) => one.classList.toggle("is-held", held.keys.has(one.dataset.key as Key)));
  for (const [name, [x, y]] of [
    ["l", held.left],
    ["r", held.right],
  ] as const) {
    root.style.setProperty(`--${name}x`, `${(x * 9).toFixed(1)}px`);
    root.style.setProperty(`--${name}y`, `${(y * 9).toFixed(1)}px`);
    root.style.setProperty(`--${name}m`, Math.hypot(x, y) > 0.15 ? "1" : "0");
  }
  root.style.setProperty("--l2", held.l2.toFixed(2));
  root.style.setProperty("--r2", held.r2.toFixed(2));
};

export function PadStage({
  kind,
  index,
  away,
  onHeld,
}: {
  kind: PadKind;
  index?: number;
  away: boolean;
  onHeld?: (held: Held) => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    told = useRef(onHeld);
  told.current = onHeld;
  useEffect(
    () =>
      watchHeld((held) => {
        if (index !== undefined && held.index !== index && held.index >= 0) return;
        if (root.current) paint(root.current, held);
        told.current?.(held);
      }, padFeed()),
    [index],
  );
  const plan = PLANS[kind],
    {
      cross: [cx, cy],
      face: [fx, fy],
      near,
      size,
      signs,
      shoulders,
    } = plan;
  const faces: [Key, number, number][] = [
    ["y", fx, fy - near],
    ["b", fx + near, fy],
    ["a", fx, fy + near],
    ["x", fx - near, fy],
  ];
  return (
    <div ref={root} className={`pad-stage is-${kind}${away ? " is-gone" : ""}`}>
      <svg key={kind} viewBox="0 0 440 300" role="img" aria-label={kind}>
        <defs>
          <linearGradient id="pad-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".45" stopColor="var(--aster-accent)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--aster-accent)" stopOpacity=".75" />
          </linearGradient>
        </defs>
        <image href={PAD_ART[kind]} width="440" height="300" />
        <path className="pad-rim" d={plan.body} stroke="url(#pad-rim)" />
        {(["l", "r"] as const).map((side) => (
          <g
            key={side}
            transform={`translate(${side === "l" ? shoulders.x : 440 - shoulders.x} 0) rotate(${side === "l" ? shoulders.lean : -shoulders.lean})`}
          >
            <path className={`pad-pull is-${side}`} d={shoulderPath(0, shoulders.trigger)} />
            <path data-key={`${side}1`} className="pk" d={shoulderPath(0, shoulders.bumper)} />
          </g>
        ))}
        {[...(plan.touch ?? []), ...plan.keys].map((part) => (
          <path key={part[0]} data-key={part[0]} className="pk" d={partPath(part)} />
        ))}
        {(["up", "right", "down", "left"] as const).map((name, i) => (
          <path
            key={name}
            data-key={name}
            className="pk"
            d={armPath(plan)}
            transform={`translate(${cx} ${cy}) rotate(${i * 90})`}
          />
        ))}
        {faces.map(([name, x, y], i) => (
          <g key={name}>
            <circle data-key={name} className="pk" cx={x} cy={y} r={size} />
            <text
              className="pad-sign"
              x={x}
              y={y + size * 0.4}
              fontSize={size * 1.15}
              fill={COLOURS[kind]?.[i] ?? "#e9eefb"}
            >
              {signs[i]}
            </text>
          </g>
        ))}
        {plan.sticks.map(([x, y], i) => {
          const side = i ? "r" : "l",
            half = (plan.stick * 114) / 110;
          return (
            <g key={side} className={`pad-stick is-${side}`}>
              <image href={STICK} x={x - half} y={y - half} width={half * 2} height={half * 2} />
              <circle className="stick-ring" cx={x} cy={y} r={plan.stick + 1.5} />
              <circle data-key={`${side}3`} className="pk pk-stick" cx={x} cy={y} r={plan.stick * 0.7} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
