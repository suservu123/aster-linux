// Steam's own menu for a game, with everything in it: favourites, collections, Manage, and what other plugins add.
import * as DFL from "@decky/ui";
import type { ComponentType, ReactNode } from "react";

type GameMenu = ComponentType<{ overview: any; client: string; launchSource: number; bInGamepadUI: boolean; omitPrimaryAction: boolean; additionalActions: ReactNode; ownerWindow: Window }>;
let found: GameMenu | null | undefined;

const isGameMenu = (value: any) => typeof value === "function" && /navigator:\s*\w+,\s*instance:/.test(Function.prototype.toString.call(value));

/** Newer clients keep it private to its module, which only newer Decky versions can look into. */
function gameMenu(): GameMenu | null {
  if (found !== undefined) return found;
  try {
    const { findVar, findModuleByExport } = DFL as any;
    found = findVar?.(isGameMenu)
      ?? Object.values(findModuleByExport?.((e: any) => e?.toString?.().includes("().LibraryContextMenu")) ?? {}).find((e: any) => e?.toString?.().includes("navigator:"))
      ?? null;
  } catch (error) {
    console.warn("[Aster] Steam's game menu not found", error);
    found = null;
  }
  return found as GameMenu | null;
}

/** Opens it over `element`; false when this Steam or Decky does not offer it. */
export function openGameMenu(app: any, element: HTMLElement): boolean {
  const Menu = gameMenu();
  if (!Menu || !DFL.showContextMenu) return false;
  try {
    // 100 is what Steam passes from its own library.
    DFL.showContextMenu(
      <Menu overview={app} client="mostavailable" launchSource={100} bInGamepadUI omitPrimaryAction additionalActions={null} ownerWindow={element.ownerDocument.defaultView!} />,
      element,
    );
    return true;
  } catch (error) {
    console.warn("[Aster] Steam's game menu did not open", error);
    return false;
  }
}
