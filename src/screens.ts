import { settingsLook, steamVars, type Look } from "./look.ts";
// Which of Steam's own screens is open, and Aster's look for it. Nothing in them is replaced: only colours, corners and focus.

export type Screen = "settings" | "media" | "friends" | "store";

/** From the address in Steam's own router. */
export function screenAt(path: string | undefined): Screen | null {
  const [, first] = (path ?? "").split("/");
  return first === "settings" ? "settings" : first === "media" ? "media" : first === "chat" ? "friends" : first === "steamweb" || first === "store" ? "store" : null;
}

/** Signing in and paying are left alone, the eye included. */
export const isPrivate = (url: string | undefined) => /\/\/(checkout|login|help)\.|\/(login|checkout|cart|account)\b/i.test(url ?? "");

/** Class names as Steam's client has them now; one that is missing leaves out its rule. */
export type Names = Record<string, string | undefined>;

export function skinCss(names: Names, look: Look): string {
  const rule = (needs: string[], text: (...found: string[]) => string) => {
    const found = needs.map((name) => names[name]);
    return found.every(Boolean) ? text(...(found as string[]).map((name) => `.${name.split(" ")[0]}`)) : "";
  };
  const on = (screen: Screen) => `[data-aster-screen="${screen}"]`, any = "[data-aster-screen]";
  const focus = "background: linear-gradient(180deg, #fff, #dfe8f7) !important; color: #0b1628 !important; box-shadow: 0 0 18px rgb(214 230 255 / .3) !important;";
  const base = "radial-gradient(110% 80% at 80% 0%, color-mix(in oklab, var(--aster-s-accent) 22%, rgb(var(--aster-s-panel))), transparent 64%), rgb(var(--aster-s-base))";
  return [
    `${any} { ${steamVars("aster-s", settingsLook(look))} }`,
    `@keyframes aster-screen-in { from { opacity: 0; transform: translateX(14px); } }`,
    // Settings: Steam already puts its sections on the left.
    rule(["PagedSettingsDialog"], (dialog) => `${on("settings")} ${dialog} { background: ${base} !important; }`),
    rule(["PagedSettingsDialog_PageListColumn"], (column) => `${on("settings")} ${column} { background: rgb(244 244 241 / .045) !important; box-shadow: inset -1px 0 rgb(244 244 241 / .08); }`),
    rule(["PagedSettingsDialog_PageListItem"], (item) => `
${on("settings")} ${item} { border-radius: 12px; transition: background .14s ease, color .14s ease; }
${on("settings")} ${item}.gpfocus { ${focus} }
${on("settings")} ${item}.gpfocus * { color: inherit !important; }`),
    rule(["PagedSettingsDialog_PageContent"], (content) => `
${on("settings")} ${content} { background: transparent !important; }
${on("settings")} ${content} > * { animation: aster-screen-in .24s cubic-bezier(.2, .8, .2, 1); }`),
    rule(["Field"], (field) => `
${on("settings")} ${field} { border-radius: 14px; transition: background .14s ease; }
${on("settings")} ${field}.gpfocuswithin { background: rgb(244 244 241 / .1) !important; box-shadow: inset 0 0 0 2px rgb(244 244 241 / .7); }`),
    rule(["ToggleRail"], (rail) => `${on("settings")} ${rail} { border-radius: 99px; }`),
    rule(["On", "ToggleRail"], (lit, rail) => `${on("settings")} ${lit} ${rail}, ${on("settings")} ${rail}${lit} { background: color-mix(in oklab, var(--aster-s-accent) 78%, #0b3a78) !important; }`),
    rule(["SliderTrack"], (track) => `${on("settings")} ${track} { --left-track-color: var(--aster-s-accent); border-radius: 99px; }`),
    rule(["Button"], (button) => `
${on("settings")} ${button} { border-radius: 12px; }
${on("settings")} ${button}.gpfocus { ${focus} }`),
    // Media and Friends stay Steam's: only the ground takes the theme's colour.
    `body${on("media")}, body${on("friends")} { background: ${base}; }`,
    `${on("friends")} .friendlistListContainer { background: transparent !important; }`,
    `@media (prefers-reduced-motion: reduce) { ${any} * { animation: none !important; } }`,
  ].join("\n");
}
