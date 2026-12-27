import { fetchNoCors } from "@decky/api";
import { locale } from "./i18n";
import { parseStore, type StoreInfo } from "./storeInfo";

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

const KEPT = 30;
const known = new Map<number, Promise<StoreInfo | null>>();

/** What the store says about a game, asked once; null when it has no page there. */
export function loadStore(win: SteamWindow, id: number): Promise<StoreInfo | null> {
  let info = known.get(id);
  if (!info) {
    const language = locale.startsWith("vi") ? "vietnamese" : "english";
    info = get(win, `https://store.steampowered.com/api/appdetails?appids=${id}&l=${language}`)
      .then(async (response) => parseStore(await response.json(), id));
    info.catch(() => known.delete(id));
    known.set(id, info);
    if (known.size > KEPT) known.delete(known.keys().next().value!);
  }
  return info;
}
