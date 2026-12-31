// The crab drawing that plays with the eye.
//
// Uses: ./NapCrab.tsx, ./eye/signals.ts
// Used by: ../pages/settings/Misc.tsx

import { useEffect, useRef } from "react";
import { feel, lookAt } from "./eye/signals";
import { CrabFigure } from "./NapCrab";

const ROUND_MS = 12_000;
const EYE: [at: number, does: () => void][] = [
  [0.04, () => lookAt(-0.9, 0.7)],
  [0.14, () => feel("curious")],
  [0.3, () => lookAt(-0.3, 0.9)],
  [0.385, () => feel("startle")],
  [0.52, () => lookAt(0.8, 0.7)],
  [0.62, () => feel("party")],
  [0.8, () => lookAt(0.2, 0.9)],
  [0.9, () => lookAt(-0.9, 0.7)],
];

export function Crab() {
  const crab = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (crab.current!.closest(".is-calm")) return;
    let timers: number[] = [];
    const round = () => {
      timers = EYE.map(([at, does]) => window.setTimeout(does, at * ROUND_MS));
    };
    round();
    const again = setInterval(round, ROUND_MS);
    return () => {
      clearInterval(again);
      timers.forEach(clearTimeout);
    };
  }, []);
  return (
    <div className="crab" aria-hidden="true" ref={crab}>
      <CrabFigure />
    </div>
  );
}
