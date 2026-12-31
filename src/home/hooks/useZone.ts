// Which part of the screen has focus (shelf, library, game page...), and what is restored after a rebuild.
//
// Uses: ../memory.ts, ../../steam/steam.ts
// Used by: ./useHomeState.ts

import type { Zone } from "../memory.ts";
import { useState } from "react";

import { type Game } from "../../steam/steam";

import { memory, cameAnew } from "../memory.ts";

export function useZone(games: Game[], library: boolean) {
  const [zone, setZone] = useState<Zone>(() => {
    const anew = cameAnew();
    memory.asked = false;
    if (anew || memory.lastLibrary.routed !== library) {
      memory.openPage = null;
      memory.lastLibrary.within = false;
    }
    memory.lastLibrary.routed = library;
    if (library) memory.lastLibrary.within = true;
    const kept =
      memory.openPage !== null &&
      (memory.lastLibrary.within ||
        (memory.openPage === memory.lastSelected && games.some((g) => g.id === memory.openPage)));
    return kept ? "actions" : memory.lastLibrary.within ? "library" : "shelf";
  });
  return { zone, setZone };
}
