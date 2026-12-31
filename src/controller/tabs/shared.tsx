// Pieces used by several controller test tabs.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ../padPlans.ts, ../../input/buttons.ts
// Used by: ../ControllerLab.tsx, ./Advanced.tsx, ./Analog.tsx, ./Buttons.tsx, ./Diagnostics.tsx, ./Motion.tsx,
//   ./Overview.tsx, ./Triggers.tsx

import { useRef, type ReactNode } from "react";
import { type Key } from "../../input/buttons";
import { type Reading, type Verdict } from "../lab";
import { useFrame, type Hub } from "../labStage";
import { l } from "../labWords";
import type { PadKind } from "../padPlans";

export const steam = globalThis as any;

const COMMON: Key[] = [
  "a",
  "b",
  "x",
  "y",
  "up",
  "down",
  "left",
  "right",
  "l1",
  "r1",
  "l2",
  "r2",
  "l3",
  "r3",
  "view",
  "menu",
];

export const wantedOf = (kind: PadKind): Key[] => [
  ...COMMON,
  ...(kind === "deck" ? (["l4", "r4", "l5", "r5"] as Key[]) : []),
];

export const sgn = (v: number, digits = 2) => {
  const text = Math.abs(v).toFixed(digits);
  return (v < 0 && +text ? "−" : "+") + text;
};

export const percent = (v: number) => `${Math.round(v * 100)}%`;

export function Live({ hub, of, className }: { hub: Hub; of: (reading: Reading) => string; className?: string }) {
  const at = useRef<HTMLSpanElement>(null);
  useFrame(hub, () => {
    const text = of(hub.reading);
    if (at.current && at.current.textContent !== text) at.current.textContent = text;
  });
  return <span ref={at} className={className} />;
}

export function Fact({ name, children, wide }: { name: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`lab-fact${wide ? " is-wide" : ""}`}>
      <small>{name}</small>
      <b>{children}</b>
    </div>
  );
}

export function Badge({ of }: { of: Verdict }) {
  return <span className={`lab-badge is-${of}`}>{l(of)}</span>;
}

export interface Tool {
  hub: Hub;
  kind: PadKind;
  raw: any;
}
