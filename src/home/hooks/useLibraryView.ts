// Library tabs, search and the chosen card. Rules: ../../library/tabs.ts. Drawing: ../view/LibraryArea.tsx.
//
// Uses: ../../core/settings.ts, ../memory.ts, ../../library/tabs.ts, ../../steam/downloads.ts, ../../steam/steam.ts
// Used by: ./useHomeState.ts

import { useEffect, useMemo, useState } from "react";

import { watchDownloads, type Download } from "../../steam/downloads";

import { cardOf, libraryTabs, findGames, sortGames } from "../../library/tabs";

import { useSettings } from "../../core/settings";

import { readLibrary } from "../../steam/steam";

import { memory, clamp } from "../memory.ts";

export function useLibraryView(browsing: boolean, grown: number) {
  const [tab, setTab] = useState(memory.lastLibrary.tab);
  const [places, setPlaces] = useState(memory.lastLibrary.places);
  const [downloads, setDownloads] = useState<Download[]>([]);
  useEffect(() => watchDownloads(setDownloads), []);
  const { sort } = useSettings();
  const [search, setSearch] = useState(memory.lastLibrary.search);
  const [typing, setTyping] = useState(memory.lastLibrary.search === "");
  const { tabs, found } = useMemo(() => {
    if (!browsing) return { tabs: [], found: null };
    const { games: all, favorites } = readLibrary(),
      sorted = sortGames(all, sort);
    return { tabs: libraryTabs(sorted, favorites), found: search?.trim() ? findGames(sorted, search) : null };
  }, [browsing, downloads.length, sort, search, grown]);
  const tabAt = clamp(tab, tabs.length);
  const tabId = found ? "search" : tabs[tabAt]?.id,
    cards = found ?? tabs[tabAt]?.games ?? [];
  const cardAt = cardOf(cards, places[tabId]);
  const gridOf = found ? ".lib-found" : ".lib-grid:not([aria-hidden=true])";
  const [hit, setHit] = useState(false);
  useEffect(() => {
    setHit(false);
    if (!found?.length) return;
    const timer = setTimeout(() => setHit(true), 260);
    return () => clearTimeout(timer);
  }, [search]);
  const verdictOfSearch =
    !browsing || !found ? "" : !found.length ? ` is-miss miss-${search!.length % 2}` : hit ? " is-hit" : "";
  const setCard = (at: number) => setPlaces((now) => ({ ...now, [tabId]: { at, id: cards[at].id } }));
  Object.assign(memory.lastLibrary, { tab, places, search });
  return {
    tab,
    setTab,
    places,
    setPlaces,
    downloads,
    sort,
    search,
    setSearch,
    typing,
    setTyping,
    tabs,
    found,
    tabAt,
    tabId,
    cards,
    cardAt,
    gridOf,
    verdictOfSearch,
    setCard,
  };
}
