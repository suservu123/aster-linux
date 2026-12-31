// Opening animation shown when Aster starts.
//
// Uses: ./finales.ts, ./intro.ts, ../video/sounds.ts
// Used by: ../home/Home.tsx

import { useEffect, useRef } from "react";
import { BIG, DARK, FINALES, inOut, lid, mix, out, part, pupil, shine, TAU, type Finale, type Stage } from "./finales";
import { steamIsStarting } from "./intro";
import { sound as play } from "../video/sounds";

const RISE = 4.4;
const REST = 0.95;

const spring = (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const pulse = (t: number, at: number, width: number) => Math.exp(-((t - at) ** 2) / width);
const track = (t: number, keys: number[][]) => {
  let value = keys[0][1];
  for (let i = 1; i < keys.length; i++)
    if (t >= keys[i - 1][0]) value = mix(keys[i - 1][1], keys[i][1], inOut(part(t, keys[i - 1][0], keys[i][0])));
  return value;
};

function wake(g: CanvasRenderingContext2D, t: number, { w, h, unit, iris }: Stage, side: number) {
  const cx = w / 2,
    leap = part(t, 3.62, 4.3),
    hop = leap > 0 && leap < 1 ? -Math.abs(Math.sin(leap ** 0.8 * TAU)) * (1 - leap) * 46 * unit : 0;
  const scale = BIG * unit * (1 + 0.05 * Math.sin(part(t, 3.55, RISE) * Math.PI)),
    cy = h / 2 + hop;
  g.fillStyle = DARK;
  g.fillRect(0, 0, w, h);
  shine(
    g,
    iris,
    0,
    cx,
    h / 2,
    760 * unit,
    0.16 * part(t, 0.35, 1) + 0.34 * out(part(t, 1.05, 1.9)) + 0.5 * pulse(t, 3.6, 0.05),
  );
  const wave = part(t, 3.5, 4.4);
  if (wave > 0 && wave < 1) {
    g.globalAlpha = 0.5 * (1 - wave) ** 2;
    g.lineWidth = (10 * (1 - wave) + 1) * unit;
    g.strokeStyle = "#96aaff";
    g.beginPath();
    g.arc(cx, h / 2, (230 + out(wave) * 620) * unit, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  const wide = out(part(t, 0.35, 1.05)),
    open = spring(part(t, 1.05, 1.65)) * (1 - pulse(t, 2.62, 0.0032)),
    round = inOut(part(t, 2.85, 3.3));
  const almond = () => {
    g.beginPath();
    for (let i = 0; i <= 180; i++) {
      const c = Math.cos((i / 180) * TAU),
        s = Math.sin((i / 180) * TAU);
      g.lineTo(
        cx + scale * mix(62 * wide * c, 41.25 * c, round),
        cy + scale * mix(36 * open * Math.sign(s) * (1 - Math.abs(c) ** 1.9), 41.25 * s, round),
      );
    }
    g.closePath();
  };
  if (t > 1.03) {
    const look =
      side *
      track(t, [
        [1.6, 0],
        [1.78, 13],
        [2.05, 13],
        [2.27, -13],
        [2.5, -13],
        [2.7, 0],
      ]);
    g.save();
    if (round < 1) {
      almond();
      g.clip();
    }
    pupil(
      g,
      iris,
      0,
      cx + scale * look,
      cy,
      scale * 25 * mix(0.35, 1, out(part(t, 1.1, 1.75))) * (1 + 0.09 * Math.sin(part(t, 3.45, 3.8) * Math.PI)),
    );
    g.restore();
  }
  if (!wide) return;
  if (round === 1)
    return lid(
      g,
      cx,
      cy,
      scale,
      inOut(part(t, 2.95, 3.62)) * TAU,
      mix(Math.PI, Math.PI / 2, inOut(part(t, 3.05, 3.6))),
    );
  g.strokeStyle = "#fff";
  g.lineCap = g.lineJoin = "round";
  almond();
  const thick = mix(mix(0.9, 2.6, open), 17.5, out(part(t, 2.95, 3.5)));
  for (const [more, alpha] of [
    [9 * (1 - round), 0.07],
    [4 * (1 - round), 0.14],
    [0, 1],
  ]) {
    g.globalAlpha = alpha * part(t, 0.35, 0.5);
    g.lineWidth = scale * (thick + more);
    g.stroke();
  }
  g.globalAlpha = 1;
}

function raise(
  home: HTMLElement,
  covers: Element[],
  { land, pops, from = 1.08, cover, title, corner, jumpy }: Finale,
): Animation[] {
  const moves: Animation[] = [];
  const bring = (
    one: Element,
    start: Keyframe,
    duration: number,
    delay: number,
    easing = "cubic-bezier(.16, 1, .3, 1)",
  ) =>
    moves.push(
      one.animate(
        [
          { opacity: 0, ...start },
          { opacity: 1, translate: "0 0", scale: "1" },
        ],
        { duration, delay: delay * 1000, easing, fill: "backwards" },
      ),
    );
  const all = (what: string, start: Keyframe, duration: number, delay: number) =>
    home.querySelectorAll(what).forEach((one, i) => bring(one, start, duration, delay + i * 0.08));
  all(".bg", { scale: String(from) }, 1200, 0);
  covers.forEach((one, i) =>
    jumpy
      ? bring(one, { translate: "0 45%", scale: ".8" }, 460, cover(i, covers.length), "cubic-bezier(.3, 1.9, .5, 1)")
      : bring(one, { translate: "0 75%" }, 900, cover(i, covers.length)),
  );
  all(".hero > :not(.hero-eyebrow)", { translate: "-3.5vw 0" }, 800, title);
  all(".hero-eyebrow", { translate: "-1.5vw 0" }, 600, Math.max(title, pops ?? land - 0.04));
  all(".corner", { translate: "0 -100%" }, 700, corner);
  const eye = home.querySelector(".eye-button")!;
  if (pops) bring(eye, { scale: "0" }, 520, pops, "cubic-bezier(.3, 1.6, .5, 1)");
  else
    moves.push(
      eye.animate([{ opacity: 0 }, { opacity: 0 }], { duration: land * 1000 }),
      eye.animate(
        [{ scale: "1" }, { scale: ".9 1.06", offset: 0.25 }, { scale: "1.07 .96", offset: 0.55 }, { scale: "1" }],
        { duration: 480, delay: land * 1000, easing: "ease-in-out" },
      ),
    );
  return moves;
}

let hurry: (() => void) | undefined;
export const skipWaking = () => (hurry?.(), true);

export function Waking({ finale: name, onDone }: { finale: string; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const own = canvas.current!,
      home = own.parentElement!,
      doc = own.ownerDocument,
      win = doc.defaultView!,
      g = own.getContext("2d")!;
    const finale = FINALES[name],
      side = Math.random() < 0.5 ? -1 : 1,
      at = (one: Element) => one.getBoundingClientRect(),
      first = at(home);
    const covers = [...home.querySelectorAll(".shelf-slot")].filter(
      (one) => at(one).right > first.left && at(one).left < first.right,
    );
    const stage = { iris: "#7d95f4" } as Stage;
    let moves: Animation[] | undefined;
    const fit = () => {
      const times = moves?.map((move) => move.currentTime);
      moves?.forEach((move) => (move.currentTime = 1e5));
      const box = at(home),
        face = at(home.querySelector(".eye-face")!);
      const dots = Math.min(win.devicePixelRatio, 1920 / box.width);
      own.width = box.width * dots;
      own.height = box.height * dots;
      Object.assign(stage, {
        w: own.width,
        h: own.height,
        unit: Math.min(own.height / 1080, own.width / 1000),
        x: (face.x - box.x + face.width / 2) * dots,
        y: (face.y - box.y + face.height / 2) * dots,
        size: face.width * dots,
        covers: covers.map(at).map((one) => ({ x: (one.x - box.x + one.width / 2) * dots, y: (one.y - box.y) * dots })),
      });
      moves?.forEach((move, i) => (move.currentTime = times![i]));
    };
    fit();
    const shape = () => `${home.clientWidth} ${home.clientHeight}`;
    let fitted = shape();
    const cues: [number, Parameters<typeof play>[0], number?][] = [
      [1.05, "wake"],
      [2.9, "turn"],
      [3.56, "mark"],
      ...finale.cues.map(([s, cue, x]): [number, typeof cue, number?] => [RISE + s, cue, x]),
    ];
    let frame = 0,
      begun = 0,
      skipped = 0,
      heard = 0;
    const tick = (now: number) => {
      if (!begun && !steamIsStarting(doc)) begun = now;
      const t = begun ? (now - begun) / 1000 + skipped : 0,
        s = t - RISE;
      hurry = () => {
        if (begun && t < RISE) skipped += RISE - t;
      };
      while (heard < cues.length && t >= cues[heard][0]) {
        if (t < cues[heard][0] + 0.2) play(cues[heard][1], cues[heard][2]);
        heard++;
      }
      if (s >= 0 && !moves) {
        moves = raise(home, covers, finale);
        stage.iris =
          win.getComputedStyle(home.querySelector(".eye")!).getPropertyValue("--aster-iris").trim() || stage.iris;
      }
      if (s >= finale.land + REST) return onDone();
      if (shape() !== fitted) {
        fitted = shape();
        fit();
      }
      g.clearRect(0, 0, own.width, own.height);
      if (s < 0) wake(g, t, stage, side);
      else if (s < finale.land) finale.draw(g, s, stage);
      else own.style.display = "none";
      frame = win.requestAnimationFrame(tick);
    };
    wake(g, 0, stage, side);
    frame = win.requestAnimationFrame(tick);
    return () => {
      win.cancelAnimationFrame(frame);
      hurry = undefined;
      moves?.forEach((move) => move.cancel());
    };
  }, []);
  return <canvas ref={canvas} className="waking" aria-hidden="true" />;
}
