// Draws an eye + crab act on a canvas, over the corner of the screen.
//
// Uses: ./acts/stage.ts, ./duoActs.ts, ../core/beat.ts, ../theme/shapes.ts
// Used by: ./eye/acts.ts

import { nextPicture } from "../core/beat.ts";
import { OWN, type Pose } from "./acts/stage.ts";
import { pose } from "./duoActs.ts";
import { SHAPES } from "../theme/shapes.ts";

const SVG = "http://www.w3.org/2000/svg";
const CRAB = "#d97757",
  INK = "#14100f";
const LEAVE_MS = 160;
const PARTS = [
  "world",
  "slotA",
  "slotB",
  "eye",
  "tool",
  "lid",
  "ball",
  "shine",
  "i0",
  "i1",
  "i2",
  "crab",
  "warm",
  "body",
  "arm0",
  "arm1",
  "stick",
  "eyes",
  "joy",
  "lamp",
  "fx",
  "mark",
] as const;
const LAYERS = ["back", "under", "worn", "over", "hold", "hat", "wings", "front"] as const;
type Part = (typeof PARTS)[number] | (typeof LAYERS)[number];

const outlines = new Map<string, number[]>();
export function outline(name: string): number[] {
  let points = outlines.get(name) ?? OWN[name];
  if (!points)
    outlines.set(name, (points = ((SHAPES as Record<string, string>)[name].match(/-?\d+(\.\d+)?/g) ?? []).map(Number)));
  return points;
}
const between = (a: number[], b: number[], share: number) => {
  let d = "";
  for (let i = 0; i < a.length; i += 2)
    d += `${i ? "L" : "M"}${(a[i] + (b[i] - a[i]) * share).toFixed(1)} ${(a[i + 1] + (b[i + 1] - a[i + 1]) * share).toFixed(1)}`;
  return `${d}Z`;
};
const mix = (a: number[], b: number[], share: number) =>
  `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * share)).join()})`;
