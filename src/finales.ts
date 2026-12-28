// The ways the woken eye brings the Home. Each is drawn over the real Home; `s` counts seconds from the moment it begins.
export const TAU = Math.PI * 2;
export const part = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const inOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const out = (k: number) => 1 - (1 - k) ** 3;
export const DARK = "#0b0b0c";
/** The eye in the middle, in 1080ths of the height; one eye is 100 units across, as in Eye.tsx. */
export const BIG = 4.6;

export interface Stage {
  w: number; h: number; unit: number;
  /** The Home's own eye: its middle and size. */
  x: number; y: number; size: number;
  iris: string;
  /** The covers on the screen from left to right: the middle of the upper edge. */
  covers: { x: number; y: number }[];
}
type Pen = CanvasRenderingContext2D;

/** `tint` 0 is the Steam Deck's blue, 1 the game's colour. */
export const tone = (iris: string, tint: number, share: number, other: string) => `color-mix(in srgb, color-mix(in srgb, ${iris} ${Math.round(tint * 100)}%, #7d95f4) ${share}%, ${other})`;

export function shine(g: Pen, iris: string, tint: number, x: number, y: number, reach: number, power: number) {
  if (power <= 0) return;
  const light = g.createRadialGradient(x, y, 0, x, y, reach), colour = tone(iris, tint, 100, "#000");
  for (const [at, alpha] of [[0, 1], [0.2, 0.56], [0.4, 0.27], [0.65, 0.08], [1, 0]]) light.addColorStop(at, `color-mix(in srgb, ${colour} ${alpha * 100}%, transparent)`);
  g.globalAlpha = Math.min(1, power);
  g.fillStyle = light;
  g.fillRect(x - reach, y - reach, 2 * reach, 2 * reach);
  g.globalAlpha = 1;
}

/** `flat` above 1 presses the ball wide and low. */
export function pupil(g: Pen, iris: string, tint: number, x: number, y: number, r: number, alpha = 1, flat = 1) {
  g.save();
  g.translate(x, y);
  g.scale(flat, 1 / flat);
  g.globalAlpha = alpha;
  const ball = g.createRadialGradient(-0.16 * r, -0.28 * r, 0, -0.16 * r, -0.28 * r, r * 1.44);
  ball.addColorStop(0, tone(iris, tint, 72, "#fff"));
  ball.addColorStop(0.55, tone(iris, tint, 86, "#000"));
  ball.addColorStop(1, tone(iris, tint, 45, "#000"));
  g.fillStyle = ball;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.globalAlpha = 0.92 * alpha;
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(-0.26 * r, -0.32 * r, r / 5, 0, TAU);
  g.fill();
  g.restore();
}

/** The lid as an arc of the ring, `half` to each side of `turn`. */
export function lid(g: Pen, x: number, y: number, scale: number, turn = 0, half = Math.PI / 2) {
  g.lineCap = "butt";
  g.strokeStyle = "#fff";
  g.lineWidth = 17.5 * scale;
  g.beginPath();
  g.arc(x, y, 41.25 * scale, turn - half, turn + half);
  g.stroke();
}

