// What happens when something is opened, picked or closed. Called by ./buttons.ts, ./dpad.ts and ../view/.
//
// Uses: ../../animation/eye/signals.ts, ../../animation/launch/Launch.tsx, ../../animation/motion.tsx,
//   ../../components/corner/places.tsx, ../../core/settings.ts, ../hooks/useHomeState.ts, ../memory.ts, ../tonight.ts,
//   ../../library/tabs.ts, ../../pages/Wifi.tsx, ../../steam/steam.ts, ../../video/sounds.ts
// Used by: ../Home.tsx, ./buttons.ts, ./dpad.ts, ./list.ts, ./paging.ts, ../hooks/useControlEffects.ts,
//   ../view/props.ts

import { Navigation } from "@decky/ui";
import { useRef } from "react";

import { openSettings, type Going } from "../../components/corner/places";

import { refuse } from "../../animation/eye/signals";

import { SORTS } from "../../library/tabs";
import { isLaunching, launch } from "../../animation/launch/Launch";
import { change } from "../../core/settings";
import { dive, nudge, takeOff } from "../../animation/motion";

import { canManageWifi } from "../../pages/Wifi";

import { pickTonight, reelOf, STOP_AT } from "../tonight";

import { isRunning, openNetworkSettings, readLibrary, type Game } from "../../steam/steam";

import { sound as play } from "../../video/sounds";

import type { HomeState } from "../hooks/useHomeState.ts";
import { memory, LIBRARY, TONIGHT, clamp } from "../memory.ts";
export type HomeActions = ReturnType<typeof makeActions>;

