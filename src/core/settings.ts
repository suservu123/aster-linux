// Reads and saves the player's settings.
//
// Uses: ./lang.ts, ./log.ts, ./prefs.ts
// Used by: ../animation/Eye.tsx, ../animation/eye/acts.ts, ../animation/eye/listen.ts, ../animation/eye/mood.ts,
//   ../animation/eye/napCrab.ts, ../animation/eye/signals.ts, ../animation/eye/sleep.ts,
//   ../animation/launch/Launch.tsx, ../animation/launch/LaunchShaders.tsx, ../animation/launch/LaunchStage.tsx,
//   ../animation/motion.tsx, ../components/Corner.tsx, ../components/corner/battery.tsx,
//   ../components/corner/places.tsx, ../components/gauges.tsx, ../controller/Skins.tsx, ../home/Home.tsx,
//   ../home/controls/actions.ts, ../home/controls/paging.ts, ../home/hooks/useColours.ts,
//   ../home/hooks/useEyeStory.ts, ../home/hooks/useHomeState.ts, ../home/hooks/useLibraryView.ts,
//   ../home/hooks/useScenes.ts, ../index.tsx, ../input/InputWatch.tsx, ../input/hand.tsx, ../pages/AuroraPage.tsx,
//   ../pages/DownloadPage.tsx, ../pages/settings/Appearance.tsx, ../pages/settings/Audio.tsx,
//   ../pages/settings/Companion.tsx, ../pages/settings/Trailers.tsx, ../pages/settings/shared.tsx, ../theme/look.ts,
//   ../theme/theme.ts, ../video/cinema.ts, ../video/player/fade.ts, ../video/player/file.ts,
//   ../video/player/playIn.ts, ../video/player/youtube.ts, ../video/sounds.ts, ../video/trailer.tsx

import { useSyncExternalStore } from "react";
import { note } from "./log.ts";
import { defaults, mended, type Settings } from "./prefs.ts";

import { setLanguage } from "./lang.ts";
export * from "./prefs.ts";

const KEY = "aster-linux";

function load(): Settings {
  try {
    const { cinema, ...kept } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return mended({ ...(cinema === false && { audio: "original" }), ...kept });
  } catch {
    return defaults;
  }
}

let current = load();
setLanguage(current.language);
const listeners = new Set<() => void>();

let saving: ReturnType<typeof setTimeout> | undefined;
export function save() {
  if (saving === undefined) return;
  clearTimeout(saving);
  saving = undefined;
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch (error) {
    note("settings not kept", error);
  }
}
export function saveOnLeave() {
  addEventListener("pagehide", save);
  return () => {
    removeEventListener("pagehide", save);
    save();
  };
}

export function change(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  setLanguage(current.language);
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
