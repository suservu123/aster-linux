import { note } from "./log.ts";
import { fetchNoCors } from "@decky/api";
import { locale } from "./i18n";
import type { Game } from "./steam";
import { cleanName, parseStore, parseIgn, parseSongs, parseYouTube, persist, pickArticle, pickIgnGame, pickStoreId, stillsOf, type Media, type StoreInfo } from "./storeInfo";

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
  const ask = async (country = "") => parseStore(await (await get(win, `${store}/appdetails?appids=${id}&l=${language}${country}`)).json(), id);
  // A game not sold where the player lives does not exist for the store there, even when they own it.
  return await ask() ?? await ask("&cc=us");
}

async function fromWikipedia(win: SteamWindow, game: Game) {
  const query = new URLSearchParams({
    action: "query", format: "json", origin: "*", generator: "search", gsrlimit: "5", gsrsearch: `${cleanName(game.name)} video game`,
    prop: "extracts|description", exintro: "1", explaintext: "1", exsentences: "4", exlimit: "5",
  });
  return pickArticle(await (await get(win, `https://en.wikipedia.org/w/api.php?${query}`)).json(), game.name);
}

async function searchYouTube(game: Game, what: string): Promise<string> {
  // YouTube's pages may not be read by another site's, so this one goes through Decky at once.
  const response = await fetchNoCors(`https://www.youtube.com/results?hl=en&search_query=${encodeURIComponent(`${cleanName(game.name)} ${what}`)}`);
  const page = await response.text();
  // A page that asks for consent or says "too many requests" is no answer about the game.
  if (!response.ok || !page.includes('"videoRenderer"')) throw new Error(`YouTube gave no results (${response.status})`);
  return page;
}

async function askIgn(query: string, variables: object): Promise<any> {
  const response = await fetchNoCors("https://mollusk.apis.ign.com/graphql", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
  if (!response.ok) throw new Error(`IGN gave no results (${response.status})`);
  return response.json();
}
/** The way to IGN's trailers is Decky Metadata's, by beallio. */
async function fromIgn(game: Game): Promise<Media[]> {
  const slug = pickIgnGame(await askIgn(`query($name:String!){searchObjectsByName(name:$name,count:5,type:Game){edges{node{slug metadata{names{name short alt}}}}}}`, { name: cleanName(game.name) }), game.name);
  const found = slug ? parseIgn(await askIgn(`query($slug:String!){objectSelectByTypeAndSlug(type:Game,slug:$slug,state:Published){contentFeed(filter:Trailers,count:24){feedItems{... on ModernVideo{content{title feedImage{url} primaryObject{slug}} assets{url height}}}}}}`, { slug }), slug, game.name) : [];
  note(`${game.name}: ${found.length} trailers on IGN`);
  return found;
}

async function fromYouTube(game: Game): Promise<Media[]> {
  const found = parseYouTube(await searchYouTube(game, "official game trailer"), game.name);
  note(`${game.name}: ${found.length} trailers on YouTube`);
  return found;
}

const songs = new Map<number, string[]>();
/** YouTube's videos of a game's music. */
export async function findSongs(game: Game): Promise<string[]> {
  if (!songs.has(game.id)) songs.set(game.id, parseSongs(await searchYouTube(game, "main theme music"), game.name));
  note(`${game.name}: ${songs.get(game.id)!.length} songs on YouTube`);
  return songs.get(game.id)!;
}

/** `missed` is called when YouTube never answered: what is returned is then not the last word. */
async function find(win: SteamWindow, game: Game, youtube: boolean, missed: () => void): Promise<StoreInfo | null> {
  // The store may be blocked where YouTube is not.
  const info = await fromSteam(win, game).catch((error) => {
    if (!youtube) throw error;
    return null;
  });
  if (!game.shortcut) note(`${game.name}: ${info ? `${info.trailers.length} trailers` : "nothing"} in the Steam store`);
  if (info?.trailers.length || !youtube) return info;
  const [trailers, article] = await Promise.all([
    // A file plays without YouTube's own signs, and can be sharpened.
    fromIgn(game).catch((error): Media[] => {
      note("no answer from IGN", error);
      return [];
    }).then((found) => found.length ? found : fromYouTube(game)).catch((error): Media[] => {
      note("no trailer search", error);
      missed();
      return [];
    }),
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

/** When Steam starts the network may not be up yet. */
export const RETRY_MS = [3000, 6000, 12000, 24000];
/** Whether the last answer about a game is final; otherwise asking again may bring its trailers. */
export const isKnown = (game: Game, youtube: boolean) => known.has(`${game.id} ${youtube}`);
/** The trailers alone, asked for again while they may still come. */
export const loadTrailers = (win: SteamWindow, game: Game, youtube: boolean, signal: AbortSignal) => persist(async () => {
  if (signal.aborted) return [];
  const trailers = (await loadInfo(win, game, youtube))?.trailers ?? [];
  if (!trailers.length && !isKnown(game, youtube)) throw new Error(`no answer about ${game.name}`);
  return trailers;
}, RETRY_MS);

/** What is known about a game and its trailers, asked once; null when nothing is. */
export function loadInfo(win: SteamWindow, game: Game, youtube: boolean): Promise<StoreInfo | null> {
  const key = `${game.id} ${youtube}`;
  let info = known.get(key);
  if (!info) {
    // A failure is forgotten, so that the next visit asks again.
    const forget = () => void known.delete(key);
    info = find(win, game, youtube, forget);
    info.catch(forget);
    known.set(key, info);
    if (known.size > KEPT) known.delete(known.keys().next().value!);
  }
  return info;
}
