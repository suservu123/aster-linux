// All state of the Home screen, gathered from the small hooks in this folder. Actions: ../controls/.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/intro.ts, ../../animation/motion.tsx,
//   ../../components/corner/places.tsx, ../../core/settings.ts, ../../core/unit.ts, ./useBackdrop.ts, ./useCursor.ts,
//   ./useEyeStory.ts, ./useInfo.ts, ./useLibraryView.ts, ./useMenuPause.ts, ./usePageMove.ts, ./usePanels.ts,
//   ./useRunningGame.ts, ./useScenes.ts, ./useSelection.ts, ./useTrailerPreload.ts, ./useTrophyRoom.ts, ./useZone.ts,
//   ../memory.ts, ../../pages/GamePage.tsx, ../../steam/steam.ts, ../../theme/useFit.ts, ../../video/sounds.ts
// Used by: ../Home.tsx, ../controls/actions.ts, ../controls/list.ts, ./useEyeMood.ts, ../view/types.ts

import type { Going } from "../../components/corner/places.tsx";
import { useEffect, useRef, useState } from "react";

import { cornerButtons } from "../../components/corner/places";

import { stand } from "../../animation/eye/signals";

import { optionsFor } from "../../pages/GamePage";

import { columnsOf } from "../../core/unit";
import { useFit } from "../../theme/useFit";

import { useSettings } from "../../core/settings";
import { useLowPower } from "../../animation/motion";

import { type Game } from "../../steam/steam";

import { onReplay, takeIntro } from "../../animation/intro";

import { warmSounds } from "../../video/sounds";

import { nextFinale } from "../hooks/useScenes";

import { useInfo } from "../hooks/useInfo";
import { usePageMove } from "../hooks/usePageMove";

import { memory } from "../memory.ts";
import { useZone } from "./useZone.ts";
import { useMenuPause } from "./useMenuPause.ts";
import { usePanels } from "./usePanels.ts";
import { useCursor } from "./useCursor.ts";
import { useSelection } from "./useSelection.ts";
import { useLibraryView } from "./useLibraryView.ts";
import { useBackdrop } from "./useBackdrop.ts";
import { useEyeStory } from "./useEyeStory.ts";
import { useTrailerPreload } from "./useTrailerPreload.ts";
import { useTrophyRoom } from "./useTrophyRoom.ts";
import { useRunningGame } from "./useRunningGame.ts";

export interface HomeProps {
  games: Game[];
  trailers: boolean;
  sound: boolean;
  youtube: boolean;
  library: boolean;
}

export type HomeState = ReturnType<typeof useHomeState>;

export function useHomeState({ games, trailers: chosen, sound, youtube, library }: HomeProps, onAddDone: () => void) {
  const trailers = !useLowPower() && chosen;
  const root = useRef<HTMLDivElement>(null),
    columns = useFit<number>(root, columnsOf, 8);
  useEffect(() => {
    const timer = setTimeout(warmSounds, 600);
    return () => clearTimeout(timer);
  }, []);
  const [selected, setSelected] = useState(memory.lastSelected);
  const [focused, setFocused] = useState(true);
  const [direction, setDirection] = useState<"l" | "r">("r");
  useMenuPause(root, focused);
  const { zone, setZone } = useZone(games, library);
  const panels = usePanels(onAddDone);
  const { corner, adding, grown } = panels;
  const here = focused && !corner && adding === null;
  const cursor = useCursor(root);
  const { index, guest, setGuest, game } = useSelection(games, library, selected, setZone);
  const browsing = zone === "library" || zone === "tabs";
  const view = useLibraryView(browsing, grown);
  const { downloads, search, typing, gridOf, cards, cardAt } = view;
  const seen = browsing ? cards[cardAt] : game;
  const backdrop = useBackdrop(root, seen, game, games, downloads, trailers, youtube);
  const { stage, top } = backdrop;
  const info = useInfo(
    browsing ? undefined : game,
    guest ? [] : [games[index + 1], games[index - 1]],
    trailers && youtube,
    root,
  );
  const media = info?.media ?? [];
  const { intro } = useSettings();
  const [waking, setWaking] = useState(() => (takeIntro(intro) ? nextFinale() : ""));
  useEffect(
    () =>
      onReplay(() => {
        setZone("shelf");
        setWaking(nextFinale());
      }),
    [],
  );
  const page = zone !== "shelf" && zone !== "tonight" && !browsing;
  const spot: Going | undefined = page ? undefined : !browsing ? "home" : search === null ? "library" : "search";
  const buttons = cornerButtons();
  useEffect(() => stand(!browsing ? null : search === null ? "search" : "field"), [browsing, search === null]);
  useEffect(() => {
    if (!typing) return;
    return () => root.current?.querySelector<HTMLElement>(".pad")?.focus();
  }, [typing]);
  const remember = usePageMove(root, page);
  useEyeStory(seen, game, guest, search, zone, info);
  const preload = useTrailerPreload(
    root,
    stage,
    games,
    index,
    direction,
    game,
    guest,
    waking,
    trailers,
    youtube,
    browsing,
    zone,
    gridOf,
  );
  const trophies = useTrophyRoom(page, game, top);
  const running = useRunningGame(root, zone, games, game, setSelected, cursor.setButton);
  const [reel, setReel] = useState<Game[]>([]),
    [landed, setLanded] = useState(false),
    [answer, setAnswer] = useState(0);
  const shownTonight = useRef(new Set<number>());
  const bumped = useRef(false);
  const options = game && zone === "options" ? optionsFor(game) : [];
  const playable = seen?.installed ? seen : undefined;

  return {
    ...panels,
    ...cursor,
    ...view,
    ...backdrop,
    ...preload,
    ...trophies,
    ...running,
    games,
    trailers,
    sound,
    youtube,
    library,
    root,
    columns,
    selected,
    setSelected,
    focused,
    setFocused,
    direction,
    setDirection,
    zone,
    setZone,
    here,
    index,
    guest,
    setGuest,
    game,
    browsing,
    seen,
    info,
    media,
    waking,
    setWaking,
    page,
    spot,
    buttons,
    remember,
    reel,
    setReel,
    landed,
    setLanded,
    answer,
    setAnswer,
    shownTonight,
    bumped,
    options,
    playable,
  };
}
