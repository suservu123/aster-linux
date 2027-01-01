// The game's leading colours blended, for the pupil and the bar. With one colour it is that colour.
//
// Used by: ./LaunchShaders.tsx, ./LaunchStage.tsx

const stop = (offset: number, colour: number) => (
  <stop offset={offset} style={{ stopColor: `var(--aster-mix-${colour}, var(--aster-accent))` }} />
);

export const RoundMix = ({ id }: { id: string }) => (
  <radialGradient id={id} cx=".42" cy=".36" r=".72">
    {stop(0, 2)}
    {stop(0.5, 1)}
    {stop(1, 3)}
  </radialGradient>
);

export const BarMix = ({ id, width }: { id: string; width: number }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
    {stop(0, 3)}
    {stop(0.5, 1)}
    {stop(1, 2)}
  </linearGradient>
);
