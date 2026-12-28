import type { Game } from "./steam";

export const COLUMNS = 8;
export type TabId = "installed" | "favorites" | "downloadable" | "steam" | "local";
export interface Tab { id: TabId; games: Game[] }
/** Where the player is in each tab, and in what a search found. */
export type Places = Partial<Record<TabId | "search", number>>;

export const SORTS = ["recent", "mostPlayed", "name"] as const;
export type Sort = (typeof SORTS)[number];

/** Without accents or capitals, so that "pokemon" finds "Pokémon". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Games with every typed word in their name; those that begin with what was typed come first. */
export function findGames(games: Game[], query: string): Game[] {
  const typed = plain(query).trim(), words = typed.split(/\s+/);
  const found = games.filter((game) => words.every((word) => plain(game.name).includes(word)));
  const first = (game: Game) => +plain(game.name).startsWith(typed);
  return found.sort((a, b) => first(b) - first(a));
}

/** Games never played come last, by name. */
export function sortGames(games: Game[], sort: Sort): Game[] {
  const by = { recent: (game: Game) => game.lastPlayed, mostPlayed: (game: Game) => game.minutes, name: () => 0 }[sort];
  return [...games].sort((a, b) => by(b) - by(a) || a.name.localeCompare(b.name));
}

/** Aster's Library tabs, from sorted games; empty tabs are left out. */
export function libraryTabs(sorted: Game[], favorites: Set<number>): Tab[] {
  const tabs: Tab[] = [
    { id: "installed", games: sorted.filter((game) => game.installed) },
    { id: "favorites", games: sorted.filter((game) => favorites.has(game.id)) },
    { id: "downloadable", games: sorted.filter((game) => !game.installed && !game.shortcut) },
    { id: "steam", games: sorted.filter((game) => !game.shortcut) },
    { id: "local", games: sorted.filter((game) => game.shortcut) },
  ];
  return tabs.filter((tab) => tab.games.length);
}

/** The card reached from `at`; null above the first row, where the tabs are. */
export function stepGrid(at: number, length: number, across: number, down: number): number | null {
  const row = Math.floor(at / COLUMNS), next = at + across + down * COLUMNS;
  if (across) return next >= 0 && next < length && Math.floor(next / COLUMNS) === row ? next : at;
  if (next < 0) return null;
  // A last row that is not full is still reached from above its gap.
  return next < length ? next : row < Math.floor((length - 1) / COLUMNS) ? length - 1 : at;
}
