// Shared shapes and keyframe helpers used to define a mood.
//
// Uses: ../../input/pads.ts, ../../theme/shapes.ts
// Used by: ../eye/mood.ts, ../moods.ts, ./genresAction.ts, ./genresCalm.ts, ./reactions.ts,
//   ../../home/hooks/useEyeStory.ts

import { FLY_MS, FORM_MS, KICK_MS } from "../../input/pads.ts";
import { EXTRAS, SHAPES, GENRES, type Genre } from "../../theme/shapes.ts";

export const HALF =
  'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z")';

export const SHUT =
  'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C32 82.5 17.5 68 17.5 50S32 17.5 50 17.5Z")';

export const BELOW = "rotate(90deg)";

export interface Mood {
  ms: number;
  easing?: string;
  parts: Record<string, Keyframe[]>;
  act?: boolean;
  stay?: boolean;
}

export const hold = (pose: Keyframe, into = 0.18, out = 0.76): Keyframe[] => [
  { easing: "ease-out" },
  { ...pose, offset: into },
  { ...pose, offset: out, easing: "ease-in-out" },
  {},
];

export const covered = { "mask .eye-dot": hold({ r: "0px" }, 0.08, 0.92) };

export const face = ":scope > .eye-face";

export const moves = (property: string, ...steps: [number, string][]): Keyframe[] =>
  steps.map(([offset, value]) => ({ offset, [property]: value }));

export const FLOW = "cubic-bezier(.65, 0, .3, 1)";

type Step = [number, string];

export const path = (steps: Step[], more: Keyframe = {}): Keyframe[] => [
  { easing: "ease-in-out", ...more },
  ...moves("transform", ...steps).map((frame) => ({ easing: "ease-in-out", ...frame, ...more })),
  { ...more },
];

export const stillAt = (ms: number) => 1 - 420 / ms;

export function act(
  ms: number,
  shape: keyof typeof SHAPES,
  {
    dot = [],
    tool = [],
    around = "50px 50px",
    whole = [],
    extra,
    seen = [],
    pupil,
  }: {
    dot?: Step[];
    tool?: Step[];
    around?: string;
    whole?: Step[];
    extra?: keyof typeof EXTRAS;
    seen?: [number, number][];
    pupil?: Keyframe[];
  },
): Mood {
  const into = 420 / ms,
    out = stillAt(ms);
  return {
    ms,
    act: true,
    parts: {
      ".eye-lid": [{ opacity: 0 }, { opacity: 0 }],
      ".eye-morph": [
        { d: SHAPES.lid, opacity: 1, easing: FLOW },
        { offset: into, d: SHAPES[shape], opacity: 1 },
        { offset: out, d: SHAPES[shape], opacity: 1, easing: FLOW },
        { d: SHAPES.lid, opacity: 1 },
      ] as Keyframe[],
      ".eye-dot": path(dot),
      ".eye-tool": path(tool, { transformOrigin: around }),
      [face]: path(whole),
      ...(pupil && { ".eye-pupil": pupil }),
      ...(extra && {
        ".eye-extra": [
          { d: EXTRAS[extra], opacity: 0 },
          ...seen.map(([offset, opacity]) => ({ offset, opacity, d: EXTRAS[extra] })),
          { d: EXTRAS[extra], opacity: 0 },
        ] as Keyframe[],
      }),
    },
  };
}

export function sign(
  name: Genre,
  ms: number,
  dot: [offset: number, x?: number, y?: number, wide?: number, high?: number][],
  more: Omit<Parameters<typeof act>[2], "dot">,
): Mood {
  const [x, y, r] = GENRES[name].dot;
  return act(ms, name, {
    ...more,
    dot: dot.map(([offset, dx = 0, dy = 0, wide = 1, high = wide]): Step => [
      offset,
      `translate(${x + dx - 50}px, ${y + dy - 50}px) scale(${((wide * r) / 25).toFixed(3)}, ${((high * r) / 25).toFixed(3)})`,
    ]),
  });
}

export const KICKED = FORM_MS + KICK_MS,
  HIT = KICKED + FLY_MS,
  KICK_ALL = HIT + 700;

export const at = (ms: number) => ms / KICK_ALL;
