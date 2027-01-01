// The gear the eye becomes, in the eye's own 100 by 100.
//
// Used by: ./LaunchShaders.tsx, ./LaunchStage.tsx

// Ten teeth around a wheel with a hole in it.
const TEETH = 10;
const at = (radius: number, turn: number): [number, number] => [
  50 + radius * Math.cos(turn * 2 * Math.PI),
  50 + radius * Math.sin(turn * 2 * Math.PI),
];

/** The corners of the teeth, in order around the wheel. */
export const OUTLINE = Array.from({ length: TEETH }, (_, i) =>
  [
    [37, 0],
    [48, 0.14],
    [48, 0.46],
    [37, 0.6],
  ].map(([radius, part]) => at(radius, (i + part) / TEETH)),
).flat();

export const line = (points: [number, number][]) =>
  "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

export const GEAR = line(OUTLINE) + "ZM50 22a28 28 0 1 0 0.1 0Z";
