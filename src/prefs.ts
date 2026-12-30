// What can be chosen, how far each goes, and what is made of a saved file.

import { FOCI, THEME_NAMES, type FocusStyle, type ThemeName } from "./look.ts";
import { PEOPLE, type Person } from "./moods.ts";
import { SCREENS, type ScreenKind } from "./machine.ts";
import { INPUTS, type Input } from "./input.ts";
import { MODES, type Mode } from "./quality.ts";
import { SORTS, type Sort } from "./tabs.ts";

export const AUDIOS = ["original", "cinema", "headphones", "night"] as const;
export type Audio = (typeof AUDIOS)[number];
/** Loudness compensation: by the volume in Steam, or as set where the volume is turned elsewhere. */
export const LIFTS = ["auto", "low", "mid", "high", "off"] as const;
export type LiftWay = (typeof LIFTS)[number];
export const EYES = ["full", "less", "quiet"] as const;
export type EyeLife = (typeof EYES)[number];

export const FILTERS = ["auto", "s", "m"] as const;
export type Filter = (typeof FILTERS)[number];

export const defaults = { enabled: true, trailers: true, sound: true, music: true, launch: true, intro: true, wakings: [] as string[], youtube: true, sharpen: true, audio: "cinema" as Audio, loudness: "auto" as LiftWay, menus: true, downloads: true, settings: true, media: true, friends: true, store: true, mode: "auto" as Mode, lowPower: true, calm: false, eye: "full" as EyeLife, percent: true, muted: false, volume: 50, clicks: 60, sort: "recent" as Sort,
  // How it looks. An empty colour is the theme's own, or the game's.
  theme: "dynamic" as ThemeName, accent: "", dynamic: false, glass: 100, bright: 100, scale: 100, round: 100, focus: "glow" as FocusStyle, shade: 100, safe: 0, notch: 0, screen: "auto" as ScreenKind, input: "auto" as Input,
  // How it moves, and what helps to read it.
  tempo: 100, bounce: 0, text: 100, contrast: false,
  // The eye.
  person: "playful" as Person, eyeSize: 100, eyeColour: "", lidColour: "", mood: 100, blinks: 100, idle: true, loads: true, genres: true, duo: true, mouse: true, sticks: true,
  // Trailers.
  wait: 0, fade: 1100, ahead: true, filter: "auto" as Filter, tallest: 0,
};
export type Settings = typeof defaults;

type Dial = { [K in keyof Settings]: Settings[K] extends number ? K : never }[keyof Settings];
/** Least, most and step. */
export const RANGES: Record<Exclude<Dial, "tallest">, [number, number, number]> = {
  glass: [30, 120, 5], bright: [50, 130, 5], scale: [85, 120, 5], round: [0, 200, 10], shade: [40, 100, 5], safe: [0, 6, 1], notch: [0, 10, 1], tempo: [50, 200, 10], bounce: [0, 100, 10],
  eyeSize: [70, 140, 5], mood: [20, 150, 10], blinks: [0, 200, 20], wait: [0, 5, 0.5], fade: [200, 2000, 100], volume: [0, 100, 5], clicks: [0, 100, 5], text: [100, 140, 10],
};
const CHOICES: Partial<Record<keyof Settings, readonly unknown[]>> = { audio: AUDIOS, loudness: LIFTS, eye: EYES, filter: FILTERS, mode: MODES, screen: SCREENS, input: INPUTS, theme: THEME_NAMES, focus: FOCI, person: Object.keys(PEOPLE), sort: SORTS, tallest: [0, 720, 1080, 2160] };

/** What an older version or a broken file left: a value of the wrong kind falls back to its default, one out of range to the nearest. Keys not known here stay. */
export function mended(kept: Record<string, any>): Settings {
  const all: Record<string, any> = { ...defaults, ...kept };
  for (const [key, plain] of Object.entries(defaults)) {
    const range = (RANGES as Record<string, number[]>)[key], choices = CHOICES[key as keyof Settings];
    if (typeof all[key] !== typeof plain || Array.isArray(all[key]) !== Array.isArray(plain) || (choices && !choices.includes(all[key])) || Number.isNaN(all[key])) all[key] = plain;
    else if (range) all[key] = Math.max(range[0], Math.min(range[1], all[key]));
  }
  return all as Settings;
}
