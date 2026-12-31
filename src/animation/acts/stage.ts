// Shared building blocks for the acts: poses, easing, props.
//
// Used by: ./fightGenres.ts, ./thinkGenres.ts, ./worldGenres.ts, ../duo.ts, ../duoActs.ts

export type Beat = [at: number, value: number];

export interface Pose {
  T: number;
  shape: string;
  m: number;
  near: number;
  span: [number, number];
  tint: number[];
  ex: number;
  ey: number;
  er: number;
  es: number;
  eo: number;
  gx: number;
  gy: number;
  ball: [number, number, number];
  sw: number;
  swm?: number;
  pivot: [number, number];
  lean: number;
  cx: number;
  cy: number;
  cr: number;
  cs: number;
  run: boolean;
  sit: boolean;
  sq: number;
  prop: string;
  pr: number;
  drop: number;
  claw: number;
  wide: number;
  shut: number;
  look: number;
  sparks: [at: number, x: number, y: number, size: number][];
  mark: number;
  mx?: number;
  my?: number;
  behind: boolean;
  blink: boolean;
  jolt: number;
  u: number;
  back: string;
  over: string;
  front: string;
  under: string;
  worn: string;
  hold: string;
  hat: string;
  wings: string;
}

interface Plan {
  T: number;
  off: number;
  on?: number;
  shape: string;
  dot: [number, number, number];
  tint: number[];
  x: number;
  play(t: number, a: Pose): void;
}

export interface Opening {
  T: number;
  back: [number, number];
  start: number;
  up: number;
  leap: number;
  sly?: boolean;
  until: number;
  run(t: number): boolean;
  cx(t: number): number;
  look(t: number): number;
  pr?(t: number): number;
  beats: Beat[];
}

export const made = (own: Partial<Pose>): Pose => ({
  T: 0,
  shape: "lid",
  m: 0,
  near: 0,
  span: [-26, 238],
  tint: [0, 0, 0],
  ex: 0,
  ey: 0,
  er: 0,
  es: 1,
  eo: 1,
  gx: 0,
  gy: 0,
  ball: [0, 0, 1],
  sw: 0,
  pivot: [58, 60],
  lean: 0,
  cx: 0,
  cy: 0,
  cr: 0,
  cs: 1,
  run: false,
  sit: false,
  sq: 0,
  prop: "none",
  pr: 0,
  drop: 0,
  claw: 0,
  wide: 0,
  shut: 0,
  look: -1,
  sparks: [],
  mark: 0,
  behind: false,
  blink: false,
  jolt: 0,
  u: 0,
  back: "",
  over: "",
  front: "",
  under: "",
  worn: "",
  hold: "",
  hat: "",
  wings: "",
  ...own,
});

