/** The last things worth knowing when something fails, newest first. In memory only; shown from Aster's tab in Decky. */
const KEEP = 60;
export const lines: string[] = [];

export function note(what: string, error?: unknown) {
  console.warn(`[Aster] ${what}`, error ?? "");
  const said = error === undefined ? "" : `: ${error instanceof Error ? error.message : String(error)}`;
  lines.unshift(`${new Date().toTimeString().slice(0, 8)}  ${what}${said}`.slice(0, 220));
  lines.length = Math.min(lines.length, KEEP);
}
