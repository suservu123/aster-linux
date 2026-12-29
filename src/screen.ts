import * as DFL from "@decky/ui";
import { useEffect, useState } from "react";
import { every, wake } from "./front";
import { lines, note } from "./log";
import { hasSlept, isTv, partsOf, screenOf, type Known, type Screen, type ScreenKind } from "./machine";
import { judgeAnew } from "./quality";
import { w } from "./words";

const steam = globalThis as any;
const NOT_KNOWN: Screen = { external: null, inches: null };

/** Steam makes this store only when its own display settings open. */
async function readScreen(): Promise<Screen> {
  try {
    const store = steam.SystemDisplayManagerStore ?? (DFL as any).findModuleExport?.((one: any) => typeof one?.Get === "function" && typeof one.prototype?.GetState === "function" && typeof one.prototype.SetCompatibilityMode === "function")?.Get();
    return screenOf(await store?.GetState());
  } catch (error) {
    note("screen not known", error);
    return NOT_KNOWN;
  }
}

/** Whether to draw for a TV; follows a dock being plugged and pulled. */
export function useTv(chosen: ScreenKind): boolean {
  const [screen, setScreen] = useState(NOT_KNOWN);
  useEffect(() => {
    if (chosen !== "auto") return;
    let over = false;
    const read = () => void readScreen().then((found) => { if (!over) setScreen(found); });
    read();
    const watch = steam.SteamClient?.System?.DisplayManager?.RegisterForStateChanges?.(read);
    return () => { over = true; watch?.unregister?.(); };
  }, [chosen]);
  return isTv(chosen, screen);
}

/** Steam gives plugins no word of waking that lasts from version to version, so the clocks are compared. */
export function watchSleep(): () => void {
  const read = () => ({ wall: Date.now(), page: performance.now() });
  let last = read();
  return every(5000, () => {
    const before = last, now = read();
    last = now;
    if (hasSlept(before, now)) {
      note("woke up");
      judgeAnew();
      wake();
    }
  });
}

/** Everything found out about this machine, as text to read or send. Asked for only when someone looks. */
export async function machineText(win: Window): Promise<string> {
  const tell = (value: Known) => w(value === null ? "unknown" : value ? "yes" : "no");
  const safely = async <T,>(ask: () => Promise<T> | T): Promise<T | null> => { try { return (await ask()) ?? null; } catch { return null; } };
  const nav = win.navigator as any, pads = [...(nav.getGamepads?.() ?? [])].filter(Boolean), parts = partsOf(steam), screen = await readScreen();
  const info: any = await safely(() => steam.SteamClient.System.GetSystemInfo());
  const film: any = await safely(() => nav.mediaCapabilities.decodingInfo({ type: "media-source", video: { contentType: 'video/mp4; codecs="avc1.640028"', width: 1920, height: 1080, bitrate: 8e6, framerate: 60 } }));
  const outs: any[] | null = await safely(() => nav.mediaDevices.enumerateDevices());
  const gl = win.document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  const found: [string, string][] = [
    ["Linux", [info?.sOSName, info?.sOSVersionId, info?.sKernelVersion].filter(Boolean).join(" ") || w("unknown")], ["CPU", nav.platform || w("unknown")], ["Steam", info?.nSteamVersion ? `${info.nSteamVersion}` : w("unknown")],
    ["Screen", `${win.innerWidth}×${win.innerHeight} ×${win.devicePixelRatio}${screen.inches ? ` ${screen.inches}"` : ""}`], ["External screen", tell(screen.external)],
    ["Battery", tell(parts.battery)], ["Wi-Fi", tell(parts.wifi)], ["Ethernet", tell(parts.ethernet)], ["Touch", tell(nav.maxTouchPoints > 0)],
    ["Vibration", tell(pads.length ? pads.some((pad: any) => pad.vibrationActuator) : null)], ["Video chip", tell(film?.powerEfficient ?? null)], ["WebGL2", tell(!!gl)],
    ["HDR", tell(win.matchMedia("(dynamic-range: high)").matches)], ["Sound out", tell(outs ? outs.some((one) => one.kind === "audiooutput") : null)],
  ];
  return [...found.map(([name, value]) => `${name}: ${value}`), "", ...lines.slice(0, 8)].join("\n");
}
