// Gets the next trailers ready early, and remembers whether the Library should animate back.
//
// Uses: ../../animation/motion.tsx, ../memory.ts, ../../steam/steam.ts, ../../video/player/earlyTrailer.ts
// Used by: ./useHomeState.ts

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

import { dive } from "../../animation/motion";

import { type Game } from "../../steam/steam";

import { useEarlyTrailer, useFoundTrailers } from "../../video/player/earlyTrailer";

import type { Zone } from "../memory.ts";

export function useTrailerPreload(
  root: RefObject<HTMLDivElement | null>,
  stage: RefObject<HTMLDivElement | null>,
  games: Game[],
  index: number,
  direction: "l" | "r",
  game: Game | undefined,
  guest: Game | null,
  waking: string,
  trailers: boolean,
  youtube: boolean,
  browsing: boolean,
  zone: Zone,
  gridOf: string,
) {
  const ahead = direction === "r" ? 1 : -1;
  useEarlyTrailer(
    stage,
    waking ? undefined : game,
    !trailers || !youtube || browsing || guest
      ? []
      : waking
        ? [game]
        : [
            games[index + ahead],
            games[index - ahead],
            ...games
              .map((one, i) => [Math.abs(i - index), one] as const)
              .filter(([far, one]) => far > 1 && one.shortcut)
              .sort(([a], [b]) => a - b)
              .slice(0, 2)
              .map(([, one]) => one),
          ],
  );
  useFoundTrailers(root, games, trailers && youtube);
  const quiet = !!waking || browsing || zone === "viewer" || zone === "tonight";
  const rests = useRef({ quiet, count: 0 });
  if (rests.current.quiet && !quiet) rests.current.count++;
  rests.current.quiet = quiet;
  const returning = useRef(false);
  useLayoutEffect(() => {
    if (!browsing || !returning.current) return;
    returning.current = false;
    root
      .current!.querySelector(".lib-strip")
      ?.getAnimations()
      .forEach((rise) => rise.finish());
    dive(root.current!, root.current!.querySelector<HTMLElement>(`${gridOf} .lib-card[aria-current=true]`), true);
  }, [browsing]);
  return { quiet, rests, returning };
}
