// Small drawings used by the eye and crab.
//
// Uses: ../input/pads.ts
// Used by: ../animation/Eye.tsx, ../animation/duo.ts, ../animation/moods/drawing.ts, ../animation/moods/reactions.ts,
//   ../components/corner/pads.tsx, ./icons.tsx

import { PAD_AT } from "../input/pads.ts";

type Point = [number, number];

const POINTS = 96;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const arc = (x: number, y: number, r: number, from: number, to: number, steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / steps);
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
const band = (x: number, y: number, outer: number, inner: number, from: number, to: number) => [
  ...arc(x, y, outer, from, to),
  ...arc(x, y, inner, to, from),
];

export function spread(corners: Point[]): Point[] {
  const sides = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length];
    return { from, to, long: Math.hypot(to[0] - from[0], to[1] - from[1]) };
  });
  const parts = sides.map(() => 1);
  for (let left = POINTS - sides.length; left > 0; left--) {
    let widest = 0;
    sides.forEach(({ long }, i) => {
      if (long / parts[i] > sides[widest].long / parts[widest]) widest = i;
    });
    parts[widest]++;
  }
  return sides.flatMap(({ from, to }, i) =>
    Array.from({ length: parts[i] }, (_, k): Point => [
      from[0] + ((to[0] - from[0]) * k) / parts[i],
      from[1] + ((to[1] - from[1]) * k) / parts[i],
    ]),
  );
}

const lid = spread(band(50, 50, 50, 32.5, -90, 90));
function shape(corners: Point[]): string {
  const points = spread(corners);
  let best = 0,
    least = Infinity;
  for (let start = 0; start < POINTS; start++) {
    const way = lid.reduce((sum, [x, y], i) => {
      const [a, b] = points[(start + i) % POINTS];
      return sum + (a - x) ** 2 + (b - y) ** 2;
    }, 0);
    if (way < least) [best, least] = [start, way];
  }
  return `path("M${[...points.slice(best), ...points.slice(0, best)].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z")`;
}

const teeth = (count: number, outer: number, inner: number): Point[] =>
  Array.from({ length: count }, (_, i): Point[] => {
    const at = (r: number, degrees: number): Point => {
      const a = rad(-90 + (360 / count) * i + degrees);
      return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
    };
    return [at(inner, -13), at(outer, -9), at(outer, 9), at(inner, 13)];
  }).flat();
const heart = (x: number, y: number, size: number): Point[] =>
  Array.from({ length: 48 }, (_, i): Point => {
    const a = (i / 48) * 2 * Math.PI;
    return [
      x + size * 16 * Math.sin(a) ** 3,
      y - size * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)),
    ];
  });

export const PAD: Point[] = [
  [15, 7.6],
  [25, 7.6],
  [27.5, 7],
  [31.5, 8.6],
  [33.6, 11],
  [36, 18],
  [38, 26],
  [37.5, 30.5],
  [35, 32.3],
  [32.5, 31],
  [28, 25.5],
  [12, 25.5],
  [7.5, 31],
  [5, 32.3],
  [2.5, 30.5],
  [2, 26],
  [4, 18],
  [6.4, 11],
  [8.5, 8.6],
  [12.5, 7],
];

