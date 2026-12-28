import { note } from "./log";
// Aster's look for Steam's own menus: the Steam menu, the "..." menu and every menu that pops up.
// They may live in windows of their own. Their class names change with each client, so this holds on to roles and ids.
import * as DFL from "@decky/ui";
import { currentSettings } from "./settings";

const ID = "aster-menus";
const FOCUS = "background: #f4f4f1 !important; color: #0b0b0c !important; box-shadow: 0 0 0 2px #ffcf12, 0 6px 22px rgb(255 207 18 / .22) !important;";

const css = (popup: { contextMenuItem?: string; contextMenuContents?: string } = {}, title = "") => `
[data-aster-menu] [role="menu"] {
  background: linear-gradient(165deg, rgb(32 32 37 / .94), rgb(13 13 15 / .97)) !important; border-radius: 0 22px 22px 0;
  box-shadow: inset -1px 0 rgb(244 244 241 / .1), 18px 0 50px rgb(0 0 0 / .45) !important;
}
[data-aster-menu] [role="menuitem"] {
  width: calc(100% - 36px) !important; margin: 0 14px; padding: 0 14px !important; box-sizing: border-box; border-radius: 14px; background: transparent;
  transform-origin: 0 50% !important; animation: none !important; transition: transform .28s cubic-bezier(.2, .8, .2, 1), background .16s, box-shadow .16s, color .16s !important;
}
[data-aster-menu] [role="menu"] > div { overflow: visible !important; }
/* The bar beside the page that is open. */
[data-aster-menu] [role="menuitem"] > :nth-last-child(3) { background: #ffcf12 !important; }
[data-aster-menu] [role="menuitem"]:not(.gpfocus) { transform: none !important; }
[data-aster-menu] [role="menuitem"].gpfocus { transform: translateX(4px) scale(1.04) !important; ${FOCUS} }
[data-aster-menu] [role="menuitem"].gpfocus * { color: inherit !important; }
[data-aster-menu] [role="menu"].gpfocuswithin > div { animation: aster-menu-in .42s cubic-bezier(.16, 1, .3, 1) both; }
${Array.from({ length: 11 }, (_, i) => `[data-aster-menu] [role="menu"].gpfocuswithin > div:nth-child(${i + 2}) { animation-delay: ${(i + 1) * 28}ms; }`).join("\n")}
@keyframes aster-menu-in { from { opacity: 0; transform: translateX(-26px); } }

#QuickAccess-Menu { background: linear-gradient(200deg, #202025, #0d0d0f 70%) !important; border-radius: 22px 0 0 0; box-shadow: inset 1px 0 rgb(244 244 241 / .1); }
${title ? `#QuickAccess-Menu .${title} { background: #1c1c20 !important; box-shadow: none !important; }` : ""}
#QuickAccess-Menu [role="tablist"] { background: transparent !important; }
#QuickAccess-Menu [role="tab"] { border-radius: 14px; transition: transform .28s cubic-bezier(.2, .8, .2, 1), background .16s, box-shadow .16s, color .16s; }
#QuickAccess-Menu [role="tab"][aria-selected="true"] { color: #ffcf12; }
#QuickAccess-Menu [role="tab"].gpfocus { ${FOCUS} }
#QuickAccess-Menu button { border-radius: 12px; transition: background .16s, box-shadow .16s, color .16s; }
#QuickAccess-Menu button.gpfocus { ${FOCUS} }
${popup.contextMenuContents && popup.contextMenuItem ? `
.${popup.contextMenuContents} { padding: 8px !important; border-radius: 20px; background: #17171a !important; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .12), 0 24px 60px rgb(0 0 0 / .6); animation: aster-popup-in .26s cubic-bezier(.16, 1, .3, 1) both; }
.${popup.contextMenuContents} > :first-child { margin-top: 0 !important; }
.${popup.contextMenuContents} > :last-child { margin-bottom: 0 !important; }
.${popup.contextMenuItem} { border-radius: 12px; background: transparent !important; transition: background .14s, color .14s; }
.${popup.contextMenuItem}.gpfocus { background: #f4f4f1 !important; color: #0b0b0c !important; }
` : ""}
@keyframes aster-popup-in { from { opacity: 0; scale: .95; } }
@media (prefers-reduced-motion: reduce) { [data-aster-menu] [role="menu"] > div { animation: none !important; } }
`;

/** Restyles Steam's menus for as long as the setting is on, until the returned function is called. */
export function styleSteamMenus(): () => void {
  const { getGamepadNavigationTrees, gamepadContextMenuClasses, staticClasses } = DFL as any;
  const sheet = css(gamepadContextMenuClasses, staticClasses?.Title);
  const styled = new Set<Document>();
  const clear = () => {
    for (const doc of styled) {
      doc.getElementById(ID)?.remove();
      doc.querySelector("[data-aster-menu]")?.removeAttribute("data-aster-menu");
    }
    styled.clear();
  };
  const look = () => {
    if (!currentSettings().enabled || !currentSettings().menus) return clear();
    for (const tree of getGamepadNavigationTrees?.() ?? []) {
      const element: HTMLElement | undefined = tree?.m_Root?.m_element ?? tree?.Root?.Element;
      const doc = element?.ownerDocument;
      if (!element || !doc?.head) continue;
      if (tree.m_ID === "MainNavMenuContainer") element.setAttribute("data-aster-menu", "");
      if (doc.getElementById(ID)) continue;
      const style = doc.createElement("style");
      style.id = ID;
      style.textContent = sheet;
      doc.head.append(style);
      styled.add(doc);
    }
  };
  const timer = setInterval(() => {
    try {
      look();
    } catch (error) {
      note("menus keep Steam's look", error);
      clearInterval(timer);
    }
  }, 2000);
  return () => {
    clearInterval(timer);
    clear();
  };
}
