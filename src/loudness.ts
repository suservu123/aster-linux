import type { LiftWay } from "./prefs.ts";

/** Loudness compensation: turned down, the ear loses bass and some treble before it loses voices, so they are lifted the quieter it plays. */
export interface Lift { /** In dB, as all here. */ bass: number; treble: number; /** Room made for the lift, so that nothing clips. */ level: number }

const MOST = 40;
/** How quiet it is taken to be, where a knob outside Steam sets it. */
const SET = { low: 10, mid: 20, high: 30 };
/** How far a volume from 0 to 1 turns down; `power` 1 for the browser's own, 3 for the system's slider. */
const down = (volume: number, power: number) => Math.min(MOST, -20 * power * Math.log10(Math.max(1e-3, Math.min(1, volume))) || 0);

/**
 * The equal-loudness curves (ISO 226) part by about 5 dB in the bass for every 20 dB, and by far less in the treble.
 * shortcut: full volume counts as loud enough, for no one here knows how loud the speakers are; needs a microphone to do better.
 */
export function liftAt(trailer: number, system: number, way: LiftWay = "auto"): Lift {
  if (way === "off") return { bass: 0, treble: 0, level: 0 };
  const own = down(trailer, 1), quiet = way === "auto" ? Math.min(MOST, own + down(system, 3)) : SET[way];
  const bass = quiet * 0.25, treble = quiet * 0.1;
  return { bass, treble, level: Math.min(0, own - bass) };
}

let system = 1, stop: (() => void) | undefined;
const watchers = new Set<() => void>();
export const systemVolume = () => system;

/** Follows the volume of the device now heard, as long as someone listens. */
export function watchVolume(tell: () => void): () => void {
  watchers.add(tell);
  if (!stop) {
    const audio = (globalThis as any).SteamClient?.System?.Audio;
    const read = async () => {
      const all = await audio.GetDevices(), now = all?.vecDevices?.find((one: any) => one.id === all.activeOutputDeviceId)?.flOutputVolume;
      if (typeof now !== "number" || now === system) return;
      system = now;
      watchers.forEach((one) => one());
    };
    const ask = () => void read().catch(() => {});
    const held = ["RegisterForDeviceVolumeChanged", "RegisterForDeviceAdded", "RegisterForDeviceRemoved"].map((name) => audio?.[name]?.(ask));
    stop = () => held.forEach((one) => one?.unregister?.());
    if (audio?.GetDevices) ask();
  }
  return () => {
    watchers.delete(tell);
    if (watchers.size) return;
    stop?.();
    stop = undefined;
  };
}