const five: Point[] = Array.from({ length: 10 }, (_, i): Point => {
  const a = rad(-90 + 36 * i),
    r = i % 2 ? 27 : 56;
  return [50 + r * Math.cos(a), 54 + r * Math.sin(a)];
});
export interface Sign {
  dot: [x: number, y: number, r: number];
  points: Point[];
  lines?: string;
}
export const GENRES = {
  shooter: { dot: [50, 50, 14], points: [...teeth(4, 60, 47), ...arc(50, 50, 36, 257, -103, 30)] },
  fighting: {
    dot: [46, 36, 16],
    lines: "M30 80H72",
    points: [
      [30, 100],
      [30, 80],
      [16, 62],
      [8, 38],
      [14, 14],
      [32, 0],
      [60, 0],
      [78, 12],
      [83, 32],
      [95, 32],
      [103, 44],
      [97, 62],
      [82, 72],
      [72, 80],
      [72, 100],
    ],
  },
  platformer: {
    dot: [18, 58, 14],
    points: [
      [2, 98],
      [2, 73],
      [34, 73],
      [34, 51],
      [66, 51],
      [66, 29],
      [98, 29],
      [98, 98],
    ],
  },
  horror: {
    dot: [50, 42, 15],
    points: [...arc(50, 40, 36, 180, 360, 16), [86, 98], [74, 86], [62, 98], [50, 86], [38, 98], [26, 86], [14, 98]],
  },
  survival: {
    dot: [50, 83, 11],
    points: [
      [42, 2],
      [50, 10],
      [58, 2],
      [62, 8],
      [56, 18],
      [102, 94],
      [72, 94],
      [50, 54],
      [28, 94],
      [-2, 94],
      [44, 18],
      [38, 8],
    ],
  },
  stealth: {
    dot: [44, 48, 14],
    points: [
      [2, 32],
      [46, 24],
      [80, 32],
      [100, 14],
      [94, 34],
      [108, 46],
      [86, 52],
      [80, 64],
      [46, 72],
      [2, 64],
    ],
  },
  mystery: {
    dot: [44, 44, 18],
    points: [
      ...arc(44, 44, 42, 52, 398, 36),
      [104, 91],
      [91, 104],
      ...arc(44, 44, 42, 52, 52, 1),
      ...arc(44, 44, 31, 52, -308, 36),
    ],
  },
  puzzle: {
    dot: [47, 57, 13],
    points: [
      [12, 24],
      ...arc(46, 14, 12, 130, 410, 12),
      [78, 24],
      ...arc(88, 56, 12, 220, 500, 12),
      [78, 90],
      [12, 90],
      ...arc(20, 57, 11, 140, -140, 12),
    ],
  },
  music: {
    dot: [38, 80, 19],
    points: [
      [50, -4],
      [59, -4],
      [64, 12],
      [82, 24],
      [92, 42],
      [86, 62],
      [78, 46],
      [59, 36],
      [59, 82],
      [50, 82],
    ],
  },
  cards: {
    dot: [61, 50, 15],
    lines: "M28 12V92",
    points: [
      [36, 0],
      [86, 0],
      [94, 8],
      [94, 92],
      [86, 100],
      [36, 100],
      [28, 92],
      [14, 94],
      [-4, 20],
      [28, 10],
      [28, 8],
    ],
  },
  board: {
    dot: [50, 50, 13],
    lines: "M28 28h.1M72 28h.1M28 72h.1M72 72h.1",
    points: [
      [18, 6],
      [82, 6],
      [94, 18],
      [94, 82],
      [82, 94],
      [18, 94],
      [6, 82],
      [6, 18],
    ],
  },
  balloon: { dot: [50, 38, 16], points: [...arc(50, 36, 38, 125, 415, 24), [54, 84], [61, 96], [39, 96], [46, 84]] },
  roguelike: {
    dot: [50, 46, 16],
    points: [
      ...arc(50, 40, 42, 150, 390, 20),
      [76, 78],
      [70, 80],
      [70, 98],
      [57, 98],
      [57, 88],
      [43, 88],
      [43, 98],
      [30, 98],
      [30, 80],
      [24, 78],
    ],
  },
  soulslike: {
    dot: [50, 68, 16],
    points: [
      [52, -10],
      [62, 14],
      [80, 32],
      [88, 56],
      [82, 80],
      [64, 98],
      [36, 98],
      [18, 80],
      [12, 58],
      [20, 38],
      [32, 48],
      [36, 22],
    ],
  },
  world: {
    dot: [18, 16, 13],
    points: [
      [-6, 94],
      [26, 42],
      [38, 60],
      [64, 14],
      [106, 94],
    ],
  },
  scifi: {
    dot: [50, 38, 12],
    points: [
      [50, -10],
      [64, 8],
      [71, 32],
      [71, 60],
      [88, 78],
      [88, 96],
      [66, 84],
      [34, 84],
      [12, 96],
      [12, 78],
      [29, 60],
      [29, 32],
      [36, 8],
    ],
  },
  flight: {
    dot: [62, 42, 11],
    points: [
      [-6, 44],
      [106, -4],
      [76, 96],
      [48, 68],
      [28, 92],
      [28, 58],
    ],
  },
  romance: { dot: [50, 56, 15], points: heart(50, 47, 3) },
  story: {
    dot: [24, 34, 9],
    points: [
      [53, 20],
      [72, 8],
      [102, 10],
      [102, 84],
      [72, 82],
      [50, 94],
      [28, 82],
      [-2, 84],
      [-2, 10],
      [28, 8],
      [47, 20],
      [47, 74],
      [53, 74],
    ],
  },
  farming: {
    dot: [50, 88, 14],
    points: [
      [45, 90],
      [45, 60],
      [28, 57],
      [10, 44],
      [2, 20],
      [26, 23],
      [42, 36],
      [50, 51],
      [56, 28],
      [72, 10],
      [100, 4],
      [96, 31],
      [79, 48],
      [55, 57],
      [55, 90],
    ],
  },
  city: {
    dot: [50, 74, 12],
    points: [
      [-2, 98],
      [-2, 50],
      [24, 50],
      [24, 22],
      [48, 22],
      [48, 0],
      [74, 0],
      [74, 36],
      [102, 36],
      [102, 98],
    ],
  },
  tower: {
    dot: [50, 58, 14],
    points: [
      [10, 98],
      [17, 38],
      [8, 38],
      [8, 4],
      [25, 4],
      [25, 17],
      [41, 17],
      [41, 4],
      [59, 4],
      [59, 17],
      [75, 17],
      [75, 4],
      [92, 4],
      [92, 38],
      [83, 38],
      [90, 98],
    ],
  },
  fishing: {
    dot: [26, 44, 9],
    points: [
      [0, 50],
      [18, 28],
      [44, 18],
      [68, 28],
      [80, 42],
      [106, 18],
      [98, 50],
      [106, 82],
      [80, 58],
      [68, 72],
      [44, 82],
      [18, 72],
    ],
  },
  hero: { dot: [50, 56, 14], points: five },
  turns: {
    dot: [50, 22, 11],
    points: [
      [14, -2],
      [86, -2],
      [86, 10],
      [78, 10],
      [76, 28],
      [57, 50],
      [76, 72],
      [78, 90],
      [86, 90],
      [86, 102],
      [14, 102],
      [14, 90],
      [22, 90],
      [24, 72],
      [43, 50],
      [24, 28],
      [22, 10],
      [14, 10],
    ],
  },
  arcade: {
    dot: [50, 20, 20],
    points: [
      [6, 98],
      [6, 78],
      [18, 70],
      [44, 70],
      [44, 38],
      [56, 38],
      [56, 70],
      [82, 70],
      [94, 78],
      [94, 98],
    ],
  },
  cooking: {
    dot: [50, 60, 14],
    points: [
      [24, 98],
      [24, 60],
      [8, 50],
      [4, 32],
      [14, 16],
      [32, 14],
      [50, 0],
      [68, 14],
      [86, 16],
      [96, 32],
      [92, 50],
      [76, 60],
      [76, 98],
    ],
  },
  pet: {
    dot: [50, 56, 16],
    points: [
      [10, 0],
      [34, 18],
      [66, 18],
      [90, 0],
      [94, 56],
      [78, 84],
      [50, 94],
      [22, 84],
      [6, 56],
    ],
  },
} satisfies Record<string, Sign>;
export type Genre = keyof typeof GENRES;

