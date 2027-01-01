// Remembers genres and facts per game between restarts.
//
// Uses: ./storeInfo.ts
// Used by: ../core/store.ts

import type { StoreInfo } from "./storeInfo.ts";

export type Facts = Pick<StoreInfo, "about" | "facts" | "features" | "genres"> & { ign: boolean };
type Entry = Facts & { name: string; locale: string };

const KEY = "aster-game-facts";
const MOST = 300;
let kept: Map<number, Entry> | undefined;

function read(): Map<number, Entry> {
  if (!kept) {
    try {
      kept = new Map(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {
      kept = new Map();
    }
  }
  return kept;
}

export function recall(game: { id: number; name: string }, locale: string): Facts | undefined {
  const entry = read().get(game.id);
  return entry?.name === game.name && entry.locale.split("-")[0] === locale.split("-")[0] && Array.isArray(entry.genres)
    ? entry
    : undefined;
}

export function remember(
  game: { id: number; name: string },
  locale: string,
  { about, facts, features, genres, ign }: Facts,
) {
  const all = read(),
    entry: Entry = { name: game.name, locale, about, facts, features, genres, ign };
  if (JSON.stringify(all.get(game.id)) === JSON.stringify(entry)) return;
  all.delete(game.id);
  all.set(game.id, entry);
  while (all.size > MOST) all.delete(all.keys().next().value!);
  try {
    localStorage.setItem(KEY, JSON.stringify([...all]));
  } catch {}
}
