// What the eye says on its own: opinion of a game in the Library, and a tour of its genres on the shelf.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/moods.ts, ../../animation/moods/drawing.ts,
//   ../../core/settings.ts, ./useInfo.ts, ./useScenes.ts, ../memory.ts, ../../steam/steam.ts
// Used by: ./useHomeState.ts

import { useEffect } from "react";

import { actsOf, MOODS, verdict, type MoodName } from "../../animation/moods";
import { stillAt } from "../../animation/moods/drawing";

import { duet, feel, leaveDuet } from "../../animation/eye/signals";

import { useSettings } from "../../core/settings";

import { readLibrary, type Game } from "../../steam/steam";

import { ROUNDS, PAUSE_MS } from "../hooks/useScenes";

import { useInfo } from "../hooks/useInfo";

import type { Zone } from "../memory.ts";

export function useEyeStory(
  seen: Game | undefined,
  game: Game | undefined,
  guest: Game | null,
  search: string | null,
  zone: Zone,
  info: ReturnType<typeof useInfo>,
) {
  const opinion = seen && !seen.installed ? verdict(seen.userScore || seen.score) : undefined;
  useEffect(() => {
    if (!opinion || search !== null || zone !== "library") return;
    const timer = setTimeout(() => feel(opinion), 380);
    return () => clearTimeout(timer);
  }, [seen?.id, opinion, zone]);
  const { genres } = useSettings();
  const acts = info === undefined ? undefined : !genres ? "" : actsOf(info?.genres ?? [], info?.facts.join()).join();
  useEffect(() => {
    if (!game || guest || zone !== "shelf" || acts === undefined) return;
    const last: MoodName = game.minutes >= 3000 || readLibrary().favorites.has(game.id) ? "smile" : "curious";
    const all = [...(acts ? (acts.split(",") as MoodName[]) : []), last];
    let timer = setTimeout(
      function show(i: number) {
        const name = all[i % all.length],
          ends = (i + 1) % all.length === 0;
        const together = duet(name);
        if (!together) feel(name);
        if (i + 1 < all.length * ROUNDS)
          timer = setTimeout(
            show,
            (together ? together + 200 : MOODS[name].ms * (ends ? 1 : stillAt(MOODS[name].ms))) + (ends ? PAUSE_MS : 0),
            i + 1,
          );
      },
      900,
      0,
    );
    return () => {
      clearTimeout(timer);
      leaveDuet();
    };
  }, [game?.id, zone, acts]);
}
