const S = 2.6,
  W = Math.round(440 * S),
  H = Math.round(300 * S);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
function raster(d, at = [0, 0, 0], w = W, h = H, s = S) {
  const c = new OffscreenCanvas(w, h),
    g = c.getContext("2d", { willReadFrequently: true });
  g.scale(s, s);
  g.translate(at[0], at[1]);
  g.rotate((at[2] * Math.PI) / 180);
  g.fill(new Path2D(d));
  const a = g.getImageData(0, 0, w, h).data,
    out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = a[i * 4 + 3] / 255;
  return out;
}
function blur(src, r, w = W, h = H) {
  let a = src,
    b = new Float32Array(src.length);
  r = Math.max(1, Math.round(r));
  for (let pass = 0; pass < 3; pass++)
    for (const across of [true, false]) {
      const [n, m, sn, sm] = across ? [h, w, w, 1] : [w, h, 1, w];
      for (let j = 0; j < n; j++) {
        let sum = 0;
        const o = j * sn;
        for (let i = -r; i <= r; i++) sum += a[o + clamp(i, 0, m - 1) * sm];
        for (let i = 0; i < m; i++) {
          b[o + i * sm] = sum / (2 * r + 1);
          sum += a[o + Math.min(m - 1, i + r + 1) * sm] - a[o + Math.max(0, i - r) * sm];
        }
      }
      if (a === src) a = new Float32Array(src.length);
      [a, b] = [b, a];
    }
  return a;
}
function inflate(d, at) {
  const k = 4,
    w = Math.ceil(W / k),
    h = Math.ceil(H / k),
    m = raster(d, at, w, h, S / k),
    u = new Float32Array(w * h);
  for (let n = 0; n < 1400; n++)
    for (let y = 1; y < h - 1; y++)
      for (let x = 1 + ((y + n) & 1); x < w - 1; x += 2) {
        const i = y * w + x;
        if (m[i] > 0.5) u[i] += 1.9 * ((u[i - 1] + u[i + 1] + u[i - w] + u[i + w] + 1) / 4 - u[i]);
        else u[i] = 0;
      }
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const fx = clamp(x / k - 0.4, 0, w - 1.01),
        fy = clamp(y / k - 0.4, 0, h - 1.01),
        i = (fy | 0) * w + (fx | 0),
        a = fx % 1,
        b = fy % 1;
      out[y * W + x] = mix(mix(u[i], u[i + 1], a), mix(u[i + w], u[i + w + 1], a), b);
    }
  const soft = blur(out, 5);
  for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(soft[i] + 2) * k;
  return out;
}
class Sheet {
  constructor() {
    this.c = new Float32Array(W * H * 3);
    this.a = new Float32Array(W * H);
  }
  shade(mask, dark, r, dy = 0) {
    const b = blur(mask, r * S),
      o = Math.round(dy * S);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const v = 1 - dark * b[clamp(y - o, 0, H - 1) * W + x],
          i = (y * W + x) * 3;
        this.c[i] *= v;
        this.c[i + 1] *= v;
        this.c[i + 2] *= v;
      }
  }
  lay(mask, tone, { height, edge = 3, rise = 1, gloss = 0.5, shine = 24, alpha = 1, fade }) {
    const base = rgb(tone),
      soft = blur(mask, edge * S * 0.5),
      at = (f, x, y) => f[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x,
          m = mask[i] * alpha;
        if (m <= 0.002) continue;
        let nx = -(at(soft, x + 1, y) - at(soft, x - 1, y)) * edge * S * 0.62 * rise,
          ny = -(at(soft, x, y + 1) - at(soft, x, y - 1)) * edge * S * 0.62 * rise;
        if (height) {
          nx -= ((at(height, x + 2, y) - at(height, x - 2, y)) / 4) * 0.62;
          ny -= ((at(height, x, y + 2) - at(height, x, y - 2)) / 4) * 0.62;
        }
        const l = 1 / Math.hypot(nx, ny, 1);
        nx *= l;
        ny *= l;
        const nz = l;
        const rx = 2 * nz * nx,
          ry = 2 * nz * ny,
          rz = 2 * nz * nz - 1;
        const key = Math.max(0, nx * -0.34 + ny * -0.68 + nz * 0.65),
          fill = Math.max(0, nx * 0.6 + ny * 0.1 + nz * 0.4);
        const box = smooth(0.62, 0.96, rx * -0.3 + ry * -0.72 + rz * 0.62) * 0.55,
          spark = Math.max(0, rx * -0.36 + ry * -0.6 + rz * 0.715) ** shine,
          rim = (1 - nz) ** 2.4,
          sky = smooth(0.5, -0.9, ry);
        const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 0.012,
          f = fade ? fade(x / S, y / S) : 1;
        for (let c = 0; c < 3; c++) {
          const cool = [0.82, 0.92, 1.1][c];
          const v =
            base[c] * (0.13 + 0.92 * key + 0.16 * fill * cool) * f +
            gloss * (0.1 * box + 0.42 * spark + rim * (0.05 + 0.34 * sky) * cool) +
            grain * (0.15 + base[c]);
          this.c[i * 3 + c] = mix(this.c[i * 3 + c], Math.max(0, v), m);
        }
        this.a[i] = Math.max(this.a[i], m);
      }
  }
  glow(mask, tone, power) {
    const t = rgb(tone);
    for (let i = 0; i < mask.length; i++) for (let c = 0; c < 3; c++) this.c[i * 3 + c] += t[c] * mask[i] * power;
  }
  async url(x = 0, y = 0, w = W, h = H, q = 0.86) {
    const cv = new OffscreenCanvas(w, h),
      g = cv.getContext("2d"),
      im = g.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const s = (j + y) * W + i + x,
          o = (j * w + i) * 4;
        for (let c = 0; c < 3; c++) {
          const v = this.c[s * 3 + c];
          im.data[o + c] = 255 * clamp((v * (1 + v * 0.18)) / (1 + v * 0.32)) ** (1 / 2.2);
        }
        im.data[o + 3] = 255 * this.a[s];
      }
    g.putImageData(im, 0, 0);
    return webp(cv, q);
  }
}
const webp = async (canvas, quality) => {
  const b = new Uint8Array(await (await canvas.convertToBlob({ type: "image/webp", quality })).arrayBuffer());
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s);
};
const both = (a, b) => a.map((v, i) => v * b[i]);
const line = (a, r) => {
  const s = blur(a, r * S);
  return a.map((v, i) => clamp(4 * s[i] * (1 - s[i])) ** 3);
};

