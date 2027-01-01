// Short interface words.
//
// Uses: ./lang.ts
// Used by: ../animation/launch/LaunchShaders.tsx, ../components/Corner.tsx, ../components/corner/battery.tsx,
//   ../components/notice.tsx, ../controller/tabs/Diagnostics.tsx, ../controller/tabs/Overview.tsx, ./screen.ts,
//   ../index.tsx, ../library/AddGame.tsx, ../library/Library.tsx, ../pages/AuroraPage.tsx, ../pages/panes.tsx,
//   ../pages/rows.tsx, ../pages/settings/Animation.tsx, ../pages/settings/Appearance.tsx, ../pages/settings/Audio.tsx,
//   ../pages/settings/Companion.tsx, ../pages/settings/Controller.tsx, ../pages/settings/Misc.tsx,
//   ../pages/settings/System.tsx, ../pages/settings/Trailers.tsx, ../pages/settings/shared.tsx

import { text } from "./lang.ts";

const words = text("words");
export type Word = keyof typeof words;
export const w = (key: Word) => words[key];
