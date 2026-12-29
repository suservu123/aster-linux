/** The last things worth knowing when something fails, newest first. In memory only; shown from Aster's tab in Decky. */
const KEEP = 60;
export const lines: string[] = [];

/** What went wrong. Decky Loader leaves the message of a Python error empty and has its text only at the end of the stack. */
export const reason = (error: unknown): string =>
  error instanceof Error ? error.message || error.stack?.trim().split("\n").pop() || error.name : String(error);

/** Decky Loader never answers for a backend that has ended; DeckyReloaded gives an error. Both are an error here. */
export const inTime = <T>(answer: Promise<T>, ms = 8000): Promise<T> => {
  let late: ReturnType<typeof setTimeout>;
  return Promise.race([answer, new Promise<never>((_, no) => { late = setTimeout(no, ms, new Error("the loader does not answer")); })]).finally(() => clearTimeout(late));
};

/** Calls the loader, one call at a time: pressed twice it is still one, and while an old one hangs no new one is sent. Decky Loader keeps every call without an answer, and sends it again when it is back. */
export const asking = <A extends unknown[], T>(ask: (...args: A) => Promise<T>, ms = 8000) => {
  let open: Promise<T> | undefined, answered = true;
  return (...args: A): Promise<T> => {
    if (open) return open;
    if (!answered) return Promise.reject(new Error("the loader still does not answer"));
    answered = false;
    const answer = ask(...args), done = () => { answered = true; };
    answer.then(done, done);
    return open = inTime(answer, ms).finally(() => { open = undefined; });
  };
};

export function note(what: string, error?: unknown) {
  console.warn(`[Aster] ${what}`, error ?? "");
  const said = error === undefined ? "" : `: ${reason(error)}`;
  lines.unshift(`${new Date().toTimeString().slice(0, 8)}  ${what}${said}`.slice(0, 220));
  lines.length = Math.min(lines.length, KEEP);
}
