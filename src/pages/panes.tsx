// List of settings sections. Each section lives in ./settings.
//
// Uses: ../core/words.ts, ./settings/Animation.tsx, ./settings/Appearance.tsx, ./settings/Audio.tsx,
//   ./settings/Companion.tsx, ./settings/Controller.tsx, ./settings/Misc.tsx, ./settings/System.tsx,
//   ./settings/Trailers.tsx, ./settings/shared.tsx
// Used by: ./AuroraPage.tsx

import { type Word } from "../core/words";
import { Appearance } from "./settings/Appearance";
import { Animation } from "./settings/Animation";
import { Companion } from "./settings/Companion";
import { Controller } from "./settings/Controller";
import { Trailers } from "./settings/Trailers";
import { Audio } from "./settings/Audio";
import { Performance, Network, Storage } from "./settings/System";
import { Accessibility, Advanced, About } from "./settings/Misc";
import { type Shared, type Pane } from "./settings/shared";

export const PANES = {
  appearance: Appearance,
  animation: Animation,
  companion: Companion,
  controller: Controller,
  trailers: Trailers,
  audio: Audio,
  performance: Performance,
  network: Network,
  storage: Storage,
  accessibility: Accessibility,
  advanced: Advanced,
  about: About,
} satisfies Partial<Record<Word, (shared: Shared) => Pane>>;

export type PaneName = keyof typeof PANES;

export const PANE_NAMES = Object.keys(PANES) as PaneName[];
