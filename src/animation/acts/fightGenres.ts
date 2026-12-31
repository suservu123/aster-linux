// Acts for action, horror, fighting, shooter, RPG, racing, sports and platformer games.
//
// Uses: ./stage.ts
// Used by: ../duoActs.ts

import type { Pose } from "./stage.ts";
import { k, made, hop, scene, fling, puffs, flee, lin } from "./stage.ts";

export const FIGHT_ACTS: Record<string, (t: number) => Pose> = {
  action(t) {
    const m = k(t, [1.05, 0], [1.4, 1], [6.05, 1], [6.45, 0]);
    return made({
      T: 8,
      shape: "sword",
      m,
      span: [-26, 238],
      tint: [255, 122, 69],
      ex: k(t, [1.75, 0], [1.9, 7], [2.2, 0], [3.9, -5], [4.05, 14], [4.6, 0]),
      ey: hop(t, 5.62, 6, 20) + hop(t, 6.55, 6.85, 17) + hop(t, 6.9, 7.18, 11),
      er: k(t, [6.4, 0], [6.6, -9], [7.1, -9], [7.35, 0]),
      es: k(t, [6.4, 1], [6.65, 1.1], [7.1, 1.1], [7.35, 1]),
      eo: 1,
      gx: k(t, [4.1, 7], [4.6, 9], [5.6, 9], [6, 2], [6.5, 9], [7.2, 9], [7.7, 0]),
      gy: k(t, [5.5, 0], [5.8, -7], [6.3, -7], [6.6, -3], [7.4, 0]),
      ball: [-14 * m, 12 * m, 1 - 0.14 * m],
      sw:
        t > 5.5
          ? k(t, [5.5, 14], [5.72, -6], [6.05, -6])
          : k(
              t,
              [1.4, 8],
              [1.7, -32],
              [1.87, 42],
              [2.15, 10],
              [2.5, -28],
              [2.72, 96],
              [3, 100],
              [3.25, 28],
              [3.42, 38],
              [3.65, -46],
              [3.95, -46],
              [4.08, 66],
              [4.45, 14],
              [4.9, 14],
              [5.5, 374],
            ),
      cx:
        k(t, [1.2, 137], [1.87, 137], [2.05, 145], [2.45, 140], [3.4, 132], [3.6, 146], [4.0, 138], [4.07, 140]) +
        (t > 4.07 ? Math.min(1, (t - 4.07) / 0.62) * 150 : 0),
      cy: hop(t, 2.5, 3.4, 58) + hop(t, 4.07, 4.72, 52),
      cr: k(t, [1.87, 0], [2, 9], [2.3, 0], [4.07, 0]) + (t > 4.07 ? (t - 4.07) * 760 : 0),
      run: false,
      sq: k(t, [3.38, 0], [3.46, 0.2], [3.65, 0]),
      prop: "stick",
      pr: k(
        t,
        [1.2, 10],
        [1.65, 48],
        [1.87, -44],
        [2.15, 8],
        [2.6, -14],
        [3.2, 26],
        [3.42, -46],
        [3.7, 30],
        [3.95, 56],
        [4.08, -40],
        [4.4, 20],
      ),
      claw: k(t, [4.05, 0], [4.15, 1]),
      wide: k(t, [4.05, 0], [4.12, 1]),
      shut: 0,
      look: -1,
      sparks: [
        [1.87, 103, 38, 1],
        [3.42, 104, 34, 1],
        [4.08, 108, 44, 2],
        [5.8, 60, -26, 1.5],
        [6.62, 50, 44, 3.4],
      ],
      behind: false,
    });
  },
  horror(t) {
    const m = k(t, [0.4, 0], [1.05, 1], [6.75, 1], [7.2, 0]),
      shy = t > 3.25 && t < 4.05,
      laugh = t > 6.2 && t < 6.8 ? Math.sin((t - 6.2) * 30) : 0;
    return made({
      T: 8.7,
      shape: "horror",
      m,
      span: [-66, 238],
      tint: [176, 132, 255],
      ex: k(t, [1, 0], [1.8, 8], [2.9, 6], [3.9, -8], [4.12, -20], [4.5, 2], [5.2, 4], [6.6, 0]) + laugh * 1.6,
      ey:
        k(
          t,
          [0.6, 0],
          [1.1, -12],
          [3.9, -22],
          [4.12, -8],
          [4.6, -16],
          [4.95, -16],
          [5.2, 2],
          [5.6, 2],
          [5.85, -32],
          [6.1, -32],
          [6.3, 0],
        ) +
        m * Math.sin(t * 3.4) * k(t, [4.6, 3.5], [5, 0]) -
        Math.abs(laugh) * 6 +
        hop(t, 7.3, 7.6, 17) +
        hop(t, 7.65, 7.92, 11),
      er: k(
        t,
        [3, 0],
        [3.8, -8],
        [4.12, -13],
        [4.5, 0],
        [5.6, 0],
        [5.85, 7],
        [6.1, 7],
        [6.3, 0],
        [7.15, 0],
        [7.35, -9],
        [7.85, -9],
        [8.1, 0],
      ),
      es: k(
        t,
        [3.9, 1],
        [4.12, 1.24],
        [4.5, 1.12],
        [5.6, 1.12],
        [6.8, 1],
        [7.15, 1],
        [7.4, 1.1],
        [7.85, 1.1],
        [8.1, 1],
      ),
      eo: k(t, [0.9, 1], [1.4, 0.34], [3, 0.34], [3.6, 0.8], [4.05, 1]),
      gx: k(t, [0.8, 0], [1.1, 8], [2.1, 0], [3, -8], [4.5, -8], [5, 0], [6.2, 0], [6.4, 9], [7.9, 9], [8.4, 0]),
      gy: k(t, [1.6, 2], [2.2, 8], [4.2, 6], [4.9, 9], [6.1, 10], [6.4, 0], [7.3, -4], [8.1, 0]),
      ball: [0, -8 * m, 1 - 0.4 * m],
      sw: 0,
      cx:
        k(t, [1.55, 176], [2, 138], [2.2, 138], [2.95, -18], [4.1, -18], [4.45, -30]) +
        (t > 4.6 ? Math.min(1, (t - 4.6) / 0.45) * 85 : 0),
      cy:
        hop(t, 4.1, 4.45, 56) +
        (t > 4.6 && t < 5.05 ? -Math.abs(Math.sin((t - 4.6) * 14)) * 10 : 0) -
        k(t, [4.95, 0], [5.15, 9], [5.35, 16]),
      cr: shy ? Math.sin(t * 52) * 1.8 : t > 4.6 && t < 5 ? 9 : t >= 5 ? Math.sin(t * 55) * 2.4 : 0,
      run: t < 1.35 || (t > 1.6 && t < 2) || (t > 2.2 && t < 2.9) || (t > 4.55 && t < 5.05),
      sq: k(t, [3.9, 0], [4.08, 0.18], [4.14, 0], [4.44, 0], [4.5, 0.24], [4.6, 0]),
      prop: "lamp",
      pr: Math.sin(t * 5) * 6,
      drop: k(t, [4.1, 0], [4.5, 1]),
      claw: k(t, [4.05, 0], [4.15, 1]),
      wide: k(t, [3.2, 0], [3.3, 0.4], [4.05, 0.4], [4.13, 1]),
      shut: 0,
      cs: k(t, [5.4, 1], [5.58, 0]),
      look: k(t, [3.3, -1], [3.8, 1]),
      sparks: [[7.42, 50, 44, 3.4]],
      behind: t > 4.47,
    });
  },
  fighting: scene({
    T: 3.1,
    off: 2.3,
    shape: "fighting",
    dot: [62, 46, 16],
    tint: [255, 92, 92],
    x: 172,
    play(t, a) {
      const gx = k(
          t,
          [0, -34],
          [0.6, -20],
          [0.68, -20],
          [0.75, -158],
          [0.88, -34],
          [1.06, -10],
          [1.14, -122],
          [1.24, -30],
          [1.32, 120],
          [1.46, 150],
          [1.58, 150],
          [1.68, -60],
          [1.76, -190],
          [1.88, -90],
        ),
        gy = k(
          t,
          [0, 40],
          [0.68, 24],
          [0.75, 8],
          [0.88, 24],
          [1.06, 24],
          [1.14, 2],
          [1.24, 24],
          [1.46, -96],
          [1.58, -96],
          [1.68, -176],
          [1.76, -120],
          [1.88, 40],
        ),
        gs = k(t, [0, 1.45], [1.26, 1.45], [1.42, 2.3], [1.5, 2.1], [1.86, 2.1], [2, 1.45]),
        gr = k(t, [1.24, 0], [1.46, 100], [1.58, 110], [1.68, 20], [1.76, -40], [1.88, -20]);
      const shake = t > 1.42 && t < 1.58 ? Math.sin(t * 110) * 4 : 0;
      a.hold = `<path d="M30 74Q${(30 + gx) / 2 + 10} ${(74 + gy) / 2 + 16} ${gx + 34} ${gy}" stroke="#d97757" stroke-width="24" stroke-linecap="round" fill="none"/><g transform="translate(${gx + shake} ${gy}) rotate(${gr}) scale(${gs})"><rect x="26" y="-31" width="25" height="62" rx="8" fill="#fff"/><path d="M30-39C8-56-34-56-52-34-66-14-64 24-44 38-24 50 12 48 30 37Z" fill="#2f86ff"/><path d="M-34 6C-30-10-4-12 6 0 14 14 4 28-14 27-28 26-37 18-34 6Z" fill="#1b63d6"/><path d="M-44-22Q-32-40-8-41" stroke="#a9d0ff" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
      a.sw = 90 * a.m;
      a.claw = 0;
      a.ex = k(
        t,
        [0.72, 0],
        [0.8, -20],
        [0.9, -14],
        [0.96, 34],
        [1.04, 0],
        [1.08, -8],
        [1.14, 20],
        [1.24, -10],
        [1.4, -14],
        [1.86, 4],
        [1.96, 66],
        [2.12, 54],
        [2.3, 0],
      );
      a.er += k(t, [0.72, 0], [0.8, -18], [0.92, 0], [1.4, 0], [1.5, -8], [1.62, 0], [1.86, 14], [1.96, -22], [2.2, 0]);
      a.es = k(t, [1.54, 1], [1.64, 0.64], [1.78, 0.64], [1.88, 1.1], [1.96, 1.18], [2.2, 1]);
      a.ey += k(t, [1.54, 0], [1.64, 22], [1.84, 24], [1.96, -22], [2.12, -16], [2.3, 0]);
      a.cx += k(
        t,
        [0.68, 0],
        [0.75, -14],
        [0.9, 0],
        [0.95, 0],
        [1.02, 16],
        [1.1, -6],
        [1.18, 12],
        [1.3, 0],
        [1.5, 8],
        [1.68, -14],
        [1.78, -26],
        [1.94, -22],
      );
      a.cr = k(
        t,
        [0.68, 0],
        [0.75, -8],
        [0.88, 0],
        [0.95, 0],
        [1.02, 14],
        [1.12, -8],
        [1.2, 8],
        [1.3, 0],
        [1.46, 14],
        [1.58, 16],
        [1.7, -14],
        [1.8, -20],
        [1.94, -14],
      );
      a.wide = k(t, [0.94, 0], [0.97, 0.7], [1.1, 0], [1.76, 0], [1.82, 1]);
      fling(a, t, 1.95, 0.45, 62, 900);
      a.sparks.push([0.75, 88, 56, 1.3], [0.96, 136, 62, 1.2], [1.14, 112, 54, 2], [1.95, 146, 46, 2.4]);
      const z = k(t, [2.02, 0], [2.12, 1.25], [2.2, 1], [2.42, 1], [2.54, 0]);
      a.front = `<text transform="translate(166 56) rotate(-9) scale(${z})" text-anchor="middle" font-size="36" font-family="system-ui,sans-serif" font-weight="900" fill="#ffd45c">K.O.</text>`;
    },
  }),
  shooter: scene({
    T: 3,
    off: 2.2,
    shape: "shooter",
    dot: [50, 50, 14],
    tint: [255, 84, 84],
    x: 190,
    play(t, a) {
      const g = k(t, [0.36, 0], [0.5, 1.2], [0.56, 1]),
        dead = t >= 1.74,
        beat = dead ? 0.25 + 0.1 * Math.sin(t * 60) : Math.sin(t * 34),
        up = k(t, [0.5, 0], [0.78, 1]);
      const wing = `<path d="M0 0C-34-62-96-84-150-70-132-60-128-50-134-38-116-38-108-28-110-14-92-18-82-8-80 6-60 0-40 10-34 24-20 26-6 22 0 14Z" fill="#fff"/><path d="M-16-4C-44-40-84-54-118-54M-16 4C-40-16-66-24-92-24" stroke="#b9c8ee" stroke-width="6" stroke-linecap="round" fill="none"/>`;
      a.wings =
        g > 0
          ? `<g transform="translate(64 40) scale(${g} ${g * (0.35 + 0.75 * beat)})">${wing}</g><g transform="translate(206 40) scale(${-g} ${g * (0.35 + 0.75 * beat)})">${wing}</g>`
          : "";
      a.behind = t > 0.56;
      if (t > 0.56) {
        a.cx = k(t, [0.56, 190], [0.86, 150], [1.08, 96], [1.3, 166], [1.48, 196], [1.74, 140]);
        a.cr = k(t, [0.56, 0], [0.8, -10], [1.08, -12], [1.2, 12], [1.48, 8], [1.6, -10], [1.74, 0]);
        a.run = false;
      }
      a.cy =
        k(t, [0.5, 0], [0.8, -58], [1.08, -44], [1.3, -70], [1.48, -42], [1.74, -60]) +
        (up ? Math.sin(t * 34) * 2.4 * up : 0);
      a.shut = (t > 1.24 && t < 1.42) || (t > 1.0 && t < 1.12) ? 1 : 0;
      a.wide = k(t, [1.6, 0], [1.66, 1]);
      a.look = t > 1.2 ? -1 : -0.4;
      a.ex = k(
        t,
        [0.56, 0],
        [0.94, 60],
        [1.04, 66],
        [1.36, 132],
        [1.46, 118],
        [1.66, 88],
        [1.74, 90],
        [1.9, 90],
        [2.2, 0],
      );
      a.ey += k(
        t,
        [0.56, 0],
        [0.94, -26],
        [1.04, -24],
        [1.36, -14],
        [1.46, -44],
        [1.66, -36],
        [1.74, -40],
        [1.9, -40],
        [2.2, 0],
      );
      a.es =
        k(t, [0.5, 1], [0.8, 0.6], [1.9, 0.6], [2.2, 1]) *
        (1 + 0.2 * hop(t, 1.04, 1.14, -1) + 0.2 * hop(t, 1.44, 1.54, -1) + 0.25 * hop(t, 1.73, 1.85, -1));
      a.gx = 0;
      const cloud = (x: number, y: number, s: number, o: number) =>
        `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o * k(t, [0.5, 0], [0.7, 1], [2.1, 1], [2.3, 0])}" fill="#8fa6d8"><circle r="11"/><circle cx="14" cy="-6" r="14"/><circle cx="30" r="11"/><rect x="-6" y="0" width="42" height="11" rx="5"/></g>`;
      a.back = cloud(16 - t * 9, 18, 0.9, 0.22) + cloud(196 - t * 12, 2, 1, 0.2) + cloud(110 - t * 7, 74, 0.75, 0.14);
      for (const [at, x, y] of [
        [1.04, 116, 30],
        [1.44, 170, 8],
        [1.74, 140, 14],
      ]) {
        const u = (t - at) / 0.09;
        if (u > 0 && u < 1)
          a.front += `<path d="M${60 + (x - 60) * u * 0.8} ${108 + (y - 108) * u * 0.8}L${60 + (x - 60) * Math.min(1, u * 0.8 + 0.25)} ${108 + (y - 108) * Math.min(1, u * 0.8 + 0.25)}" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/>`;
      }
      if (dead) {
        const q = Math.min(1, (t - 1.74) / 0.56);
        a.cx = 140 + q * 170;
        a.cy = -60 - 26 * Math.sin(q * Math.PI * 0.55) + 84 * q * q;
        a.cr = 700 * q;
        a.claw = 1;
        a.wide = 1;
        for (let i = 0; i < 7; i++) {
          const p = (t - 1.74) / (0.7 + i * 0.05);
          if (p < 1)
            a.front += `<path transform="translate(${140 + (i - 3) * 24 * Math.sqrt(p) + Math.sin(p * 9 + i * 2) * 7} ${16 + (((i * 29) % 5) - 2) * 13 * Math.sqrt(p) + p * p * 58}) rotate(${i * 50 + p * 160})" d="M-8 0Q0-6 8 0 0 6-8 0Z" fill="#fff" opacity="${1 - p * p}"/>`;
        }
      }
      a.sparks.push([1.04, 104, 24, 1], [1.44, 170, 6, 1], [1.74, 140, 14, 2.4]);
    },
  }),
  rpg: scene({
    T: 3.4,
    off: 2.6,
    shape: "helm",
    dot: [66, 50, 12],
    tint: [90, 175, 255],
    x: 178,
    play(t, a) {
      const g = k(t, [0.62, 0], [0.72, 0.35], [0.78, 0.25], [0.92, 1], [1.98, 1], [2.14, 0]),
        s = t < 2 ? 1 + 1.05 * g : 0.5 + 1.55 * g;
      a.cs = s;
      a.cx += k(t, [0.6, 0], [0.92, -2], [1.98, 0], [2.1, 8]);
      const m = a.m,
        jit = t > 0.62 && t < 1.02 ? Math.sin(t * 110) * 2.4 : 0;
      a.cx += jit;
      const horn =
          '<path d="M58 6Q34-20 34-62 2-40 8-2 16 26 48 34Z" fill="#fff3da"/><path d="M34-62Q18-48 14-26L36-20Q32-40 34-62Z" fill="#ffb35c"/>',
        eye =
          '<path d="M58 14L112 40 104 72 58 66Z" fill="#7a1f12"/><path d="M66 27L104 45 98 65 66 60Z" fill="#ffe14d"/><circle cx="84" cy="53" r="6" fill="#14100f"/>';
      a.hat =
        g > 0.02
          ? `<g opacity="${Math.min(1, g * 1.6)}"><g transform="translate(0 ${34 * (1 - g)}) scale(1 ${g})">${horn}<g transform="matrix(-1 0 0 1 270 0)">${horn}</g><path d="M92 2L108-30 124 2M120 2L136-40 152 2M148 2L164-30 180 2" fill="#a8452a"/></g>${eye}<g transform="matrix(-1 0 0 1 270 0)">${eye}</g><path d="M84 82H186L178 ${100 + a.sq}Q135 ${112} 92 100Z" fill="#4a120b"/><path d="M92 82L101 102 110 82M126 82L135 98 144 82M160 82L169 102 178 82" fill="#fff"/></g>`
          : "";
      a.claw = k(
        t,
        [0.6, 0],
        [0.7, 1],
        [1.02, 1],
        [1.1, 0.2],
        [1.18, 1],
        [1.26, 1],
        [1.32, -0.3],
        [1.5, 0.2],
        [1.7, 0.8],
      );
      a.cy += hop(t, 1.06, 1.3, 16);
      a.cx += k(t, [1.06, 0], [1.3, -22], [1.46, -22], [1.66, 0]);
      a.cr = k(
        t,
        [0.7, 0],
        [0.84, 6],
        [1.04, 0],
        [1.16, 9],
        [1.3, -13],
        [1.5, 0],
        [1.74, 0],
        [1.8, 14],
        [1.98, 6],
        [2.1, 0],
      );
      a.run = a.run && t < 0.6;
      a.es = k(t, [0.4, 1], [0.56, 0.78], [2.56, 0.78], [2.76, 1]);
      a.ex = k(
        t,
        [0.5, 0],
        [0.62, -6],
        [1.28, -6],
        [1.36, -22],
        [1.5, -14],
        [1.6, -10],
        [1.74, 58],
        [1.92, 66],
        [2.2, 20],
        [2.6, 0],
      );
      a.ey += k(t, [1.28, 0], [1.5, 0], [1.58, 12], [1.74, -44], [1.8, -40], [1.96, 8], [2.04, 6], [2.6, 0]);
      a.er += k(t, [1.28, 0], [1.36, -13], [1.5, 0], [1.62, -16], [1.74, -8], [1.86, 20], [2.02, 0]);
      const sw = k(
          t,
          [0.5, -20],
          [0.7, 20],
          [1.1, 24],
          [1.5, 0],
          [1.62, -70],
          [1.74, -60],
          [1.86, 125],
          [2.02, 110],
          [2.24, 8],
          [2.34, -6],
          [2.46, 8],
        ),
        sx = k(t, [1, 82], [1.2, 94], [1.46, 94], [1.6, 54]),
        sy = k(t, [1, 84], [1.2, 66], [1.46, 66], [1.6, 84]);
      a.under = `<g transform="translate(46 16) scale(${m})"><path d="M10 0C-4-30-40-28-56-6-62 6-60 24-50 34-48 18-38 8-24 8-12 6 0 8 10 8Z" fill="#ff5a4d"/></g><g transform="translate(96 80) rotate(${sw}) scale(${m})"><path d="M-6-14V-74L0-88 6-74V-14Z" fill="#eaf1ff"/><path d="M0-14V-82" stroke="#a9b9df" stroke-width="2.4"/><rect x="-17" y="-16" width="34" height="7" rx="3.5" fill="#ffc83d"/><rect x="-4" y="-10" width="8" height="18" rx="3" fill="#8a5a2c"/><circle cy="10" r="5" fill="#ffc83d"/></g>`;
      a.worn = `<g transform="translate(${sx} ${sy}) scale(${m * 1.05})"><path d="M-23-26Q0-36 23-26V4Q20 26 0 38-20 26-23 4Z" fill="#ffc83d"/><path d="M-18-22Q0-30 18-22V3Q15 21 0 31-15 21-18 3Z" fill="#2f7bff"/><path d="M0-26V31M-18-2H18" stroke="#fff" stroke-width="5.5"/></g>`;
      a.behind = t > 1.56;
      const c = (t - 1.77) / 0.2;
      if (c > 0 && c < 1) a.front = `<path d="M118 -8Q206 6 196 92 186 26 118 -8Z" fill="#fff" opacity="${1 - c}"/>`;
      a.front +=
        puffs(t, 1.3, 118, 102, 4, 1) +
        puffs(t, 1.32, 96, 102, 4, -1) +
        puffs(t, 2, 170, 92, 5, 1) +
        puffs(t, 2.02, 190, 92, 5, -1);
      a.wide = k(t, [2, 0], [2.08, 1]);
      a.look = t > 2.1 ? 1 : -1;
      a.cy += hop(t, 2.1, 2.26, 14);
      if (t > 2.26) flee(a, t, 2.26, 0.4);
      a.sparks.push([1.31, 92, 58, 1.8], [1.8, 168, 40, 2.6]);
    },
  }),
  racing: scene({
    T: 3.3,
    off: 2.55,
    shape: "kart",
    dot: [46, 53, 17],
    tint: [255, 176, 60],
    x: 178,
    play(t, a) {
      const m = a.m,
        GO = 0.98,
        go = Math.max(0, t - GO),
        v = 300 * go * Math.min(1, go * 3) + 260 * Math.max(0, Math.min(t, 2.1) - 1.42),
        spin = v * 3.4;
      const wheel = (x: number, y: number, r: number, p: number) => {
        const j = Math.min(1, Math.max(0, (m - p) / (1 - p)));
        return `<g transform="translate(${x * j + (92 - p * 60) * (1 - j)} ${y * j + (20 + p * 110) * (1 - j)}) rotate(${spin}) scale(${(r / 16) * Math.min(1, m * 2.5)})"><circle r="16" fill="#f3f1ff"/><circle r="9.5" fill="#141826"/><path d="M0-9V9M-9 0H9" stroke="#f3f1ff" stroke-width="3"/><circle r="3.4" fill="#ffb03c"/></g>`;
      };
      a.under =
        m > 0.02
          ? `<g opacity=".72">${wheel(38, 87, 12, 0.1) + wheel(100, 87, 12, 0.35)}</g>` +
            (t > 1.42 && t < 2.12
              ? `<g transform="translate(-2 74) scale(${1 + 0.3 * Math.sin(t * 90)} 1)"><path d="M0-8Q-34-6-44 0-34 6 0 8Z" fill="#ff8a3d"/><path d="M0-4Q-18-3-24 0-18 3 0 4Z" fill="#ffe08a"/></g>`
              : "")
          : "";
      a.worn = m > 0.02 ? wheel(14, 91, 14, 0.2) + wheel(76, 91, 14, 0.45) : "";
      a.hold = `<path d="M-4 104q0-28 30-28h178q50 2 66 28v14H-4Z" fill="#3a8dff"/><rect x="-4" y="104" width="274" height="9" fill="#fff" opacity=".85"/>${[52, 212].map((x) => `<g transform="translate(${x} 128) rotate(${spin})"><circle r="24" fill="#10131f" stroke="#aeb9d6" stroke-width="7"/><path d="M0-17V17M-17 0H17" stroke="#aeb9d6" stroke-width="5"/></g>`).join("")}`;
      a.run = false;
      a.sit = true;
      a.behind = t > 0.3;
      const lane = k(t, [0.4, 0], [0.6, 1], [2.5, 1], [2.7, 0]);
      a.cy = -9 * lane + (go ? Math.sin(t * 70) * 0.8 : 0);
      a.ey += go && t < 2.5 ? Math.sin(t * 64) * 0.9 : 0;
      a.look = t > 1.1 && t < 1.5 ? -1 : t < GO ? -1 : 1;
      a.shut = t > 1.14 && t < 1.42 ? 1 : 0;
      a.wide = k(t, [1.56, 0], [1.64, 1]);
      a.ex = k(t, [0.98, 0], [1.12, -6], [1.42, 2], [1.5, -6], [1.98, 104], [2.2, 104], [2.55, 0]);
      a.er += k(t, [GO, 0], [1.05, -7], [1.25, 0], [1.42, 0], [1.5, -9], [1.75, 0]);
      a.cx += k(t, [GO, 0], [1.14, 12], [1.42, 14], [1.56, 6], [2.12, -268]);
      if (t > 2.3) a.cx = 330;
      let r = "";
      for (let i = 0; i < 9; i++)
        r += `<rect x="${((((i * 36 - v) % 324) + 324) % 324) - 60}" y="98" width="20" height="3.4" rx="1.7" fill="#fff" opacity=".5"/>`;
      if (go)
        for (let i = 0; i < 6; i++)
          r += `<rect x="${((((i * 71 - v * 1.7) % 330) + 330) % 330) - 70}" y="${8 + ((i * 29) % 72)}" width="${26 + i * 4}" height="1.8" rx=".9" fill="#cfe0ff" opacity="${0.32 * k(t, [1.1, 0], [1.4, 1], [2.2, 1], [2.45, 0])}"/>`;
      const f = 238 - (t - 1.98) * 620;
      if (t > 1.98 && f > -60)
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 2; j++)
            r += `<rect x="${f + j * 8}" y="${92 + i * 3.4}" width="8" height="3.4" fill="${(i + j) % 2 ? "#fff" : "#1b2033"}"/>`;
      a.back =
        `<g opacity="${lane}"><rect x="-90" y="88" width="420" height="34" fill="#2a3047" opacity=".75"/>${r}</g>` +
        [0, 1, 2]
          .map(
            (i) =>
              `<circle cx="${118 + i * 13}" cy="2" r="5" fill="${t > GO ? "#5dff9b" : t > 0.6 + i * 0.12 ? "#ff5d5d" : "#39415c"}" opacity="${k(t, [0.5, 0], [0.56, 1], [1.2, 1], [1.35, 0])}"/>`,
          )
          .join("");
      a.sparks.push([1.44, 0, 78, 1.2]);
    },
  }),
  sports: scene({
    T: 3,
    off: 2.3,
    on: 1.72,
    shape: "cup",
    dot: [50, 17, 17],
    tint: [255, 205, 80],
    x: 186,
    play(t, a) {
      const g = k(t, [0.36, 0], [0.54, 1], [1.75, 1], [1.95, 0]);
      let n = "";
      for (let i = 0; i < 5; i++) n += `M${200 + i * 9} 40V102M200 ${52 + i * 12}H238`;
      a.back = `<g opacity="${g}"><path d="${n}" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/><path d="M200 102V40H238" stroke="#fff" stroke-width="4" fill="none"/></g>`;
      a.claw = k(t, [0.5, 0], [0.6, 1]);
      a.cx += t > 0.54 ? Math.sin((t - 0.54) * 16) * 7 : 0;
      a.run = a.run || (t > 0.54 && t < 1.1);
      a.ey = hop(t, 0.34, 0.54, 14) + hop(t, 2.02, 2.22, 15) + hop(t, 2.24, 2.4, 8);
      a.er = 0;
      a.sw = k(t, [0.6, 0], [0.78, 24], [0.88, -34], [1.05, 0]);
      const go = lin(t, 0.86, 1.08),
        bk = lin(t, 1.08, 1.6),
        x = t < 1.08 ? go * 138 : 138 * (1 - bk),
        y =
          t < 1.08
            ? go * 24 - Math.sin(go * Math.PI) * 22
            : 24 * (1 - bk) - Math.abs(Math.sin(bk * Math.PI * 1.5)) * 34 * (1 - bk * 0.4);
      if (t < 1.72) a.ball = [x, y, 1 - 0.34 * k(t, [0.84, 0], [0.9, 1], [1.45, 1], [1.6, 0])];
      a.gx = t < 0.86 ? 8 : 0;
      fling(a, t, 1.08, 0.36, 18, 420);
      a.sparks = [
        [0.86, 74, 50, 1],
        [1.08, 180, 74, 2],
        [2.02, 50, 40, 3.4],
      ];
    },
  }),
  platformer: scene({
    T: 3.4,
    off: 2.75,
    shape: "lid",
    dot: [50, 50, 25],
    tint: [92, 214, 110],
    x: 150,
    play(t, a) {
      const m = a.m,
        on = k(t, [0.4, 0], [0.62, 1], [2.7, 1], [2.95, 0]),
        go = Math.max(0, Math.min(t, 2.5) - 0.72),
        v = 135 * go,
        walk = t > 0.72 && t < 2.5,
        st = t * 13;
      a.es = k(t, [0.36, 1], [0.54, 0.74], [2.75, 0.74], [2.92, 1]);
      a.ex = k(t, [0.36, 0], [0.54, 8], [2.75, 8], [2.95, 0]);
      a.ey -= k(t, [0.36, 0], [0.54, 2], [2.75, 2], [2.9, 0]);
      const log = 238 - (v - 20),
        jumpE = 0.72 + (238 + 20 - 56) / 135,
        jumpC = 0.72 + (238 + 20 - 150) / 135;
      a.ey -= 34 * hop(t, jumpE - 0.19, jumpE + 0.19, -1);
      a.cy -= 36 * hop(t, jumpC - 0.19, jumpC + 0.19, -1);
      if (walk) {
        a.ey -= Math.abs(Math.sin(st)) * 3;
        a.er += Math.sin(st) * 3;
        a.cr = Math.sin(st + 1) * 3;
      }
      a.run = t < 0.24 || (t > 0.34 && t < 0.56) || (walk && Math.abs(t - jumpC) > 0.19);
      a.shut = (t > 1.15 && t < 1.4) || (t > 2.05 && t < 2.55) ? 1 : 0;
      a.look = walk ? (t < 1.15 || t > 1.7 ? 1 : -1) : -1;
      a.gx = t > 1.5 && t < 2.1 ? 8 : a.gx;
      const leg = (x: number, p: number) => {
        const w = walk ? Math.sin(st + p) : 0;
        return `<path d="M${x} 84L${x + w * 9} ${112 - Math.max(0, Math.cos(st + p)) * (walk ? 7 : 0)}h7" stroke="#d9d2ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      };
      a.under = `<g opacity="${m}">${leg(40, 0)}${leg(60, Math.PI)}</g>`;
      const ax = 50 + a.ex + 36 * a.es,
        ay = 60 + a.ey + 14 * a.es,
        bx = a.cx - 34,
        by = 82 + a.cy,
        hold = k(t, [0.56, 0], [0.72, 1], [2.5, 1], [2.6, 0]),
        sw = walk ? Math.sin(st) * 4 : 0,
        hx = ax + (bx - ax) * hold,
        hy = ay + (by - ay) * hold;
      if (hold > 0)
        a.front = `<path d="M${ax} ${ay}Q${(ax + hx) / 2} ${Math.max(ay, hy) + 10 * hold + sw} ${hx} ${hy}" stroke="#eef3ff" stroke-width="6.5" stroke-linecap="round" fill="none"/><circle cx="${hx}" cy="${hy}" r="5.6" fill="#fff"/>`;
      a.claw = k(t, [2.52, 0], [2.6, 1], [2.8, 1]);
      if (t > 2.52 && t < 2.72) a.cr = Math.sin(t * 50) * 6;
      const span = 360,
        at = (x: number, s: number) => ((((x - v * s) % span) + span) % span) - 70,
        tree = (x: number, h: number, w: number, c: string, d: string) =>
          `<g transform="translate(${x} 102)"><rect x="${-w * 0.09}" y="${-h * 0.3}" width="${w * 0.18}" height="${h * 0.3}" fill="#6b4a35"/><path d="M0 ${-h}L${w * 0.34} ${-h * 0.62}H${w * 0.2}L${w * 0.43} ${-h * 0.38}H${w * 0.26}L${w * 0.5} ${-h * 0.16}H${-w * 0.5}L${-w * 0.26} ${-h * 0.38}H${-w * 0.43}L${-w * 0.2} ${-h * 0.62}H${-w * 0.34}Z" fill="${c}"/><path d="M0 ${-h}L${w * 0.34} ${-h * 0.62}H${w * 0.2}L${w * 0.43} ${-h * 0.38}H${w * 0.26}L${w * 0.5} ${-h * 0.16}H0Z" fill="${d}"/></g>`;
      let s = "";
      for (let i = 0; i < 9; i++) s += tree(at(i * 40 + 10, 0.35), 78 + ((i * 37) % 26), 44, "#1c4a42", "#173d38");
      for (let i = 0; i < 6; i++) s += tree(at(i * 60 + 34, 0.7), 100 + ((i * 53) % 22), 58, "#2f8f5b", "#26764c");
      s += `<rect x="-90" y="101" width="420" height="20" fill="#2c6b3f"/><rect x="-90" y="101" width="420" height="4.5" fill="#6fd66f"/>`;
      for (let i = 0; i < 5; i++) {
        const x = at(i * 72 + 20, 1);
        s += `<g transform="translate(${x} 102)"><path d="M-4 0V-7H4V0Z" fill="#fff3da"/><path d="M-10-6Q0-22 10-6Z" fill="#ff5a4d"/><circle cx="-3" cy="-10" r="1.7" fill="#fff"/><circle cx="4" cy="-9" r="1.5" fill="#fff"/></g>`;
      }
      s += `<g transform="translate(${log} 102)"><rect x="-15" y="-16" width="30" height="17" rx="8" fill="#8a5a2c"/><circle cx="-8" cy="-7.5" r="8" fill="#d9a45c"/><circle cx="-8" cy="-7.5" r="4" fill="none" stroke="#8a5a2c" stroke-width="1.6"/></g>`;
      for (let i = 0; i < 7; i++)
        s += `<circle cx="${at(i * 51 + 8, 0.5)}" cy="${20 + ((i * 23) % 56) + Math.sin(t * 4 + i) * 5}" r="1.9" fill="#ffe98a" opacity="${0.5 + 0.5 * Math.sin(t * 7 + i * 2)}"/>`;
      a.back = `<g opacity="${on}">${s}</g>`;
      if (t > 2.7) flee(a, t, 2.7, 0.34);
    },
  }),
};
