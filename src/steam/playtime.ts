// Counts play time for non-Steam games.
//
// Used by: ../home/Now.tsx, ../home/hooks/useLive.ts, ../index.tsx, ./steam.ts

const KEY = "aster-linux-played";

let seconds: Record<string, number> = {};
try {
  seconds = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
} catch {}

export const countedMinutes = (id: number): number => Math.floor((seconds[id] ?? 0) / 60);

const clock = () => performance.now();
let games: Record<number, { start: number; written: number }> = {};

export const sessionMinutes = (id: number, now = clock()): number =>
  Math.floor((now - (games[id]?.start ?? now)) / 60_000);

export function noteRunning(ids: number[], byHand: number[], now = clock()) {
  let changed = false;
  for (const [id, game] of Object.entries(games)) {
    if (!game.written || now <= game.written) continue;
    seconds[id] = (seconds[id] ?? 0) + (now - game.written) / 1000;
    game.written = now;
    changed = true;
  }
  games = Object.fromEntries(
    ids.map((id) => [id, games[id] ?? { start: now, written: byHand.includes(id) ? now : 0 }]),
  );
  if (!changed) return;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(seconds));
  } catch {}
}