export function makeActions(h: HomeState) {
  const {
    add,
    addRows,
    armed,
    browsing,
    cardAt,
    cards,
    game,
    games,
    gridOf,
    index,
    landed,
    library,
    option,
    options,
    page,
    reel,
    remember,
    room,
    root,
    search,
    setAdding,
    setAnswer,
    setArmed,
    setButton,
    setCard,
    setCorner,
    setDirection,
    setGrown,
    setGuest,
    setLanded,
    setOption,
    setPlace,
    setPlaces,
    setPlus,
    setReel,
    setSearch,
    setSelected,
    setShot,
    setTab,
    setTyping,
    setWifi,
    setZone,
    shownTonight,
    sort,
    tabAt,
    tabs,
    typing,
    wifi,
    wifiRows,
    zone,
  } = h;
  const steamTrophies = () => Navigation.Navigate(`/library/app/${game!.id}/achievements/my/individual`);
  const openTrophies = () => {
    if (room === null) return steamTrophies();
    play("show");
    setPlace({ side: room && !room.locked.length ? "done" : "locked", locked: 0, done: 0 });
    setZone("trophies");
  };
  const start = (one: Game) => (isRunning(one) ? Navigation.Navigate("/apprunning") : launch(one));
  const openTonight = () => {
    const { games: all } = readLibrary(),
      chosen = pickTonight(all, Date.now() / 1000, shownTonight.current, new Set(games.map(({ id }) => id)));
    if (isLaunching() || !chosen) return refuse();
    shownTonight.current.add(chosen.id);
    play("show");
    setCorner(null);
    setLanded(false);
    setAnswer(0);
    setReel(reelOf(all, chosen));
    setZone("tonight");
  };
  const answerTonight = (at: number) => {
    if (!landed) return;
    if (at) return openTonight();
    const chosen = reel[STOP_AT],
      onShelf = games.findIndex(({ id }) => id === chosen.id);
    if (onShelf >= 0) return open(onShelf);
    play("into");
    visit(chosen);
  };
  const select = (next: number) => {
    memory.lastSelected = games[next]?.id ?? (next > games.length ? TONIGHT : LIBRARY);
    setDirection(next > index ? "r" : "l");
    setSelected(memory.lastSelected);
  };
  const open = (at: number) => {
    if (at > games.length) return openTonight();
    if (!games[at]) {
      memory.lastLibrary.within = true;
      play("into");
      return setZone("library");
    }
    play("into");
    remember();
    memory.openPage = memory.lastSelected = games[at].id;
    setSelected(memory.lastSelected);
    setButton(0);
    setShot(0);
    setZone("actions");
  };
  const openCard = (at: number) => {
    if (!cards[at]) return;
    play("into");
    dive(root.current!, root.current!.querySelector<HTMLElement>(`${gridOf} .lib-card[data-at="${at}"]`));
    setCard(at);
    visit(cards[at]);
  };
  const visit = (one: Game) => {
    setGuest(one);
    memory.openPage = one.id;
    setButton(0);
    setShot(0);
    setZone("actions");
  };
  const look = (word: string | null) => {
    if (isLaunching()) return;
    setCorner(null);
    setZone("library");
    setSearch(word);
    setTyping(word !== null);
    setPlaces((now) => ({ ...now, search: undefined }));
  };
  const turnTo = (next: number) => {
    setPlus(false);
    if (clamp(next, tabs.length) === tabAt) return bump(next - tabAt, 0);
    play("tab");
    setTab(clamp(next, tabs.length));
  };
  const resort = () => {
    if (isLaunching()) return;
    play("tab");
    if (zone === "library" && !typing && cards.length) setCard(cardAt);
    change({ sort: SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length] });
    root.current!.querySelector(".lib-strip")?.animate(
      [
        { opacity: 0, translate: "0 1.5%" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 320, easing: "cubic-bezier(.2, .8, .2, 1)" },
    );
  };
  const pick = (at: number) => {
    const item = options[at];
    setOption(at);
    if (!item) return;
    if (item.confirm && !(armed && at === option)) return setArmed(true);
    setZone("actions");
    item.run();
  };
  const openMenu = () => {
    if (isLaunching()) return;
    setCorner(null);
    Navigation.OpenMainMenu();
  };
  const openDownloads = () => {
    takeOff(root.current!, ".hero-logo");
    Navigation.Navigate("/library/downloads");
  };
  const goTo = (place: Going) => {
    if (isLaunching()) return;
    play(place === "home" ? "out" : "into");
    if (place === "downloads") return openDownloads();
    if (place === "settings") return openSettings();
    if (page) {
      memory.openPage = null;
      setGuest(null);
    }
    if (place !== "home") {
      memory.lastLibrary.within = true;
      return look(place === "search" ? "" : null);
    }
    setCorner(null);
    if (browsing || page) leaveLibrary();
  };
  const leaveLibrary = () => {
    memory.lastLibrary.within = false;
    if (library) Navigation.Navigate("/library/home");
    else setZone("shelf");
  };
  const pressEye = browsing
    ? () => {
        play(search === null ? "show" : "hide");
        look(search === null ? "" : null);
      }
    : openMenu;
  const bumped = useRef(false);
  const bump = (x: number, y: number) => {
    bumped.current = true;
    nudge(root.current!, x, y);
    play("edge", x, y);
    refuse();
  };
  const openWifi = () => {
    setCorner("wifi");
    if (wifi !== null) setWifi(null);
    else if (canManageWifi()) {
      play("show");
      setWifi(0);
    } else openNetworkSettings();
  };
  const openAdd = () => {
    play("show");
    setCorner(null);
    setZone("tabs");
    setPlus(true);
    setGrown(0);
    setAdding(0);
  };
  const pickAdd = (at: number) => {
    if (at < add.list) setAdding(at);
    if (addRows[at].run) addRows[at].run!();
    else bump(1, 0);
  };
  const pickWifi = (at: number) => {
    const row = wifiRows[at];
    setWifi(row.key === "settings" || row.key === "cable" ? null : at);
    if (row.run) row.run();
    else bump(1, 0);
  };
  const toFound = () => {
    if (cards.length && search?.trim()) setTyping(false);
  };

  return {
    steamTrophies,
    openTrophies,
    start,
    openTonight,
    answerTonight,
    select,
    open,
    openCard,
    visit,
    look,
    turnTo,
    resort,
    pick,
    openMenu,
    goTo,
    leaveLibrary,
    pressEye,
    bump,
    openWifi,
    openAdd,
    pickAdd,
    pickWifi,
    toFound,
  };
}
