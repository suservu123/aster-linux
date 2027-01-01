// Builds the buttons of the open game's page.
//
// Uses: ./actions.ts, ../hooks/useHomeState.ts, ../../pages/GamePage.tsx, ../../steam/live.ts,
//   ../../steam/steamMenu.tsx, ../../video/sounds.ts
// Used by: ../Home.tsx

import { actionsFor, type Ask } from "../../pages/GamePage";

import { openGameMenu } from "../../steam/steamMenu";

import type { CloudState } from "../../steam/live.ts";
import { sound as play } from "../../video/sounds";

import type { HomeState } from "../hooks/useHomeState.ts";
import type { HomeActions } from "./actions.ts";

export function buildActions(h: HomeState, a: HomeActions, cloud?: CloudState | null, ask?: Ask) {
  const { downloads, game, page, root, setArmed, setOption, setZone, top } = h;
  const { goTo, openTrophies } = a;
  const actions =
    game && page
      ? actionsFor(
          game,
          !!top?.details.achievements,
          () => {
            if (openGameMenu(game.app, root.current!)) return;
            play("show");
            setOption(0);
            setArmed(false);
            setZone("options");
          },
          () => void openTrophies(),
          () => goTo("downloads"),
          downloads.find((one) => one.id === game.id),
          cloud,
          ask,
        )
      : [];
  return actions;
}
