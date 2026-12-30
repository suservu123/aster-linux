import { IGN_GENRES, SIGNS_ALONE } from "./genres.ts";
import { pickDashUrl } from "./trailers.ts";

export interface VideoFile { url: string; height: number }
/** A picture, or a trailer: `dash` from Steam, `files` one video in several sizes, `youtube` a video id. */
export interface Media { title: string; thumb: string; full?: string; dash?: string; files?: VideoFile[]; youtube?: string }
export interface StoreInfo {
  /** Plain text that may hold HTML entities. */
  about: string;
  facts: string[];
  features: string[];
  genres: { id: string; name: string }[];
  media: Media[];
  /** All of them, played in a random order behind the game. */
  trailers: Media[];
}

const names = (list: any): string[] => (Array.isArray(list) ? list.map((item) => item?.description).filter(Boolean) : []);
const list = (value: any): any[] => (Array.isArray(value) ? value : []);

export function parseStore(body: any, id: number): StoreInfo | null {
  const data = body?.[id]?.data;
  if (!data || Array.isArray(data)) return null;
  const dashOf = (movie: any) => pickDashUrl({ [id]: { data: { movies: [movie] } } }, String(id));
  // The one Steam puts first may be a clip; pickDashUrl knows which is the main trailer.
  const main = pickDashUrl(body, String(id));
  const trailers: Media[] = list(data.movies).flatMap((movie) => {
    const dash = dashOf(movie);
    return dash ? [{ title: movie.name ?? "", thumb: movie.thumbnail ?? "", dash }] : [];
  }).sort((a, b) => Number(b.dash === main) - Number(a.dash === main));
  const shots = list(data.screenshots).flatMap((shot) => (shot?.path_full ? [{ title: "", thumb: shot.path_thumbnail ?? shot.path_full, full: shot.path_full }] : []));
  return {
    about: data.short_description ?? "",
    facts: [data.developers?.[0], data.publishers?.[0], data.release_date?.date].filter((fact, i, all) => fact && all.indexOf(fact) === i),
    features: names(data.categories).slice(0, 5),
    genres: list(data.genres).flatMap((genre) => (genre?.description ? [{ id: String(genre.id), name: genre.description }] : [])).slice(0, 3),
    media: [...trailers.slice(0, 2), ...shots.slice(0, 10), ...trailers.slice(2, 5)],
    trailers,
  };
}

/** Emulator shortcuts are often named after a file: "Zelda [v1.2] (USA).nsp". */
export const cleanName = (name: string) => name.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/[™®©_]/g, " ").replace(/\s+/g, " ").trim();
const words = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);

/** The store's id for a game added by hand, only when the name is the same. */
export function pickStoreId(body: any, name: string): number | null {
  const wanted = words(cleanName(name)).join(" ");
  return list(body?.items).find((item) => item?.type === "app" && words(cleanName(item.name ?? "")).join(" ") === wanted)?.id ?? null;
}

