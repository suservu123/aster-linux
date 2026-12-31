// Keeps a short log for bug reports.
//
// Used by: ../components/notice.tsx, ../controller/Skins.tsx, ./screen.ts, ./settings.ts, ./store.ts, ./update.ts,
//   ../home/Fallback.tsx, ../home/hooks/useTrophyRoom.ts, ../index.tsx, ../input/padFeed.ts, ../library/AddGame.tsx,
//   ../pages/settings/Misc.tsx, ../steam/steamMenu.tsx, ../steam/trophies.ts, ../theme/theme.ts, ../video/cinema.ts,
//   ../video/player/file.ts, ../video/player/playIn.ts, ../video/player/song.ts, ../video/player/youtubeSound.ts,
//   ../video/sounds.ts, ../video/upscale.ts

const KEEP = 60;
export const lines: string[] = [];

export const reason = (error: unknown): string =>
  error instanceof Error ? error.message || error.stack?.trim().split("\n").pop() || error.name : String(error);

export const inTime = <T>(answer: Promise<T>, ms = 8000): Promise<T> => {
  let late: ReturnType<typeof setTimeout>;
  return Promise.race([
    answer,
    new Promise<never>((_, no) => {
      late = setTimeout(no, ms, new Error("the loader does not answer"));
    }),
  ]).finally(() => clearTimeout(late));
};

export const asking = <A extends unknown[], T>(ask: (...args: A) => Promise<T>, ms = 8000) => {
  let open: Promise<T> | undefined,
    answered = true;
  return (...args: A): Promise<T> => {
    if (open) return open;
    if (!answered) return Promise.reject(new Error("the loader still does not answer"));
    answered = false;
    const answer = ask(...args),
      done = () => {
        answered = true;
      };
    answer.then(done, done);
    return (open = inTime(answer, ms).finally(() => {
      open = undefined;
    }));
  };
};

export function note(what: string, error?: unknown) {
  console.warn(`[Aster] ${what}`, error ?? "");
  const said = error === undefined ? "" : `: ${reason(error)}`;
  lines.unshift(`${new Date().toTimeString().slice(0, 8)}  ${what}${said}`.slice(0, 220));
  lines.length = Math.min(lines.length, KEEP);
}
