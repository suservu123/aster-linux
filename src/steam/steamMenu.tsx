// Opens Steam's own menu for a game.
//
// Uses: ../core/log.ts
// Used by: ../home/Home.tsx, ../home/controls/list.ts

import { note } from "../core/log";
import * as DFL from "@decky/ui";
import type { ComponentType, ReactNode } from "react";

type GameMenu = ComponentType<{
  overview: any;
  client: string;
  launchSource: number;
  bInGamepadUI: boolean;
  omitPrimaryAction: boolean;
  additionalActions: ReactNode;
  ownerWindow: Window;
}>;
let found: GameMenu | null | undefined;

const isMenuClass = (value: any) => !!(value?.prototype?.AddToFavorites && value.prototype.BuildManageSubmenu);
const sourceOf = (value: any): string => (typeof value === "function" ? Function.prototype.toString.call(value) : "");

function gameMenu(): GameMenu | null {
  if (found !== undefined) return found;
  const { findVar, findModuleByExport, fakeRenderComponent } = DFL as any;
  try {
    const name = findVar?.(isMenuClass)?.name;
    found = name && findVar((value: any) => sourceOf(value).includes(`(${name},{navigator:`));
    found ||= Object.values<any>(
      findModuleByExport?.((e: any) => e?.toString?.().includes("().LibraryContextMenu")) ?? {},
    ).find((value) => {
      if (!sourceOf(value).includes("navigator:")) return false;
      try {
        return isMenuClass(fakeRenderComponent(value)?.type);
      } catch {
        return false;
      }
    });
  } catch (error) {
    note("Steam's game menu not found", error);
  }
  return (found ||= null);
}

export function openGameMenu(app: any, element: HTMLElement): boolean {
  const Menu = gameMenu();
  if (!Menu || !DFL.showContextMenu) return false;
  try {
    DFL.showContextMenu(
      <Menu
        overview={app}
        client="mostavailable"
        launchSource={100}
        bInGamepadUI
        omitPrimaryAction
        additionalActions={null}
        ownerWindow={element.ownerDocument.defaultView!}
      />,
      element,
    );
    return true;
  } catch (error) {
    note("Steam's game menu did not open", error);
    return false;
  }
}
