// Steam keeps no play time for games added by hand, only when they were last played. It is worked out here from Steam's own
// word that a game started or ended: nothing runs in between.
const KEY = "aster-linux-played";

let seconds: Record<string, number> = {};
try {
  seconds = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
} catch { /* starts again from nothing */ }

export const countedMinutes = (id: number): number => Math.floor((seconds[id] ?? 0) / 60);

/** The page's clock stands still while the machine sleeps, so sleep is not playing. */
const clock = () => performance.now();
/** When each running game started, or was first seen running, and up to when its time is written down. */
let games: Record<number, { start: number; written: number }> = {};

export const sessionMinutes = (id: number, now = clock()): number => Math.floor((now - (games[id]?.start ?? now)) / 60_000);

/** Takes note of what runs now, and writes down the time of the games added by hand. */
export function noteRunning(ids: number[], byHand: number[], now = clock()) {
  let changed = false;
  for (const [id, game] of Object.entries(games)) {
    if (!game.written || now <= game.written) continue;
    seconds[id] = (seconds[id] ?? 0) + (now - game.written) / 1000;
    game.written = now;
    changed = true;
  }
  games = Object.fromEntries(ids.map((id) => [id, games[id] ?? { start: now, written: byHand.includes(id) ? now : 0 }]));
  if (!changed) return;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(seconds));
  } catch { /* Steam's store is full: counted on in memory */ }
}
