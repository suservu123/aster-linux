// Acts for mystery, cards, board, roguelike, flight, romance, story, farming, city, tower and other games.
//
// Uses: ./stage.ts
// Used by: ../duoActs.ts

import type { Pose } from "./stage.ts";
import { k, hop, scene, fling, puffs, flee, lin, pop, word, TAU, mini } from "./stage.ts";

export const WORLD_ACTS: Record<string, (t: number) => Pose> = {
  mystery: scene({
    T: 3,
    off: 2.3,
    shape: "mystery",
    dot: [44, 44, 12],
    tint: [150, 190, 255],
    x: 196,
    play(t, a) {
      const at = [
          [92, 98],
          [108, 104],
          [124, 98],
          [140, 104],
          [156, 98],
        ],
        n = k(t, [0.5, 0], [1.3, 5]);
      a.back = at
        .map(
          ([x, y], i) =>
            `<g opacity="${0.75 * Math.max(0, Math.min(1, n - i)) * k(t, [2.2, 1], [2.4, 0])}" fill="#ffd45c"><ellipse cx="${x}" cy="${y}" rx="4.6" ry="2.6"/><circle cx="${x - 5}" cy="${y - 3.6}" r="1.4"/><circle cx="${x}" cy="${y - 5}" r="1.4"/><circle cx="${x + 5}" cy="${y - 3.6}" r="1.4"/></g>`,
        )
        .join("");
      a.ex = k(t, [0.6, 0], [0.9, 46], [1.05, 40], [1.34, 96], [1.42, 138], [2, 138], [2.3, 0]);
      a.ey += k(t, [0.6, 0], [0.9, 40], [1.05, 44], [1.3, 40], [1.44, 16], [2, 16], [2.3, 0]);
      a.es = k(t, [0.56, 1], [0.7, 0.8], [1.4, 0.8], [1.5, 1.05], [2, 1.05], [2.3, 1]);
      a.hold =
        t < 1.96
          ? `<g transform="translate(14 58)"><circle r="36" fill="#d9a45c"/><circle cx="-10" cy="-10" r="6" fill="#5e3416"/><circle cx="12" cy="4" r="6" fill="#5e3416"/><circle cx="-8" cy="16" r="5" fill="#5e3416"/><circle cx="34" cy="-22" r="14" fill="#d97757"/></g>`
          : "";
      a.look = t > 0.6 && t < 1.36 ? 1 : -1;
      a.cy -= t > 0.6 && t < 1.3 ? Math.abs(Math.sin(t * 16)) * 2 : 0;
      a.shut = t > 0.7 && t < 1.3 ? 1 : 0;
      a.behind = t > 0.5;
      const L = t > 1.44 && t < 2;
      if (L) {
        a.ball = [-6 * a.m, -6 * a.m, 0];
        a.under = `<circle cx="44" cy="44" r="33" fill="#d97757"/><rect x="${30 + Math.sin(t * 22) * 3}" y="26" width="17" height="38" rx="3" fill="#14100f"/><rect x="${33 + Math.sin(t * 22) * 3}" y="30" width="6" height="9" fill="#fff"/>`;
      }
      a.wide = k(t, [1.4, 0], [1.46, 1]);
      a.cr = L ? Math.sin(t * 60) * 2 : 0;
      if (t > 1.96) {
        const q = lin(t, 1.96, 2.3);
        a.front = `<g transform="translate(${162 - q * 20} ${84 + 20 * q - 30 * Math.sin(q * Math.PI)}) rotate(${q * 200})" opacity="${1 - lin(t, 2.3, 2.5)}"><circle r="10" fill="#d9a45c"/><circle cx="-3" cy="-3" r="1.8" fill="#5e3416"/><circle cx="3" cy="2" r="1.8" fill="#5e3416"/></g>`;
      }
      flee(a, t, 1.96, 0.3);
      a.sparks.push([1.44, 178, 56, 1.6]);
    },
  }),
  cards: scene({
    T: 2.9,
    off: 2.2,
    shape: "cards",
    dot: [61, 50, 15],
    tint: [255, 96, 96],
    x: 180,
    play(t, a) {
      const card = (x: number, y: number, r: number, s: number, c: string, g: boolean) =>
        `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-20" width="28" height="40" rx="4" fill="#fff" stroke="#b9c3e6"/><path d="${g ? "M0-10C10 0 12 8 5 9 2 9 1 7 0 5-1 7-2 9-5 9-12 8-10 0 0-10ZM-3 13H3L0 4Z" : "M0 11C-14 0-10-10-4-10-1-10 0-7 0-6 0-7 1-10 4-10 10-10 14 0 0 11Z"}" fill="${c}"/></g>`;
      if (t < 1.86)
        a.hold = [-28, 0, 28]
          .map((r, i) =>
            t > 0.78 + i * 0.16
              ? ""
              : `<g transform="translate(20 66) rotate(${r - 12}) scale(2.7) translate(0 -20)">${card(0, 0, 0, 1, i % 2 ? "#ff4a5a" : "#1d2440", !(i % 2))}</g>`,
          )
          .join("");
      for (let i = 0; i < 3; i++) {
        const q = lin(t, 0.78 + i * 0.16, 1.02 + i * 0.16);
        if (q > 0 && t < 1.5) {
          const b = lin(t, 1.02 + i * 0.16, 1.4 + i * 0.05);
          a.front += card(
            146 - 60 * q + b * (i - 1) * 26,
            66 - 20 * Math.sin(q * Math.PI) - b * 50 + b * b * 110,
            q * 540 + b * 300,
            0.8,
            i % 2 ? "#ff4a5a" : "#1d2440",
            !(i % 2),
          );
        }
        a.sparks.push([1.02 + i * 0.16, 92, 60, 0.8]);
      }
      a.claw = hop(t, 0.74, 0.84, -1) + hop(t, 0.9, 1, -1) + hop(t, 1.06, 1.16, -1);
      a.ex = -3 * (hop(t, 1.02, 1.1, -1) + hop(t, 1.18, 1.26, -1) + hop(t, 1.34, 1.42, -1));
      if (t > 1.36) {
        const u = k(t, [1.36, 0], [1.56, 1], [1.68, 1]),
          sl = lin(t, 1.68, 1.8) ** 2;
        a.front +=
          t < 2.16
            ? card(100 + u * 76, 60 - u * 66 + sl * 92, -20 + u * 20 + sl * 88, 1 + u * 1.5, "#ff4a5a", false)
            : "";
      }
      a.look = t > 1.4 ? -1 : a.look;
      a.wide = k(t, [1.4, 0], [1.5, 1]);
      a.sq = k(t, [1.79, 0], [1.83, 0.85], [2.1, 0.85], [2.2, 0.2]);
      a.front += puffs(t, 1.8, 150, 102, 4, 1) + puffs(t, 1.8, 206, 102, 4, -1);
      if (t > 2.12) flee(a, t, 2.12, 0.3);
      a.sparks.push([1.8, 178, 94, 2.4]);
    },
  }),
  board: scene({
    T: 2.8,
    off: 2.1,
    shape: "board",
    dot: [50, 50, 12],
    tint: [255, 84, 84],
    x: 182,
    play(t, a) {
      const on = k(t, [0.4, 0], [0.56, 1], [2.1, 1], [2.3, 0]);
      a.back = `<g opacity="${on}">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${-26 + i * 38}" y="101" width="34" height="9" rx="2" fill="${["#ff6b6b", "#ffc83d", "#5dd39e", "#5aa9ff"][i % 4]}"/>`).join("")}</g>`;
      const r = k(t, [0.62, 0], [1, 450], [1.24, 450], [1.62, 810], [1.9, 810], [2.1, 720]);
      a.sw = r;
      a.swm = 1;
      a.pivot = [50, 50];
      a.es = k(t, [0.4, 1], [0.56, 0.86], [2.1, 0.86], [2.3, 1]);
      a.ey -= 72 * hop(t, 0.62, 0.96, -1) + 10 * hop(t, 0.96, 1.1, -1);
      a.ex = k(t, [1.24, 0], [1.34, -12], [1.62, 150], [1.8, 150], [2.1, 0]);
      if (t > 1.34 && t < 1.62) a.ey -= Math.abs(Math.sin((t - 1.34) * 22)) * 8;
      const six = t > 0.96 && t < 1.34;
      a.worn = six
        ? [
            [30, 28],
            [30, 50],
            [30, 72],
            [70, 28],
            [70, 50],
            [70, 72],
          ]
            .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#ff5454"/>`)
            .join("")
        : "";
      if (six) a.ball[2] = 0;
      a.cy -= t > 1 && t < 1.28 ? Math.abs(Math.sin((t - 1) * 22)) * 16 : 0;
      a.claw = t > 1 && t < 1.28 ? 1 : 0;
      a.shut = t > 1 && t < 1.26 ? 1 : 0;
      a.wide = k(t, [1.34, 0], [1.4, 1]);
      a.sq = k(t, [1.52, 0], [1.56, 0.86], [1.94, 0.86], [2.02, 0.2]);
      a.front = word(104, 20, "6", 34, "#ffd45c", pop(t, 1, 1.3));
      if (t > 1.96) flee(a, t, 1.96, 0.3);
      a.sparks.push([0.96, 50, 100, 1.2], [1.54, 180, 90, 2.2]);
    },
  }),
  balloon: scene({
    T: 2.9,
    off: 2.25,
    shape: "balloon",
    dot: [50, 38, 16],
    tint: [255, 110, 200],
    x: 176,
    play(t, a) {
      const p = [0.72, 0.9, 1.08, 1.24, 1.38],
        n = p.reduce((s, x) => s + lin(t, x, x + 0.1), 0),
        up = p.reduce((s, x) => s + hop(t, x - 0.06, x + 0.08, -1), 0),
        B = 1.62,
        gone = t > B && t < 2.02;
      a.es =
        k(t, [0.4, 1], [0.56, 0.62], [0.6, 0.62]) +
        (t > 0.6 && t < B ? n * 0.16 + (t > 1.46 ? Math.sin(t * 110) * 0.03 : 0) : 0);
      if (t >= B) a.es = k(t, [2.02, 0.2], [2.16, 1.1], [2.24, 1]);
      a.eo = gone ? 0 : 1;
      a.over =
        t < B + 0.1
          ? `<g opacity="${k(t, [0.46, 0], [0.6, 1])}"><path d="M54 96Q90 116 128 99" stroke="#8fa3d8" stroke-width="4" fill="none"/><rect x="124" y="70" width="14" height="32" rx="3" fill="#5a6fb8"/><path d="M131 ${70 - 14 * (1 - up)}V72M120 ${70 - 14 * (1 - up)}H142" stroke="#dfe6ff" stroke-width="5" stroke-linecap="round"/></g>`
          : "";
      a.cx += k(t, [0.5, 0], [0.6, -6]);
      a.cy -= hop(t, 0.6, 0.7, -4);
      a.claw = t > 0.6 && t < 1.5 ? 1 - up : 0;
      a.sq = up * 0.16;
      a.wide = k(t, [1.42, 0], [1.5, 1]);
      a.look = -1;
      if (t > B)
        for (let i = 0; i < 26; i++) {
          const q = (t - B) / (0.75 + (i % 4) * 0.07),
            g = i * 2.4;
          if (q < 1)
            a.front += `<rect x="-3.5" y="-2" width="7" height="4.4" rx="1" fill="${["#ff6b9f", "#ffd45c", "#5dd39e", "#5aa9ff", "#c58bff"][i % 5]}" transform="translate(${54 + Math.cos(g) * (34 + i * 3.6) * Math.sqrt(q)} ${44 + Math.sin(g) * 56 * Math.sqrt(q) + 62 * q * q}) rotate(${q * 700 + i * 30})" opacity="${1 - q ** 3}"/>`;
        }
      if (t > B && t < B + 0.12)
        a.front += `<circle cx="50" cy="40" r="${40 + (t - B) * 500}" fill="#fff" opacity="${0.8 - (t - B) * 6.6}"/>`;
      fling(a, t, B, 0.46, 46, 720);
      a.sparks.push([B, 50, 44, 2.8]);
    },
  }),
  roguelike: scene({
    T: 3.4,
    off: 2.75,
    shape: "roguelike",
    dot: [50, 46, 16],
    tint: [190, 120, 255],
    x: 270,
    play(t, a) {
      const R = [
        [0.5, 0.86],
        [1.16, 1.42],
        [1.68, 1.88],
      ];
      a.cx = t < 0.34 ? a.cx : 300;
      a.prop = "stick";
      a.run = true;
      a.es = 1;
      for (const [i, [s, e]] of R.entries()) {
        if (t >= s - (i ? 0 : 0.16) && t < e) {
          a.cx = (i ? 226 : 166) - (i ? 226 - 126 : 40) * lin(t, s, e);
          a.pr = -20 + 20 * Math.sin(t * 20);
          a.run = true;
        }
        a.ex += k(t, [e - 0.1, 0], [e, 26], [e + 0.2, 0]);
        a.er += k(t, [e - 0.12, 0], [e - 0.05, -14], [e + 0.02, 12], [e + 0.2, 0]);
        const q = (t - e) / 0.62;
        if (q > 0 && q < 1)
          a.front += `<g transform="translate(${126 + Math.sin(q * 9) * 6} ${64 - q * 62})" opacity="${0.85 * (1 - q)}"><path d="M-17 14V-6Q-17-22 0-22T17-6V14L11 8 6 14 0 8-6 14-11 8Z" fill="#dfe6ff"/><path d="M-8-10h5v9h-5ZM4-10h5v9h-5Z" fill="#1b2033"/></g>`;
        a.sparks.push([e, 118, 76, 1.4 + i * 0.3]);
        a.front += word(
          176,
          30,
          "×" + (i + 1),
          26,
          "#ff7a8a",
          i < 2 ? pop(t, e + 0.02, R[i + 1][0]) : pop(t, e + 0.02, 2.6),
        );
      }
      if (t > 0.34 && t < 0.5) a.cx = k(t, [0.34, 166], [0.5, 150]);
      if (t > 2.2) {
        a.prop = "none";
        a.cx = k(t, [2.2, 262], [2.32, 222], [2.5, 222], [2.62, 300]);
        a.wide = 1;
        a.run = false;
        a.pr = 0;
      }
    },
  }),
  soulslike: scene({
    T: 3.3,
    off: 2.65,
    shape: "soulslike",
    dot: [50, 68, 16],
    tint: [255, 120, 40],
    x: 176,
    play(t, a) {
      const fl = 1 + 0.05 * a.m * Math.sin(t * 24);
      a.es = k(t, [0.4, 1], [0.56, 0.95], [1.36, 0.95], [1.6, 1.3], [1.8, 1.2], [2.4, 1]) * fl;
      a.ex = k(t, [1.5, 0], [1.68, 28], [2, 10], [2.6, 0]);
      let e = "";
      for (let i = 0; i < 8; i++) {
        const q = (t * 0.9 + i / 8) % 1;
        e += `<circle cx="${10 + i * 13 + Math.sin(t * 4 + i) * 5}" cy="${92 - q * 112}" r="${1.8 * (1 - q) + 0.5}" fill="#ffb35c" opacity="${a.m * (1 - q)}"/>`;
      }
      a.back = e;
      a.prop = "stick";
      a.pr = k(t, [0.6, 0], [0.7, -30]);
      if (t > 0.7 && t < 1.02) {
        const q = lin(t, 0.7, 1);
        a.cx = 176 - 36 * q;
        a.cr = -360 * q;
        a.cy = -hop(t, 0.7, 1.02, -8);
        a.prop = "none";
      } else if (t >= 1.02 && t < 1.34) {
        const q = lin(t, 1.04, 1.32);
        a.cx = 140 + 50 * q;
        a.cr = 360 * q;
        a.cy = -hop(t, 1.04, 1.34, -8);
        a.prop = "none";
      } else if (t >= 1.34) {
        a.cx = 190;
        a.pr = -30;
      }
      a.wide = k(t, [1.42, 0], [1.5, 1]);
      const s = (t - 1.58) / 0.24;
      if (s > 0 && s < 1.6)
        a.front = `<path d="M70 -14Q${150 + s * 90} ${10 + s * 20} ${120 + s * 70} 108 ${150 + s * 20} 40 70 -14Z" fill="#ff8a3d" opacity="${Math.max(0, 1 - s * 0.6)}"/><path d="M84 2Q${140 + s * 80} ${24 + s * 16} ${118 + s * 66} 98 ${136 + s * 20} 44 84 2Z" fill="#ffe08a" opacity="${Math.max(0, 1 - s * 0.7)}"/>`;
      fling(a, t, 1.68, 0.4, 30, -540);
      if (t > 1.68) a.prop = "none";
      const o = k(t, [1.92, 0], [2.12, 1], [2.5, 1], [2.7, 0]);
      if (o)
        a.front += `<rect x="-40" y="24" width="290" height="46" fill="#05060a" opacity="${0.72 * o}"/><text x="118" y="${57}" text-anchor="middle" font-family="Georgia,serif" font-size="${29 + 3 * lin(t, 1.92, 2.7)}" letter-spacing="4" fill="#c8202a" opacity="${o}">YOU DIED</text>`;
      a.sparks.push([1.67, 186, 74, 2.4]);
    },
  }),
  world: scene({
    T: 3.2,
    off: 2.55,
    shape: "world",
    dot: [18, 16, 13],
    tint: [255, 196, 80],
    x: 150,
    play(t, a) {
      const on = k(t, [0.4, 0], [0.6, 1], [2.5, 1], [2.7, 0]),
        v = t * 8;
      a.under = `<g opacity="${a.m}">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M18 -6V-13" transform="rotate(${i * 45 + t * 50} 18 16)" stroke="#ffd45c" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>`;
      a.back = `<g opacity="${on}"><path d="M-60 104L-14 60 14 84 64 40 122 92 160 66 210 104Z" fill="#33406b"/><rect x="-90" y="101" width="420" height="6" fill="#4fae6a"/>${[0, 1].map((i) => `<g transform="translate(${130 + i * 70 - v} ${18 + i * 16})" fill="#8fa6d8" opacity=".4"><circle r="9"/><circle cx="11" cy="-5" r="11"/><circle cx="24" r="9"/></g>`).join("")}</g>`;
      a.worn = `<path d="M70 20L58 41 65 46 71 40 77 47 83 43Z" fill="#8fb4ff" opacity="${a.m}"/>`;
      const c = lin(t, 0.56, 1.06),
        g = lin(t, 1.24, 2.4);
      a.cs = k(t, [0.5, 1], [0.7, 0.62]);
      if (t > 0.56) {
        a.cx = 150 - 82 * c;
        a.cy = -78 * c - Math.abs(Math.sin(t * 30)) * 3 * (c < 1 && c > 0 ? 1 : 0);
        a.cr = c < 1 ? 18 : 0;
        a.run = c < 1;
      }
      if (t > 1.06 && t < 1.24) {
        a.claw = 1;
        a.shut = 1;
        a.cr = 0;
      }
      if (g > 0) {
        a.cx = 68 + g * 220;
        a.cy = -78 - 30 * Math.sin(g * Math.PI * 0.8) + 58 * g * g;
        a.cr = -8 + 14 * Math.sin(t * 7);
        a.claw = 1;
        a.run = false;
        a.shut = 1;
        a.look = 1;
        a.hold = `<path d="M30 40L-30-96M240 40L300-96" stroke="#cfd8ee" stroke-width="6"/><path d="M-70-84Q135-250 340-84 270-122 205-90 135-124 65-90 0-122-70-84Z" fill="#ff5a4d"/><path d="M65-90Q80-170 135-176 190-170 205-90 135-124 65-90Z" fill="#fff"/>`;
      }
      a.sparks.push([1.08, 66, 2, 1.3]);
    },
  }),
  flight: scene({
    T: 2.9,
    off: 2.25,
    shape: "flight",
    dot: [62, 42, 11],
    tint: [90, 200, 255],
    x: 178,
    play(t, a) {
      a.es = k(t, [0.4, 1], [0.56, 0.62], [2.1, 0.62], [2.3, 1]);
      const q = t < 1.12 ? lin(t, 0.6, 1.12) : 1 + lin(t, 1.12, 1.5) + lin(t, 1.5, 1.8),
        pos = (q: number) => {
          const g = Math.PI + q * TAU;
          return [170 + Math.cos(g) * 70, 52 + Math.sin(g) * 58];
        },
        w = k(t, [0.52, 0], [0.72, 1], [1.84, 1], [2.2, 0]);
      if (t > 0.52) {
        const [x, y] = pos(q);
        a.ex = (x - 50) * w;
        a.ey += (y - 60) * w;
        a.er = (t > 1.84 ? 0 : q * 360 - 45) * Math.min(1, w * 1.2);
      }
      a.behind = t > 0.6 && t < 1.86 && Math.sin(Math.PI + q * TAU) > 0;
      let p = "";
      if (q > 0 && t < 1.95)
        for (let i = 1; i < 14; i++) {
          const b = q - i * 0.03;
          if (b > 0) {
            const [x, y] = pos(b);
            p += `<circle cx="${x}" cy="${y}" r="${2.6 - i * 0.13}" fill="#dff2ff" opacity="${0.7 - i * 0.05}"/>`;
          }
        }
      a.back = p;
      a.look = Math.cos(Math.PI + q * TAU) > 0 ? 1 : -1;
      a.wide = k(t, [1.1, 0], [1.2, 0.7], [1.6, 1]);
      if (t > 1.12 && t < 1.82) {
        const s = lin(t, 1.12, 1.82);
        a.cr = 900 * s * s;
        a.cy = -34 * s;
        a.claw = 1;
      }
      if (t > 1.82) {
        a.cr = 900;
        fling(a, t, 1.82, 0.4, 40, 600);
        a.cy -= 34;
      }
      a.sparks.push([1.82, 178, 58, 2]);
    },
  }),
  romance: scene({
    T: 3,
    off: 2.35,
    shape: "romance",
    dot: [50, 56, 15],
    tint: [255, 120, 160],
    x: 154,
    play(t, a) {
      const b = t > 0.56 && t < 2.3 ? Math.pow(Math.abs(Math.sin((t - 0.56) * 7.4)), 6) * 0.13 : 0;
      a.es = 1 + b;
      a.hold =
        t < 1.36
          ? `<path d="M22 70L-18-14" stroke="#4fae6a" stroke-width="8" stroke-linecap="round"/><path d="M-2 26Q-34 26-34 6-8 4-2 26Z" fill="#5dd39e"/><g transform="translate(-22 -28)">${[0, 1, 2, 3, 4].map((i) => `<circle cx="0" cy="-17" r="14" fill="#ff6b9f" transform="rotate(${i * 72})"/>`).join("")}<circle r="11" fill="#ffd45c"/></g>`
          : "";
      a.cx += k(t, [0.7, 0], [0.9, -6], [1.18, -6], [1.3, -12], [1.44, 0]);
      if (t >= 1.36)
        a.worn = `<g transform="translate(74 18) scale(.34) rotate(20)"><path d="M0 0L6 60" stroke="#4fae6a" stroke-width="8"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="0" cy="-17" r="14" fill="#ff6b9f" transform="rotate(${i * 72})"/>`).join("")}<circle r="11" fill="#ffd45c"/></g>`;
      if (t > 2.35) a.worn = "";
      const h = (x: number, y: number, s: number, o: number) =>
        `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12C-16 0-12-11-5-11-1-11 0-8 0-6 0-8 1-11 5-11 12-11 16 0 0 12Z" fill="#ff6b9f" opacity="${o}"/>`;
      for (let i = 0; i < 8; i++) {
        const p = (t - 1.36 - i * 0.09) / 0.8;
        if (p > 0 && p < 1)
          a.front += h(
            40 + i * 13 + Math.sin(p * 8 + i) * 6,
            40 - p * 56 + (i % 3) * 12,
            0.5 + (0.4 * ((i * 7) % 5)) / 5,
            1 - p,
          );
      }
      const r = k(t, [1.46, 0], [1.6, 1]);
      a.hat = `<g fill="#ff5d7a" opacity="${0.9 * r}"><ellipse cx="74" cy="78" rx="17" ry="10"/><ellipse cx="196" cy="78" rx="17" ry="10"/></g>`;
      a.shut = t > 1.5 && t < 2 ? 1 : 0;
      a.cr = t > 1.5 && t < 2 ? Math.sin(t * 22) * 7 : 0;
      if (t > 2) flee(a, t, 2, 0.36);
      a.sparks.push([1.36, 96, 46, 1.4]);
    },
  }),
  story: scene({
    T: 3.1,
    off: 2.45,
    shape: "story",
    dot: [24, 34, 9],
    tint: [120, 190, 255],
    x: 160,
    play(t, a) {
      const ln = k(t, [0.62, 0], [1.1, 1], [2.3, 1], [2.45, 0]);
      a.worn = [0, 1, 2, 3]
        .map(
          (i) =>
            `<path d="M${i < 1 ? 40 : 12} ${34 + i * 12}h${(i < 1 ? 10 : 32) * ln}M58 ${26 + i * 12}h${34 * ln}" stroke="#8f9cc8" stroke-width="3.4" stroke-linecap="round" opacity="${ln}"/>`,
        )
        .join("");
      a.gx = 8;
      const L = ["A", "g", "&", "?", "S", "m", "!", "R"];
      for (let i = 0; i < 8; i++) {
        const p = (t - 0.8 - i * 0.08) / 0.75;
        if (p > 0 && p < 1)
          a.front += word(
            60 + Math.sin(p * 5 + i * 1.7) * 22 + p * (i * 13 - 20),
            34 - p * 50,
            L[i],
            15,
            ["#ffd45c", "#8fd8ff", "#ff9de0", "#a8ffb8"][i % 4],
            0.6 + p * 0.7,
            Math.sin(p * 6 + i) * 30,
            1 - p * p,
          );
      }
      a.cx += k(t, [0.7, 0], [0.95, -12]);
      a.cr = k(t, [0.7, 0], [0.95, -7], [1.4, -7], [1.5, 0]);
      a.wide = k(t, [1, 0], [1.1, 0.8]);
      const q = lin(t, 1.5, 1.92);
      if (q > 0) {
        const e = q * q * (3 - 2 * q);
        a.cr = -720 * e;
        a.cs = 1 - 0.93 * e;
        a.cx = 148 - 84 * e;
        a.cy = -54 * e - 44 * Math.sin(q * Math.PI);
        a.run = false;
        a.claw = 1;
      }
      if (q >= 1) a.cx = 400;
      if (t > 1.92 && t < 2.45) {
        const c = k(t, [1.92, 0], [2, 1], [2.3, 1], [2.42, 0]);
        a.sw = 0;
        a.er += Math.sin(t * 50) * 5 * (1 - lin(t, 1.95, 2.3));
        a.worn += `<g opacity="${c}">${mini(76, 72, 0.12)}</g>`;
      }
      a.sparks.push([1.92, 66, 40, 1.8]);
    },
  }),
  farming: scene({
    T: 3.1,
    off: 2.45,
    shape: "farming",
    dot: [50, 88, 14],
    tint: [140, 215, 90],
    x: 176,
    play(t, a) {
      const on = k(t, [0.4, 0], [0.56, 1], [2.4, 1], [2.6, 0]);
      a.over = `<g opacity="${on}"><path d="M-90 101H330V114H-90Z" fill="#6b4a2c"/><path d="M-90 101H330V104H-90Z" fill="#8fce5a"/></g>`;
      a.ey -= k(t, [0.4, 0], [0.56, 4], [2.45, 4], [2.6, 0]);
      const pour = t > 0.72 && t < 1.34;
      a.hold =
        t < 1.7
          ? `<g transform="translate(-6 34) rotate(${k(t, [0.6, 0], [0.72, -30], [1.34, -30], [1.44, 0])})"><path d="M-34-26H28L22 30H-28Z" fill="#5aa9ff"/><path d="M-32-4L-70-36" stroke="#5aa9ff" stroke-width="13"/><path d="M-84-28L-60-50" stroke="#8fc6ff" stroke-width="11" stroke-linecap="round"/><path d="M-20-26Q-4-62 20-26" stroke="#8fc6ff" stroke-width="8" fill="none"/></g>`
          : "";
      a.cx += k(t, [0.56, 0], [0.7, -18]);
      if (pour)
        for (let i = 0; i < 9; i++) {
          const p = (t * 2.6 + i / 9) % 1;
          a.front += `<circle cx="${112 - (i % 3) * 7 - p * 12}" cy="${66 + p * 34}" r="2.2" fill="#8fd8ff"/>`;
        }
      a.es = k(t, [0.72, 1], [1.3, 1.12], [1.44, 1.02], [1.6, 1.5], [1.7, 1.36], [2.2, 1.36], [2.45, 1]);
      a.ey -= k(t, [0.72, 0], [1.44, 2], [1.6, 13], [2.2, 10], [2.45, 0]);
      a.er += t > 1.44 && t < 1.6 ? Math.sin(t * 60) * 3 : 0;
      a.wide = k(t, [1.42, 0], [1.5, 1]);
      if (t > 1.5) {
        const q = lin(t, 1.5, 2.2);
        a.cx = 158 + q * 130;
        a.cy = -150 * q * (1 - q) * 2.1 + 20 * q;
        a.cr = 620 * q;
        a.claw = 1;
        a.run = false;
      }
      a.sparks.push([1.5, 132, 72, 2]);
    },
  }),
  city: scene({
    T: 3.2,
    off: 2.5,
    shape: "city",
    dot: [50, 74, 12],
    tint: [255, 196, 90],
    x: 176,
    play(t, a) {
      const out = k(t, [2.36, 1], [2.54, 0]),
        B: [number, number, number, number, string][] = [
          [104, 24, 46, 0.62, "#6d7fc0"],
          [130, 24, 70, 0.8, "#8594d0"],
          [176, 44, 88, 1.12, "#5a6cb0"],
          [210, 24, 40, 0.96, "#7787c8"],
        ];
      a.back = B.map(([x, w, h, at, c], i) => {
        const g = k(t, [at, 0], [at + 0.16, 1.1], [at + 0.24, 1]) * out,
          H = h * g;
        let s = "";
        for (let r = 0; r < Math.floor(h / 13); r++)
          for (let j = 0; j < (w > 30 ? 3 : 2); j++)
            if (12 + r * 13 < H)
              s += `<rect x="${x - w / 2 + 5 + j * (w > 30 ? 13 : 10)}" y="${102 - H + 6 + r * 13}" width="6" height="7" fill="${(i + r * 3 + j * 2) % 4 && t > at + 0.2 ? "#ffe08a" : "#39446f"}"/>`;
        return `<rect x="${x - w / 2}" y="${102 - H}" width="${w}" height="${H}" fill="${c}"/>${s}`;
      }).join("");
      a.worn = [
        [28, 58],
        [28, 72],
        [50, 44],
        [50, 56],
        [74, 48],
        [74, 60],
        [74, 72],
        [28, 86],
        [74, 86],
      ]
        .map(
          ([x, y], i) =>
            `<rect x="${x - 3}" y="${y}" width="6.5" height="7.5" fill="${t > 0.7 + i * 0.05 ? "#ffc83d" : "#8f9cc8"}" opacity="${a.m}"/>`,
        )
        .join("");
      const up = 88 * k(t, [1.12, 0], [1.28, 1.1], [1.36, 1]);
      a.cs = k(t, [0.9, 1], [1.1, 0.8]);
      a.cy = -up;
      a.wide = k(t, [1.14, 0], [1.2, 1], [2.1, 1]);
      a.look = t > 1.36 ? (Math.sin(t * 12) > 0 ? 1 : -1) : -1;
      if (t > 1.36 && t < 1.86) {
        a.cr = Math.sin(t * 26) * 12 * lin(t, 1.36, 1.8);
        a.claw = 0.5 + 0.5 * Math.sin(t * 26);
      }
      if (t > 1.86) {
        const q = lin(t, 1.86, 2.24);
        a.cx = 176 + q * 110;
        a.cy = -88 - 34 * Math.sin(q * Math.PI) + 80 * q * q;
        a.cr = 540 * q;
        a.claw = 1;
      }
      a.front = puffs(t, 1.14, 150, 102, 4, 1) + puffs(t, 1.14, 202, 102, 4, -1);
    },
  }),
  tower: scene({
    T: 3.3,
    off: 2.65,
    shape: "tower",
    dot: [50, 58, 14],
    tint: [255, 90, 90],
    x: 270,
    play(t, a) {
      const on = k(t, [0.4, 0], [0.56, 1], [2.6, 1], [2.8, 0]);
      a.back = `<g opacity="${on}"><rect x="-90" y="100" width="420" height="8" fill="#8a7a5a"/><rect x="-90" y="100" width="420" height="3" fill="#c9b58a"/></g>`;
      if (t > 0.34) a.cx = k(t, [0.34, 166], [0.6, 178], [1.9, 150], [2.05, 146]);
      a.hat = `<path d="M52 4Q60-56 135-58 210-56 218 4Z" fill="#8f9cc8"/><path d="M135-58V-92" stroke="#ff5a4d" stroke-width="16" stroke-linecap="round"/><rect x="42" y="-6" width="186" height="16" rx="8" fill="#6d7aa8"/>`;
      a.run = t < 1.9;
      const S = [
        [0.92, 130],
        [1.24, 128],
        [1.56, 126],
      ];
      S.forEach(([at, x], i) => {
        const born = 0.44 + i * 0.12,
          px = k(t, [born, 250], [at, x]);
        if (t > born && t < at) a.front += mini(px, 102 - Math.abs(Math.sin(t * 24 + i)) * 3, 0.13);
        const q = lin(t, at - 0.18, at);
        if (q > 0 && q < 1)
          a.front += `<circle cx="${50 + (x - 50) * q}" cy="${18 + (94 - 18) * q - 34 * Math.sin(q * Math.PI)}" r="6" fill="#1b2033" stroke="#aeb9d6" stroke-width="2"/>`;
        const p = lin(t, at, at + 0.42);
        if (p > 0 && p < 1) a.front += mini(x + p * 40, 90 - 60 * Math.sin(p * Math.PI), 0.13, p * 600, 1 - p);
        a.sparks.push([at, x, 92, 1.3]);
        a.er += -3 * hop(t, at - 0.2, at - 0.08, -1);
      });
      const q = lin(t, 1.8, 2.08);
      if (q > 0 && q < 1)
        a.front += `<circle cx="${50 + 96 * q}" cy="${14 + 66 * q - 52 * Math.sin(q * Math.PI)}" r="12" fill="#1b2033" stroke="#aeb9d6" stroke-width="2.6"/>`;
      a.wide = k(t, [1.8, 0], [1.88, 1]);
      a.er -= 6 * hop(t, 1.76, 1.9, -1);
      fling(a, t, 2.08, 0.44, 46, 800);
      a.sparks.push([2.07, 146, 74, 2.5]);
    },
  }),
  hero: scene({
    T: 3.1,
    off: 2.45,
    shape: "hero",
    dot: [50, 56, 14],
    tint: [255, 84, 84],
    x: 176,
    play(t, a) {
      const w = Math.sin(t * 20) * 5;
      a.under = `<path d="M34 34Q-10 ${60 + w} -22 ${96 + w} 6 ${88 - w} 22 ${100 + w} 40 80 62 40Z" fill="#e8353f" opacity="${a.m}"/>`;
      const f = lin(t, 0.8, 1.5),
        rx = 214 - 34 * f,
        ry = -60 + 58 * f * f,
        hit = 1.5;
      if (t > 0.7 && t < hit)
        a.front = `<g transform="translate(${rx} ${ry}) rotate(${t * 200})"><path d="M-24-6L-14-22 6-25 23-12 25 8 10 24-12 22-25 10Z" fill="#8a7568"/><circle cx="-6" cy="-6" r="5" fill="#6b594e"/><circle cx="9" cy="6" r="4" fill="#6b594e"/></g><path d="M${rx + 10} ${ry - 26}l14-24M${rx + 24} ${ry - 12}l16-22M${rx - 6} ${ry - 30}l8-20" stroke="#ff9a3d" stroke-width="4" stroke-linecap="round"/>`;
      a.wide = k(t, [0.9, 0], [1, 1], [1.7, 1], [1.8, 0]);
      a.cr = t > 1 && t < 1.5 ? Math.sin(t * 80) * 2.5 : 0;
      a.claw = t > 1 && t < 1.5 ? 1 : 0;
      a.mark = k(t, [0.92, 0], [0.98, 1], [1.4, 1], [1.46, 0]);
      a.mx = 140;
      a.my = 36;
      a.ex = k(t, [1.1, 0], [1.24, -14], [1.5, 122], [1.7, 112], [2, 30], [2.45, 0]);
      a.ey += k(t, [1.1, 0], [1.24, 16], [1.5, -48], [1.7, -52], [2.1, -24], [2.45, 0]);
      a.er += k(t, [1.1, 0], [1.24, -10], [1.5, 28], [1.8, 10], [2.1, 0]);
      a.es = k(t, [1.1, 1], [1.24, 0.86], [2.1, 0.86], [2.4, 1]);
      if (t > hit)
        for (let i = 0; i < 9; i++) {
          const q = (t - hit) / 0.6,
            g = i * 0.7;
          if (q < 1)
            a.front += `<path d="M-7-3L2-8 8 2-2 8Z" fill="${i % 2 ? "#8a7568" : "#a5907f"}" transform="translate(${180 + Math.cos(g) * 76 * q} ${0 + Math.sin(g) * 56 * q + 58 * q * q}) rotate(${q * 500 + i * 40})" opacity="${1 - q * q}"/>`;
        }
      if (t > 1.74 && t < 2.14) {
        a.shut = 1;
        a.claw = 1;
        a.cy = -Math.abs(Math.sin((t - 1.74) * 15.7)) * 13;
      }
      if (t > 2.14) flee(a, t, 2.14, 0.34);
      a.sparks.push([hit, 180, 0, 2.8]);
    },
  }),
  turns: scene({
    T: 3.5,
    off: 2.85,
    shape: "turns",
    dot: [50, 22, 11],
    tint: [120, 170, 255],
    x: 184,
    play(t, a) {
      const on = k(t, [0.46, 0], [0.6, 1], [2.7, 1], [2.86, 0]),
        hp = (x: number, v: number, c: string) =>
          `<rect x="${x}" y="-12" width="62" height="9" rx="4.5" fill="#1b2033" stroke="#dfe6ff" stroke-width="1.6"/><rect x="${x + 2}" y="-10" width="${58 * v}" height="5" rx="2.5" fill="${c}"/>`,
        mine = t < 1.12 ? 1 : 0.98,
        its = k(t, [2.02, 1], [2.2, 0]);
      a.es = k(t, [0.4, 1], [0.56, 0.86], [2.85, 0.86], [3, 1]);
      const pick = t > 1.42 && t < 1.74,
        row = t > 1.58 ? 0 : 1;
      a.back = `<g opacity="${on}">${hp(20, mine, "#5dd39e")}${hp(154, its, its < 0.3 ? "#ff5a4d" : "#5dd39e")}</g>`;
      a.front = pick
        ? `<g transform="translate(84 6)"><rect width="66" height="40" rx="5" fill="#16204a" stroke="#dfe6ff" stroke-width="2"/><path d="M8 ${12 + row * 16}l6 3.6-6 3.6Z" transform="translate(0 -3.6)" fill="#ffd45c"/><g fill="#fff" font-family="system-ui,sans-serif" font-size="11" font-weight="800"><text x="19" y="16">HIT</text><text x="19" y="32">RUN</text></g></g>`
        : "";
      a.cx += k(t, [0.86, 0], [0.94, 8], [1.08, -76], [1.18, -76], [1.34, 0]);
      a.cy -= hop(t, 0.94, 1.08, -14) + hop(t, 1.18, 1.34, -14);
      a.run = t < 0.24 || (t > 0.34 && t < 0.56);
      a.er += k(t, [1.08, 0], [1.12, -4], [1.24, 0]);
      a.front += word(48, 18 - 24 * lin(t, 1.1, 1.4), "1", 20, "#fff", pop(t, 1.1, 1.36));
      a.sw = k(t, [1.74, 0], [1.94, 360]);
      a.pivot = [50, 50];
      a.ex = k(t, [1.76, 0], [1.86, -12], [2.02, 106], [2.12, 106], [2.32, 0]);
      a.ey -= hop(t, 1.86, 2.02, -26) + hop(t, 2.12, 2.32, -26);
      a.front += word(176, 10 - 14 * lin(t, 2.02, 2.5), "9999", 32, "#ffd45c", pop(t, 2.02, 2.56), -6);
      a.wide = k(t, [1.8, 0], [1.9, 1]);
      a.look = -1;
      fling(a, t, 2.04, 0.44, 44, 760);
      a.sparks.push([1.08, 98, 64, 0.7], [2.03, 176, 72, 2.6]);
    },
  }),
  arcade: scene({
    T: 3.2,
    off: 2.55,
    shape: "arcade",
    dot: [50, 20, 20],
    tint: [255, 80, 110],
    x: 176,
    play(t, a) {
      const on = k(t, [0.46, 0], [0.6, 1], [2.5, 1], [2.7, 0]),
        st = Math.floor((t - 0.6) / 0.13),
        seq = [0, -1, -2, -1, 0, 1, 2, 1, 0, -1, -2, -1, 0],
        i = Math.max(0, Math.min(12, st));
      let s = "";
      for (let r = 0; r < 2; r++)
        for (let j = 0; j < 4; j++) {
          const dead = (r === 0 && j === 1 && t > 1.06) || (r === 1 && j === 2 && t > 1.4);
          if (!dead && t < 1.98)
            s += mini(136 + j * 26 + seq[i] * 4, 8 + r * 22 + Math.floor(Math.max(0, i) / 4) * 3, 0.08, 0, on);
        }
      a.back =
        `<g opacity="${on}"><rect x="112" y="-22" width="124" height="126" rx="6" fill="#0a0d1c" stroke="#5a6cb0" stroke-width="3"/></g>` +
        s;
      a.cs = k(t, [0.4, 1], [0.6, 0.6]);
      a.cy -= k(t, [0.4, 0], [0.6, 34], [1.7, 34], [1.98, 26]);
      if (t > 0.6 && t < 1.98) {
        a.cx = 176 + seq[i] * 7;
        a.run = false;
        a.claw = st % 2 ? 1 : 0;
      }
      const x = t > 0.6 ? seq[i] * 8 : 0;
      a.lean = -x * 0.92 * a.m;
      a.ball[0] += x * a.m * 1.25;
      a.worn =
        a.m > 0.9 ? `<rect x="70" y="84" width="${12}" height="${t % 0.3 < 0.1 ? 4 : 8}" rx="2" fill="#ff5a4d"/>` : "";
      const ship = 174 - x * 1.2;
      a.front =
        on > 0
          ? `<path d="M${ship - 9} 98V92H${ship - 3}V86H${ship + 3}V92H${ship + 9}V98Z" fill="#5dff9b" opacity="${on}"/>`
          : "";
      for (const [f, h, tx, ty] of [
        [0.88, 1.06, 162, 2],
        [1.22, 1.4, 188, 24],
        [1.72, 1.98, 176, 64],
      ]) {
        const q = lin(t, f, h);
        if (q > 0 && q < 1)
          a.front += `<rect x="${tx - 1.5}" y="${86 + (ty - 86) * q}" width="3" height="9" fill="#fff"/>`;
        const p = lin(t, h, h + 0.3);
        if (p > 0 && p < 1)
          for (let j = 0; j < 8; j++)
            a.front += `<rect x="${tx + Math.round((Math.cos(j * 0.785) * 18 * p) / 3) * 3}" y="${ty + Math.round((Math.sin(j * 0.785) * 18 * p) / 3) * 3}" width="4" height="4" fill="${j % 2 ? "#ffd45c" : "#ff7a35"}" opacity="${1 - p}"/>`;
      }
      a.front += word(174, 34, "+100", 22, "#5dff9b", pop(t, 2.02, 2.46));
      a.wide = k(t, [1.8, 0], [1.9, 1]);
      if (t > 1.98) fling(a, t, 1.98, 0.4, 30, 500);
      a.sparks.push([1.98, 176, 62, 1.8]);
    },
  }),
  pet: scene({
    T: 3.1,
    off: 2.45,
    shape: "pet",
    dot: [50, 56, 15],
    tint: [120, 230, 170],
    x: 186,
    play(t, a) {
      const sw = t < 1.4 ? Math.sin((t - 0.6) * 11) : 0,
        fx = t > 0.56 ? 118 + sw * 20 : 130,
        fy = 44 + Math.abs(sw) * 12,
        play = t > 0.5 && t < 1.62;
      a.gx = k(t, [0.5, 0], [0.6, 1]) * (play ? 8 + sw * 5 : 4);
      a.gy = play ? -2 + Math.abs(sw) * 5 : 0;
      a.er += play ? sw * 8 : 0;
      a.worn = `<g opacity="${a.m}"><path d="M26 74L2 68M26 80L2 84M74 74L98 68M74 80L98 84" stroke="#aeb9d6" stroke-width="3" stroke-linecap="round"/><path d="M45 78H55L50 84Z" fill="#ff8fa8"/></g>`;
      const tail = Math.sin(t * (play ? 16 : 7)) * 14;
      a.under = `<path d="M22 92Q-14 100 -18 ${62 + tail}" stroke="#d9d2ff" stroke-width="10" stroke-linecap="round" fill="none" opacity="${a.m}"/>`;
      if (t < 1.66)
        a.front = `<path d="M${a.cx - 34} 82L${a.cx - 52} 34" stroke="#a87440" stroke-width="4" stroke-linecap="round"/><path d="M${a.cx - 52} 34Q${(fx + a.cx - 52) / 2} 22 ${fx} ${fy}" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M${fx} ${fy}Q${fx - 9} ${fy + 10} ${fx} ${fy + 24} ${fx + 9} ${fy + 10} ${fx} ${fy}Z" fill="#ff6b9f"/>`;
      a.cr = play ? sw * 4 : 0;
      a.shut = t > 0.7 && t < 1.36 ? 1 : 0;
      a.ey += k(t, [1.3, 0], [1.44, 8], [1.5, 8], [1.6, 0]);
      a.ey -= hop(t, 1.5, 1.74, -46);
      a.ex = k(t, [1.3, 0], [1.46, -10], [1.5, -10], [1.74, 104], [2.0, 96], [2.45, 0]);
      a.es = k(t, [1.34, 1], [1.46, 0.9], [1.62, 1.04], [2.4, 1]);
      a.wide = k(t, [1.46, 0], [1.54, 1]);
      a.sq = k(t, [1.72, 0], [1.76, 0.5], [1.92, 0.3], [2, 0]);
      if (t > 1.94) flee(a, t, 1.94, 0.34);
      a.front += puffs(t, 1.74, 150, 102, 4, 1);
      const d = lin(t, 1.72, 2.3);
      if (t > 1.72 && d < 1)
        for (let i = 0; i < 4; i++)
          a.front += `<path d="M0-8Q-5 0 0 9 5 0 0-8Z" fill="#ff8fb8" transform="translate(${150 + (i - 1.5) * 24 * d + Math.sin(d * 9 + i) * 6} ${30 + d * 56}) rotate(${i * 60 + d * 200})" opacity="${1 - d}"/>`;
      a.sparks.push([1.74, 168, 80, 2.2]);
    },
  }),
};
