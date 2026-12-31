// Where each button sits on each kind of controller.
//
// Uses: ../input/buttons.ts
// Used by: ./PadStage.tsx, ./labStage.tsx, ./tabs/Analog.tsx, ./tabs/Buttons.tsx, ./tabs/Diagnostics.tsx,
//   ./tabs/shared.tsx, ../input/buttons.ts

import type { Key } from "../input/buttons.ts";

export type PadKind = "dualsense" | "dualshock" | "xbox" | "switch" | "deck" | "generic";
type At = [number, number];
export type Part = [key: Key, x: number, y: number, w: number, h: number, r: number];
export interface Plan {
  body: string;
  inlay?: string;
  plate?: string;
  touch?: Part[];
  sticks: [At, At];
  stick: number;
  cross: At;
  arm: number;
  split?: boolean;
  face: At;
  near: number;
  size: number;
  signs: [string, string, string, string];
  keys: Part[];
  shoulders: {
    x: number;
    lean: number;
    bumper: [y: number, w: number, h: number];
    trigger: [y: number, w: number, h: number];
  };
  tones: [string, string, string];
}
const mirror = (half: string) => half.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${440 - +x} ${y}`);
function both(points: string): string {
  const all = points.trim().split(/\s*C\s*/),
    left = `M${all[0]}${all
      .slice(1)
      .map((one) => `C${one}`)
      .join("")}`;
  const flat = [all[0].trim(), ...all.slice(1).flatMap((one) => one.trim().split(/\s*,\s*/))].map(mirror).reverse();
  let right = `L${flat[0]}`;
  for (let i = 1; i < flat.length; i += 3) right += `C${flat[i]},${flat[i + 1]},${flat[i + 2]}`;
  return `${left}${right}Z`;
}

const SONY = both(
  "220 13 C190 13,160 14,136 19 C108 17,76 20,58 38 C40 58,32 92,24 126 C14 164,5 200,7 230 C9 260,22 284,48 283 C70 282,78 262,86 240 C94 216,104 193,134 192 C160 191,190 193,220 193",
);
const SONY_INLAY = both(
  "220 84 C190 84,160 86,143 86 C132 108,116 134,106 160 C94 192,86 226,75 254 C70 268,62 279,50 285 C80 300,150 300,220 300",
);
const SONY_PLATE = both(
  "220 15 C190 15,162 16,138 20 C141 42,145 62,149 79 C151 88,156 92,166 92 C184 92,200 92,220 92",
);
const XBOX = both(
  "220 40 C196 40,184 36,164 34 C136 30,104 34,84 54 C64 78,52 118,42 154 C31 196,24 226,30 252 C36 280,66 286,86 266 C104 246,118 220,142 213 C166 208,194 209,220 209",
);
const PRO = both(
  "220 34 C190 34,160 30,130 32 C102 34,78 46,66 74 C52 108,44 150,38 190 C33 226,30 256,48 272 C68 286,88 268,100 244 C110 224,122 212,146 210 C170 208,196 209,220 209",
);
const DECK = both(
  "220 62 C170 60,110 60,60 66 C30 70,14 94,13 136 C12 178,14 214,28 232 C40 246,64 244,88 236 C110 229,130 227,150 227 C174 227,196 227,220 227",
);
const SHAPES: Plan["signs"] = ["△", "○", "✕", "□"],
  LETTERS: Plan["signs"] = ["Y", "B", "A", "X"];
const bar = (x: number, y: number, lean: number): Plan["shoulders"] => ({
  x,
  lean,
  bumper: [y, 74, 24],
  trigger: [y - 14, 54, 34],
});

export const PLANS: Record<PadKind, Plan> = {
  dualsense: {
    body: SONY,
    inlay: SONY_INLAY,
    plate: SONY_PLATE,
    touch: [["pad", 220, 53, 150, 74, 12]],
    sticks: [
      [151, 139],
      [289, 139],
    ],
    stick: 27,
    cross: [87, 86],
    arm: 35,
    split: true,
    face: [353, 86],
    near: 29,
    size: 13.5,
    signs: SHAPES,
    keys: [
      ["view", 124, 40, 9, 19, 4.5],
      ["menu", 316, 40, 9, 19, 4.5],
      ["steam", 220, 139, 25, 14, 7],
    ],
    shoulders: { x: 93, lean: -9, bumper: [15, 58, 16], trigger: [7, 50, 18] },
    tones: ["#c9cfdd", "#12151d", "#aab2c4"],
  },
  dualshock: {
    body: SONY,
    plate: SONY_PLATE,
    touch: [["pad", 220, 53, 150, 74, 12]],
    sticks: [
      [151, 139],
      [289, 139],
    ],
    stick: 27,
    cross: [87, 86],
    arm: 33,
    split: true,
    face: [353, 86],
    near: 28,
    size: 13,
    signs: SHAPES,
    keys: [
      ["view", 124, 42, 8, 17, 4],
      ["menu", 316, 42, 8, 17, 4],
      ["steam", 220, 139, 20, 20, 10],
    ],
    shoulders: { x: 93, lean: -9, bumper: [15, 58, 16], trigger: [7, 50, 18] },
    tones: ["#343a48", "#12151d", "#1a1e29"],
  },
  xbox: {
    body: XBOX,
    sticks: [
      [122, 98],
      [274, 158],
    ],
    stick: 26,
    cross: [166, 158],
    arm: 26,
    face: [318, 98],
    near: 24,
    size: 13,
    signs: LETTERS,
    keys: [
      ["steam", 220, 68, 30, 30, 15],
      ["view", 194, 104, 17, 17, 8.5],
      ["menu", 246, 104, 17, 17, 8.5],
    ],
    shoulders: bar(122, 38, -13),
    tones: ["#3b4250", "#12151d", "#1b202c"],
  },
  switch: {
    body: PRO,
    sticks: [
      [116, 98],
      [272, 156],
    ],
    stick: 26,
    cross: [168, 156],
    arm: 25,
    face: [324, 98],
    near: 25,
    size: 14,
    signs: ["X", "A", "B", "Y"],
    keys: [
      ["view", 180, 70, 15, 15, 7.5],
      ["menu", 260, 70, 15, 15, 7.5],
      ["quick", 198, 100, 14, 14, 3],
      ["steam", 242, 100, 15, 15, 7.5],
    ],
    shoulders: bar(116, 36, -10),
    tones: ["#3a3e49", "#12151d", "#1b1e27"],
  },
  deck: {
    body: DECK,
    plate: "M136 78H304Q312 78 312 86V200Q312 208 304 208H136Q128 208 128 200V86Q128 78 136 78Z",
    touch: [
      ["lpad", 88, 172, 56, 56, 9],
      ["rpad", 352, 172, 56, 56, 9],
    ],
    sticks: [
      [100, 104],
      [340, 104],
    ],
    stick: 20,
    cross: [50, 104],
    arm: 21,
    face: [391, 104],
    near: 16,
    size: 8.5,
    signs: LETTERS,
    keys: [
      ["view", 76, 74, 15, 7, 3.5],
      ["menu", 364, 74, 15, 7, 3.5],
      ["steam", 84, 214, 26, 9, 4.5],
      ["quick", 356, 214, 26, 9, 4.5],
    ],
    shoulders: { x: 72, lean: -4, bumper: [64, 82, 18], trigger: [54, 58, 26] },
    tones: ["#2f3541", "#0c0f16", "#1a1e28"],
  },
  generic: {
    body: XBOX,
    sticks: [
      [166, 158],
      [274, 158],
    ],
    stick: 26,
    cross: [122, 98],
    arm: 27,
    face: [318, 98],
    near: 24,
    size: 13,
    signs: ["", "", "", ""],
    keys: [
      ["steam", 220, 70, 26, 26, 13],
      ["view", 190, 104, 18, 9, 4.5],
      ["menu", 250, 104, 18, 9, 4.5],
    ],
    shoulders: bar(122, 38, -13),
    tones: ["#46526b", "#12151d", "#1c2333"],
  },
};
const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x - w / 2 + r} ${y - h / 2}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
export const partPath = ([, x, y, w, h, r]: Part) => box(x, y, w, h, r);
export const armPath = ({ arm, split }: Plan) => {
  const half = arm * 0.32,
    inner = split ? arm * 0.2 : 0;
  return split
    ? `M${-half + 3} ${-arm}H${half - 3}Q${half} ${-arm} ${half} ${-arm + 3}V${-inner - half}L0 ${-inner + 1}L${-half} ${-inner - half}V${-arm + 3}Q${-half} ${-arm} ${-half + 3} ${-arm}Z`
    : `M${-half + 2} ${-arm}H${half - 2}Q${half} ${-arm} ${half} ${-arm + 2}V${-half}H${-half}V${-arm + 2}Q${-half} ${-arm} ${-half + 2} ${-arm}Z`;
};
export const crossPath = ({ arm: a }: Plan) => {
  const h = a * 0.32;
  return `M${-h} ${-a + 2}q0 -2 2 -2H${h - 2}q2 0 2 2V${-h}H${a - 2}q2 0 2 2V${h - 2}q0 2 -2 2H${h}V${a - 2}q0 2 -2 2H${-h + 2}q-2 0 -2 -2V${h}H${-a + 2}q-2 0 -2 -2V${-h + 2}q0 -2 2 -2H${-h}Z`;
};
export const roundPath = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
export const shoulderPath = (x: number, [y, w, h]: [number, number, number], r = h / 2.2) => box(x, y + h / 2, w, h, r);
