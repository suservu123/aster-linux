// Everything Steam's own Downloads screen knows, for ours.
import { downloadsOf, type Download } from "./downloads.ts";

/** Steam's own words for what goes on; the network and the drive work side by side. */
const PHASES: Record<string, [net: string, disk: string]> = {
  Starting: ["", "Starting"], Validating: ["", "Validating"], Preallocating: ["Downloading", "Preallocating"], Downloading: ["Downloading", "Installing"],
  Updating: ["Downloading", "Updating"], Preloading: ["Preloading", ""], Patching: ["Downloading", "Patching"], Unpacking: ["Downloading", "Unpacking"],
  Installing: ["Downloading", "Installing"], Verifying: ["Downloading", "Verifying"], Finalizing: ["", "Finalizing"], Stopping: ["", "Stopping"], Transferring: ["Transferring", ""],
  WaitingForPrevious: ["", "WaitingForPrevious"],
};

export interface Transfer extends Download {
  /** Names of phases, for `phase()`; none unless Steam says so. */
  phases: string[];
  /** Bytes each second to the drive, and the fastest the network has been. */
  disk: number; peak: number;
  /** Waits for its hour, not in the queue. */
  scheduled: boolean;
  /** Steam starts the game once it is there. */
  launches: boolean;
  /** Steam's reason for a stop, in its own words. */
  error: string;
  /** What is fetched is not the game itself. */
  kind?: "shader" | "workshop";
}
export interface Finished { id: number; time: number }
export interface Transfers { active?: Transfer; waiting: Transfer[]; finished: Finished[] }

const number = (value: unknown) => (Number(value) > 0 ? Number(value) : 0);
const FINISHED_SHOWN = 12;

/** Fine, paused, or held back: the results Steam's own screen does not call an error. */
const NO_ERROR = [0, 2, 4];
/** The reason in Steam's words and language; "#" and its number when Steam has none. The number says it: the text beside it may be empty. */
function errorOf(item: any): string {
  const said = String(item?.update_error ?? ""), result = item?.update_result;
  if (result === undefined ? !said : NO_ERROR.includes(result)) return "";
  const token = `#Steam_AppUpdateError_${result}`, words = result && (globalThis as any).LocalizationManager?.LocalizeString?.(token);
  return words && words !== token ? words : said || `#${result}`;
}

export function transfersOf(overview: any, given: any[]): Transfers {
  // One that failed may be out of the queue without being called paused: it must not vanish.
  const items = given.map((one) => (one.queue_index < 0 && !one.completed && errorOf(one) ? { ...one, paused: true } : one));
  const item = (id: number) => items.find((one) => one.appid === id);
  const extra = (one: Download): Transfer => {
    const its = item(one.id);
    return { ...one, phases: [], disk: 0, peak: 0, scheduled: !!its && its.queue_index < 0 && number(its.deferred_time) > 0, launches: !!its?.launch_on_completion, error: errorOf(its) };
  };
  const kind = overview?.update_is_shader ? "shader" as const : overview?.update_is_workshop ? "workshop" as const : undefined;
  // For the page the shaders and workshop items of a game are a download like any other.
  const all = downloadsOf(overview?.update_is_upload ? overview : { ...overview, update_is_shader: false, update_is_workshop: false }, items);
  const running = !!overview?.update_appid && all[0]?.id === overview.update_appid;
  const active = running ? {
    ...extra(all[0]), kind, disk: overview.paused ? 0 : number(overview.update_disc_bytes_per_second), peak: number(overview.update_peak_network_bytes_per_second),
    // Once all is fetched only the drive is at work.
    phases: overview.paused ? [] : (PHASES[overview.update_state] ?? []).filter((name, i, both) => name && (i || !both[1] || !all[0].total || all[0].done < all[0].total)),
  } : undefined;
  const scheduled = items.filter((one) => !one.completed && !one.paused && one.queue_index < 0 && number(one.deferred_time) > 0 && one.appid !== active?.id)
    .map((one): Download => ({ id: one.appid, status: "queued", percent: number(one.overall_percent_complete), done: 0, total: 0, speed: 0, seconds: 0 }));
  return {
    active,
    waiting: [...all.slice(running ? 1 : 0), ...scheduled].map(extra),
    finished: items.filter((one) => one.completed).map((one) => ({ id: one.appid, time: number(one.completed_time) })).sort((a, b) => b.time - a.time).slice(0, FINISHED_SHOWN),
  };
}