export const SHAPES = {
  ...(Object.fromEntries(Object.entries(GENRES).map(([name, { points }]) => [name, shape(points)])) as Record<
    Genre,
    string
  >),
  pad: shape(
    PAD.map(([x, y]): Point => [PAD_AT.x + ((x - 20) / 40) * PAD_AT.size, PAD_AT.y + ((y - 20) / 40) * PAD_AT.size]),
  ),
  lid: shape(band(50, 50, 50, 32.5, -90, 90)),
  sword: shape([
    [58, -10],
    [63.5, 0],
    [63.5, 50],
    [75, 50],
    [75, 57],
    [61.5, 57],
    [61.5, 72],
    [54.5, 72],
    [54.5, 57],
    [41, 57],
    [41, 50],
    [52.5, 50],
    [52.5, 0],
  ]),
  hat: shape([
    [76, -12],
    [64, 8],
    [74, 35],
    [100, 42],
    [98, 51],
    [50, 57],
    [2, 51],
    [0, 42],
    [26, 35],
    [42, 2],
    [58, -11],
  ]),
  needle: shape([
    [50, -8],
    ...arc(50, 50, 25, -68, 68, 12),
    [50, 108],
    ...arc(50, 50, 25, 112, 248, 12),
    [50, -8],
    ...arc(50, 50, 18, 270, -90, 30),
  ]),
  pawn: shape([
    [34, 45],
    [66, 45],
    [66, 52],
    [58, 54],
    [61, 74],
    [74, 86],
    [78, 89],
    [78, 101],
    [22, 101],
    [22, 89],
    [26, 86],
    [39, 74],
    [42, 54],
    [34, 52],
  ]),
  wheel: shape(band(50, 50, 50, 33, -82, 262)),
  bat: shape([...arc(16, 94, 6, 90, 270, 6), ...arc(84, 94, 6, -90, 90, 6)]),
  gear: shape([...teeth(8, 54, 42), ...arc(50, 50, 30, 257, -103, 30)]),
  bulb: shape([
    [37, 72],
    [63, 72],
    [63, 79],
    [60, 81],
    [63, 83],
    [63, 90],
    [56, 99],
    [44, 99],
    [37, 90],
    [37, 83],
    [40, 81],
    [37, 79],
  ]),
  heart: shape([...heart(50, 47, 3), ...arc(50, 59, 16.5, -90, -450, 30), heart(50, 47, 3)[0]]),
  lens: shape([
    ...arc(44, 44, 42, 52, 398, 36),
    [104, 91],
    [91, 104],
    ...arc(44, 44, 42, 52, 52, 1),
    ...arc(44, 44, 31, 52, -308, 36),
  ]),
  cup: shape([
    [79, 13],
    [99, 13],
    [97, 32],
    [87, 45],
    [71, 52],
    [74, 43],
    [83, 37],
    [89, 29],
    [91, 20],
    [79, 20],
    [77, 33],
    [74, 43],
    [71, 52],
    [63, 59],
    [55, 64],
    [55, 78],
    [67, 84],
    [67, 95],
    [33, 95],
    [33, 84],
    [45, 78],
    [45, 64],
    [37, 59],
    [29, 52],
    [26, 43],
    [23, 33],
    [21, 20],
    [9, 20],
    [11, 29],
    [17, 37],
    [26, 43],
    [29, 52],
    [13, 45],
    [3, 32],
    [1, 13],
    [21, 13],
    ...arc(50, 20, 23, 195, -15, 24),
  ]),
  field: shape([...arc(955, 50, 37, -90, 90, 14), ...arc(50, 50, 40, 67, -67, 16)]),
  play: shape([
    ...arc(82, 50, 14, -60, 60, 8),
    ...arc(22, 84.6, 14, 60, 180, 8),
    ...arc(22, 15.4, 14, 180, 300, 8),
    ...arc(42, 50, 25, -60, -420, 36),
  ]),
  frame: shape([
    [2, 10],
    [98, 10],
    [98, 90],
    [2, 90],
    [2, 10],
    [11, 19],
    [11, 66],
    [27, 48],
    [45, 70],
    [64, 74],
    [89, 64],
    [89, 19],
    [11, 19],
  ]),
  mark: shape([
    [39, -10],
    [61, -10],
    [56, 57],
    [44, 57],
  ]),
  battery: shape([
    [4, 24],
    [88, 24],
    [88, 40],
    [97, 40],
    [97, 60],
    [88, 60],
    [88, 76],
    [4, 76],
    [4, 24],
    [12, 32],
    [12, 68],
    [80, 68],
    [80, 32],
    [12, 32],
  ]),
  wave: shape(band(50, 88, 72, 58, -135, -45)),
};

