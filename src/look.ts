// The player's own look, as variables over the stylesheet: with nothing changed it adds nothing.
import { UNIT } from "./unit.ts";
import type { Settings } from "./settings";

export const FOCI = ["glow", "ring", "lift"] as const;
export type FocusStyle = (typeof FOCI)[number];

interface Theme { accent: string; /** Red, green and blue: the ground, and what lies on it. */ base: string; panel: string; glass?: number; css?: string }
export const THEMES = {
  dynamic: { accent: "#ffcf12", base: "11 11 12", panel: "28 28 31" },
  aurora: { accent: "#38e8ff", base: "7 17 31", panel: "16 29 48" },
  midnight: { accent: "#8ea2ff", base: "8 9 24", panel: "24 26 54" },
  oled: { accent: "#38e8ff", base: "0 0 0", panel: "14 14 16" },
  frosted: { accent: "#a9d8ff", base: "17 25 39", panel: "118 146 188", glass: 0.42 },
  mono: { accent: "#f2f2f2", base: "12 12 12", panel: "38 38 38", css: ".aster-home .bg-image { filter: grayscale(.9) brightness(var(--aster-bright, 1)); }" },
} satisfies Record<string, Theme>;
export type ThemeName = keyof typeof THEMES;
export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

/** Cyan first, as the settings themselves are. */
export const ACCENTS = ["", "#38e8ff", "#7d95f4", "#b48cff", "#ff7ac6", "#ff6878", "#ff9f5a", "#ffcf12", "#63e6af", "#f5f7ff"];

export type Look = Pick<Settings, "theme" | "accent" | "dynamic" | "glass" | "bright" | "scale" | "round" | "focus" | "shade" | "safe" | "notch">;
export const LOOK_KEYS = ["theme", "accent", "dynamic", "glass", "bright", "scale", "round", "focus", "shade", "safe", "notch"] as const satisfies readonly (keyof Look)[];
/** `from` without the rest of the settings. */
export const lookOf = (from: Look): Look => Object.fromEntries(LOOK_KEYS.map((key) => [key, from[key]])) as unknown as Look;
export const sameLook = (a: Look, b: Look) => LOOK_KEYS.every((key) => a[key] === b[key]);

/** Settings kept from another version may name what is gone. */
const themeOf = ({ theme }: Pick<Look, "theme">): Theme => THEMES[theme] ?? THEMES.dynamic;
export const accentOf = (look: Pick<Look, "theme" | "accent">) => look.accent || themeOf(look).accent;

export function lookVars(look: Look): Record<string, string> {
  const theme = themeOf(look);
  return {
    "--aster-accent": accentOf(look), "--aster-base": theme.base, "--aster-panel": theme.panel,
    "--aster-glass": `${((theme.glass ?? 1) * look.glass) / 100}`, "--aster-round": `${look.round / 100}`,
    "--aster-bright": `${look.bright / 100}`, "--aster-shade": `${look.shade / 100}`,
  };
}

const FOCUS: Record<FocusStyle, string> = {
  glow: "",
  ring: ".aster-home .is-focused .cover-frame { box-shadow: 0 0 0 calc(var(--aster-r) * .34) var(--aster-accent); }",
  lift: ".aster-home .is-focused .cover-frame { scale: 1.05; box-shadow: 0 calc(var(--aster-r) * 2.2) calc(var(--aster-r) * 3.4) calc(var(--aster-r) * -1) #000; }",
};
const TIMES = { focus: 0.15, cover: 0.23, pop: 0.2, tab: 0.25, page: 0.38 };

export function lookCss(all: Settings, tv = false): string {
  // From a sofa: at least this large, and clear of what a TV cuts off.
  // A stream is seen on a phone, whatever size it is drawn in here: its letters and buttons are a phone's, enlarged as much as this screen is larger.
  const stream = all.input === "stream", scale = stream ? Math.max(160, all.scale) : tv ? Math.max(115, all.scale) : all.scale, safe = tv ? Math.max(4, all.safe) : all.safe;
  const { notch, focus, shade, bright, tempo, bounce, text, contrast, fade } = all, edge = safe / 100;
  const vars: Record<string, string> = { ...(stream && { "--aster-tap": "max(44px, 11.3vh)" }), ...lookVars(all), "--aster-t-film": `${fade}ms` };
  // One factor for everything keeps the layout's proportions; the edge a TV cuts off is taken from the same room.
  const size = (scale / 100) * (text / 100) ** 0.5 * (1 - 2 * edge);
  // A small window has no room to enlarge into: at least 62 by 44 units stay.
  if (size !== 1) vars["--aster-u"] = size > 1 ? `min(${UNIT} * ${size.toFixed(4)}, max(${UNIT}, min(1.61vw, 2.27vh)))` : `calc(${UNIT} * ${size.toFixed(4)})`;
  if (all.eyeSize !== 100) vars["--aster-eye"] = `${all.eyeSize / 100}`;
  if (tempo !== 100) for (const [name, seconds] of Object.entries(TIMES)) vars[`--aster-t-${name}`] = `${((seconds * 100) / tempo).toFixed(3)}s`;
  if (bounce) vars["--aster-rail"] = `cubic-bezier(.2, .8, .2, ${(1 + bounce / 160).toFixed(2)})`;
  if (contrast) Object.assign(vars, { "--aster-ink": "#fff", "--aster-ink-2": "rgb(255 255 255 / .92)", "--aster-ink-3": "rgb(255 255 255 / .82)", "--aster-line": "rgb(255 255 255 / .38)" });
  return [
    `.aster-home.aster-home, .aster-launch.aster-launch { ${Object.entries(vars).map(([name, value]) => `${name}: ${value};`).join(" ")} }`,
    bright !== 100 && ".aster-home .bg-image { filter: brightness(var(--aster-bright)); }",
    shade !== 100 && ".aster-home .bg-shade { opacity: var(--aster-shade); }",
    // The artwork still reaches the glass; the clip margin takes a plain length only, not max().
    // Four edges: what a TV cuts off, what the player says a phone's cut-out takes, and what the screen itself reports.
    `.aster-home.aster-home { --cut-y: max(${safe}vh, env(safe-area-inset-bottom, 0px)); --cut-l: max(${safe + notch}vw, env(safe-area-inset-left, 0px)); --cut-r: max(${safe + notch}vw, env(safe-area-inset-right, 0px)); inset: var(--cut-y) var(--cut-r) auto var(--cut-l); height: calc(100vh - 2 * var(--cut-y)); overflow: clip; overflow-clip-margin: ${safe + notch}vmax; } .aster-home > .bg { inset: calc(-1 * var(--cut-y)) calc(-1 * var(--cut-r)) calc(-1 * var(--cut-y)) calc(-1 * var(--cut-l)); }`,
    contrast && ".aster-home .is-focused:is(.btn, .option, .corner-button) { outline: 3px solid #fff; outline-offset: 2px; }",
    FOCUS[focus] ?? "", (themeOf(all) as Theme).css,
  ].filter(Boolean).join("\n");
}

/** The same colours for what is Steam's own, under names of their own. */
export function steamVars(name: string, look: Look): string {
  const theme = themeOf(look);
  return `--${name}-accent: ${accentOf(look)}; --${name}-base: ${theme.base}; --${name}-panel: ${theme.panel};`;
}
/** Settings are Aurora until the player picks a theme: ours, and Steam's in the same frame. */
export const settingsLook = <T extends Pick<Look, "theme">>(look: T): T => (look.theme === "dynamic" ? { ...look, theme: "aurora" } : look);
