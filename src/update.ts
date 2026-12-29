/** A newer Aster on GitHub: found a few times a day, installed by Decky itself after its own question. */
import { asking, note } from "./log.ts";
import { version } from "./version.ts";

const REPO = "suservu123/aster-linux";
const REST_MS = 6 * 3600_000;
export interface Release { version: string; url: string; hash: string }
export type Found = { at: "unknown" | "checking" | "latest" | "failed" } | { at: "newer"; release: Release };

const parts = (name: string) => name.replace(/^v/, "").split(".").map(Number);
export function isNewer(name: string, than: string): boolean {
  const a = parts(name), b = parts(than), i = [0, 1, 2].find((n) => a[n] !== b[n]);
  return i !== undefined && a[i] > b[i];
}

/** Only our own file, and only with the sum that lets Decky check it. */
export function readRelease(said: any): Release | undefined {
  const file = said?.assets?.find?.((one: any) => one?.name === "aster-linux.zip");
  const hash = /^sha256:([0-9a-f]{64})$/.exec(file?.digest ?? "")?.[1], url = file?.browser_download_url;
  if (!/^v\d+\.\d+\.\d+$/.test(said?.tag_name) || !hash || !url?.startsWith(`https://github.com/${REPO}/releases/download/`)) return undefined;
  return { version: said.tag_name.slice(1), url, hash };
}

let found: Found = { at: "unknown" }, asked = -Infinity;
const watchers = new Set<() => void>();
const say = (now: Found) => { found = now; watchers.forEach((tell) => tell()); };
export const foundUpdate = () => found;
export const watchUpdate = (tell: () => void) => { watchers.add(tell); return () => void watchers.delete(tell); };

export async function lookForUpdate(now = false, get: typeof fetch = fetch): Promise<void> {
  if (found.at === "checking" || (!now && Date.now() - asked < REST_MS)) return;
  const before = found;
  say({ at: "checking" });
  try {
    const answer = await get(`https://api.github.com/repos/${REPO}/releases/latest`, { signal: AbortSignal.timeout(15_000) });
    if (!answer.ok) throw new Error(`GitHub ${answer.status}`);
    const release = readRelease(await answer.json());
    if (!release) throw new Error("the release has no checked file");
    asked = Date.now();
    say(isNewer(release.version, version) ? { at: "newer", release } : { at: "latest" });
  } catch (error) {
    note("no update check", error);
    say(before.at === "newer" ? before : { at: "failed" });
  }
}

/** Decky asks, downloads, checks the sum and puts the new one in place. 2 is its number for an update. */
export const installUpdate = asking(async ({ version, url, hash }: Release): Promise<void> => {
  await (globalThis as any).DeckyBackend.call("utilities/install_plugin", url, "Aster", version, hash, 2);
});
