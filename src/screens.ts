import { AURORA } from "./art.ts";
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

/** Steam's class names change with each client, and Settings' code is not there before it is first opened: this holds on to roles and lasting marks. */
export function skinCss(look: Look): string {
  const on = (screen: Screen) => `[data-aster-screen="${screen}"]`, any = "[data-aster-screen]", at = on("settings");
  // The colours of Aster's own settings: auroraStyle.ts.
  const focus = "background: linear-gradient(180deg, #fff, #dfe8f7) !important; color: #0b1628 !important; box-shadow: 0 0 18px rgb(214 230 255 / .34) !important;";
  const base = settingsLook(look).theme === "aurora" ? `linear-gradient(90deg, rgb(4 12 30 / .5), rgb(4 12 30 / .3)), url("${AURORA}") 100% 0 / cover no-repeat, rgb(var(--aster-s-base))`
    : "radial-gradient(110% 80% at 80% 0%, color-mix(in oklab, var(--aster-s-accent) 14%, rgb(var(--aster-s-panel))), transparent 64%), rgb(var(--aster-s-base))";
  const edge = "box-shadow: inset 0 0 0 1px rgb(190 210 250 / .13);";
  const list = `${at} .PageListColumn`, item = `${list} [role="tab"]`, content = `${list} ~ .DialogContentTransition`;
  // Every row of Steam's carries its indent.
  const row = `${content} [style*="--indent-level"]`;
  return [
    `${any} { ${steamVars("aster-s", settingsLook(look))} }`,
    `@keyframes aster-screen-in { from { opacity: 0; transform: translateX(14px); } }`,
    `${at} :has(> .PageListColumn) { background: ${base} !important; }
${list} { background: rgb(6 16 38 / .38) !important; box-shadow: inset -1px 0 rgb(190 210 250 / .14); }
${item} { margin-inline: 10px; border-radius: 16px; color: #aab6cc; transition: background .14s ease, color .14s ease; }
${item}[aria-selected="true"]:not(.gpfocus) { background: rgb(150 180 235 / .16) !important; ${edge} color: #f5f7ff !important; }
${item}.gpfocus { ${focus} }
${item}.gpfocus * { color: inherit !important; }
${content} { background: transparent !important; }
${content} > * { animation: aster-screen-in .24s cubic-bezier(.2, .8, .2, 1); }
${row} { border-radius: 0; background: none !important; box-shadow: inset 0 -1px rgb(190 210 250 / .15); transition: background .14s ease, box-shadow .14s ease; }
${row}.gpfocuswithin { background: rgb(150 180 235 / .2) !important; box-shadow: inset 0 0 0 2px #dfe8f7, 0 0 18px rgb(214 230 255 / .2); }
${content} [role="checkbox"] > div:first-child { border-radius: 99px; }
${content} [role="checkbox"][aria-checked="true"] > div:first-child { background: color-mix(in oklab, var(--aster-s-accent) 78%, #0b3a78) !important; }
${content} .SliderTrack { --left-track-color: var(--aster-s-accent); border-radius: 99px; }
${content} .DialogButton { border-radius: 12px; }
${content} .DialogButton:not(.gpfocus) { background: rgb(150 180 235 / .16) !important; ${edge} color: #f5f7ff; }
${content} .DialogButton.gpfocus { ${focus} }
${content} .DialogButton.gpfocus * { color: inherit !important; }`,
    // Media and Friends stay Steam's: only the ground takes the theme's colour.
    `body${on("media")}, body${on("friends")} { background: ${base}; }`,
    `${on("friends")} .friendlistListContainer { background: transparent !important; }`,
    `@media (prefers-reduced-motion: reduce) { ${any} * { animation: none !important; } }`,
  ].join("\n");
}

/** Steam leaves room for its top and bottom bars around the "..." menu. Where Aster hides those bars the menu takes the whole height.
 *  Its box has no lasting name, but only its rule starts under the top bar at the right edge with a width of its own. */
export function fullHeightMenu(sheets: Iterable<{ cssRules: Iterable<any> }>): string {
  for (const sheet of sheets) {
    try {
      for (const { style, selectorText } of sheet.cssRules)
        if (style?.top?.trim() === "var(--basicui-header-height)" && style.position === "absolute" && style.right === "0px" && !style.left && style.width) return `${selectorText} { top: 0 !important; bottom: 0 !important; }`;
    } catch {
      // A sheet from elsewhere cannot be read.
    }
  }
  return "";
}
