// Live state of the running game.
//
// Uses: ../../core/front.ts, ../../steam/playtime.ts, ../../steam/steam.ts
// Used by: ./useRunningGame.ts

import { useEffect, useState } from "react";
import { every } from "../../core/front";
import { runningGames } from "../../steam/steam";
import { sessionMinutes } from "../../steam/playtime";

export function useLive(): { id: number; minutes: number } | null {
  const read = () => {
    const id = runningGames().slice(-1)[0];
    return id === undefined ? null : { id, minutes: sessionMinutes(id) };
  };
  const [live, setLive] = useState(read);
  useEffect(() => {
    return every(1000, () =>
      setLive((now) => {
        const next = read();
        return now?.id === next?.id && now?.minutes === next?.minutes ? now : next;
      }),
    );
  }, []);
  return live;
}