window.paintPad = async (plan, paths) => {
  const sheet = new Sheet(),
    [shell, inlay, keys] = plan.tones,
    light = (parseInt(shell.slice(1, 3), 16) || 0) > 120,
    body = raster(plan.body),
    skin = inflate(plan.body);
  for (const [d, x, y, lean] of paths.triggers)
    sheet.lay(raster(d, [x, y, lean]), "#1b1f2a", { edge: 9, rise: 1.5, gloss: 0.8 });
  for (const [d, x, y, lean] of paths.bumpers) {
    const m = raster(d, [x, y, lean]);
    sheet.shade(m, 0.7, 3);
    sheet.lay(m, light ? "#232834" : keys, { edge: 7, rise: 1.4, gloss: 0.8 });
  }
  sheet.shade(body, 0.8, 4);
  sheet.lay(body, shell, {
    height: skin,
    edge: 5,
    rise: 0.55,
    gloss: light ? 0.75 : 0.95,
    shine: 16,
    fade: (x, y) => 1 - 0.34 * smooth(150, 290, y) - 0.1 * smooth(120, 0, Math.min(x, 440 - x)),
  });
  if (plan.inlay) {
    const m = both(raster(plan.inlay), body);
    sheet.shade(m, 0.35, 2.5);
    sheet.lay(m, inlay, { height: skin, edge: 4, rise: -0.5, gloss: 0.8, shine: 20 });
    sheet.glow(both(line(m, 0.5), body), "#000000", 0);
    sheet.shade(both(line(m, 0.45), body), 0.75, 0.3);
  }
  if (plan.plate) {
    const m = both(raster(plan.plate), body),
      deck = !plan.split;
    sheet.shade(m, deck ? 0.6 : 0.3, 2.2);
    sheet.lay(m, deck ? "#05070c" : light ? "#d5dae6" : "#262b37", {
      height: deck ? undefined : skin,
      edge: 3,
      rise: deck ? -0.5 : 0.8,
      gloss: deck ? 0.3 : 0.55,
      shine: 12,
    });
    sheet.shade(line(m, 0.4), 0.6, 0.3);
    if (!deck) {
      const l = line(m, 0.9),
        g = l.map(
          (v, i) =>
            v *
            smooth(88, 70, ((i / W) | 0) / S) *
            smooth(12, 26, ((i / W) | 0) / S) *
            (Math.abs((i % W) / S - 220) > 66 ? 1 : 0),
        );
      for (let i = 0; i < g.length; i++) for (const c of [0, 1]) sheet.c[i * 3 + c] *= 1 - g[i] * 0.9;
      sheet.glow(g, "#1746ff", 1.5);
      sheet.glow(blur(g, 2.4 * S), "#1f5cff", 1.6);
    }
  }
  for (const d of paths.touch) {
    const m = raster(d);
    sheet.shade(m, 0.4, 2);
    sheet.lay(m, "#232833", { edge: 2.5, rise: -0.7, gloss: 0.35 });
  }
  for (const [x, y] of plan.sticks) {
    const m = raster(paths.round(x, y, plan.stick + 5));
    sheet.shade(m, 0.3, 4);
    sheet.lay(m, "#0a0c12", { edge: 6, rise: -1.4, gloss: 0.7 });
    const hole = raster(paths.round(x, y, plan.stick));
    sheet.shade(hole, 0.75, 3);
  }
  if (plan.split)
    for (const turn of [0, 90, 180, 270]) {
      const m = raster(paths.arm, [...plan.cross, turn]);
      sheet.shade(m, 0.75, 1.6, 1);
      sheet.lay(m, light ? "#a9b1c3" : keys, { edge: 5, rise: 1.15, gloss: 0.7, shine: 30 });
    }
  else {
    const well = raster(paths.round(plan.cross[0], plan.cross[1], plan.arm + 5));
    sheet.shade(well, 0.35, 3);
    sheet.lay(well, "#10131b", { edge: 6, rise: -0.9, gloss: 0.4 });
    const m = raster(paths.cross, [...plan.cross, 0]);
    sheet.shade(m, 0.8, 2.4, 1.5);
    sheet.lay(m, "#2a303d", { edge: 5, rise: 1.3, gloss: 0.85, shine: 30 });
    const dish = raster(paths.round(plan.cross[0], plan.cross[1], plan.arm * 0.26));
    sheet.lay(dish, "#232833", { edge: 4, rise: -0.8, gloss: 0.5 });
  }
  const [fx, fy] = plan.face,
    n = plan.near;
  for (const [x, y] of [
    [fx, fy - n],
    [fx + n, fy],
    [fx, fy + n],
    [fx - n, fy],
  ]) {
    const ring = raster(paths.round(x, y, plan.size + 1.4));
    sheet.shade(ring, 0.75, 1.4, 0.6);
    const m = raster(paths.round(x, y, plan.size));
    sheet.lay(m, light ? "#949db3" : keys, { edge: 8, rise: 1.1, gloss: 0.9, shine: 34 });
  }
  for (const d of paths.keys) {
    const m = raster(d);
    sheet.shade(m, 0.7, 1.3, 0.5);
    sheet.lay(m, light ? "#8d95a8" : "#454c5c", { edge: 3.5, rise: 1.1, gloss: 0.8 });
  }
  if (plan.split)
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6 - r; i++)
        sheet.shade(raster(paths.round(220 + (i - (5 - r) / 2) * 6.2, 106 + r * 6, 1.5)), 0.95, 0.2);
  return sheet.url();
};
window.paintStick = async (round) => {
  const sheet = new Sheet(),
    x = 150,
    y = 150,
    R = 110,
    out = raster(round(x, y, R));
  sheet.lay(out, "#191d27", { edge: 46, rise: 1.6, gloss: 0.85, shine: 18 });
  const ridge = out.map((_, i) => {
    const dx = (i % W) / S - x,
      dy = ((i / W) | 0) / S - y,
      r = Math.hypot(dx, dy);
    return smooth(80, 84, r) * smooth(104, 100, r) * (0.5 + 0.5 * Math.sin(Math.atan2(dy, dx) * 72));
  });
  sheet.shade(ridge, 0.6, 0.4);
  const cup = raster(round(x, y, 78));
  sheet.shade(cup, 0.35, 5);
  sheet.lay(cup, "#1d212c", { edge: 40, rise: -1.5, gloss: 0.6, shine: 14 });
  sheet.lay(line(cup, 1.6), "#3c4456", { edge: 4, rise: 1.2, gloss: 0.8, alpha: 0.8 });
  const o = Math.round(36 * S),
    n = Math.round(228 * S),
    url = await sheet.url(o, o, n, n, 0.95),
    im = await createImageBitmap(await (await fetch(`data:image/webp;base64,${url}`)).blob());
  const c = new OffscreenCanvas(200, 200);
  c.getContext("2d").drawImage(im, 0, 0, 200, 200);
  return webp(c, 0.85);
};

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = smooth(0, 1, x - i),
    b = smooth(0, 1, y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
};
const fbm = (x, y, n = 4) => {
  let v = 0,
    a = 0.5;
  for (let i = 0; i < n; i++) {
    v += a * noise(x, y);
    x *= 2.03;
    y *= 2.03;
    a *= 0.5;
  }
  return v;
};
window.paintAurora = async () => {
  const w = 1600,
    h = 900,
    c = new OffscreenCanvas(w, h),
    g = c.getContext("2d"),
    im = g.createImageData(w, h),
    sum = new Float32Array(w * h * 3);
  const curtains = [
    {
      hem: (x) => -0.1 + 0.31 * smooth(0.48, 0.9, x) - 0.1 * smooth(0.9, 1.08, x) + 0.018 * Math.sin(x * 26),
      tall: 0.17,
      from: 0.46,
      to: 1.2,
      power: 1.05,
      seed: 1,
      violet: 0,
    },
    {
      hem: (x) => -0.06 + 0.2 * smooth(0.55, 0.78, x) - 0.12 * smooth(0.8, 0.93, x) + 0.015 * Math.sin(x * 31 + 2),
      tall: 0.15,
      from: 0.5,
      to: 1.0,
      power: 0.95,
      seed: 7,
      violet: 0.75,
    },
    {
      hem: (x) => 0.06 + 0.06 * smooth(0.8, 1, x) + 0.02 * Math.sin(x * 19 + 1),
      tall: 0.12,
      from: 0.74,
      to: 1.3,
      power: 0.75,
      seed: 13,
      violet: 0.6,
    },
    { hem: (x) => 0.02 + 0.03 * Math.sin(x * 12), tall: 0.1, from: 0.34, to: 0.6, power: 0.25, seed: 21, violet: 0.8 },
  ];
  for (const { hem, tall, from, to, power, seed, violet } of curtains)
    for (let y = 0; y < h * 0.5; y++)
      for (let x = 0; x < w; x++) {
        const v = y / h,
          u = x / w - v * 0.1,
          low = hem(u) + 0.035 * (fbm(u * 11, seed, 3) - 0.5);
        const streak = fbm(u * 120, seed + v * 0.5, 3),
          fold = fbm(u * 21, seed + 3, 3),
          long = tall * (0.45 + 1.5 * fbm(u * 34, seed + 9, 3)),
          t = (low - v) / long;
        if (t < -1.2) continue;
        const rays = 0.15 + 2.2 * smooth(0.3, 0.75, fold) * (0.35 + 1.1 * smooth(0.25, 0.75, streak));
        const body = t < 0 ? Math.exp(-((t * 3.2) ** 2)) : Math.exp(-t * 1.35),
          k = body * rays * power * smooth(from, from + 0.2, u) * smooth(to, to - 0.12, u);
        const hue = smooth(0.15, 0.95, t * 0.7 + 0.8 * (fbm(u * 8, seed + 20, 2) - 0.45) + 0.12 + violet),
          i = (y * w + x) * 3;
        sum[i] += k * mix(0.012, 0.23, hue);
        sum[i + 1] += k * mix(0.4, 0.045, hue);
        sum[i + 2] += k * mix(0.36, 0.62, hue);
      }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3,
        u = x / w,
        v = y / h,
        lift = Math.exp(-(((u - 0.74) / 0.42) ** 2) - ((v - 0.1) / 0.36) ** 2),
        violet = Math.exp(-(((u - 0.1) / 0.24) ** 2) - ((v - 1) / 0.3) ** 2),
        blue = Math.exp(-(((u - 0.6) / 0.6) ** 2) - ((v - 0.95) / 0.4) ** 2);
      const star = v < 0.42 && hash(x, y * 3.1) > 0.9998 ? 0.4 * hash(y, x) * (1 - v * 2.2) : 0,
        o = (y * w + x) * 4,
        dither = (hash(x + 0.5, y) - 0.5) * 1.4;
      [
        0.0007 + 0.0014 * lift + 0.003 * violet + sum[i] + star,
        0.0033 + 0.004 * lift + 0.0004 * violet + 0.0014 * blue + sum[i + 1] + star,
        0.0135 + 0.02 * lift + 0.013 * violet + 0.011 * blue + sum[i + 2] + star,
      ].forEach((n, c) => {
        im.data[o + c] = 255 * clamp(n / (1 + n * 0.5)) ** (1 / 2.2) + dither;
      });
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return webp(c, 0.84);
};
