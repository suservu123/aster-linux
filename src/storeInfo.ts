import { pickDashUrl } from "./trailers.ts";

export interface Media { title: string; thumb: string; full?: string; dash?: string }
export interface StoreInfo {
  /** Plain text that may hold HTML entities. */
  about: string;
  facts: string[];
  features: string[];
  genres: string[];
  media: Media[];
  trailer: string | null;
}

const names = (list: any): string[] => (Array.isArray(list) ? list.map((item) => item?.description).filter(Boolean) : []);
const list = (value: any): any[] => (Array.isArray(value) ? value : []);

export function parseStore(body: any, id: number): StoreInfo | null {
  const data = body?.[id]?.data;
  if (!data || Array.isArray(data)) return null;
  const dashOf = (movie: any) => pickDashUrl({ [id]: { data: { movies: [movie] } } }, String(id));
  const movies = list(data.movies).flatMap((movie) => {
    const dash = dashOf(movie);
    return dash && movie.thumbnail ? [{ title: movie.name ?? "", thumb: movie.thumbnail, dash }] : [];
  });
  const shots = list(data.screenshots).flatMap((shot) => (shot?.path_full ? [{ title: "", thumb: shot.path_thumbnail ?? shot.path_full, full: shot.path_full }] : []));
  return {
    about: data.short_description ?? "",
    facts: [data.developers?.[0], data.publishers?.[0], data.release_date?.date].filter((fact, i, all) => fact && all.indexOf(fact) === i),
    features: names(data.categories).slice(0, 5),
    genres: names(data.genres).slice(0, 3),
    // One trailer first, as in Aster, then pictures and the other trailers.
    media: [...movies.slice(0, 2), ...shots.slice(0, 10), ...movies.slice(2, 5)],
    trailer: pickDashUrl(body, String(id)),
  };
}
