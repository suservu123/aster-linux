import { pickDashUrl } from "./trailers.ts";

/** A picture, or a trailer: `dash` from Steam, `youtube` a video id. */
export interface Media { title: string; thumb: string; full?: string; dash?: string; youtube?: string }
export interface StoreInfo {
  /** Plain text that may hold HTML entities. */
  about: string;
  facts: string[];
  features: string[];
  genres: string[];
  media: Media[];
  /** Played one after the other behind the game. */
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
  }).sort((a, b) => Number(b.dash === main) - Number(a.dash === main)).slice(0, 5);
  const shots = list(data.screenshots).flatMap((shot) => (shot?.path_full ? [{ title: "", thumb: shot.path_thumbnail ?? shot.path_full, full: shot.path_full }] : []));
  return {
    about: data.short_description ?? "",
    facts: [data.developers?.[0], data.publishers?.[0], data.release_date?.date].filter((fact, i, all) => fact && all.indexOf(fact) === i),
    features: names(data.categories).slice(0, 5),
    genres: names(data.genres).slice(0, 3),
    media: [...trailers.slice(0, 2), ...shots.slice(0, 10), ...trailers.slice(2)],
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

/** Up to three short videos called a trailer, and of this game, from a YouTube results page. */
export function parseYouTube(html: string, name: string): Media[] {
  const wanted = words(cleanName(name));
  return html.split('"videoRenderer":{"videoId":"').slice(1).flatMap((part) => {
    const id = /^[\w-]{11}(?=")/.exec(part)?.[0];
    const raw = /"title":\{"runs":\[\{"text":("(?:[^"\\]|\\.)*")/.exec(part)?.[1];
    const length = /"lengthText":\{.{0,160}?"simpleText":"([\d:]+)"/.exec(part)?.[1];
    if (!id || !raw || !length) return [];
    const title: string = JSON.parse(raw);
    const said = new Set(words(title));
    const [seconds = 0, minutes = 0, hours = 0] = length.split(":").reverse().map(Number);
    const fits = said.has("trailer") && wanted.filter((word) => said.has(word)).length * 2 > wanted.length;
    return fits && hours * 3600 + minutes * 60 + seconds <= 600 ? [{ title, thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, youtube: id }] : [];
  }).slice(0, 3);
}
