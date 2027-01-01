// Library rules: tabs, sorting, search, grid positions.
//
// Uses: ../steam/steam.ts
// Used by: ../components/corner/places.tsx, ../core/prefs.ts, ../home/controls/actions.ts, ../home/controls/dpad.ts,
//   ../home/controls/paging.ts, ../home/hooks/useLibraryView.ts, ../home/memory.ts, ./AddGame.tsx, ./Library.tsx

import type { Game } from "../steam/steam.ts";

export const COLUMNS = 8;
export type TabId = "installed" | "favorites" | "downloadable" | "steam" | "local";
export interface Tab {
  id: TabId;
  games: Game[];
}
export type Places = Partial<Record<TabId | "search", { at: number; id: number }>>;

export function cardOf(games: Game[], place: Places[TabId]): number {
  const moved = place ? games.findIndex(({ id }) => id === place.id) : 0;
  return Math.max(0, moved >= 0 ? moved : Math.min(place!.at, games.length - 1));
}

export const SORTS = ["recent", "mostPlayed", "name", "size"] as const;
export type Sort = (typeof SORTS)[number];

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

const initials = (name: string) =>
  plain(name)
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .map((word) => word.charAt(0))
    .join("");

export function findGames(games: Game[], query: string): Game[] {
  const typed = plain(query).trim(),
    words = typed.split(/\s+/),
    short = words.length === 1 && typed.length >= 3;
  const rank = ({ name }: Game) => {
    const full = plain(name);
    if (words.every((word) => full.includes(word))) return full.startsWith(typed) ? 3 : 2;
    return +(short && initials(name).startsWith(typed));
  };
  return games
    .map((game) => ({ game, at: rank(game) }))
    .filter(({ at }) => at)
    .sort((a, b) => b.at - a.at)
    .map(({ game }) => game);
}

export const taken = ({ installed, bytes }: Game) => (installed && bytes > 0 ? bytes : 0);

export function sortGames(games: Game[], sort: Sort): Game[] {
  const by = {
    recent: (game: Game) => game.lastPlayed,
    mostPlayed: (game: Game) => game.minutes,
    name: () => 0,
    size: taken,
  }[sort];
  return [...games].sort((a, b) => by(b) - by(a) || a.name.localeCompare(b.name));
}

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

export function stepGrid(at: number, length: number, across: number, down: number, columns = COLUMNS): number | null {
  const row = Math.floor(at / columns),
    next = at + across + down * columns;
  if (across) return next >= 0 && next < length && Math.floor(next / columns) === row ? next : at;
  if (next < 0) return null;
  return next < length ? next : row < Math.floor((length - 1) / columns) ? length - 1 : at;
}

export function turnPage(at: number, length: number, way: number, rows: number, columns: number): number {
  const row = Math.max(0, Math.min(Math.floor((length - 1) / columns), Math.floor(at / columns) + way * rows));
  return Math.max(0, Math.min(length - 1, row * columns + (at % columns)));
}

/** What a game is filed under for L2 / R2: its letter, the month it was played, or a bucket of hours or gigabytes. */
export function sectionOf(game: Game, sort: Sort): string {
  const bucket = (value: number, steps: number[]) => String(steps.filter((step) => value >= step).pop() ?? 0);
  if (sort === "name") return plain(game.name).match(/\p{L}/u)?.index === 0 ? plain(game.name)[0].toUpperCase() : "#";
  if (sort === "mostPlayed") return bucket(game.minutes / 60, [0.01, 1, 10, 50, 100]);
  if (sort === "size") return bucket(taken(game) / 1024 ** 3, [0.01, 5, 20, 50]);
  const played = new Date(game.lastPlayed * 1000);
  return game.lastPlayed ? `${played.getFullYear()}-${played.getMonth()}` : "";
}

/** Forward to the next section's first card; back to this section's first card, then the one before. */
export function jumpSection(sections: string[], at: number, way: number): number {
  const startOf = (i: number) => sections.indexOf(sections[i]);
  if (way < 0) return at > startOf(at) ? startOf(at) : at ? startOf(at - 1) : 0;
  const next = sections.findIndex((section, i) => i > at && section !== sections[at]);
  return next < 0 ? sections.length - 1 : next;
}

export function panelStep(at: number, step: number, down: number, list: number, chosen: boolean): number {
  if (at < list)
    return (down > 0 && at === list - 1) || step > 0 ? list + (chosen ? 1 : 0) : Math.max(0, at + Math.min(down, 1));
  return down < 0 ? Math.max(0, list - 1) : Math.min(list + 1, Math.max(list, at + step));
}

export const baseOf = (path: string) => path.replace(/\/+$/, "").split("/").pop()!;
export const gameName = (file: string) =>
  file.replace(/(.)\.(exe|sh|appimage|desktop|x86_64|x86|aarch64|arm64)$/i, "$1").trim();

export interface Program {
  strAppName: string;
  strExePath: string;
  strArguments: string;
  strCmdline: string;
}

export function programsOf(found: unknown): Program[] {
  const each = new Map<string, Program>();
  for (const one of Array.isArray(found) ? (found as Program[]) : [])
    if (one?.strAppName && one.strCmdline) each.set(one.strCmdline, one);
  return [...each.values()].sort((a, b) => a.strAppName.localeCompare(b.strAppName));
}

export const seatsFor = <P extends readonly [string, unknown]>(places: readonly P[], here?: string): readonly P[] =>
  places.filter(([one]) => one !== here);
