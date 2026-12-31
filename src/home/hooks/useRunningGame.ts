// The game that is running now: select it on the shelf when the player comes back.
//
// Uses: ./useLive.ts, ../memory.ts, ../../steam/steam.ts
// Used by: ./useHomeState.ts

import type { RefObject } from "react";
import { useEffect, useRef } from "react";

import { isRunning, type Game } from "../../steam/steam";

import { useLive } from "../hooks/useLive";

import { memory } from "../memory.ts";
import type { Zone } from "../memory.ts";

export function useRunningGame(
  root: RefObject<HTMLDivElement | null>,
  zone: Zone,
  games: Game[],
  game: Game | undefined,
  setSelected: (id: number | null) => void,
  setButton: (at: number) => void,
) {
  const live = useLive();
  useEffect(() => {
    if (!live) return;
    const doc = root.current!.ownerDocument;
    const show = () => {
      if (
        doc.visibilityState === "visible" &&
        zoneNow.current === "shelf" &&
        gamesNow.current.some(({ id }) => id === live.id)
      )
        setSelected((memory.lastSelected = live.id));
    };
    show();
    doc.addEventListener("visibilitychange", show);
    return () => doc.removeEventListener("visibilitychange", show);
  }, [live?.id]);
  const zoneNow = useRef(zone),
    gamesNow = useRef(games);
  zoneNow.current = zone;
  gamesNow.current = games;
  const runs = !!game && isRunning(game);
  useEffect(() => {
    if (!runs) setButton(0);
  }, [runs]);
  return { live, runs };
}
