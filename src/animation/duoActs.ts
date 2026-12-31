// List of eye + crab acts, one per game genre. The acts live in ./acts.
//
// Uses: ./acts/fightGenres.ts, ./acts/stage.ts, ./acts/thinkGenres.ts, ./acts/worldGenres.ts
// Used by: ./duo.ts, ./eye/acts.ts, ./eye/signals.ts

import { FIGHT_ACTS } from "./acts/fightGenres.ts";
import { THINK_ACTS } from "./acts/thinkGenres.ts";
import { WORLD_ACTS } from "./acts/worldGenres.ts";
import { type Pose, k, hop, type Opening, type Beat } from "./acts/stage.ts";

const ACTS: Record<string, (t: number) => Pose> = { ...FIGHT_ACTS, ...THINK_ACTS, ...WORLD_ACTS };

const OPEN: Record<string, Opening> = {
  action: {
    T: 4.9,
    back: [0.8, 1],
    start: 0.66,
    up: 16,
    leap: 24,
    until: 1.08,
    run: (t) => t < 0.38 || t > 0.86,
    look: () => -1,
    cx: (t) => k(t, [0.08, 215], [0.38, 163], [0.84, 163], [1.08, 137]),
    pr: (t) => k(t, [0.08, -30], [0.36, -12], [0.48, 16], [0.6, -14], [0.72, 12], [1, 10]),
    beats: [
      [0.8, 1.05],
      [0.98, 1.4],
      [1.14, 1.7],
      [1.24, 1.87],
      [1.46, 2.4],
      [2, 3.42],
      [2.4, 4.07],
      [2.82, 4.72],
      [2.9, 4.95],
      [3.22, 5.5],
      [3.5, 5.85],
      [3.66, 6.05],
      [3.84, 6.45],
      [4.46, 7.2],
      [4.9, 8],
    ],
  },
  horror: {
    T: 5.2,
    back: [0.72, 0.95],
    start: 0.6,
    up: 0,
    leap: 5,
    sly: true,
    until: 1.12,
    run: (t) => t < 0.42 || t > 0.95,
    cx: (t) => k(t, [0.08, 225], [0.42, 163], [0.92, 163], [1.12, 176]),
    look: (t) => k(t, [0.62, -1], [0.7, 1], [0.98, 1], [1.08, -1]),
    beats: [
      [0.7, 0.4],
      [0.95, 1.05],
      [1.12, 1.55],
      [1.36, 2],
      [1.42, 2.2],
      [1.9, 2.95],
      [2.3, 3.88],
      [2.42, 4.12],
      [2.66, 4.45],
      [2.74, 4.6],
      [3, 5.05],
      [3.2, 5.4],
      [3.36, 5.62],
      [3.5, 5.85],
      [3.66, 6.1],
      [3.78, 6.3],
      [4.02, 6.72],
      [4.2, 7.2],
      [4.72, 7.95],
      [5.2, 8.7],
    ],
  },
};

const beat = (b: Beat[], t: number) => {
  if (t <= b[0][0]) return Math.max(0, b[0][1] - (b[0][0] - t) * 3);
  for (let i = 1; i < b.length; i++)
    if (t < b[i][0]) return b[i - 1][1] + ((b[i][1] - b[i - 1][1]) * (t - b[i - 1][0])) / (b[i][0] - b[i - 1][0]);
  return b[b.length - 1][1];
};

const opened = (name: string, t: number): Pose => {
  const o = OPEN[name],
    u = beat(o.beats, t),
    a = ACTS[name](u),
    q = (t - o.start) / 0.18,
    [b, e] = o.back;
  a.u = u;
  a.T = o.T;
  a.near = k(t, [b, 0], [e, 1], [a.T - 0.42, 1], [a.T, 0]);
  a.jolt = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0;
  a.mark = o.sly ? 0 : k(t, [o.start, 0], [o.start + 0.06, 1], [o.start + 0.34, 1], [o.start + 0.44, 0]);
  a.ey += -o.up * a.jolt + hop(t, b, e, o.leap);
  if (!o.sly && t > o.start && t < b + 0.1) a.ex += Math.sin(t * 70) * 1.3;
  if (!o.sly) a.ball[2] *= 1 - 0.3 * k(t, [o.start, 0], [o.start + 0.08, 1], [b, 1], [e, 0]);
  a.es *= 1 + (o.sly ? 0 : 0.09) * a.jolt;
  if (t < o.start) a.gx = k(t, [o.start - 0.22, 0], [o.start - 0.08, 8]);
  else if (t < b) a.gx = 8;
  if (t < o.until) {
    a.cx = o.cx(t);
    a.run = o.run(t);
    a.look = o.look(t);
    a.cr = 0;
    if (o.pr) a.pr = o.pr(t);
  }
  return a;
};

const SPEED: Record<string, number> = { action: 1.27, horror: 1.25 };

export const pose = (name: string, t: number): Pose => {
  if (!OPEN[name]) return ACTS[name](t);
  const a = opened(name, t * SPEED[name]);
  a.T /= SPEED[name];
  return a;
};

export const DUETS: string[] = Object.keys(ACTS);
