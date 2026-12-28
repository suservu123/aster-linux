// Steam keeps no play time for games added by hand, so it is counted here, from the day the plugin is installed.
const KEY = "aster-linux-played";
const TICK_MS = 30_000;

let seconds: Record<string, number> = {};
try {
  seconds = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
} catch { /* starts again from nothing */ }

export const countedMinutes = (id: number): number => Math.floor((seconds[id] ?? 0) / 60);

/** The time since the last look; a longer gap means the machine slept, and that is not playing. */
export const played = (elapsedMs: number): number => (elapsedMs > 0 && elapsedMs <= 3 * TICK_MS ? elapsedMs / 1000 : 0);

export function countPlaytime(running: () => number[]): () => void {
  let last = Date.now();
  let before = new Set<number>();
  const timer = setInterval(() => {
    const now = Date.now(), ids = running();
    const spent = played(now - last);
    last = now;
    const counted = ids.filter((id) => before.has(id));
    before = new Set(ids);
    if (!spent || !counted.length) return;
    for (const id of counted) seconds[id] = (seconds[id] ?? 0) + spent;
    localStorage.setItem(KEY, JSON.stringify(seconds));
  }, TICK_MS);
  return () => clearInterval(timer);
}

/** Seconds each running game has been on since it was started, or since the plugin was. */
let sessions: Record<number, number> = {};
export const nextSessions = (before: Record<number, number>, ids: number[], spent: number): Record<number, number> => Object.fromEntries(ids.map((id) => [id, id in before ? before[id] + spent : 0]));
export const sessionMinutes = (id: number) => Math.floor((sessions[id] ?? 0) / 60);

export function watchSessions(running: () => number[]): () => void {
  let last = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    sessions = nextSessions(sessions, running(), played(now - last));
    last = now;
  }, 5000);
  return () => clearInterval(timer);
}
