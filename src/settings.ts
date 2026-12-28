import { useSyncExternalStore } from "react";
import type { Sort } from "./tabs";

const KEY = "aster-linux";
const defaults = { enabled: true, trailers: true, sound: true, launch: true, intro: true, wakings: [] as string[], youtube: true, sharpen: true, cinema: true, menus: true, percent: true, volume: 50, clicks: 60, sort: "recent" as Sort };
export type Settings = typeof defaults;

function load(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return defaults;
  }
}

let current = load();
const listeners = new Set<() => void>();

export function change(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  localStorage.setItem(KEY, JSON.stringify(current));
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const currentSettings = () => current;
export const useSettings = () => useSyncExternalStore(subscribe, () => current);
