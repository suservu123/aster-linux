import { useSyncExternalStore } from "react";
import { defaults, mended, type Settings } from "./prefs";

export * from "./prefs";

const KEY = "aster-linux";

function load(): Settings {
  try {
    const { cinema, ...kept } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    // Until v0.7 there was only cinema sound, on or off.
    return mended({ ...(cinema === false && { audio: "original" }), ...kept });
  } catch {
    return defaults;
  }
}

let current = load();
globalThis.addEventListener?.("pagehide", () => save());
const listeners = new Set<() => void>();

let saving: ReturnType<typeof setTimeout> | undefined;
/** Writes what still waits. */
export function save() {
  if (saving === undefined) return;
  clearTimeout(saving);
  saving = undefined;
  localStorage.setItem(KEY, JSON.stringify(current));
}

/** Takes effect at once; a slider being dragged is written once, when it rests. */
export function change(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  clearTimeout(saving);
  saving = setTimeout(save, 400);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const currentSettings = () => current;
export const useSettings = () => useSyncExternalStore(subscribe, () => current);