export const OWN: Record<string, number[]> = {
  fishingR: [
    32, 28, 35, 26.8, 38, 25.5, 41, 24.3, 44, 23, 47, 21.8, 50, 20.5, 53, 19.3, 56, 18, 59.2, 19.3, 62.5, 20.5, 65.7,
    21.8, 69, 23, 72.2, 24.3, 75.5, 25.5, 78.7, 26.8, 82, 28, 84.2, 30.8, 86.5, 33.5, 88.7, 36.3, 91, 39, 93.2, 41.8,
    95.5, 44.5, 97.7, 47.3, 100, 50, 97.7, 52.8, 95.5, 55.5, 93.2, 58.3, 91, 61, 88.7, 63.8, 86.5, 66.5, 84.2, 69.3, 82,
    72, 78.7, 73.3, 75.5, 74.5, 72.2, 75.8, 69, 77, 65.7, 78.3, 62.5, 79.5, 59.2, 80.8, 56, 82, 53, 80.8, 50, 79.5, 47,
    78.3, 44, 77, 41, 75.8, 38, 74.5, 35, 73.3, 32, 72, 29.6, 69.2, 27.2, 66.4, 24.8, 63.6, 22.4, 60.8, 20, 58, 17.4,
    60.4, 14.8, 62.8, 12.2, 65.2, 9.6, 67.6, 7, 70, 4.4, 72.4, 1.8, 74.8, -0.8, 77.2, -3.4, 79.6, -6, 82, -5.1, 78.4,
    -4.2, 74.9, -3.3, 71.3, -2.4, 67.8, -1.6, 64.2, -0.7, 60.7, 0.2, 57.1, 1.1, 53.6, 2, 50, 1.1, 46.4, 0.2, 42.9, -0.7,
    39.3, -1.6, 35.8, -2.4, 32.2, -3.3, 28.7, -4.2, 25.1, -5.1, 21.6, -6, 18, -3.4, 20.4, -0.8, 22.8, 1.8, 25.2, 4.4,
    27.6, 7, 30, 9.6, 32.4, 12.2, 34.8, 14.8, 37.2, 17.4, 39.6, 20, 42, 22.4, 39.2, 24.8, 36.4, 27.2, 33.6, 29.6, 30.8,
  ],
  helm: [
    85.9, 22.3, 88.5, 25.0, 90.4, 28.4, 92.2, 31.8, 94.0, 35.1, 93.3, 37.0, 89.5, 37.0, 85.7, 37.0, 81.8, 37.0, 78.0,
    37.0, 74.2, 37.0, 70.3, 37.0, 66.5, 37.0, 62.7, 37.0, 58.9, 37.0, 55.2, 37.6, 52.2, 39.9, 49.1, 42.2, 48.0, 45.4,
    48.0, 49.3, 48.0, 53.1, 48.7, 56.5, 51.8, 58.8, 54.9, 61.1, 58.4, 62.0, 62.2, 62.0, 66.0, 62.0, 69.9, 62.0, 73.7,
    62.0, 77.5, 62.0, 81.3, 62.0, 85.2, 62.0, 89.0, 62.0, 92.8, 62.0, 93.6, 64.6, 93.1, 68.4, 92.5, 72.2, 92.0, 76.0,
    89.9, 79.2, 87.8, 82.4, 85.6, 85.5, 83.2, 88.4, 79.8, 90.1, 76.4, 91.8, 73.0, 93.5, 69.5, 95.2, 65.9, 96.2, 62.1,
    96.5, 58.3, 96.8, 54.4, 97.1, 50.6, 97.5, 46.8, 97.8, 43.0, 97.9, 39.2, 97.4, 35.4, 96.9, 31.6, 96.5, 27.8, 95.9,
    24.6, 93.9, 21.3, 92.0, 18.0, 90.0, 17.1, 86.3, 16.3, 82.5, 15.5, 78.8, 14.6, 75.1, 13.8, 71.3, 13.0, 67.6, 12.8,
    63.8, 12.6, 60.0, 12.4, 56.1, 12.2, 52.3, 12.0, 48.5, 12.9, 44.8, 13.9, 41.1, 14.9, 37.4, 16.0, 33.7, 17.0, 30.0,
    19.4, 27.1, 21.9, 24.2, 24.4, 21.3, 26.9, 18.4, 29.9, 16.1, 33.3, 14.5, 36.8, 12.9, 40.3, 11.3, 43.8, 9.9, 47.6,
    9.7, 51.5, 9.5, 55.3, 9.3, 59.1, 9.1, 62.8, 9.9, 66.4, 11.0, 70.1, 12.2, 73.7, 13.3, 77.1, 14.9, 80.1, 17.4, 83.0,
    19.8,
  ],
  kart: [
    30.6, 66.0, 33.8, 66.0, 36.9, 66.0, 40.0, 66.0, 43.2, 66.0, 46.3, 66.0, 49.5, 66.0, 52.6, 66.0, 55.7, 66.0, 58.9,
    66.0, 62.0, 66.0, 65.2, 66.0, 68.3, 66.0, 71.4, 66.0, 74.6, 66.0, 77.7, 66.0, 80.8, 66.0, 84.0, 66.0, 87.1, 66.0,
    90.3, 66.0, 93.4, 66.0, 96.5, 66.6, 99.5, 67.4, 102.5, 68.1, 105.6, 68.9, 108.2, 70.6, 110.7, 72.5, 113.2, 74.4,
    112.4, 76.4, 110.0, 78.4, 107.4, 80.0, 104.3, 80.0, 101.1, 80.0, 98.0, 80.0, 94.8, 80.0, 91.7, 80.0, 88.6, 80.0,
    85.4, 80.0, 82.3, 80.0, 79.2, 80.0, 76.0, 80.0, 72.9, 80.0, 69.7, 80.0, 66.6, 80.0, 63.5, 80.0, 60.3, 80.0, 57.2,
    80.0, 54.0, 80.0, 50.9, 80.0, 47.8, 80.0, 44.6, 80.0, 41.5, 80.0, 38.3, 80.0, 35.2, 80.0, 32.1, 80.0, 28.9, 80.0,
    25.8, 80.0, 22.6, 80.0, 19.5, 80.0, 16.4, 80.0, 13.2, 80.0, 10.1, 80.0, 7.0, 80.0, 3.9, 79.9, 1.9, 77.5, -0.1, 75.0,
    -0.8, 72.2, -0.4, 69.1, 0.0, 66.0, -0.5, 62.9, -1.0, 59.8, -1.6, 56.7, -2.1, 53.6, -2.6, 50.5, -3.4, 47.5, -5.4,
    45.1, -7.4, 42.7, -5.8, 42.0, -2.7, 42.0, 0.5, 42.0, 3.6, 42.0, 6.7, 42.0, 9.9, 42.0, 13.0, 42.0, 13.7, 44.1, 13.1,
    47.2, 13.3, 50.3, 13.6, 53.5, 13.9, 56.6, 14.3, 59.7, 14.7, 62.8, 15.0, 65.9, 18.1, 66.0, 21.2, 66.0, 24.4, 66.0,
    27.5, 66.0,
  ],
};

