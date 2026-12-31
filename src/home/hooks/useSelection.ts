// Which game is chosen: on the shelf, or one opened from the Library ("guest").
//
// Uses: ../../core/front.ts, ./useShelf.ts, ../memory.ts, ../../steam/steam.ts
// Used by: ./useHomeState.ts

import { useEffect, useRef, useState } from "react";
import { every } from "../../core/front";

import { mainWindow, gameById, type Game } from "../../steam/steam";

import { signature } from "../hooks/useShelf";

import { memory, LIBRARY, TONIGHT, cameAnew } from "../memory.ts";
import type { Zone } from "../memory.ts";

export function useSelection(games: Game[], library: boolean, selected: number | null, setZone: (zone: Zone) => void) {
  const lastIndex = useRef(0);
  const slot =
    selected === LIBRARY
      ? games.length
      : selected === TONIGHT
        ? games.length + 1
        : games.findIndex((g) => g.id === selected);
  const index = slot >= 0 ? slot : Math.min(lastIndex.current, games.length - 1);
  lastIndex.current = index;
  const [guest, setGuest] = useState(() =>
    memory.lastLibrary.within && memory.openPage !== null ? gameById(memory.openPage) : null,
  );
  useEffect(
    () =>
      mainWindow()?.m_history?.listen?.((to: { pathname?: string }) => {
        if (to?.pathname !== (library ? "/library" : "/library/home") || !cameAnew()) return;
        memory.openPage = null;
        memory.lastLibrary.within = library;
        setGuest(null);
        setZone(library ? "library" : "shelf");
      }),
    [],
  );
  const guestId = guest?.id;
  useEffect(() => {
    if (!guestId) return;
    return every(2000, () => {
      const next = gameById(guestId);
      if (next) setGuest((now) => (now && signature([now]) !== signature([next]) ? next : now));
    });
  }, [guestId]);
  const game: Game | undefined = guest ?? games[index];
  return { index, guest, setGuest, game };
}
