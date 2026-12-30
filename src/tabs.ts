import type { Game } from "./steam";

export const COLUMNS = 8;
export type TabId = "installed" | "favorites" | "downloadable" | "steam" | "local";
export interface Tab { id: TabId; games: Game[] }
/** Where the player is in each tab, and in what a search found. */
export type Places = Partial<Record<TabId | "search", { at: number; id: number }>>;

/** The card to come back to: the same game wherever it is now, else whatever took its place. */
export function cardOf(games: Game[], place: Places[TabId]): number {
  const moved = place ? games.findIndex(({ id }) => id === place.id) : 0;
  return Math.max(0, moved >= 0 ? moved : Math.min(place!.at, games.length - 1));
}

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
export function stepGrid(at: number, length: number, across: number, down: number, columns = COLUMNS): number | null {
  const row = Math.floor(at / columns), next = at + across + down * columns;
  if (across) return next >= 0 && next < length && Math.floor(next / columns) === row ? next : at;
  if (next < 0) return null;
  // A last row that is not full is still reached from above its gap.
  return next < length ? next : row < Math.floor((length - 1) / columns) ? length - 1 : at;
}

/** One press in the panel that adds a game: a list, then Cancel and Accept side by side as its last two rows. */
export function panelStep(at: number, step: number, down: number, list: number, chosen: boolean): number {
  if (at < list) return down > 0 && at === list - 1 || step > 0 ? list + (chosen ? 1 : 0) : Math.max(0, at + Math.min(down, 1));
  return down < 0 ? Math.max(0, list - 1) : Math.min(list + 1, Math.max(list, at + step));
}

export const baseOf = (path: string) => path.replace(/\/+$/, "").split("/").pop()!;
/** A file's name as a game's: IGN and the covers know no "Game.exe". */
export const gameName = (file: string) => file.replace(/(.)\.(exe|sh|appimage|desktop|x86_64|x86|aarch64|arm64)$/i, "$1").trim();

/** A program as Steam describes it. */
export interface Program { strAppName: string; strExePath: string; strArguments: string; strCmdline: string }

/** By name and each once; without a name or a command there is nothing to add. */
export function programsOf(found: unknown): Program[] {
  const each = new Map<string, Program>();
  for (const one of Array.isArray(found) ? found as Program[] : []) if (one?.strAppName && one.strCmdline) each.set(one.strCmdline, one);
  return [...each.values()].sort((a, b) => a.strAppName.localeCompare(b.strAppName));
}

/** The page the player is on stands large beside the eye, not in the corner; the rest keep their order, home first. */
export const seatsFor = <P extends readonly [string, unknown]>(places: readonly P[], here?: string): readonly P[] => places.filter(([one]) => one !== here);
