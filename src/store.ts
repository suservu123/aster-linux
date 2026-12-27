import { fetchNoCors } from "@decky/api";
import { locale } from "./i18n";
import type { Game } from "./steam";
import { cleanName, parseStore, parseYouTube, pickArticle, pickStoreId, stillsOf, type Media, type StoreInfo } from "./storeInfo";

export type SteamWindow = Window & typeof globalThis;

/** Steam's window normally reaches the store and its CDN itself; Decky's proxy is the way round when it cannot. */
export async function get(win: SteamWindow, url: string, signal?: AbortSignal): Promise<Response> {
  const response = await win.fetch(url, { signal }).catch(() => {
    signal?.throwIfAborted();
    return fetchNoCors(url);
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

async function fromSteam(win: SteamWindow, game: Game): Promise<StoreInfo | null> {
  const store = "https://store.steampowered.com/api";
  const id = game.shortcut
    ? pickStoreId(await (await get(win, `${store}/storesearch/?cc=us&l=english&term=${encodeURIComponent(cleanName(game.name))}`)).json(), game.name)
    : game.id;
  if (!id) return null;
  const language = locale.startsWith("vi") ? "vietnamese" : "english";
  return parseStore(await (await get(win, `${store}/appdetails?appids=${id}&l=${language}`)).json(), id);
}

async function fromWikipedia(win: SteamWindow, game: Game) {
  const query = new URLSearchParams({
    action: "query", format: "json", origin: "*", generator: "search", gsrlimit: "5", gsrsearch: `${cleanName(game.name)} video game`,
    prop: "extracts|description", exintro: "1", explaintext: "1", exsentences: "4", exlimit: "5",
  });
  return pickArticle(await (await get(win, `https://en.wikipedia.org/w/api.php?${query}`)).json(), game.name);
}

async function find(win: SteamWindow, game: Game, youtube: boolean): Promise<StoreInfo | null> {
  // The store may be blocked where YouTube is not.
  const info = await fromSteam(win, game).catch((error) => {
    if (!youtube) throw error;
    return null;
  });
  if (info?.trailers.length || !youtube) return info;
  const search = `https://www.youtube.com/results?hl=en&search_query=${encodeURIComponent(`${cleanName(game.name)} official game trailer`)}`;
  // YouTube's pages may not be read by another site's, so this one goes through Decky at once.
  const [trailers, article] = await Promise.all([
    fetchNoCors(search).then((page) => page.text()).then((page) => parseYouTube(page, game.name)).catch((): Media[] => []),
    info?.about ? null : fromWikipedia(win, game).catch(() => null),
  ]);
  if (!trailers.length && !article) return info;
  return {
    features: [], genres: [], ...info, about: info?.about || article?.about || "", facts: info?.facts ?? (article ? [article.kind, "Wikipedia"] : []),
    trailers, media: [...trailers.slice(0, 3), ...(info?.media.length ? info.media : stillsOf(trailers.slice(0, 3))), ...trailers.slice(3, 5)],
  };
}

const KEPT = 30;
const known = new Map<string, Promise<StoreInfo | null>>();

/** What is known about a game and its trailers, asked once; null when nothing is. */
export function loadInfo(win: SteamWindow, game: Game, youtube: boolean): Promise<StoreInfo | null> {
  const key = `${game.id} ${youtube}`;
  let info = known.get(key);
  if (!info) {
    info = find(win, game, youtube);
    info.catch(() => known.delete(key));
    known.set(key, info);
    if (known.size > KEPT) known.delete(known.keys().next().value!);
  }
  return info;
}
