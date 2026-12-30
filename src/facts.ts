// What was learned about each game, kept so that it is there without a network.
import type { StoreInfo } from "./storeInfo.ts";

/** `ign`: the genres are IGN's, which need no asking again. */
export type Facts = Pick<StoreInfo, "about" | "facts" | "features" | "genres"> & { ign: boolean };
type Entry = Facts & { name: string; locale: string };

const KEY = "aster-game-facts";
/** Some 200 kB, of the 5 MB that all of Steam's interface shares. */
const MOST = 300;
let kept: Map<number, Entry> | undefined;

function read(): Map<number, Entry> {
  if (!kept) {
    try { kept = new Map(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { kept = new Map(); }
  }
  return kept;
}

/** A shortcut that was given another name is another game, and names of genres are in one language. */
export function recall(game: { id: number; name: string }, locale: string): Facts | undefined {
  const entry = read().get(game.id);
  return entry?.name === game.name && entry.locale === locale && Array.isArray(entry.genres) ? entry : undefined;
}

export function remember(game: { id: number; name: string }, locale: string, { about, facts, features, genres, ign }: Facts) {
  const all = read(), entry: Entry = { name: game.name, locale, about, facts, features, genres, ign };
  if (JSON.stringify(all.get(game.id)) === JSON.stringify(entry)) return;
  all.delete(game.id);
  all.set(game.id, entry);
  while (all.size > MOST) all.delete(all.keys().next().value!);
  try { localStorage.setItem(KEY, JSON.stringify([...all])); } catch { /* learned again next time */ }
}
