// Restyles Steam's own menus to match.
//
// Uses: ../core/front.ts, ../core/log.ts, ../core/settings.ts, ../input/hand.tsx, ../input/input.ts,
//   ../steam/steam.ts, ./css/menuFriends.ts, ./look.ts
// Used by: ../index.tsx

import { every } from "../core/front.ts";
import { closeOutside, menuZoom } from "../input/input.ts";
import { dragScroll } from "../input/hand";
import { note } from "../core/log.ts";
import * as DFL from "@decky/ui";
import { steamVars } from "./look.ts";
import { currentSettings } from "../core/settings.ts";
import { menuFriends } from "./css/menuFriends.ts";
import { isMainMenuOpen, mainDocument } from "../steam/steam.ts";

const ID = "aster-menus";
const FOCUS =
  "background: #f4f4f1 !important; color: #0b0b0c !important; box-shadow: 0 0 0 2px var(--aster-m-accent), 0 6px 22px color-mix(in srgb, var(--aster-m-accent) 22%, transparent) !important;";

const css = (popup: { contextMenuItem?: string; contextMenuContents?: string } = {}, title = "") => `
/* Where even the smallest rows do not fit, it scrolls. */
[data-aster-menu] [role="menu"] {
  zoom: var(--aster-m-zoom, 1); max-height: 100%; overflow: hidden auto !important; overscroll-behavior: contain; touch-action: pan-y; scrollbar-width: none; scroll-padding: 8px; padding-block: 5px !important; box-sizing: border-box;
  background: linear-gradient(165deg, rgb(var(--aster-m-panel) / .94), rgb(var(--aster-m-base) / .97)) !important; border-radius: 0 22px 22px 0;
  box-shadow: inset -1px 0 rgb(244 244 241 / .1), 18px 0 50px rgb(0 0 0 / .45) !important;
}
[data-aster-menu] [role="menuitem"] {
  width: calc(100% - 36px) !important; margin: 0 14px; padding: 0 14px !important; box-sizing: border-box; border-radius: 14px; background: transparent;
  transform-origin: 0 50% !important; animation: none !important; transition: transform .28s cubic-bezier(.2, .8, .2, 1), background .16s, box-shadow .16s, color .16s !important;
}
/* On a low screen Steam lets its entries shrink until all fit, which a visible overflow alone would undo. */
[data-aster-menu] [role="menu"] > div { overflow: visible !important; min-height: 0; }
[data-aster-menu] [role="menu"] > div:has(> [role="menuitem"]) { flex: 0 1 48px; min-height: 37px !important; }
[data-aster-menu] [role="menuitem"] { height: auto !important; min-height: 0 !important; align-self: stretch; }
/* Steam centres its entries, which puts the first ones out of reach above the top once they do not fit. These centre without that. */
[data-aster-menu] [role="menu"] { justify-content: flex-start !important; }
[data-aster-menu] [role="menu"]::before, [data-aster-menu] [role="menu"]::after { content: ""; flex: none; }
[data-aster-menu] [role="menu"]::before { margin-bottom: auto; }
/* While entries are left below, a shade with an arrow lies over the last ones; it goes as the end is reached, and never shows where all fit. */
[data-aster-menu] [role="menu"]::after {
  position: sticky; bottom: -5px; z-index: 2; height: 44px; margin: -44px 0 auto; opacity: 0; pointer-events: none;
  background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 12' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M4 3l8 6 8-6'/></svg>") 50% calc(100% - 7px) / 22px 11px no-repeat, linear-gradient(transparent, rgb(var(--aster-m-base) / .96) 72%);
  animation: aster-menu-more 1ms linear both; animation-timeline: scroll(nearest);
}
@keyframes aster-menu-more { 0%, 55% { opacity: 1; } 100% { opacity: 0; } }
/* Steam's shadow below the end lies over the last entry and lets a list that fits scroll. */
[data-aster-menu] [role="menu"] > div:last-child:not(:has([role="menuitem"])) { display: none !important; }
/* The bar beside the page that is open. Steam hangs it over the edge of the screen, where a round entry would cut it; without a place of its own the entry only held it while chosen. */
[data-aster-menu] [role="menuitem"] { position: relative; }
[data-aster-menu] [role="menuitem"] > :nth-last-child(3) { left: 5px !important; top: calc(50% - 9px) !important; width: 4px !important; height: 18px !important; border-radius: 2px !important; background: var(--aster-m-accent) !important; }
[data-aster-menu] [role="menuitem"]:not(.gpfocus) { transform: none !important; }
[data-aster-menu] [role="menuitem"].gpfocus { transform: translateX(4px) scale(1.04) !important; ${FOCUS} }
[data-aster-menu] [role="menuitem"].gpfocus * { color: inherit !important; }
[data-aster-menu] [role="menu"].gpfocuswithin > div { animation: aster-menu-in .42s cubic-bezier(.16, 1, .3, 1) both; }
${Array.from({ length: 11 }, (_, i) => `[data-aster-menu] [role="menu"].gpfocuswithin > div:nth-child(${i + 2}) { animation-delay: ${(i + 1) * 28}ms; }`).join("\n")}
@keyframes aster-menu-in { from { opacity: 0; transform: translateX(-26px); } }

#QuickAccess-Menu { background: linear-gradient(200deg, rgb(var(--aster-m-panel)), rgb(var(--aster-m-base)) 70%) !important; border-radius: 22px 0 0 22px; box-shadow: inset 1px 0 rgb(244 244 241 / .1); }
${title ? `#QuickAccess-Menu .${title} { background: rgb(var(--aster-m-panel)) !important; box-shadow: none !important; }` : ""}
#QuickAccess-Menu [role="tablist"] { background: transparent !important; }
#QuickAccess-Menu [role="tab"] { border-radius: 14px; transition: transform .28s cubic-bezier(.2, .8, .2, 1), background .16s, box-shadow .16s, color .16s; }
#QuickAccess-Menu [role="tab"][aria-selected="true"] { color: var(--aster-m-accent); }
#QuickAccess-Menu [role="tab"].gpfocus { ${FOCUS} }
/* Steam's purple greys give way to the panel's own colour. */
#QuickAccess-Menu [style*="--indent-level"] { border-radius: 14px; background: rgb(244 244 241 / .05); }
#QuickAccess-Menu .DialogButton:not(.gpfocus) { background: rgb(244 244 241 / .09) !important; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .08); }
#QuickAccess-Menu .SliderTrack { --left-track-color: var(--aster-m-accent); }
#QuickAccess-Menu [role="checkbox"][aria-checked="true"] > div:first-child { background: var(--aster-m-accent) !important; }
#QuickAccess-Menu button { border-radius: 12px; transition: background .16s, box-shadow .16s, color .16s; }
#QuickAccess-Menu button.gpfocus { ${FOCUS} }
${
  popup.contextMenuContents && popup.contextMenuItem
    ? `
.${popup.contextMenuContents} { padding: 8px !important; border-radius: 20px; background: #17171a !important; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .12), 0 24px 60px rgb(0 0 0 / .6); animation: aster-popup-in .26s cubic-bezier(.16, 1, .3, 1) both; }
.${popup.contextMenuContents} > :first-child { margin-top: 0 !important; }
.${popup.contextMenuContents} > :last-child { margin-bottom: 0 !important; }
.${popup.contextMenuItem} { border-radius: 12px; background: transparent !important; transition: background .14s, color .14s; }
.${popup.contextMenuItem}.gpfocus { background: #f4f4f1 !important; color: #0b0b0c !important; }
`
    : ""
}
@keyframes aster-popup-in { from { opacity: 0; scale: .95; } }
@media (prefers-reduced-motion: reduce) { [data-aster-menu] [role="menu"] > div { animation: none !important; } }
`;

/** The colour the corner eye has taken from the game's art. */
const eyeColour = () =>
  mainDocument()?.querySelector<HTMLElement>(".aster-home .eye")?.style.getPropertyValue("--aster-iris") ?? "";

export function styleSteamMenus(): () => void {
  const { getGamepadNavigationTrees, gamepadContextMenuClasses, staticClasses } = DFL as any;
  const sheet = css(gamepadContextMenuClasses, staticClasses?.Title);
  const styled = new Set<Document>(),
    dragged = new Map<HTMLElement, () => void>();
  let page: Document | undefined, stopOutside: (() => void) | undefined;
  let friends: { at: HTMLElement; stop: () => void } | undefined;
  const clear = () => {
    for (const doc of styled) {
      doc.getElementById(ID)?.remove();
      doc.querySelector("[data-aster-menu]")?.removeAttribute("data-aster-menu");
    }
    styled.clear();
    friends?.stop();
    friends = undefined;
    dragged.forEach((stop) => stop());
    dragged.clear();
    stopOutside?.();
    page = stopOutside = undefined;
  };
  const look = () => {
    if (!currentSettings().enabled || !currentSettings().menus) return clear();
    const main = mainDocument();
    if (main && main !== page) {
      stopOutside?.();
      page = main;
      stopOutside = closeOutside(
        main,
        () => dragged.size > 0 && isMainMenuOpen(),
        () => DFL.Navigation.CloseSideMenus(),
      );
    }
    for (const tree of getGamepadNavigationTrees?.() ?? []) {
      const element: HTMLElement | undefined = tree?.m_Root?.m_element ?? tree?.Root?.Element;
      const doc = element?.ownerDocument;
      if (!element || !doc?.head) continue;
      if (tree.m_ID === "MainNavMenuContainer") {
        element.setAttribute("data-aster-menu", "");
        for (const [old, stop] of dragged)
          if (!old.isConnected) {
            stop();
            dragged.delete(old);
          }
        if (!dragged.has(element)) dragged.set(element, dragScroll(element));
        if (friends?.at !== element || !element.isConnected) {
          friends?.stop();
          friends = currentSettings().duo
            ? { at: element, stop: menuFriends(element, isMainMenuOpen, eyeColour) }
            : undefined;
        } else if (!currentSettings().duo) {
          friends.stop();
          friends = undefined;
        }
      }
      const { innerWidth = 0, innerHeight = 0 } = doc.defaultView ?? {},
        zoom = menuZoom(currentSettings().input, innerWidth, innerHeight);
      const vars = `${steamVars("aster-m", currentSettings())} --aster-m-zoom: ${zoom};`,
        old = doc.getElementById(ID);
      if (old?.dataset.look === vars) continue;
      const style = old ?? doc.createElement("style");
      style.id = ID;
      style.dataset.look = vars;
      style.textContent = `:root { ${vars} }${sheet}`;
      if (!old) doc.head.append(style);
      styled.add(doc);
    }
  };
  const rest = every(2000, () => {
    try {
      look();
    } catch (error) {
      note("menus keep Steam's look", error);
      rest();
    }
  });
  return () => {
    rest();
    clear();
  };
}
