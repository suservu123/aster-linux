// What the eye's lid can turn into. Every shape has as many points as the lid itself, so that one flows into the other.
import { PAD_AT } from "./pads.ts";

type Point = [number, number];

const POINTS = 96;
const rad = (degrees: number) => degrees * Math.PI / 180;
/** Clockwise from `from` to `to` degrees, 0 being right and 90 down; the other way round when `to` is less. */
const arc = (x: number, y: number, r: number, from: number, to: number, steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => { const a = rad(from + (to - from) * i / steps); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const band = (x: number, y: number, outer: number, inner: number, from: number, to: number) => [...arc(x, y, outer, from, to), ...arc(x, y, inner, to, from)];

/** The same outline with `POINTS` points: every corner is kept, the rest are spread along the sides. */
export function spread(corners: Point[]): Point[] {
  const sides = corners.map((from, i) => { const to = corners[(i + 1) % corners.length]; return { from, to, long: Math.hypot(to[0] - from[0], to[1] - from[1]) }; });
  const parts = sides.map(() => 1);
  for (let left = POINTS - sides.length; left > 0; left--) {
    let widest = 0;
    sides.forEach(({ long }, i) => { if (long / parts[i] > sides[widest].long / parts[widest]) widest = i; });
    parts[widest]++;
  }
  return sides.flatMap(({ from, to }, i) => Array.from({ length: parts[i] }, (_, k): Point => [from[0] + (to[0] - from[0]) * k / parts[i], from[1] + (to[1] - from[1]) * k / parts[i]]));
}

const lid = spread(band(50, 50, 50, 32.5, -90, 90));
/** Begins at the point that leaves the lid's the least way to go. */
function shape(corners: Point[]): string {
  const points = spread(corners);
  let best = 0, least = Infinity;
  for (let start = 0; start < POINTS; start++) {
    const way = lid.reduce((sum, [x, y], i) => { const [a, b] = points[(start + i) % POINTS]; return sum + (a - x) ** 2 + (b - y) ** 2; }, 0);
    if (way < least) [best, least] = [start, way];
  }
  return `path("M${[...points.slice(best), ...points.slice(0, best)].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z")`;
}

const teeth = (count: number, outer: number, inner: number): Point[] => Array.from({ length: count }, (_, i): Point[] => {
  const at = (r: number, degrees: number): Point => { const a = rad(-90 + 360 / count * i + degrees); return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
  return [at(inner, -13), at(outer, -9), at(outer, 9), at(inner, 13)];
}).flat();
const heart = (x: number, y: number, size: number): Point[] => Array.from({ length: 48 }, (_, i): Point => {
  const a = i / 48 * 2 * Math.PI;
  return [x + size * 16 * Math.sin(a) ** 3, y - size * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
});

/** A controller from the front, on the grid of 40 that Steam's own pictures have. */
export const PAD: Point[] = [[15, 7.6], [25, 7.6], [27.5, 7], [31.5, 8.6], [33.6, 11], [36, 18], [38, 26], [37.5, 30.5], [35, 32.3], [32.5, 31], [28, 25.5], [12, 25.5], [7.5, 31], [5, 32.3], [2.5, 30.5], [2, 26], [4, 18], [6.4, 11], [8.5, 8.6], [12.5, 7]];

export const SHAPES = {
  pad: shape(PAD.map(([x, y]): Point => [PAD_AT.x + (x - 20) / 40 * PAD_AT.size, PAD_AT.y + (y - 20) / 40 * PAD_AT.size])),
  lid: shape(band(50, 50, 50, 32.5, -90, 90)),
  sword: shape([[58, -10], [63.5, 0], [63.5, 50], [75, 50], [75, 57], [61.5, 57], [61.5, 72], [54.5, 72], [54.5, 57], [41, 57], [41, 50], [52.5, 50], [52.5, 0]]),
  hat: shape([[76, -12], [64, 8], [74, 35], [100, 42], [98, 51], [50, 57], [2, 51], [0, 42], [26, 35], [42, 2], [58, -11]]),
  needle: shape([[50, -8], ...arc(50, 50, 25, -68, 68, 12), [50, 108], ...arc(50, 50, 25, 112, 248, 12), [50, -8], ...arc(50, 50, 18, 270, -90, 30)]),
  pawn: shape([[34, 45], [66, 45], [66, 52], [58, 54], [61, 74], [74, 86], [78, 89], [78, 101], [22, 101], [22, 89], [26, 86], [39, 74], [42, 54], [34, 52]]),
  wheel: shape(band(50, 50, 50, 33, -82, 262)),
  bat: shape([...arc(16, 94, 6, 90, 270, 6), ...arc(84, 94, 6, -90, 90, 6)]),
  gear: shape([...teeth(8, 54, 42), ...arc(50, 50, 30, 257, -103, 30)]),
  bulb: shape([[37, 72], [63, 72], [63, 79], [60, 81], [63, 83], [63, 90], [56, 99], [44, 99], [37, 90], [37, 83], [40, 81], [37, 79]]),
  heart: shape([...heart(50, 47, 3), ...arc(50, 59, 16.5, -90, -450, 30), heart(50, 47, 3)[0]]),
  lens: shape([...arc(44, 44, 42, 52, 398, 36), [104, 91], [91, 104], ...arc(44, 44, 42, 52, 52, 1), ...arc(44, 44, 31, 52, -308, 36)]),
  cup: shape([[79, 13], [99, 13], [97, 32], [87, 45], [71, 52], [74, 43], [83, 37], [89, 29], [91, 20], [79, 20], [77, 33], [74, 43], [71, 52], [63, 59], [55, 64], [55, 78], [67, 84], [67, 95], [33, 95], [33, 84], [45, 78], [45, 64], [37, 59], [29, 52], [26, 43], [23, 33], [21, 20], [9, 20], [11, 29], [17, 37], [26, 43], [29, 52], [13, 45], [3, 32], [1, 13], [21, 13], ...arc(50, 20, 23, 195, -15, 24)]),
  // As long as the field that lies on it (`.search-bar`), and hollow at the dot.
  field: shape([...arc(955, 50, 37, -90, 90, 14), ...arc(50, 50, 40, 67, -67, 16)]),
  // The dot stays whole in every one, with the gap round it that the lid leaves: here in the play sign, and as the sun over the hills.
  play: shape([...arc(82, 50, 14, -60, 60, 8), ...arc(22, 84.6, 14, 60, 180, 8), ...arc(22, 15.4, 14, 180, 300, 8), ...arc(42, 50, 25, -60, -420, 36)]),
  frame: shape([[2, 10], [98, 10], [98, 90], [2, 90], [2, 10], [11, 19], [11, 66], [27, 48], [45, 70], [64, 74], [89, 64], [89, 19], [11, 19]]),
  mark: shape([[39, -10], [61, -10], [56, 57], [44, 57]]),
  battery: shape([[4, 24], [88, 24], [88, 40], [97, 40], [97, 60], [88, 60], [88, 76], [4, 76], [4, 24], [12, 32], [12, 68], [80, 68], [80, 32], [12, 32]]),
  wave: shape(band(50, 88, 72, 58, -135, -45)),
};

// Small things around it, drawn as they are.
const drawn = (...parts: Point[][]) => `path("${parts.map((points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`).join("")}")`;
const star = (x: number, y: number, r: number): Point[] => Array.from({ length: 8 }, (_, i): Point => { const a = rad(i * 45 - 90), far = i % 2 ? r * 0.3 : r; return [x + far * Math.cos(a), y + far * Math.sin(a)]; });
const bar = (x: number, y: number, long: number): Point[] => [[x, y], [x + long, y], [x + long, y + 5], [x, y + 5]];
const ray = (degrees: number): Point[] => { const a = rad(degrees), at = (r: number, side: number): Point => [50 + r * Math.cos(a) - side * Math.sin(a), 38 + r * Math.sin(a) + side * Math.cos(a)]; return [at(39, -2.5), at(52, -2.5), at(52, 2.5), at(39, 2.5)]; };
export const EXTRAS = {
  /** Thin where the blade began and wide where it is. */
  slash: drawn([...arc(58, 63, 70, -112, 10), ...arc(62, 66, 54, 10, -112)]),
  sparks: drawn(star(4, 14, 11), star(108, 20, 9), star(102, 78, 12), star(-6, 72, 8)),
  ring: drawn(band(50, 50, 50, 44, -90, 90), band(50, 50, 50, 44, 90, 270)),
  speed: drawn(bar(-34, 24, 24), bar(-44, 48, 34), bar(-34, 72, 24)),
  rays: drawn(...[-180, -135, -90, -45, 0].map(ray)),
  hearts: drawn(heart(104, 12, 0.75), heart(-4, 24, 0.6), heart(100, 62, 0.5)),
  smallWave: drawn(band(50, 88, 46, 33, -135, -45)),
};
