// Claude Code's own little figure, and its nap beside the resting eye.
import type { CSSProperties } from "react";

/** In cells of 15 by 30, like the letters it is made of in a terminal. */
export const CrabFigure = () => (
  <svg viewBox="0 0 270 150">
    {[60, 90, 165, 195].map((x, i) => <rect key={x} className={`crab-leg leg-${i % 2}`} x={x} y="112" width="15" height="38" />)}
    <g className="crab-body">
      <rect className="crab-claw claw-0" x="15" y="60" width="38" height="30" /><rect className="crab-claw claw-1" x="217" y="60" width="38" height="30" />
      <rect x="45" y="0" width="180" height="120" />
      <g className="crab-eyes"><rect x="75" y="30" width="15" height="30" /><rect x="180" y="30" width="15" height="30" /></g>
    </g>
  </svg>
);

/** Beside the resting eye: it plays on its head until it slips, sees the eye fall asleep, and does the same. The times are those of `aster-nap-*` in `style.ts`. */
export const NapCrab = () => (
  <div className="crab nap-crab">
    <div className="nap-way"><i className="nap-shade" /><div className="nap-fall"><div className="nap-breath"><CrabFigure /></div></div>
      <div className="nap-stars">{[0, 120, 240].map((at) => <svg key={at} className="nap-star" viewBox="0 0 24 24" style={{ "--aster-nap-at": `${at}deg` } as CSSProperties}><path d="M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" /></svg>)}</div>
      {[0, 1].map((i) => <svg key={i} className={`nap-z z-${i}`} viewBox="0 0 24 24"><path d="M7 7h10L7 17h10" /></svg>)}
    </div>
  </div>
);

/** Where the crab was when the player came: its place and its turn. */
export type Caught = { from: string; turn: string };

/** Seen by the player: behind the eye it runs, a peep over the lid, and it is gone. Without `caught` it was asleep, and gets up first. */
export const HidingCrab = ({ caught }: { caught?: Caught }) => (
  <div className={`crab crab-hide${caught ? " is-caught" : ""}`} style={caught && { "--aster-hide-from": caught.from, "--aster-hide-turn": caught.turn } as CSSProperties}>
    <div className="hide-way"><div className="hide-turn"><CrabFigure /></div></div>
  </div>
);
