// Builds the list of games on the shelf.
//
// Uses: ../../core/front.ts, ../../steam/steam.ts
// Used by: ../Home.tsx, ./useSelection.ts

import { useEffect, useState } from "react";
import { every } from "../../core/front";
import { readShelf, type Game } from "../../steam/steam";

export const signature = (games: Game[]) =>
  games.map((g) => [g.id, g.installed, g.minutes, g.lastPlayed, g.covers[0]].join()).join("|");

export function useShelf(): Game[] {
  const [games, setGames] = useState(readShelf);
  useEffect(() => {
    return every(2000, () => {
      const next = readShelf();
      setGames((now) => (signature(now) === signature(next) ? now : next));
    });
  }, []);
  return games;
}
