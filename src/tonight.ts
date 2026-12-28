// "What shall we play tonight?": one of the player's own games, the longer it was left the likelier.
import type { Game } from "./steam";

const MONTH = 30 * 86_400;
/** Where the chosen game lies among the covers that run past, and how many there are. */
export const STOP_AT = 22, REEL = 28;

/** A month weighs one, a year or more twelve; a game bought and never started four. */
const age = (game: Game, now: number) => (game.lastPlayed ? Math.min(12, (now - game.lastPlayed) / MONTH) : 4);

/** A game that must be downloaded first comes up less often. */
const weight = (game: Game, now: number) => age(game, now) * (game.installed ? 1 : 0.25);

/** `skip`: what came up already tonight; `home`: what the Home shows anyway. Both only while there is something else. */
export function pickTonight(games: Game[], now: number, skip: Set<number>, home: Set<number>, random = Math.random): Game | null {
  const fresh = games.filter((game) => !skip.has(game.id));
  const away = fresh.filter((game) => !home.has(game.id)), old = (game: Game) => age(game, now) >= 1;
  const pool = [away.filter(old), away, fresh.filter(old), fresh, games].find((some) => some.length);
  if (!pool) return null;
  let left = random() * pool.reduce((sum, game) => sum + weight(game, now), 0);
  return pool.find((game) => (left -= weight(game, now)) < 0) ?? pool[pool.length - 1];
}

/** The covers that run past: a dozen of them again and again, so that few pictures are loaded. */
export function reelOf(games: Game[], chosen: Game, random = Math.random): Game[] {
  const others = games.filter((game) => game.id !== chosen.id).map((game) => [random(), game] as const).sort(([a], [b]) => a - b).slice(0, 12).map(([, game]) => game);
  return Array.from({ length: REEL }, (_, i) => (i === STOP_AT || !others.length ? chosen : others[i % others.length]));
}
