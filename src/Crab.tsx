// Claude Code's own little figure, which wrote this port, out to play with the eye.
import { useEffect, useRef } from "react";
import { feel, lookAt } from "./Eye";
import { CrabFigure } from "./NapCrab";

/** One round, the same as `aster-crab-*` in `auroraStyle.ts`. */
const ROUND_MS = 12_000;
/** What the eye does about it, by share of the round: it looks after the crab, and is bumped from below. */
const EYE: [at: number, does: () => void][] = [
  [0.04, () => lookAt(-0.9, 0.7)], [0.14, () => feel("curious")], [0.3, () => lookAt(-0.3, 0.9)], [0.385, () => feel("startle")],
  [0.52, () => lookAt(0.8, 0.7)], [0.62, () => feel("party")], [0.8, () => lookAt(0.2, 0.9)], [0.9, () => lookAt(-0.9, 0.7)],
];

export function Crab() {
  const crab = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // With little motion it only stands there.
    if (crab.current!.closest(".is-calm")) return;
    let timers: number[] = [];
    const round = () => { timers = EYE.map(([at, does]) => window.setTimeout(does, at * ROUND_MS)); };
    round();
    const again = setInterval(round, ROUND_MS);
    return () => { clearInterval(again); timers.forEach(clearTimeout); };
  }, []);
  return (
    <div className="crab" aria-hidden="true" ref={crab}>
      <CrabFigure />
    </div>
  );
}