/** Tries again after each wait; the last failure is the caller's. */
export async function persist<T>(run: () => Promise<T>, waits: number[]): Promise<T> {
  for (const wait of waits) {
    try {
      return await run();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  return run();
}

const same = (a: string[], b: string[]) => new Set(a).size === new Set(b).size && a.every((word) => b.includes(word));

/** The article about this very game, from a Wikipedia search. */
export function pickArticle(body: any, name: string): { about: string; kind: string } | null {
  const wanted = words(cleanName(name));
  const pages = Object.values<any>(body?.query?.pages ?? {}).sort((a, b) => a.index - b.index);
  const page = pages.find(({ title, description, extract }) => {
    const said = words((title ?? "").replace(/\([^)]*\)/g, ""));
    // "Bloodborne" must not be answered with "Bloodborne PSX", nor a game with its whole series.
    return extract && /\bvideo game\b/i.test(description ?? "") && !/series|character/i.test(description) && same(said, wanted);
  });
  return page ? { about: page.extract.trim(), kind: page.description } : null;
}

/** YouTube keeps three pictures out of every video. */
export const stillsOf = (trailers: Media[]): Media[] => trailers.flatMap(({ youtube, files, thumb }) =>
  files && thumb ? [{ title: "", thumb, full: thumb }] : (youtube ? [1, 2, 3].map((n) => ({ title: "", thumb: `https://i.ytimg.com/vi/${youtube}/mq${n}.jpg`, full: `https://i.ytimg.com/vi/${youtube}/maxres${n}.jpg` })) : []));

interface Video { id: string; title: string; seconds: number }
/** Every video of a YouTube results page. */
const videosIn = (html: string): Video[] => html.split('"videoRenderer":{"videoId":"').slice(1).flatMap((part) => {
  const id = /^[\w-]{11}(?=")/.exec(part)?.[0];
  const raw = /"title":\{"runs":\[\{"text":("(?:[^"\\]|\\.)*")/.exec(part)?.[1];
  const length = /"lengthText":\{.{0,160}?"simpleText":"([\d:]+)"/.exec(part)?.[1];
  if (!id || !raw || !length) return [];
  return [{ id, title: JSON.parse(raw), seconds: length.split(":").reduce((sum, part) => sum * 60 + Number(part), 0) }];
});

/** The music of this game from a YouTube results page, its main theme first: up to five videos, none a cover, a concert or hours long. */
export function parseSongs(html: string, name: string): string[] {
  const wanted = words(cleanName(name));
  const has = (said: string[], ...any: string[]) => any.some((word) => said.includes(word));
  return videosIn(html).flatMap(({ id, title, seconds }) => {
    const said = words(title);
    if (seconds < 45 || seconds > 900 || !wanted.every((word) => said.includes(word)) || !has(said, "ost", "theme", "soundtrack", "music")) return [];
    if (has(said, "trailer", "cover", "remix", "reaction", "piano", "guitar", "live", "epic", "lofi", "tutorial", "scenes", "boss", "battle", "mod")) return [];
    return [{ id, rank: has(said, "main", "title", "menu") && has(said, "theme", "music") ? 0 : 1 }];
  }).sort((a, b) => a.rank - b.rank).slice(0, 5).map(({ id }) => id);
}

/** The name IGN has for this very game in its addresses. */
export function pickIgnGame(body: any, name: string): string | null {
  const wanted = words(cleanName(name)).join(" ");
  return list(body?.data?.searchObjectsByName?.edges).map((edge) => edge?.node).find((game) => {
    const { name, short, alt } = game?.metadata?.names ?? {};
    return typeof game?.slug === "string" && [name, short, ...list(alt)].some((one) => typeof one === "string" && words(cleanName(one)).join(" ") === wanted);
  })?.slug ?? null;
}

const NOT_THE_GAME = ["plus", "dlc", "expansion", "edition", "pass", "pack", "update", "patch", "amiibo", "dualsense", "controller", "movie", "commercial", "accolades"];
/** Up to eight trailers of this game and nothing sold beside it. */
export function parseIgn(body: any, slug: string, name: string): Media[] {
  const wanted = words(cleanName(name));
  return list(body?.data?.objectSelectByTypeAndSlug?.contentFeed?.feedItems).flatMap((item) => {
    const { title, feedImage, primaryObject } = item?.content ?? {};
    if (typeof title !== "string" || primaryObject?.slug !== slug) return [];
    const said = words(title), rest = said.slice(wanted.length);
    if (!wanted.every((word, i) => said[i] === word) || !rest.includes("trailer") || rest.some((word) => NOT_THE_GAME.includes(word))) return [];
    const files = list(item.assets).filter(({ url, height }) => /^https:\/\/[a-z0-9-]+\.ign\.com\/[^#]+\.mp4(\?|$)/.test(url) && height >= 360).map(({ url, height }): VideoFile => ({ url, height }));
    return files.length ? [{ title, thumb: feedImage?.url ?? "", files }] : [];
  }).slice(0, 8);
}

/** What IGN knows of a game: genres, who made it, who sold it, the year it came out, and what it is about. */
export function parseIgnFacts(body: any, vietnamese = false): Pick<StoreInfo, "genres" | "facts" | "about"> {
  const game = body?.data?.objectSelectByTypeAndSlug, named = (value: any) => list(value).map((one) => one?.name?.trim?.()).find(Boolean);
  const year = list(game?.objectRegions).flatMap((region) => list(region?.releases)).map((one) => /^\d{4}/.exec(one?.date)?.[0]).filter(Boolean).sort()[0];
  const about = game?.metadata?.descriptions?.short;
  return {
    genres: list(game?.genres).flatMap((one): StoreInfo["genres"] => {
      if (typeof one?.name !== "string" || !one.name) return [];
      const [id, ours] = IGN_GENRES[one.slug] ?? [String(one.slug), one.name];
      return [{ id, name: vietnamese ? ours : one.name }];
    }).sort((a, b) => Number(SIGNS_ALONE.includes(a.id)) - Number(SIGNS_ALONE.includes(b.id))).slice(0, 3),
    facts: [named(game?.producers), named(game?.publishers), year].filter((fact, i, all): fact is string => !!fact && all.indexOf(fact) === i),
    about: typeof about === "string" ? about.replace(/\s+/g, " ").trim() : "",
  };
}

/** The largest that is not taller than wanted, or the smallest there is. */
export const pickFile = (files: VideoFile[], tallest: number): string =>
  [...files].sort((a, b) => (Number(a.height > tallest) - Number(b.height > tallest)) || (a.height > tallest ? a.height - b.height : b.height - a.height))[0].url;

/** Up to eight short videos called a trailer, and of this game, from a YouTube results page. */
export function parseYouTube(html: string, name: string): Media[] {
  const wanted = words(cleanName(name));
  const found = videosIn(html).flatMap(({ id, title, seconds }) => {
    const said = new Set(words(title));
    const fits = said.has("trailer") && wanted.filter((word) => said.has(word)).length * 2 > wanted.length;
    return fits && seconds <= 600 ? [{ whole: wanted.every((word) => said.has(word)), title, thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, youtube: id }] : [];
  });
  // Half a name may be another game of the series: only when nothing carries all of it.
  const whole = found.filter((one) => one.whole);
  return (whole.length ? whole : found.slice(0, 3))
    .filter((one, i, all) => all.findIndex(({ title }) => same(words(title), words(one.title))) === i)
    .slice(0, 8).map(({ whole: _, ...media }) => media);
}