export const rgb = (colour: string) => {
  const all = (colour.replace(/^color\(\S+/, "").match(/[\d.]+(e-?\d+)?/g) ?? []).slice(0, 3).map(Number);
  return colour.startsWith("color(") ? all.map((x) => x * 255) : all;
};

const claw = (x: number) => `<rect x="${x}" y="60" width="38" height="30"/>`;
const drawing = (
  lid: string[],
) => `<defs><linearGradient id="aster-duo-lid" x1="50" y1="0" x2="50" y2="100" gradientUnits="userSpaceOnUse">${lid.map((colour, i) => `<stop offset="${i / 2}" stop-color="${colour}"/>`).join("")}</linearGradient>
<radialGradient id="aster-duo-iris" cx=".42" cy=".36" r=".72"><stop class="i0"/><stop class="i1" offset=".55"/><stop class="i2" offset="1"/></radialGradient>
<radialGradient id="aster-duo-warm"><stop stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
<g class="world"><g class="back"></g><g class="slotA"></g>
<g class="eye"><g class="under"></g><g class="tool"><path class="lid" fill="url(#aster-duo-lid)"/></g><g class="ball"><circle cx="50" cy="50" r="25" fill="url(#aster-duo-iris)"/><circle class="shine" r="5" fill="#fff" opacity=".92"/></g><g class="worn"></g></g>
<g class="over"></g><g class="slotB"><g class="crab"><circle class="warm" r="190" cx="-6" cy="95" fill="url(#aster-duo-warm)"/><g class="wings"></g><g fill="${CRAB}">${[60, 90, 165, 195].map((x) => `<rect class="leg" x="${x}" y="112" width="15" height="38"/>`).join("")}</g>
<g class="body" fill="${CRAB}"><g class="arm0">${claw(15)}<g class="stick"><rect x="26" y="-62" width="14" height="112" rx="7" fill="#dfe9ff"/><rect x="12" y="44" width="42" height="12" rx="6" fill="#ffc45c"/></g></g><g class="arm1">${claw(217)}</g><rect x="45" width="180" height="120"/>
<g class="eyes" fill="${INK}"><rect x="75" y="30" width="15" height="30"/><rect x="180" y="30" width="15" height="30"/></g><path class="joy" fill="none" stroke="${INK}" stroke-width="13" d="M66 62L82 42L98 62M172 62L188 42L204 62"/></g>
<g class="hold"></g><g class="hat"></g><g class="lamp"><path d="M34 88v14" stroke="#e8c27a" stroke-width="6"/><rect x="18" y="102" width="32" height="38" rx="8" fill="#ffd98a"/><rect x="14" y="98" width="40" height="9" rx="4" fill="#b98237"/></g></g></g>
<g class="front"></g><g class="fx"></g><g class="mark" fill="#ffd45c"><rect x="-4" y="-27" width="8" height="19" rx="4"/><circle r="4.4"/></g></g>`;

const sparks = (a: Pose) =>
  a.sparks
    .map(([at, x, y, size]) => {
      const u = (a.u - at) / 0.34,
        wide = size > 3;
      if (u < 0 || u > 1) return "";
      const far = (wide ? 19 + 14 * Math.sqrt(u) : 6 + 26 * Math.sqrt(u)) * size;
      return [0, 1, 2, 3, 4, 5, 6, 7]
        .map((i) => {
          const g = (i * Math.PI) / 4 + 0.3,
            near = far * ((wide ? 0.8 : 0.55) + (wide ? 0.1 : 0.25) * (i % 2));
          return `<path d="M${x + Math.cos(g) * near} ${y + Math.sin(g) * near}L${x + Math.cos(g) * far} ${y + Math.sin(g) * far}" stroke="#ffe9a8" stroke-width="${3.4 * (1 - u)}" stroke-linecap="round"/>`;
        })
        .join("");
    })
    .join("");

export interface Ground {
  left: number;
  bottom: number;
  size: number;
  bar: number;
}

export function stageFor(doc: Document, ground: Ground, iris: string[], lid: string[]) {
  const svg = doc.createElementNS(SVG, "svg"),
    eye = ground.size / 100;
  svg.setAttribute("class", "duo");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", `${ground.bar}`);
  svg.setAttribute("height", `${ground.bottom + ground.size * 0.4}`);
  svg.innerHTML = drawing(lid);
  const parts = Object.fromEntries(
    [...PARTS, ...LAYERS].map((name) => [name, svg.querySelector(`.${name}`)!]),
  ) as Record<Part, SVGElement>;
  const legs = [...svg.querySelectorAll(".leg")],
    own = iris.map(rgb),
    shown: Partial<Record<Part, string>> = {};
  const put = (name: Part, all: Record<string, string | number>) => {
    for (const key in all) parts[name].setAttribute(key, `${all[key]}`);
  };
  const fill = (name: Part, drawn: string) => {
    if ((shown[name] ?? "") !== drawn) parts[name].innerHTML = shown[name] = drawn;
  };
  const draw = (a: Pose, t: number) => {
    const [from, to] = a.span,
      wide = ground.bar / (to - from),
      z = eye + (wide - eye) * a.near,
      x = ground.left + (-from * wide - ground.left) * a.near;
    put("world", { transform: `translate(${x} ${ground.bottom - 100 * z}) scale(${z})` });
    put("eye", {
      transform: `translate(${a.ex} ${a.ey}) rotate(${a.er} 50 60) translate(50 60) scale(${a.es}) translate(-50 -60)`,
      opacity: a.eo,
    });
    put("lid", { d: between(outline("lid"), outline(a.shape), a.m) });
    put("tool", {
      transform: `translate(50 98) skewX(${a.lean}) translate(-50 -98) rotate(${a.sw * (a.swm ?? a.m)} ${a.pivot.join(" ")})`,
    });
    for (const layer of LAYERS) fill(layer, a[layer]);
    put("ball", {
      transform: `translate(${50 + a.ball[0]} ${50 + a.ball[1]}) scale(${a.ball[2]} ${a.ball[2] * (a.blink ? 0.12 : 1)}) translate(-50 -50)`,
    });
    put("shine", { cx: 43.5 + a.gx * 1.1 + (a.gx > 0 ? 2 : 0), cy: 42 + a.gy * 1.1 });
    put("i0", { "stop-color": mix(own[0], [255, 232, 214], a.m) });
    put("i1", { "stop-color": mix(own[1], a.tint, a.m) });
    put("i2", {
      "stop-color": mix(
        own[2],
        a.tint.map((one) => one * 0.5),
        a.m,
      ),
    });
    const slot = a.behind ? parts.slotA : parts.slotB,
      size = 0.28 * a.cs;
    if (parts.crab.parentNode !== slot) slot.append(parts.crab);
    put("crab", {
      transform: `translate(${a.cx} ${102 + a.cy}) scale(${size * (1 + a.sq * 0.6)} ${size * (1 - a.sq)}) rotate(${a.cr} 0 -75) translate(-135 -150)`,
    });
    legs.forEach((leg, i) =>
      leg.setAttribute(
        "transform",
        a.sit ? "scale(0)" : `translate(0 ${a.run ? Math.min(0, Math.sin(t * 26 + (i % 2) * Math.PI)) * 13 : 0})`,
      ),
    );
    put("body", { transform: `translate(0 ${a.run ? Math.sin(t * 52) * 2.5 : Math.sin(t * 4) * 1.5})` });
    put("arm0", { transform: `translate(0 ${-34 * a.claw})` });
    put("arm1", { transform: `translate(0 ${-34 * a.claw})` });
    put("stick", { transform: a.prop === "stick" ? `rotate(${a.pr} 33 72)` : "scale(0)" });
    const lost = a.drop,
      lit = a.prop === "lamp" && lost < 1;
    put("lamp", {
      transform: lit
        ? `translate(${-90 * lost} ${-300 * lost * (1 - lost) + 20 * lost}) rotate(${a.pr - 200 * lost} 34 88)`
        : "scale(0)",
      opacity: 1 - lost,
    });
    put("warm", { opacity: lit ? 1 - lost : 0 });
    const open = 1 + a.wide * 0.55;
    put("eyes", {
      transform: `translate(${a.look * 11} ${45 - 45 * open}) scale(1 ${open})`,
      opacity: a.shut > 0.5 ? 0 : 1,
    });
    put("joy", { opacity: a.shut > 0.5 ? 1 : 0 });
    fill("fx", sparks(a));
    put("mark", {
      transform: `translate(${a.mx ?? 108 + a.ex} ${a.my ?? 8 + a.ey * 0.4}) rotate(14) scale(${a.mark * 1.05})`,
    });
    return Math.max(0, 1 - Math.abs(x + a.cx * z - ground.bar) / 26);
  };
  return { svg, draw };
}

export function playDuet(
  eye: HTMLElement,
  name: string,
  may: () => boolean,
  over: () => void,
): { ms: number; stop: () => void } | null {
  const home = eye.closest<HTMLElement>(".aster-home"),
    bar = home?.querySelector<HTMLElement>(".here-bar i"),
    view = eye.ownerDocument.defaultView;
  if (!home || !bar?.getClientRects().length || !view) return null;
  const base = home.getBoundingClientRect(),
    its = eye.getBoundingClientRect(),
    edge = bar.getBoundingClientRect(),
    scale = base.width / home.offsetWidth || 1;
  const ground: Ground = {
    left: (its.left - base.left) / scale,
    bottom: (its.bottom - base.top) / scale,
    size: its.width / scale,
    bar: (edge.left - base.left) / scale,
  };
  if (ground.left + ground.size > ground.bar) return null;
  const colour = (part: Element) => view.getComputedStyle(part).stopColor;
  const { svg, draw } = stageFor(
    eye.ownerDocument,
    ground,
    [".iris-light", ".iris", ".iris-dark"].map((one) => colour(eye.querySelector(one)!)),
    [...eye.querySelectorAll(".lid-stop")].map(colour),
  );
  const glow = (door: number) => {
    bar.style.opacity = door ? `${0.42 + 0.58 * door}` : "";
    bar.style.boxShadow = door ? `0 0 ${8 * door}px rgb(255 200 150 / ${0.8 * door})` : "";
  };
  const long = pose(name, 0).T;
  const start = performance.now();
  let off = () => {},
    ended = false;
  const stop = (broken = true) => {
    if (ended) return;
    ended = true;
    off();
    glow(0);
    eye.classList.remove("is-duo");
    if (broken) svg.animate({ opacity: [1, 0] }, LEAVE_MS).onfinish = () => svg.remove();
    else svg.remove();
    over();
  };
  const show = () => {
    const t = (performance.now() - start) / 1000;
    if (t >= long || !may()) return stop(t < long);
    glow(draw(pose(name, t), t));
    off = nextPicture(eye, show);
  };
  draw(pose(name, 0), 0);
  home.append(svg);
  eye.classList.add("is-duo");
  off = nextPicture(eye, show);
  return { ms: long * 1000, stop: () => stop() };
}
