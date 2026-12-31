// Art, colours and download shown behind the chosen game. Fades: ./useScenes.ts.
//
// Uses: ../../animation/motion.tsx, ./useColours.ts, ./useScenes.ts, ../memory.ts, ../../steam/downloads.ts,
//   ../../steam/steam.ts, ../../video/player/youtube.ts
// Used by: ./useHomeState.ts

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";

import { type Download } from "../../steam/downloads";

import { fly, useMood } from "../../animation/motion";

import { gameById, type Game } from "../../steam/steam";

import { warmYouTube } from "../../video/player/youtube";

import { useScenes } from "../hooks/useScenes";
import { useColours } from "../hooks/useColours";

import { memory } from "../memory.ts";

export function useBackdrop(
  root: RefObject<HTMLDivElement | null>,
  seen: Game | undefined,
  game: Game | undefined,
  games: Game[],
  downloads: Download[],
  trailers: boolean,
  youtube: boolean,
) {
  const scenes = useScenes(seen);
  const stage = useRef<HTMLDivElement>(null);
  const willNeedYouTube = trailers && youtube && games.some((one) => one.shortcut);
  useEffect(() => {
    if (!willNeedYouTube) return;
    const timer = setTimeout(() => warmYouTube(stage.current!), game?.shortcut ? 0 : 1500);
    return () => clearTimeout(timer);
  }, [willNeedYouTube]);
  const running = downloads.find((one) => one.status === "running");
  if (running) memory.lastLoad = running.id;
  const load = running ?? downloads.find((one) => one.status === "paused" && one.id === memory.lastLoad);
  const loadGame = load && gameById(load.id);
  const colours = useColours(loadGame ?? seen, root);
  const top = scenes[scenes.length - 1];
  const lively = useMood(root);
  useLayoutEffect(() => fly(root.current!, ".hero-logo"), [top?.logo]);
  return { scenes, stage, load, loadGame, colours, top, lively };
}
