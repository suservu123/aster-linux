// Loads store details for the chosen game.
//
// Uses: ../../core/store.ts, ../../steam/steam.ts, ../../steam/storeInfo.ts
// Used by: ./useEyeStory.ts, ./useHomeState.ts

import { useEffect, useState, type RefObject } from "react";
import { type Game } from "../../steam/steam";
import { isKnown, loadInfo, RETRY_MS } from "../../core/store";
import type { StoreInfo } from "../../steam/storeInfo";

export function useInfo(
  game: Game | undefined,
  near: (Game | undefined)[],
  youtube: boolean,
  root: RefObject<HTMLDivElement | null>,
): StoreInfo | null | undefined {
  const [found, setFound] = useState<{ id: number; info: StoreInfo | null }>();
  const id = game?.id;
  useEffect(() => {
    if (!game) return;
    let current = true;
    const win = root.current!.ownerDocument.defaultView!;
    let again: ReturnType<typeof setTimeout>;
    const ask = async (tries: number) => {
      const info = await loadInfo(win, game, youtube).catch(() => null);
      if (!current) return;
      setFound({ id: game.id, info });
      if (!isKnown(game, youtube) && tries < RETRY_MS.length) again = setTimeout(ask, RETRY_MS[tries], tries + 1);
    };
    void ask(0);
    const timer = setTimeout(
      () => near.forEach((other) => other && loadInfo(win, other, youtube).catch(() => {})),
      300,
    );
    return () => {
      current = false;
      clearTimeout(timer);
      clearTimeout(again);
    };
  }, [id, youtube]);
  return found && found.id === id ? found.info : undefined;
}
