// Steam's own menu for a game, with everything in it: favourites, collections, Manage, and what other plugins add.
import * as DFL from "@decky/ui";
import type { ComponentType, ReactNode } from "react";

type GameMenu = ComponentType<{ overview: any; client: string; launchSource: number; bInGamepadUI: boolean; omitPrimaryAction: boolean; additionalActions: ReactNode; ownerWindow: Window }>;
let found: GameMenu | null | undefined;

const isMenuClass = (value: any) => !!(value?.prototype?.AddToFavorites && value.prototype.BuildManageSubmenu);
const sourceOf = (value: any): string => (typeof value === "function" ? Function.prototype.toString.call(value) : "");

/** The small function around the menu's class. Steam's Play button is wrapped the same way, so what it draws is checked. */
function gameMenu(): GameMenu | null {
  if (found !== undefined) return found;
  const { findVar, findModuleByExport, fakeRenderComponent } = DFL as any;
  try {
    // Newer clients keep both private to their module, which only newer Decky versions can look into.
    const name = findVar?.(isMenuClass)?.name;
    found = name && findVar((value: any) => sourceOf(value).includes(`(${name},{navigator:`));
    found ||= Object.values<any>(findModuleByExport?.((e: any) => e?.toString?.().includes("().LibraryContextMenu")) ?? {}).find((value) => {
      if (!sourceOf(value).includes("navigator:")) return false;
      try {
        return isMenuClass(fakeRenderComponent(value)?.type);
      } catch {
        return false;
      }
    });
  } catch (error) {
    console.warn("[Aster] Steam's game menu not found", error);
  }
  return (found ||= null);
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
