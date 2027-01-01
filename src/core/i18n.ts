// Sentences of the screens, and the names of the steps of a download.
//
// Uses: ./lang.ts
// Used by: ../animation/launch/Launch.tsx, ../animation/launch/LaunchShaders.tsx, ../components/Corner.tsx,
//   ../components/GameSigns.tsx, ../components/corner/battery.tsx, ../components/corner/network.tsx,
//   ../components/corner/places.tsx, ../controller/ControllerLab.tsx, ./store.ts, ../home/Home.tsx, ../home/Now.tsx,
//   ../home/TonightReel.tsx, ../home/controls/paging.ts, ../home/hooks/useInfo.ts, ../home/parts/hero.tsx,
//   ../home/parts/shelf.tsx, ../home/view/LibraryArea.tsx, ../home/view/Shelf.tsx, ../home/view/TopBar.tsx,
//   ../library/Library.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx, ../pages/GamePage.tsx,
//   ../pages/TrophyRoom.tsx, ../pages/Wifi.tsx, ../pages/settings/Audio.tsx, ../pages/settings/System.tsx,
//   ../pages/settings/Trailers.tsx

import { locale, text } from "./lang.ts";

export { locale };
const words = text("screens"),
  phases: Record<string, string> = text("phases");
export const t = (key: keyof typeof words) => words[key];
export const phase = (name: string) => phases[name] ?? name.replace(/(?<=[a-z])(?=[A-Z])/g, " ");
