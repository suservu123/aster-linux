// The leading colours of a game's cover, for the eyelid.

const BINS = 18;

/** Up to three colours far enough apart, strongest first, brightened to show on a dark picture; none for a grey cover. */
export function leadingColours(pixels: ArrayLike<number>): string[] {
  const bins = Array.from({ length: BINS }, () => ({ weight: 0, x: 0, y: 0, s: 0, l: 0 }));
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), spread = max - min;
    if (spread < 0.12 || pixels[i + 3] < 128) continue;
    const hue = ((max === r ? (g - b) / spread : max === g ? 2 + (b - r) / spread : 4 + (r - g) / spread) + 6) % 6 / 6;
    const l = (max + min) / 2, bin = bins[Math.floor(hue * BINS) % BINS];
    bin.weight += spread;
    // Hues are averaged as directions: red lies on both ends of the scale.
    bin.x += spread * Math.cos(hue * 2 * Math.PI);
    bin.y += spread * Math.sin(hue * 2 * Math.PI);
    bin.s += spread * (spread / (1 - Math.abs(2 * l - 1)));
    bin.l += spread * l;
  }
  const all = bins.reduce((sum, { weight }) => sum + weight, 0);
  if (all < pixels.length / 4 * 0.02) return [];
  const chosen: number[] = [];
  for (const { i, weight } of bins.map(({ weight }, i) => ({ i, weight })).sort((a, b) => b.weight - a.weight)) {
    const apart = chosen.every((other) => Math.min(Math.abs(i - other), BINS - Math.abs(i - other)) > 2);
    if (weight > all * 0.04 && apart && chosen.length < 3) chosen.push(i);
  }
  return chosen.map((i) => {
    const { weight, x, y, s, l } = bins[i];
    const hue = Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
    return `hsl(${hue} ${Math.round(Math.max(60, Math.min(95, s / weight * 100)))}% ${Math.round(Math.max(58, Math.min(72, l / weight * 100)))}%)`;
  });
}

/** A closed round for the lid: always from white, or it would be one with the pupil, which has the first colour. Mixed by hue, so that two never meet in a muddy grey. */
export function colourLoop(colours: string[]): string[] {
  const stops = colours.length === 1 ? ["#fff", `color-mix(in oklch, ${colours[0]}, white 70%)`] : colours.length ? ["#fff", ...colours.slice(1)] : [];
  return stops.length ? [...stops.flatMap((from, i) => {
    const to = stops[(i + 1) % stops.length];
    return [from, ...[25, 50, 75].map((part) => `color-mix(in oklch, ${from}, ${to} ${part}%)`)];
  }), stops[0]] : [];
}

type Get = (win: Window & typeof globalThis, url: string) => Promise<Response>;
const known = new Map<number, Promise<string[]>>();

/** Read once per game from the first cover that loads. */
export function gameColours(win: Window & typeof globalThis, { id, covers }: { id: number; covers: string[] }, get: Get): Promise<string[]> {
  const read = async () => {
    for (const url of covers) {
      try {
        const [width, height] = [32, 48];
        const picture = await win.createImageBitmap(await (await get(win, url)).blob(), { resizeWidth: width, resizeHeight: height });
        const canvas = win.document.createElement("canvas");
        [canvas.width, canvas.height] = [width, height];
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(picture, 0, 0);
        picture.close();
        return leadingColours(ctx.getImageData(0, 0, width, height).data);
      } catch {
        // The next cover may be readable; without any, the lid stays white.
      }
    }
    return [];
  };
  if (!known.has(id)) known.set(id, read());
  return known.get(id)!;
}
