// Which clip of a trailer to play.
//
// Used by: ../steam/storeInfo.ts, ./player/earlyTrailer.ts, ./player/file.ts, ./player/playIn.ts

export interface ClipPlan {
  mime: string;
  init: string;
  chunks: string[];
  seconds: number;
}

const isSteamCdn = (url: string) => {
  const match = /^https:\/\/([^/@]+)\//.exec(url);
  return !!match && match[1].endsWith(".steamstatic.com");
};

export function pickDashUrl(body: any, appId: string): string | null {
  const movies = body?.[appId]?.data?.movies;
  if (!Array.isArray(movies)) return null;
  for (const movie of movies) {
    const url = movie?.dash_h264;
    if (typeof url === "string" && isSteamCdn(url) && url.includes(".mpd")) return url;
  }
  return null;
}

export function deal<T>(items: T[], seen: Set<T>, random = Math.random): T[] {
  if (items.every((item) => seen.has(item))) {
    const last = [...seen].filter((item) => items.includes(item)).pop();
    items.forEach((item) => item !== last && seen.delete(item));
  }
  return items
    .map((item) => ({ item, at: random() + (seen.has(item) ? 1 : 0) }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);
}

export function parseDuration(value: string | undefined): number {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(value ?? "");
  if (!match) return 0;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

const attr = (source: string, name: string) => new RegExp("(?:^|\\s)" + name + '="([^"]*)"').exec(source)?.[1];

export async function patiently<T>(
  ask: (signal: AbortSignal) => Promise<T>,
  signal: AbortSignal,
  waits = [500, 1500, 4000],
  limit = 20_000,
): Promise<T> {
  for (let round = 0; ; round++) {
    const one = new AbortController(),
      stop = () => one.abort(signal.reason);
    signal.addEventListener("abort", stop, { once: true });
    const timer = setTimeout(() => one.abort(new Error("too slow")), limit);
    try {
      return await ask(one.signal);
    } catch (error) {
      signal.throwIfAborted();
      if (round >= waits.length || /^4\d\d /.test((error as Error)?.message ?? "")) throw error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
    }
    await new Promise((done) => setTimeout(done, waits[round]));
    signal.throwIfAborted();
  }
}

export function planClip(
  mpdUrl: string,
  mpd: string,
  maxSeconds: number,
  kind: "video" | "audio" = "video",
  tallest = Infinity,
): ClipPlan | null {
  if (!isSteamCdn(mpdUrl)) return null;
  const set = new RegExp(`<AdaptationSet\\b[^>]*contentType="${kind}"[^>]*>([\\s\\S]*?)</AdaptationSet>`).exec(
    mpd,
  )?.[1];
  const reps = [...(set ?? "").matchAll(/<Representation\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/Representation>/g)];
  const tall = (one: RegExpMatchArray) => Number(attr(one[0].slice(0, one[0].indexOf(">")), "height") ?? 0);
  const rep = tallest === Infinity ? reps[0] : (reps.find((one) => tall(one) <= tallest) ?? reps[reps.length - 1]);
  const template = rep && /<SegmentTemplate\b[^>]*>/.exec(rep[2])?.[0];
  if (!rep || !template) return null;
  const initPattern = attr(template, "initialization");
  const mediaPattern = attr(template, "media");
  const timescale = Number(attr(template, "timescale") ?? 1);
  const segmentSeconds = Number(attr(template, "duration") ?? 0) / timescale;
  const start = Number(attr(template, "startNumber") ?? 1);
  const total = parseDuration(attr(mpd, "mediaPresentationDuration"));
  if (!initPattern || !mediaPattern || !(segmentSeconds > 0) || !(total > 0)) return null;
  const count = Math.max(1, Math.ceil(Math.min(total, maxSeconds) / segmentSeconds));
  const base = mpdUrl.split("?")[0].replace(/[^/]*$/, "");
  const fill = (pattern: string, number?: number) =>
    base +
    pattern
      .replace(/\$RepresentationID\$/g, rep[1])
      .replace(/\$Number(?:%0(\d+)d)?\$/g, (_all, width) => String(number ?? 0).padStart(Number(width ?? 0), "0"));
  const codecs =
    attr(rep[0].slice(0, rep[0].indexOf(">")), "codecs") ?? (kind === "video" ? "avc1.640028" : "mp4a.40.2");
  return {
    mime: `${kind}/mp4; codecs="${codecs}"`,
    init: fill(initPattern),
    chunks: Array.from({ length: count }, (_unused, index) => fill(mediaPattern, start + index)),
    seconds: Math.min(total, count * segmentSeconds),
  };
}
