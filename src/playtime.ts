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