const dark = (g: Pen, { w, h }: Stage, alpha = 1) => {
  g.globalAlpha = alpha;
  g.fillStyle = DARK;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1;
};
/** What is drawn inside is cut out of the dark: the Home shows through. */
const cut = (g: Pen, draw: () => void) => {
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000";
  draw();
  g.globalCompositeOperation = "source-over";
};
const disc = (g: Pen, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
/** From the middle to its corner, in a light arc. */
const homeward = ({ w, h, x, y, unit, size }: Stage, k: number) => ({ x: mix(w / 2, x, inOut(k)), y: mix(h / 2, y, inOut(k)) - Math.sin(k * Math.PI) * 60 * unit, scale: mix(BIG * unit, size / 100, inOut(k)) });
const eye = (g: Pen, stage: Stage, tint: number, at: { x: number; y: number; scale: number }, turn = 0) => {
  shine(g, stage.iris, tint, at.x, at.y, at.scale * mix(165, 105, tint), 0.45);
  pupil(g, stage.iris, tint, at.x, at.y, 25 * at.scale);
  lid(g, at.x, at.y, at.scale, turn);
};

type Cue = "rise" | "move" | "into" | "ok";
export interface Finale {
  /** When the drawing is over and the Home's own eye stands alone. */
  land: number;
  /** The Home's eye grows out of nothing at this moment; otherwise the drawn one becomes it. */
  pops?: number;
  /** How large the picture begins. */
  from?: number;
  /** When cover `i` of `count` on the screen comes, then the title and the corner. */
  cover: (i: number, count: number) => number; title: number; corner: number;
  /** The covers jump instead of gliding. */
  jumpy?: boolean;
  cues: [number, Cue, number?][];
  draw: (g: Pen, s: number, stage: Stage) => void;
}

/** The ball falls on the last of these covers and hops to the first. */
const HOPS = 6, FALL = 0.4, HOP = 0.2, LEAP = 0.46;
const hopped = (count: number) => Math.min(HOPS, count);
const hitAt = (i: number, count: number) => FALL + (hopped(count) - 1 - i) * HOP;
const PARTICLES = 170;
/** 0 to 1, scattered but the same each time, so that nothing jumps. */
const scatter = (i: number, salt: number) => Math.abs(Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453) % 1;

export const FINALES = {
  /** The eye flies to its corner and the Home rises behind it. */
  fly: {
    land: 0.8, cover: (i) => 0.18 + i * 0.045, title: 0.43, corner: 0.6, cues: [[0, "rise"]],
    draw(g, s, stage) {
      dark(g, stage, 1 - inOut(part(s, 0, 0.6)));
      eye(g, stage, part(s, 0, 0.8), homeward(stage, part(s, 0, 0.8)));
    },
  },
  /** We go in through the pupil. */
  dive: {
    land: 0.9, pops: 0.7, from: 1.35, cover: (i) => 0.5 + i * 0.045, title: 0.75, corner: 0.92, cues: [[0, "rise"]],
    draw(g, s, stage) {
      const into = part(s, 0, 0.9) ** 2.2, x = stage.w / 2, y = stage.h / 2, scale = BIG * stage.unit * 15 ** into;
      dark(g, stage);
      shine(g, stage.iris, part(s, 0, 0.8), x, y, 760 * stage.unit, 0.34 * (1 - into));
      cut(g, () => disc(g, x, y, 25 * scale));
      pupil(g, stage.iris, part(s, 0, 0.8), x, y, 25 * scale, 1 - part(into, 0.01, 0.35));
      lid(g, x, y, scale);
    },
  },
  /** We are the eye: it shuts, and the next thing seen is the Home, after a sleepy blink. */
  blink: {
    land: 1.75, pops: 1.35, from: 1.12, cover: (i) => 0.75 + i * 0.05, title: 1.1, corner: 1.3, cues: [[0.5, "rise"]],
    draw(g, s, stage) {
      const { w, h, unit } = stage, x = w / 2, y = h / 2;
      dark(g, stage);
      const shut = inOut(part(s, 0, 0.3));
      if (shut < 1) {
        g.save();
        g.translate(x, y);
        g.scale(1 + 0.25 * shut, 1 - shut);
        g.translate(-x, -y);
        eye(g, stage, 0, { x, y, scale: BIG * unit });
        g.restore();
      }
      const open = s < 1.02 ? 0.5 * out(part(s, 0.6, 0.92)) * (1 - inOut(part(s, 0.92, 1.02))) : 1.7 * inOut(part(s, 1.08, 1.75));
      const wide = mix(60 * unit * BIG * 1.25, w * 0.9, inOut(part(s, 0.24, 0.6)));
      const slit = () => {
        g.beginPath();
        for (let i = 0; i <= 120; i++) {
          const c = Math.cos((i / 120) * TAU), side = Math.sign(Math.sin((i / 120) * TAU));
          g.lineTo(x + wide * c, y + side * (h / 2) * open * (1 - c * c));
        }
        g.closePath();
      };
      slit();
      cut(g, () => g.fill());
      for (const [thick, alpha] of [[26, 0.08], [11, 0.16], [3.5, 0.95]]) {
        g.globalAlpha = alpha * part(s, 0.2, 0.3) * (1 - part(open, 0.5, 1.3));
        g.strokeStyle = tone(stage.iris, part(s, 0.6, 1), thick > 5 ? 100 : 12, "#fff");
        g.lineWidth = thick * unit;
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  },
  /** The pupil drops out, hops along the covers and leaps into the lid that waits in the corner. */
  ball: {
    land: FALL + (HOPS - 1) * HOP + LEAP, jumpy: true, title: 1.25, corner: 1.5,
    cover: (i, count) => (i < hopped(count) ? hitAt(i, count) - 0.17 : FALL + (i - HOPS + 1) * 0.06),
    cues: [...Array.from({ length: HOPS }, (_, i): [number, Cue, number] => [FALL + i * HOP, "move", i % 2 ? -1 : 1]), [FALL + (HOPS - 1) * HOP + LEAP - 0.03, "into"]],
    draw(g, s, stage) {
      const { w, h, x, y, unit, size, covers } = stage, count = hopped(covers.length), small = 46 * unit;
      dark(g, stage, 1 - inOut(part(s, 0.1, 0.9)));
      const gone = out(part(s, 0.05, 0.75)), scale = mix(BIG * unit, size / 100, gone);
      lid(g, mix(w / 2, x, gone), mix(h / 2, y, gone) - Math.sin(gone * Math.PI) * 90 * unit, scale, inOut(part(s, 0.05, 0.9)) * TAU);
      const stops = [{ x: w / 2, y: h / 2 }, ...covers.slice(0, count).reverse().map((cover) => ({ x: cover.x, y: cover.y - small })), { x, y }];
      // Fewer covers than hops: the leap home only begins sooner, and the lid has its ball a little earlier.
      const times = [0, ...Array.from({ length: count }, (_, i) => FALL + i * HOP), FALL + (count - 1) * HOP + LEAP];
      const leg = Math.max(0, Math.min(times.length - 2, times.findIndex((at) => s < at) === -1 ? times.length - 2 : times.findIndex((at) => s < at) - 1));
      const k = part(s, times[leg], times[leg + 1]), a = stops[leg], b = stops[leg + 1], last = leg === times.length - 2;
      const high = leg === 0 ? 120 : last ? 130 : 90;
      // The line between two stops, with a throw's curve over it.
      const px = mix(a.x, b.x, k), py = mix(a.y, b.y, leg === 0 ? k * k : k) - 4 * k * (1 - k) * high * unit * (leg === 0 ? 0.6 : 1);
      const hit = leg === 0 ? 0 : Math.max(0, 1 - k * 5), r = leg === 0 ? mix(25 * BIG * unit, small, inOut(k)) : last ? mix(small, 0.25 * size, k) : small;
      shine(g, stage.iris, part(s, 0.2, 1.6), px, py, r * 4.2, 0.45);
      pupil(g, stage.iris, part(s, 0.2, 1.6), px, py + hit * r * 0.25, r, 1, 1 + 0.32 * hit);
    },
  },
  /** The lid goes round like a radar's hand, and what it has passed is there. */
  sweep: {
    land: 1.7, cover: (i) => 0.45 + i * 0.05, title: 0.8, corner: 1.2, from: 1.05, cues: [[0, "ok"], [0.9, "rise"]],
    draw(g, s, stage) {
      const { w, h } = stage, x = w / 2, y = h / 2, swept = inOut(part(s, 0, 1.0)) * TAU, far = Math.hypot(w, h);
      if (swept < TAU) {
        dark(g, stage);
        const edge = Math.PI / 2 + swept;
        cut(g, () => {
          g.beginPath();
          g.moveTo(x, y);
          g.arc(x, y, far, Math.PI / 2, edge);
          g.closePath();
          if (swept) g.fill();
        });
        // The hand itself, with its light thrown ahead into the dark.
        for (let i = 0; i < 14; i++) {
          g.globalAlpha = 0.05 * (1 - i / 14) * Math.sin((swept / TAU) * Math.PI) ** 0.5;
          g.fillStyle = tone(stage.iris, part(s, 0, 1), 60, "#fff");
          g.beginPath();
          g.moveTo(x, y);
          g.arc(x, y, far, edge, Math.min(edge + (i + 1) * 0.022, Math.PI / 2 + TAU));
          g.closePath();
          g.fill();
        }
        g.globalAlpha = 1;
      }
      eye(g, stage, part(s, 0, 1.7), homeward(stage, part(s, 0.92, 1.7)), swept);
    },
  },
  /** The straight edge of the mark splits the dark; pupil and lid part and meet again in the corner. */
  doors: {
    land: 1.45, cover: (i) => 0.5 + i * 0.045, title: 0.85, corner: 1.05, from: 1.14, cues: [[0.2, "rise"], [1.4, "ok"]],
    draw(g, s, stage) {
      const { w, h, x, y, unit, size } = stage, tint = part(s, 0.3, 1.4), apart = inOut(part(s, 0.26, 1.05)) * (w / 2 + 40 * unit);
      g.fillStyle = DARK;
      g.fillRect(-apart, 0, w / 2, h);
      g.fillRect(w / 2 + apart, 0, w / 2, h);
      const line = out(part(s, 0, 0.26)), bright = 1 - part(s, 0.6, 1.05);
      for (const side of [-1, 1]) for (const [thick, alpha] of [[34, 0.1], [12, 0.25], [3, 1]]) {
        g.globalAlpha = alpha * bright;
        g.fillStyle = thick > 5 ? tone(stage.iris, tint, 100, "#fff") : "#fff";
        g.fillRect(w / 2 + side * apart - (thick * unit) / 2, (h / 2) * (1 - line), thick * unit, h * line);
      }
      g.globalAlpha = 1;
      const k = inOut(part(s, 0.26, 1.45)), swing = 1.6 * (1 - k) * Math.sin(part(s, 0.26, 1.45) * Math.PI), scale = mix(BIG * unit, size / 100, k);
      const px = mix(w / 2, x, k) - swing * w * 0.13, py = mix(h / 2, y, k) + swing * h * 0.14;
      shine(g, stage.iris, tint, px, py, scale * 120, 0.45);
      pupil(g, stage.iris, tint, px, py, 25 * scale);
      lid(g, mix(w / 2, x, k) + swing * w * 0.24, mix(h / 2, y, k) - swing * h * 0.12, scale, swing * 1.2 + k * TAU);
    },
  },
  /** The eye bursts into sparks that light the Home and gather in the corner. */
  burst: {
    land: 1.5, pops: 1.12, from: 1.1, cover: (i) => 0.35 + i * 0.045, title: 0.65, corner: 0.95, cues: [[0.16, "rise"], [1.15, "ok"]],
    draw(g, s, stage) {
      const { w, h, x, y, unit, size } = stage, cx = w / 2, cy = h / 2, blown = part(s, 0.18, 1.05);
      if (blown < 1) {
        dark(g, stage);
        if (blown) {
          // The light eats the dark from the middle, with a soft edge.
          const r = Math.hypot(w, h) * 0.85 * out(blown) + 1, hole = g.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
          hole.addColorStop(0, "#000");
          hole.addColorStop(1, "transparent");
          cut(g, () => {
            g.fillStyle = hole;
            g.fillRect(0, 0, w, h);
          });
        }
      }
      if (s < 0.18) {
        const held = 1 - 0.22 * Math.sin(part(s, 0, 0.18) * Math.PI * 0.5);
        eye(g, stage, 0, { x: cx, y: cy, scale: BIG * unit * held });
        return;
      }
      shine(g, stage.iris, 0.3, cx, cy, 700 * unit, 0.9 * (1 - part(s, 0.18, 0.6)));
      for (let i = 0; i < PARTICLES; i++) {
        const angle = scatter(i, 1) * TAU, reach = (0.08 + 0.92 * scatter(i, 2) ** 0.7) * h * 0.75, wait = scatter(i, 3) * 0.28;
        const away = out(part(s, 0.18, 0.75)), back = inOut(part(s, 0.52 + wait, 1.16 + wait));
        const start = (i % 3 ? 41 : 20) * BIG * unit, d = start + reach * away;
        const px = mix(cx + Math.cos(angle) * d, x, back), py = mix(cy + Math.sin(angle) * d, y, back) - Math.sin(back * Math.PI) * 70 * unit;
        g.globalAlpha = (1 - part(back, 0.9, 1)) * 0.95;
        g.fillStyle = i % 3 ? "#fff" : tone(stage.iris, back, 80, "#fff");
        disc(g, px, py, mix(2.5 + 9 * scatter(i, 4) ** 3, 2.2, back) * unit);
      }
      g.globalAlpha = 1;
      shine(g, stage.iris, 1, x, y, size * 1.6, 0.7 * Math.sin(part(s, 1, 1.5) * Math.PI));
    },
  },
} satisfies Record<string, Finale> as Record<string, Finale>;

export const NAMES = Object.keys(FINALES);
/** A random one that has not been seen since all were; never the last one again. */
export function pickFinale(seen: string[], random = Math.random): { name: string; seen: string[] } {
  const left = NAMES.filter((name) => !seen.includes(name));
  const pool = left.length ? left : NAMES.filter((name) => name !== seen[seen.length - 1]);
  const name = pool[Math.floor(random() * pool.length)];
  return { name, seen: left.length ? [...seen, name] : [name] };
}
