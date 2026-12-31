// Pauses the trailer while Steam's main menu is open over Aster.
//
// Uses: ../../core/front.ts, ../../steam/steam.ts, ../../video/player/pause.ts
// Used by: ./useHomeState.ts

import type { RefObject } from "react";
import { useEffect } from "react";
import { every } from "../../core/front";

import { isMainMenuOpen } from "../../steam/steam";

import { menuOpen } from "../../video/player/pause";

export function useMenuPause(root: RefObject<HTMLDivElement | null>, focused: boolean) {
  useEffect(() => {
    if (focused) return;
    let open = false;
    const tell = (now: boolean) => {
      if (now === open) return;
      open = now;
      menuOpen(root.current!, now);
    };
    const here = root.current!,
      rest = every(150, () => tell(isMainMenuOpen()));
    return () => {
      rest();
      if (open) menuOpen(here, false);
    };
  }, [focused]);
}
