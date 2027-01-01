// What the Home remembers while Steam removes and rebuilds it, so the player returns to the same place.
//
// Uses: ../components/corner/places.tsx, ../library/tabs.ts, ../steam/steam.ts
// Used by: ./Home.tsx, ./controls/actions.ts, ./controls/buttons.ts, ./controls/dpad.ts, ./controls/paging.ts,
//   ./hooks/useBackdrop.ts, ./hooks/useEyeMood.ts, ./hooks/useEyeStory.ts, ./hooks/useHomeState.ts,
//   ./hooks/useLibraryView.ts, ./hooks/usePanels.ts, ./hooks/useRunningGame.ts, ./hooks/useSelection.ts,
//   ./hooks/useTrailerPreload.ts, ./hooks/useZone.ts, ./view/LibraryArea.tsx, ./view/Overlays.tsx, ./view/Shelf.tsx,
//   ./view/TopBar.tsx

import { Navigation } from "@decky/ui";

import { type Going } from "../components/corner/places";

import { type Places } from "../library/tabs";

import { mainWindow, readShelf } from "../steam/steam";

export const LIBRARY = -1;
export const TONIGHT = -2;
export const NO_COLOURS: string[] = [];
export type Zone = "shelf" | "library" | "tabs" | "actions" | "options" | "media" | "viewer" | "trophies" | "tonight";
export const clamp = (n: number, length: number) => Math.max(0, Math.min(length - 1, n));

export const memory = {
  lastSelected: null as number | null,
  lastLoad: 0,
  openPage: null as number | null,
  asked: false,
  tipTold: false,
  /** How many times in a row the held D-pad has repeated. */
  held: 0,
  lastLibrary: { routed: false, tab: 0, places: {} as Places, within: false, search: null as string | null },
};

export const cameAnew = () => !memory.asked && mainWindow()?.m_history?.action === "PUSH";

export function openHomeAt(place: Going | "page", id?: number) {
  if (place === "downloads" || place === "settings") return;
  const shelved = readShelf().some((game) => game.id === id);
  memory.lastLibrary.routed = false;
  memory.lastLibrary.within = place === "page" ? !shelved : place !== "home";
  memory.lastLibrary.search = place === "search" ? "" : null;
  memory.openPage = place === "page" ? id! : null;
  memory.asked = true;
  if (place === "page" && shelved) memory.lastSelected = id!;
  Navigation.Navigate("/library/home");
}
