// Acts for puzzle, cooking, sci-fi, fishing, music, adventure, strategy, simulation, indie, survival and stealth games.
//
// Uses: ./stage.ts
// Used by: ../duoActs.ts

import type { Pose } from "./stage.ts";
import { k, hop, scene, fling, puffs, flee, lin, pop } from "./stage.ts";

export const THINK_ACTS: Record<string, (t: number) => Pose> = {
  puzzle: scene({
    T: 2.7,
    off: 1.95,
    shape: "puzzle",
    dot: [47, 57, 13],
    tint: [80, 200, 170],
    x: 176,
    play(t, a) {
      const q = lin(t, 0.66, 0.86),
        e = q * q * (3 - 2 * q),
        out = k(t, [1.95, 1], [2.1, 0]),
        px = (a.cx - 30) * (1 - e) + 78 * e,
        py = -10 * (1 - e) + 22 * e - Math.sin(q * Math.PI) * 16,
        seen = k(t, [0.02, 0], [0.06, 1]);
      a.back = `<g transform="translate(${px + a.ex} ${py + a.ey}) rotate(${(1 - e) * Math.sin(t * 20) * 3} 30 34)" opacity="${seen * out}"><path d="M0 0H62V68H0V45A12 12 0 1 0 0 21Z" fill="#7fe0ff"/></g>`;
      a.claw = t < 0.7 ? 1 : k(t, [0.7, 1], [0.8, 0], [0.98, 0], [1.04, 1], [1.42, 1], [1.5, 0]);
      a.cy += hop(t, 1, 1.18, 18) + hop(t, 1.2, 1.38, 14);
      a.shut = t > 1 && t < 1.45 ? 1 : 0;
      a.ey += hop(t, 0.88, 1.04, 9);
      flee(a, t, 1.5, 0.42);
      a.sparks.push([0.86, 92, 54, 2.2]);
    },
  }),
  cooking: scene({
    T: 3.4,
    off: 2.65,
    shape: "cooking",
    dot: [50, 60, 14],
    tint: [255, 140, 90],
    x: 192,
    play(t, a) {
      const B = 1.36,
        z = k(t, [0.46, 0], [0.58, 1.12], [0.64, 1]),
        h = k(t, [0.7, 0], [B, 1]),
        boom = t - B,
        sh = t < B ? Math.sin(t * (60 + 60 * h)) * 3.2 * h : 0,
        lid = t < B && t > 0.66 ? -Math.abs(Math.sin(t * (20 + 22 * h))) * (3 + 9 * h) : 0;
      let st = "";
      for (let i = 0; i < 4; i++) {
        const q = (t * (1.5 + h) + i / 4) % 1;
        st += `<path transform="translate(${-18 + i * 12} ${-46 - q * (22 + 16 * h)})" d="M0 8q-5-5 0-9t0-9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="${0.6 * Math.sin(q * Math.PI)}"/>`;
      }
      if (t < B)
        a.back = `<g transform="translate(${130 + sh} 103) scale(${z * (1 + 0.16 * h * h)} ${z * (1 + 0.1 * h * h)})"><path d="M-22 0q4-${12 + 8 * h} 10-4 4-${14 + 8 * h} 11-3 5-${12 + 8 * h} 11 0 6-8 10 7Z" fill="#ff8a3d"/><rect x="-29" y="-36" width="58" height="31" rx="7" fill="#7d8bb0"/><rect x="-29" y="-36" width="58" height="31" rx="7" fill="#ff4a2a" opacity="${0.85 * h * h}"/><rect x="-38" y="-30" width="76" height="6" rx="3" fill="#5c688c"/><g transform="translate(0 ${lid}) rotate(${lid ? Math.sin(t * 50) * 5 * h : 0})"><rect x="-32" y="-41" width="64" height="7" rx="3.5" fill="#a5b2d4"/><circle cy="-44" r="4.5" fill="#5c688c"/></g>${z > 0.9 ? st : ""}</g>`;
      a.cx += k(t, [0.72, 0], [0.95, -9], [1.2, -9], [1.3, -4]);
      a.cr = t < B ? k(t, [0.72, 0], [0.95, -9], [1.2, -9], [1.3, 3]) : 0;
      a.look = -1;
      a.wide = k(t, [1.16, 0], [1.24, 1]);
      a.mark = k(t, [1.14, 0], [1.2, 1], [B, 1], [B + 0.02, 0]);
      a.mx = a.cx;
      a.my = 44;
      fling(a, t, B, 0.5, 58, 1080);
      if (boom > 0) {
        const u = Math.min(1, boom / 0.42),
          g = 1 - (1 - u) ** 3,
          cool = lin(t, B + 0.3, B + 1),
          fade = 1 - lin(t, B + 0.85, B + 1.25),
          mixc = (p: number[], q: number[]) => "rgb(" + p.map((v, i) => Math.round(v + (q[i] - v) * cool)).join() + ")",
          hot = mixc([255, 226, 120], [196, 204, 226]),
          mid = mixc([255, 150, 50], [132, 142, 172]),
          low = mixc([226, 66, 34], [84, 92, 122]);
        const cy = 84 - 78 * g - 6 * lin(t, B + 0.4, B + 1.2),
          r = 0.35 + 0.75 * g,
          cap = [
            [-34, 8, 17],
            [-17, -4, 21],
            [4, -10, 24],
            [23, -3, 21],
            [38, 8, 16],
            [-24, 13, 13],
            [27, 13, 13],
            [2, 8, 20],
          ],
          roll = Math.sin(boom * 9) * 1.4;
        a.front = `<g opacity="${fade}"><path d="M${130 - 13 * r} ${cy + 12}Q${130 - 6} ${(cy + 104) / 2 + 6} ${130 - 20 * r} 104H${130 + 20 * r}Q${136} ${(cy + 104) / 2 + 6} ${130 + 13 * r} ${cy + 12}Z" fill="${mid}"/><path d="M${130 - 5 * r} ${cy + 12}Q129 80 ${130 - 8 * r} 104H${130 + 8 * r}Q131 80 ${130 + 5 * r} ${cy + 12}Z" fill="${hot}"/>${[-34, -18, 18, 34].map((x, i) => `<circle cx="${130 + x * g * 1.3}" cy="${102 - (i % 2) * 4}" r="${11 * g}" fill="${low}"/>`).join("")}<g transform="translate(130 ${cy}) scale(${r})">${cap.map((c) => `<circle cx="${c[0]}" cy="${c[1] + roll}" r="${c[2]}" fill="${low}"/>`).join("")}${cap
          .slice(0, 5)
          .map((c) => `<circle cx="${c[0] * 0.86}" cy="${c[1] - 3 - roll}" r="${c[2] * 0.76}" fill="${mid}"/>`)
          .join("")}${cap
          .slice(1, 4)
          .map((c) => `<circle cx="${c[0] * 0.7}" cy="${c[1] - 6}" r="${c[2] * 0.48}" fill="${hot}"/>`)
          .join("")}</g></g>`;
        for (let i = 0; i < 10; i++) {
          const p = boom / (0.5 + (i % 3) * 0.12);
          if (p < 1) {
            const an = -Math.PI * (0.06 + (0.88 * i) / 9),
              d = 26 + 100 * Math.sqrt(p);
            a.front += `<path transform="translate(${130 + Math.cos(an) * d} ${70 + Math.sin(an) * d * 0.75 + 46 * p * p}) rotate(${an * 57})" d="M-13 0L0-3.4 7 0 0 3.4Z" fill="${i % 2 ? "#ffd45c" : "#ff7a35"}" opacity="${1 - p}"/>`;
          }
        }
        if (boom < 0.1)
          a.front += `<circle cx="130" cy="74" r="${40 + 500 * boom}" fill="#fff6da" opacity="${1 - boom * 10}"/>`;
        const q = boom / 0.95;
        if (q < 1)
          a.over = `<g transform="translate(${130 - 40 * q} ${66 - 250 * q + 262 * q * q}) rotate(${900 * q})"><rect x="-32" y="-3.5" width="64" height="7" rx="3.5" fill="#a5b2d4"/><circle cy="-7" r="4.5" fill="#5c688c"/></g>`;
        a.ex = k(t, [B, 0], [B + 0.1, -24], [B + 0.5, -18], [2.65, 0]);
        a.er += k(t, [B, 0], [B + 0.1, -20], [B + 0.4, -6], [B + 0.95, 0]);
        a.blink = (t > 1.92 && t < 1.99) || (t > 2.1 && t < 2.17);
        const soot = k(t, [B + 0.08, 0], [B + 0.14, 1], [2.45, 1], [2.62, 0]);
        a.worn = `<g fill="#262b3d" opacity="${0.82 * soot}"><ellipse cx="27" cy="42" rx="11" ry="7" transform="rotate(-20 27 42)"/><ellipse cx="68" cy="34" rx="9" ry="6"/><ellipse cx="63" cy="82" rx="10" ry="5"/><circle cx="40" cy="26" r="4"/><circle cx="34" cy="76" r="4.5"/></g>`;
      }
      a.sparks.push([B, 130, 70, 2.7]);
    },
  }),
  scifi: scene({
    T: 2.7,
    off: 1.95,
    shape: "scifi",
    dot: [50, 38, 12],
    tint: [90, 170, 255],
    x: 158,
    play(t, a) {
      a.hat = `<rect x="22" y="-34" width="226" height="164" rx="74" fill="#9fdcff" opacity=".2"/><rect x="22" y="-34" width="226" height="164" rx="74" fill="none" stroke="#d8f1ff" stroke-width="8"/><path d="M58 14q12-24 40-26" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`;
      a.claw = t > 0.56 && t < 0.9 ? 0.5 + 0.5 * Math.sin(t * 26) : 0;
      a.gx = 0;
      const up = t < 1.32 ? -190 * lin(t, 0.92, 1.26) ** 1.8 : -190 * (1 - lin(t, 1.36, 1.86)) ** 2;
      a.ey = (t < 0.54 ? a.ey : 0) + up + (t > 2 ? hop(t, 2.11, 2.31, 15) + hop(t, 2.33, 2.49, 8) : 0);
      a.ex = t > 0.58 && t < 0.95 ? Math.sin(t * 90) * 1.8 : 0;
      const f = k(t, [0.56, 0], [0.66, 0.6], [0.9, 1], [1.7, 0.7], [1.86, 0]) * (1 + 0.14 * Math.sin(t * 95));
      a.under = `<g transform="translate(50 96) scale(${f})"><path d="M-15 0Q-19 22 0 48 19 22 15 0Z" fill="#ff8a3d"/><path d="M-8 0Q-10 14 0 29 10 14 8 0Z" fill="#ffe08a"/></g>`;
      a.back = puffs(t, 0.7, 40, 102, 6, 1) + puffs(t, 0.72, 62, 102, 6, -1) + puffs(t, 1.72, 50, 102, 3, 1);
      fling(a, t, 0.98, 0.5, 46, -640);
    },
  }),
  fishing: scene({
    T: 2.9,
    off: 2.15,
    shape: "fishingR",
    dot: [74, 44, 9],
    tint: [70, 190, 255],
    x: 192,
    play(t, a) {
      const w = k(t, [0.42, 0], [0.56, 1], [2.1, 1], [2.25, 0]);
      let d = "M-90 0";
      for (let i = 0; i <= 36; i++) d += `L${-90 + i * 10} ${Math.sin(i * 0.95 + t * 9) * 3}`;
      a.over = `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3aa4ff" stop-opacity=".75"/><stop offset="1" stop-color="#3aa4ff" stop-opacity="0"/></linearGradient><path transform="translate(0 91)" d="${d}V34H-90Z" fill="url(#sea)" opacity="${w}"/>`;
      a.ex = k(t, [0.6, 0], [0.76, -16], [0.9, 0], [1.06, -20], [1.18, -8], [1.36, -26], [1.44, -10], [1.8, 0]);
      a.ey += t > 0.56 && t < 2.1 ? Math.sin(t * 9) * 4 : 0;
      a.er += t > 0.6 && t < 1.45 ? Math.sin(t * 26) * 7 : 0;
      a.cx += k(t, [0.66, 0], [0.76, -12], [0.96, -12], [1.06, -24], [1.26, -24], [1.36, -34]);
      a.cr = k(t, [0.66, 0], [0.76, -9], [0.9, 2], [1.06, -12], [1.18, 0], [1.36, -15]);
      a.wide = k(t, [1, 0], [1.1, 0.7]);
      const hx = a.cx - 33,
        hy = 76,
        tx = hx - 30,
        ty = 26,
        mx = 100 + a.ex,
        my = 48 + a.ey;
      if (t < 1.42) {
        a.front = `<path d="M${hx + 6} ${hy + 8}Q${hx - 10} ${hy - 30} ${tx} ${ty}" stroke="#d9a45c" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${tx} ${ty}L${t > 0.46 ? mx : tx} ${t > 0.46 ? my : ty + 20}" stroke="#fff" stroke-width="1.6" fill="none"/>`;
      }
      fling(a, t, 1.42, 0.44, 34, 600);
      a.sparks.push([1.41, 122, 44, 1.3]);
    },
  }),
  music: scene({
    T: 2.7,
    off: 1.95,
    shape: "music",
    dot: [38, 80, 19],
    tint: [255, 110, 200],
    x: 156,
    play(t, a) {
      const b = t > 0.56 && t < 1.42,
        q = ((t - 0.56) / 0.215) % 1,
        i = Math.floor((t - 0.56) / 0.215);
      if (b) {
        a.cy -= Math.sin(q * Math.PI) * 13;
        a.cr = (i % 2 ? 1 : -1) * 11 * Math.sin(q * Math.PI);
        a.claw = 0.5 + 0.5 * Math.sin(q * Math.PI);
        a.shut = 1;
        a.ey -= Math.sin(q * Math.PI) * 8;
        a.er = (i % 2 ? -1 : 1) * 7 * Math.sin(q * Math.PI);
      }
      for (let j = 0; j < 4; j++) {
        const p = (t - 0.62 - j * 0.2) / 0.6;
        if (p > 0 && p < 1)
          a.front += `<g transform="translate(${92 + j * 12 + Math.sin(p * 7) * 6} ${36 - p * 42}) scale(.8)" opacity="${1 - p}" fill="${["#ff9de0", "#8fd8ff", "#ffe08a", "#a8ffb8"][j]}"><circle r="5"/><path d="M3 0V-18l9 4v5l-6-3V0Z"/></g>`;
      }
      a.es = k(t, [1.4, 1], [1.48, 0.9], [1.54, 1.16], [1.75, 1]);
      for (let j = 0; j < 3; j++) {
        const p = (t - 1.5 - j * 0.07) / 0.4;
        if (p > 0 && p < 1)
          a.back += `<circle cx="50" cy="56" r="${40 + p * 150}" fill="none" stroke="#ff9de0" stroke-width="${7 * (1 - p)}" opacity="${0.8 * (1 - p)}"/>`;
      }
      fling(a, t, 1.54, 0.42, 38, 560);
    },
  }),
  adventure: scene({
    T: 3.1,
    off: 2.35,
    shape: "needle",
    dot: [50, 50, 14],
    tint: [255, 190, 70],
    x: 196,
    play(t, a) {
      a.sw = t < 1.0 ? k(t, [0.5, 0], [0.8, 520], [0.92, 430], [1, 450]) : 450;
      a.swm = 1;
      a.pivot = [50, 50];
      if (t > 2.3) a.sw = 450 * (1 - lin(t, 2.35, 2.5));
      a.hat = `<path d="M58-4Q64-52 104-50 135-38 166-50 206-52 212-4Z" fill="#b98237"/><path d="M58-16H212V-2H58Z" fill="#6b4420"/><path d="M8-2Q135-24 262-2 236 14 135 10 34 14 8-2Z" fill="#cf9a4c"/>`;
      const z = pop(t, 0.95, 9),
        bite = t > 1.72,
        open = k(t, [1.3, 0], [1.44, 1], [1.62, 1], [1.74, 0], [1.84, 0.25], [1.94, 0], [2.04, 0.25], [2.14, 0]),
        x = 138 + k(t, [1.74, 0], [2, 0], [2.4, 150]) + (bite ? Math.sin(t * 60) * 1.5 : 0),
        y = 102 - (bite ? Math.abs(Math.sin(t * 14)) * 7 : 0);
      a.cx += k(t, [1.02, 0], [1.2, -22]);
      a.cy -= hop(t, 1.02, 1.2, -18);
      a.wide = k(t, [1.4, 0], [1.46, 1]);
      a.claw = t > 1.08 && t < 1.4 ? 1 : 0;
      if (t > 1.48) {
        const q = lin(t, 1.48, 1.7);
        a.cs = 1 - 0.75 * q;
        a.cx = 174 - 36 * q;
        a.cy = -34 * Math.sin(q * Math.PI) - 12 * q;
        a.cr = -200 * q;
      }
      if (t > 1.71) a.cx = 400;
      a.front = `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-24" y="-22" width="48" height="22" rx="3" fill="#8a5a2c"/><path d="M-24-22H24V-17H-24Z" fill="#ffc83d"/><path d="M-20-22l5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7Z" fill="#fff" opacity="${open}"/><g transform="translate(-24 -22) rotate(${-62 * open})"><path d="M0 0V-6Q2-18 24-18T48-6V0Z" fill="#a56d36"/><path d="M0-4H48V1H0Z" fill="#ffc83d"/>${open > 0.05 ? `<circle cx="16" cy="-10" r="3.4" fill="#fff"/><circle cx="32" cy="-10" r="3.4" fill="#fff"/>` : ""}</g><rect x="-4" y="-22" width="8" height="8" rx="2" fill="#ffe08a"/></g>`;
      if (t > 1.3 && t < 1.7)
        a.back = [0, 1, 2, 3, 4]
          .map(
            (i) =>
              `<path d="M138 78L${100 + i * 19} ${14 + Math.abs(i - 2) * 8}" stroke="#ffe08a" stroke-width="5" opacity=".28"/>`,
          )
          .join("");
      a.sparks.push([1.73, 140, 74, 1.6]);
    },
  }),
  strategy: scene({
    T: 3,
    off: 2.3,
    shape: "pawn",
    dot: [50, 34, 17],
    tint: [120, 150, 255],
    x: 186,
    play(t, a) {
      const on = k(t, [0.4, 0], [0.56, 1], [2.4, 1], [2.6, 0]);
      a.back = `<g opacity="${on}">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${-20 + i * 32} 98H${12 + i * 32}L${8 + i * 33} 112H${-28 + i * 33}Z" fill="${i % 2 ? "#eef1ff" : "#4a5688"}" opacity=".85"/>`).join("")}</g>`;
      const crown = (x: number, y: number, s: number, r = 0) =>
        `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-20 0L-24-24-10-13 0-30 10-13 24-24 20 0Z" fill="#ffc83d"/><circle cx="0" cy="-30" r="4" fill="#ff6b6b"/><circle cx="-24" cy="-24" r="3.2" fill="#ff6b6b"/><circle cx="24" cy="-24" r="3.2" fill="#ff6b6b"/></g>`;
      a.es = k(t, [0.4, 1], [0.56, 0.85], [2.3, 0.85], [2.5, 1]);
      a.ex = k(t, [0.8, 0], [0.96, 32], [1.16, 32], [1.32, 64], [1.52, 64], [1.7, 110], [1.9, 96], [2.3, 0]);
      a.ey -= 22 * hop(t, 0.8, 0.96, -1) + 22 * hop(t, 1.16, 1.32, -1) + 34 * hop(t, 1.52, 1.72, -1);
      a.wide = k(t, [1.3, 0], [1.4, 1]);
      a.cr = t > 1.32 && t < 1.66 ? Math.sin(t * 70) * 3 : 0;
      a.claw = k(t, [0.6, 0], [0.7, 0.5], [0.9, 0]);
      a.mark = k(t, [1.3, 0], [1.36, 1], [1.66, 1], [1.7, 0]);
      a.mx = a.cx + 4;
      a.my = 26;
      fling(a, t, 1.68, 0.46, 44, 700);
      const q = lin(t, 1.7, 1.98),
        sx = 186 + (146 - 186) * q,
        sy = 60 - 60 * Math.sin(q * Math.PI) - 32 * q;
      if (t < 1.7) a.hat = `<g transform="translate(135 4) scale(3)">${crown(0, 0, 1)}</g>`;
      else
        a.front =
          t < 1.98 ? crown(sx, sy, 0.8, q * 360) : crown(50 + a.ex, 16 + a.ey + 2, 0.8 * k(t, [2.2, 1], [2.42, 0]));
      a.sparks.push([1.69, 178, 72, 2], [1.98, 146, 10, 1.2]);
    },
  }),
  simulation: scene({
    T: 3,
    off: 2.3,
    shape: "gear",
    dot: [50, 50, 18],
    tint: [110, 220, 200],
    x: 166,
    play(t, a) {
      const go = Math.max(0, t - 0.7),
        v = 90 * go + 230 * go * go,
        z = pop(t, 0.5, 2.25),
        teeth = [0, 1, 2, 3, 4, 5, 6, 7]
          .map((i) => `<rect x="-7" y="-33" width="14" height="14" rx="2" transform="rotate(${i * 45})"/>`)
          .join("");
      a.sw = t < 2.3 ? -v * 0.62 : 0;
      a.es = 1 + (t > 1.5 && t < 1.95 ? Math.sin(t * 90) * 0.02 : 0);
      a.over = `<g transform="translate(140 74) scale(${z * 0.92}) rotate(${v})"><g fill="#8fa3d8">${teeth}<circle r="27"/></g><circle r="13" fill="#141826"/><path d="M0-13V13M-13 0H13" stroke="#8fa3d8" stroke-width="5"/></g>`;
      a.cx += k(t, [0.56, 0], [0.74, -26]);
      a.cs = k(t, [0.56, 1], [0.74, 0.72]);
      a.cy -= k(t, [0.56, 0], [0.65, 74], [0.76, 57]);
      a.run = t < 1.9;
      a.look = 1;
      if (t > 0.76) {
        a.cy += Math.sin(t * 50) * 1.4;
        a.wide = k(t, [1.3, 0], [1.4, 1]);
        a.cx += k(t, [1.3, 0], [1.55, 7], [1.9, -4]);
        a.cr = k(t, [1.3, 0], [1.6, 14], [1.9, -10]);
      }
      if (t > 1.92) {
        const q = lin(t, 1.92, 2.34);
        a.cr = 1100 * q;
        a.cx = 136 + q * 170;
        a.cy = -57 - 60 * Math.sin(q * Math.PI) + 30 * q;
        a.claw = 1;
        a.wide = 1;
      }
      a.front = t > 1.3 && t < 2 ? puffs(t, 1.3, 112, 62, 4, 1) + puffs(t, 1.6, 112, 62, 4, 1) : "";
      a.sparks.push([1.6, 104, 60, 1], [1.92, 140, 44, 2]);
    },
  }),
  indie: scene({
    T: 2.9,
    off: 2.2,
    shape: "bulb",
    dot: [50, 44, 27],
    tint: [255, 214, 90],
    x: 168,
    play(t, a) {
      const lit =
          t > 0.86 && t < 1.04 ? 1 : t > 1.2 && t < 1.36 ? 1 : t > 1.5 && t < 1.96 ? 1.5 + 0.5 * Math.sin(t * 80) : 0,
        pull = hop(t, 0.78, 0.9, -1) + hop(t, 1.12, 1.24, -1) + hop(t, 1.42, 1.56, -1) * 1.5;
      a.tint = lit ? [255, 214, 90] : [70, 84, 130];
      a.under = lit
        ? `<circle cx="50" cy="44" r="${58 + lit * 24}" fill="#ffe27a" opacity=".16"/><circle cx="50" cy="44" r="${42 + lit * 12}" fill="#ffe27a" opacity=".28"/>` +
          [0, 1, 2, 3, 4, 5, 6, 7]
            .map(
              (i) =>
                `<path d="M50 ${-2 - lit * 6}V${-13 - lit * 8}" transform="rotate(${i * 45} 50 44)" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>`,
            )
            .join("")
        : "";
      const c = k(t, [0.5, 0], [0.62, 1], [2, 1], [2.1, 0]);
      a.front = `<path d="M${50 + a.ex} ${92 + a.ey}Q92 ${116 - pull * 14} ${a.cx - 36} ${82 + pull * 7}" stroke="#cfd8ee" stroke-width="3" fill="none" opacity="${c}"/>`;
      a.cx += t > 0.6 ? pull * 7 : 0;
      a.cr = pull * 9;
      a.cy = 0;
      a.shut = t > 1.2 && t < 1.4 ? 1 : 0;
      if (t > 1.56 && t < 1.86) {
        a.cx += Math.sin(t * 120) * 3;
        a.wide = 1;
        a.claw = 1;
        a.front += `<path d="M${a.cx - 46} 60l12-14-3 12 13-8M${a.cx + 34} 50l10-14-2 12 12-7" stroke="#fff27a" stroke-width="3.4" fill="none" stroke-linejoin="round"/>`;
      }
      fling(a, t, 1.86, 0.44, 46, 760);
      a.sparks.push([1.86, 164, 74, 2.2]);
    },
  }),
  survival: scene({
    T: 3.1,
    off: 2.45,
    shape: "survival",
    dot: [50, 83, 11],
    tint: [255, 150, 60],
    x: 164,
    play(t, a) {
      const on = k(t, [0.42, 0], [0.6, 1], [2.4, 1], [2.62, 0]),
        f = 1 + 0.14 * Math.sin(t * 31);
      let s = "";
      for (let i = 0; i < 14; i++)
        s += `<circle cx="${((i * 47) % 250) - 14}" cy="${((i * 31) % 46) - 14}" r="${1 + (i % 3) * 0.5}" fill="#fff" opacity="${0.3 + 0.4 * Math.abs(Math.sin(t * 3 + i))}"/>`;
      a.back = `<g opacity="${on}">${s}<path d="M196-14a15 15 0 1 0 14 22 12 12 0 1 1-14-22Z" fill="#ffeeb8"/><rect x="-90" y="101" width="420" height="4" fill="#3c4a6e"/><circle cx="114" cy="88" r="${40 * f}" fill="#ff9a3d" opacity=".14"/></g>`;
      a.over = `<g transform="translate(114 102) scale(${on})"><path transform="scale(${f} ${2 - f})" d="M-13 0Q-17-14-4-22-3-14 1-32 15-18 12 0Z" fill="#ff8a3d"/><path transform="scale(${2 - f} ${f})" d="M-6 0Q-8-9 0-17 8-8 6 0Z" fill="#ffe08a"/><path d="M-16 0L16-5M16 0L-16-5" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/></g>`;
      a.hold =
        t < 1.96
          ? `<path d="M34 72L-86 8" stroke="#a87440" stroke-width="8" stroke-linecap="round"/><rect x="-108" y="-14" width="38" height="30" rx="10" fill="${t > 1.2 ? "#e8c08a" : "#fff"}" transform="rotate(28 -89 1)"/>`
          : "";
      a.shut = t > 0.8 && t < 1.24 ? 1 : 0;
      a.cy -= t > 0.7 && t < 1.24 ? Math.abs(Math.sin(t * 11)) * 4 : 0;
      const w = (x: number, y: number, at: number) => {
        const o = k(t, [at, 0], [at + 0.08, 1], [2.1, 1], [2.25, 0]) * (t > at + 0.24 && t < at + 0.3 ? 0 : 1);
        return `<g transform="translate(${x} ${y})" opacity="${o}" fill="#ffe14d"><path d="M-10-3L-2 1-9 4ZM10-3L2 1 9 4Z"/></g>`;
      };
      a.front = w(206, 40, 1.24) + w(140, 26, 1.42) + w(178, 12, 1.56) + w(222, 18, 1.66);
      a.look = t > 1.3 ? 1 : -1;
      a.wide = k(t, [1.3, 0], [1.38, 1]);
      a.cr = t > 1.44 && t < 1.9 ? Math.sin(t * 80) * 3 : 0;
      a.mark = k(t, [1.5, 0], [1.56, 1], [1.86, 1], [1.92, 0]);
      a.mx = a.cx;
      a.my = 36;
      if (t > 1.9) {
        const q = lin(t, 1.9, 2.2);
        a.behind = true;
        a.cx = 164 - q * 112;
        a.cs = 1 - 0.55 * q;
        a.run = true;
        if (q >= 1) a.cx = 400;
      }
      a.ex = t > 2.14 && t < 2.4 ? Math.sin(t * 70) * 2 : 0;
      a.blink = t > 2.2 && t < 2.27;
    },
  }),
  stealth: scene({
    T: 3.1,
    off: 2.4,
    shape: "lid",
    dot: [50, 50, 25],
    tint: [120, 230, 150],
    x: 172,
    play(t, a) {
      const d = k(t, [0.46, -120], [0.6, 0], [2.0, 0], [2.16, -70], [2.36, -150]),
        creep = k(t, [0.86, 0], [1.08, 26], [1.4, 26], [1.64, 50]),
        mv = (t > 0.86 && t < 1.08) || (t > 1.4 && t < 1.64);
      a.es = k(t, [0.4, 1], [0.54, 0.72], [2.36, 0.72], [2.5, 1]);
      a.ex = creep + k(t, [2.2, 0], [2.4, -50]);
      a.ey += k(t, [0.4, 0], [0.54, 2], [2.02, 2], [2.12, -20], [2.3, 0]);
      a.over = `<g transform="translate(${50 + creep} ${103 + d - (mv ? Math.abs(Math.sin(t * 28)) * 3 : 0)}) rotate(${t > 2 ? (t - 2) * 160 : mv ? Math.sin(t * 28) * 2 : 0})" opacity="${t > 0.46 && t < 2.38 ? 1 : 0}"><rect x="-44" y="-68" width="88" height="68" rx="2" fill="#c89358"/><path d="M-44-68H44V-56H-44Z" fill="#a87440"/><rect x="-7" y="-68" width="14" height="26" fill="#e6c79a"/><rect x="-20" y="-34" width="40" height="8" rx="4" fill="#5e3d1c"/>${t < 2 ? `<circle cx="${-9 + k(t, [1.1, 0], [1.3, 18])}" cy="-30" r="3.4" fill="#9affc0"/>` : ""}</g>`;
      a.prop = "lamp";
      a.look = (t > 0.84 && t < 1.1) || (t > 1.38 && t < 1.66) ? 1 : -1;
      a.cr = 0;
      a.pr = 0;
      a.mark = k(t, [1.1, 0], [1.14, 0.6], [1.3, 0.6], [1.36, 0], [2.02, 0], [2.08, 1.2], [2.3, 1.2], [2.36, 0]);
      a.mx = a.cx + 2;
      a.my = 38;
      a.wide = k(t, [2.02, 0], [2.08, 1]);
      if (t > 2.04 && t < 2.24) {
        a.cy = hop(t, 2.04, 2.24, 24);
        a.claw = 1;
      }
      if (t > 2) {
        a.drop = lin(t, 2.04, 2.4);
      }
      flee(a, t, 2.24, 0.36);
      a.sparks.push([2.04, 110, 40, 1.8]);
    },
  }),
};