const ease = (x: number) => x * x * (3 - 2 * x);

export const k = (t: number, ...p: Beat[]) => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++)
    if (t < p[i][0]) {
      const [a, x] = p[i - 1],
        [b, y] = p[i];
      return x + (y - x) * ease((t - a) / (b - a));
    }
  return p[p.length - 1][1];
};

export const hop = (t: number, a: number, b: number, h: number) =>
  t > a && t < b ? -h * 4 * ((t - a) / (b - a)) * (1 - (t - a) / (b - a)) : 0;

export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a))),
  TAU = Math.PI * 2;

export const scene =
  (o: Plan) =>
  (t: number): Pose => {
    const m = k(t, [o.on ?? 0.34, 0], [(o.on ?? 0.34) + 0.2, 1], [o.off, 1], [o.off + 0.18, 0]),
      d = o.dot,
      p = o.off + 0.16;
    const a = made({
      T: o.T,
      shape: o.shape,
      m,
      near: k(t, [0.34, 0], [0.54, 1], [o.T - 0.24, 1], [o.T, 0]),
      span: [-26, 238],
      tint: o.tint,
      ex: 0,
      ey: hop(t, 0.34, 0.54, 14) + hop(t, p, p + 0.2, 15) + hop(t, p + 0.22, p + 0.38, 8),
      er: k(t, [p, 0], [p + 0.1, -8], [p + 0.3, -8], [p + 0.42, 0]),
      es: 1,
      eo: 1,
      gx: t < 0.18 ? 0 : k(t, [0.18, 0], [0.28, 8], [p + 0.3, 8], [o.T, 0]),
      gy: 0,
      ball: [(d[0] - 50) * m, (d[1] - 50) * m, 1 + (d[2] / 25 - 1) * m],
      sw: 0,
      swm: 1,
      pivot: [50, 50],
      cx: k(t, [0, 215], [0.24, 166], [0.36, 166], [0.56, o.x]),
      cy: 0,
      cr: 0,
      run: t < 0.24 || (t > 0.34 && t < 0.56),
      sq: 0,
      prop: "none",
      pr: 0,
      claw: 0,
      wide: 0,
      shut: 0,
      look: -1,
      cs: 1,
      sparks: [[p + 0.03, 50, 50, 3.4]],
      mark: 0,
      behind: false,
      u: t,
    });
    o.play(t, a);
    return a;
  };

export const fling = (a: Pose, t: number, at: number, long: number, high: number, turn: number) => {
  if (t < at) return;
  const q = Math.min(1, (t - at) / long);
  a.cx += q * (300 - a.cx);
  a.cy -= high * 4 * q * (1 - q);
  a.cr += turn * q;
  a.run = false;
  a.claw = 1;
  a.wide = 1;
};

export const flee = (a: Pose, t: number, at: number, long: number) => {
  if (t < at) return;
  const q = Math.min(1, (t - at) / long);
  a.cx += q ** 1.3 * (290 - a.cx);
  a.run = true;
  a.look = 1;
};

export const puffs = (t: number, at: number, x: number, y: number, n = 4, dir = 1) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const q = (t - at - i * 0.07) / 0.4;
    if (q > 0 && q < 1)
      s += `<circle cx="${x - dir * q * 22 + i * 5 * dir}" cy="${y - q * 12}" r="${3 + q * 8}" fill="#cfd8ee" opacity="${0.5 * (1 - q)}"/>`;
  }
  return s;
};

export const mini = (x: number, y: number, s = 0.14, r = 0, o = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-135 -150)" opacity="${o}" fill="#d97757"><path d="M45 0H225V120H45ZM15 50H45V80H15ZM225 50H255V80H225ZM60 112h15v38h-15ZM90 112h15v38h-15ZM165 112h15v38h-15ZM195 112h15v38h-15Z"/><path d="M75 30h15v32h-15ZM180 30h15v32h-15Z" fill="#14100f"/></g>`;

export const word = (x: number, y: number, s: string, size: number, fill: string, z = 1, r = 0, o = 1) =>
  z <= 0
    ? ""
    : `<text transform="translate(${x} ${y}) rotate(${r}) scale(${z})" text-anchor="middle" font-size="${size}" font-family="system-ui,sans-serif" font-weight="900" fill="${fill}" opacity="${o}">${s}</text>`;

export const pop = (t: number, at: number, out: number) =>
  k(t, [at, 0], [at + 0.1, 1.25], [at + 0.18, 1], [out, 1], [out + 0.12, 0]);
