// Takes accent colours from the chosen game's art.
//
// Uses: ../../core/settings.ts, ../../core/store.ts, ../../steam/steam.ts, ../../theme/colours.ts
// Used by: ./useBackdrop.ts, ../../pages/DownloadPage.tsx, ../../pages/settings/Appearance.tsx,
//   ../../pages/settings/Companion.tsx, ../../pages/settings/Misc.tsx

import { useEffect, useState, type RefObject } from "react";
import { gameColours } from "../../theme/colours";
import { useSettings } from "../../core/settings";
import { type Game } from "../../steam/steam";
import { get } from "../../core/store";

export function useColours(game: Game | null | undefined, root: RefObject<HTMLDivElement | null>): string[] {
  const [found, setFound] = useState<{ id: number; colours: string[] }>();
  const id = game?.id;
  useEffect(() => {
    let current = true;
    if (game)
      void gameColours(root.current!.ownerDocument.defaultView!, game, get).then(
        (colours) => current && setFound({ id: game.id, colours }),
      );
    return () => {
      current = false;
    };
  }, [id]);
  const { dynamic } = useSettings(),
    first = found?.colours[0];
  useEffect(() => {
    if (dynamic && first) root.current?.style.setProperty("--aster-accent", first);
    else root.current?.style.removeProperty("--aster-accent");
  }, [dynamic, first]);
  return found?.colours ?? [];
}