const drawn = (...parts: Point[][]) =>
  `path("${parts.map((points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`).join("")}")`;
const star = (x: number, y: number, r: number): Point[] =>
  Array.from({ length: 8 }, (_, i): Point => {
    const a = rad(i * 45 - 90),
      far = i % 2 ? r * 0.3 : r;
    return [x + far * Math.cos(a), y + far * Math.sin(a)];
  });
const bar = (x: number, y: number, long: number): Point[] => [
  [x, y],
  [x + long, y],
  [x + long, y + 5],
  [x, y + 5],
];
const ray = (degrees: number): Point[] => {
  const a = rad(degrees),
    at = (r: number, side: number): Point => [
      50 + r * Math.cos(a) - side * Math.sin(a),
      38 + r * Math.sin(a) + side * Math.cos(a),
    ];
  return [at(39, -2.5), at(52, -2.5), at(52, 2.5), at(39, 2.5)];
};
export const EXTRAS = {
  slash: drawn([...arc(58, 63, 70, -112, 10), ...arc(62, 66, 54, 10, -112)]),
  sparks: drawn(star(4, 14, 11), star(108, 20, 9), star(102, 78, 12), star(-6, 72, 8)),
  ring: drawn(band(50, 50, 50, 44, -90, 90), band(50, 50, 50, 44, 90, 270)),
  speed: drawn(bar(-34, 24, 24), bar(-44, 48, 34), bar(-34, 72, 24)),
  rays: drawn(...[-180, -135, -90, -45, 0].map(ray)),
  hearts: drawn(heart(104, 12, 0.75), heart(-4, 24, 0.6), heart(100, 62, 0.5)),
  smallWave: drawn(band(50, 88, 46, 33, -135, -45)),
};
