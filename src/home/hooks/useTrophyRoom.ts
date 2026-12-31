// Achievements of the open game, loaded when its page is shown.
//
// Uses: ../../core/log.ts, ./useScenes.ts, ../../pages/TrophyRoom.tsx, ../../steam/steam.ts, ../../steam/trophies.ts
// Used by: ./useHomeState.ts

import { note } from "../../core/log";

import { useEffect, useState } from "react";

import { loadTrophies, type Trophies } from "../../steam/trophies";
import { type Place } from "../../pages/TrophyRoom";
import { type Game } from "../../steam/steam";

import { useScenes } from "../hooks/useScenes";

export function useTrophyRoom(
  page: boolean,
  game: Game | undefined,
  top: ReturnType<typeof useScenes>[number] | undefined,
) {
  const [trophies, setTrophies] = useState<{ id: number; all: Trophies | null }>();
  const [place, setPlace] = useState<Place>({ side: "locked", locked: 0, done: 0 });
  const wanted = page && top?.game.id === game?.id && top?.details.achievements ? game?.id : undefined;
  const tally = top?.details.achievements;
  useEffect(() => {
    if (page && game && top?.game.id === game.id)
      note(
        `${game.name}: ${game.shortcut ? "not from Steam, no achievements" : tally ? `${tally.done}/${tally.total} achievements` : "achievements not known yet"}`,
      );
  }, [page, top?.game.id, tally?.total]);
  useEffect(() => {
    if (wanted === undefined) return;
    let current = true;
    void loadTrophies(wanted).then((all) => current && setTrophies({ id: wanted, all }));
    return () => {
      current = false;
    };
  }, [wanted]);
  const room = trophies?.id === game?.id ? trophies?.all : undefined;
  return { place, setPlace, room };
}
