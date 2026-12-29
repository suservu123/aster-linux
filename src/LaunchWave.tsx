// Aster's src/components/LaunchWave.tsx. Changed in aster-linux: it runs on the clock and document of the window it is
// shown in, since plugins live in another, hidden one, and works the wave out ahead in short steps.
import { isCalm } from "./motion";
import { useLayoutEffect, useRef } from "react";

/** Lets the page draw and answer the gamepad between two steps. */
const breathe = () => new Promise((resolve) => setTimeout(resolve));

// Only the alpha and the original aspect ratio are kept. The browser shrinks the picture off the main thread.
async function readMark(logo: HTMLImageElement) {
  try {
    const win = logo.ownerDocument.defaultView!;
    const { naturalWidth: sw, naturalHeight: sh } = logo;
    const ratio = Math.min(256 / sw, 144 / sh);
    const width = Math.max(1, Math.round(sw * ratio)), height = Math.max(1, Math.round(sh * ratio));
    const small = await win.createImageBitmap(logo, { resizeWidth: width, resizeHeight: height });
    const mask = logo.ownerDocument.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const ctx = mask.getContext("2d", { willReadFrequently: true });
    if (!ctx) return undefined;
    ctx.drawImage(small, 0, 0);
    small.close();
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const alpha = new Uint8Array(width * height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[4 * i + 3];
    return { alpha, width, height, aspect: sw / sh };
  } catch {
    // A cross-origin image can still be displayed. Never fetch it again for an effect.
    return undefined;
  }
}

export type Wave = { index: Uint16Array; strength: number; width: number; height: number };

/** Works the wave out while the logo is on its way to `box`, in short steps, so that landing costs nothing. */
export async function prepareLaunchWave(logo: HTMLImageElement, box: DOMRect): Promise<Wave> {
  const { innerWidth, innerHeight } = logo.ownerDocument.defaultView!;
  const scale = Math.min(320 / innerWidth, 144 / innerHeight);
  const width = Math.max(1, Math.round(innerWidth * scale)), height = Math.max(1, Math.round(innerHeight * scale));
  const x = box.left * scale, y = box.top * scale, w = box.width * scale, h = box.height * scale;
  const mark = await readMark(logo);
  await breathe();
  const distance = new Float32Array(width * height);
  let readable = false;
  if (mark) {
    const mh = Math.min(h, w / mark.aspect), mw = mh * mark.aspect;
    distance.fill(1e6);
    for (let j = 0; j < mark.height; j++) {
      const iy = Math.floor(y + (h - mh) / 2 + (j + .5) * mh / mark.height);
      if (iy < 0 || iy >= height) continue;
      for (let i = 0; i < mark.width; i++) {
        if (mark.alpha[j * mark.width + i] <= 100) continue;
        const ix = Math.floor(x + (w - mw) / 2 + (i + .5) * mw / mark.width);
        if (ix < 0 || ix >= width) continue;
        distance[iy * width + ix] = 0;
        readable = true;
      }
    }
  }
  if (readable) {
    // Exact Euclidean distance to the nearest opaque pixel. Two 1D passes
    // through the lower envelope of parabolas keep preparation linear.
    const length = Math.max(width, height);
    const sites = new Int32Array(length), edges = new Float64Array(length + 1), row = new Float32Array(length);
    function transform(start: number, stride: number, n: number) {
      let k = 0;
      sites[0] = 0;
      edges[0] = -Infinity;
      edges[1] = Infinity;
      row[0] = distance[start];
      for (let q = 1; q < n; q++) {
        row[q] = distance[start + q * stride];
        let edge;
        for (;;) {
          const r = sites[k];
          edge = (row[q] - row[r] + q * q - r * r) / (2 * (q - r));
          if (edge > edges[k]) break;
          k--;
        }
        sites[++k] = q;
        edges[k] = edge;
        edges[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < n; q++) {
        while (edges[k + 1] < q) k++;
        const r = sites[k];
        distance[start + stride * q] = (q - r) * (q - r) + row[r];
      }
    }
    for (let j = 0; j < height; j++) transform(j * width, 1, width);
    await breathe();
    for (let i = 0; i < width; i++) transform(i, width, height);
    for (let i = 0; i < distance.length; i++) distance[i] = Math.sqrt(distance[i]);
  } else {
    // Unreadable or empty mark. Follow the long axis of its box at reduced strength.
    const dx = Math.max(0, w - h) * .4, dy = Math.max(0, h - w) * .4;
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) {
        distance[j * width + i] = Math.hypot(Math.max(0, Math.abs(i - x - w / 2) - dx),
          Math.max(0, Math.abs(j - y - h / 2) - dy));
      }
    }
  }
  // Smooth distances, not alpha, so detached lettering travels as a single wave.
  const radius = Math.max(2, Math.ceil(Math.min(w * .067, h * .46)));
  const temp = new Float32Array(distance.length);
  function soften(input: Float32Array, output: Float32Array, across: number, down: number) {
    for (let j = 0; j < down; j++) {
      const start = j * across;
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += input[start + Math.min(across - 1, Math.max(0, i))];
      for (let i = 0; i < across; i++) {
        output[i * down + j] = sum / (2 * radius + 1);
        sum += input[start + Math.min(across - 1, i + radius + 1)] - input[start + Math.max(0, i - radius)];
      }
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    await breathe();
    soften(distance, temp, width, height);
    soften(temp, distance, height, width);
  }
  const index = new Uint16Array(distance.length);
  for (let i = 0; i < distance.length; i++) {
    index[i] = Math.min(1535, Math.max(0, distance[i] - .33 * radius) * 1024 / height);
  }
  return { index, strength: readable ? 1 : .48, width, height };
}

function smooth(t: number) {
  const f = Math.max(0, Math.min(1, t));
  return f * f * (3 - 2 * f);
}

export function LaunchWave({ wave, durationMs = 1010 }: { wave: Wave; durationMs?: number }) {
  const surface = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = surface.current;
    const win = canvas?.ownerDocument.defaultView;
    if (!canvas || !win || durationMs <= 0 || isCalm(win)) return;
    const start = win.performance.now();
    const { index, strength, width, height } = wave;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = width;
    canvas.height = height;
    const frame = ctx.createImageData(width, height);
    const rgba = new Uint32Array(frame.data.buffer);
    const colors = new Uint8ClampedArray(1536 * 4), palette = new Uint32Array(colors.buffer);
    let raf = 0;
    const draw = (now: number) => {
      const t = Math.max(0, (now - start) / durationMs);
      if (t >= .87) {
        canvas.width = canvas.height = 0;
        return;
      }
      // One soft crest and its shaded trailing edge. Only the palette moves.
      const radius = .9 * (1 - (1 - t) ** 1.45);
      const span = .048 + .082 * t;
      const opacity = smooth(t / .105) * (1 - smooth((t - .12) / .75)) * strength;
      for (let i = 0; i < palette.length; i++) {
        const d = i / 1024 - radius;
        const light = 35 * Math.exp(-((d / span) ** 2)) - 21 * Math.exp(-(((d + .084) / (span * 1.39)) ** 2));
        colors[4 * i] = light > 0 ? 255 : 0;
        colors[4 * i + 1] = light > 0 ? 246 : 0;
        colors[4 * i + 2] = light > 0 ? 243 : 0;
        colors[4 * i + 3] = Math.abs(light) * opacity;
      }
      for (let i = 0; i < rgba.length; i++) rgba[i] = palette[index[i]];
      ctx.putImageData(frame, 0, 0);
      raf = win.requestAnimationFrame(draw);
    };
    raf = win.requestAnimationFrame(draw);
    // It was worked out for one window; in another it would be stretched.
    const hide = () => { canvas.style.display = "none"; };
    win.addEventListener("resize", hide);
    return () => {
      win.removeEventListener("resize", hide);
      win.cancelAnimationFrame(raf);
      canvas.width = canvas.height = 0;
    };
  }, [wave, durationMs]);
  return <canvas aria-hidden="true" ref={surface} className="launch-wave"
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }} />;
}
