// Pieces shared by the settings sections.
//
// Uses: ../../core/scene.ts, ../../core/settings.ts, ../../core/words.ts, ../rows.tsx, ../../steam/steam.ts,
//   ../../theme/look.ts
// Used by: ../AuroraPage.tsx, ../panes.tsx, ./Animation.tsx, ./Appearance.tsx, ./Audio.tsx, ./Companion.tsx,
//   ./Controller.tsx, ./Misc.tsx, ./System.tsx, ./Trailers.tsx

import { useEffect, useState, type ReactNode } from "react";

import { type Look } from "../../theme/look";
import type { Row } from "../rows";
import { change, RANGES, useSettings, type Settings } from "../../core/settings";
import { readShelf } from "../../steam/steam";
import { loadScene, type Scene } from "../../core/scene";
import { w, type Word } from "../../core/words";

export interface Pane {
  art: ReactNode;
  rows: Row[];
  steer?: (step: number) => boolean;
  hint?: Word;
}

export interface Shared {
  opened: Look;
  openLab: () => void;
  inArt: boolean;
  enterArt: () => void;
}

export const steam = globalThis as any;

export const percent = (value: number) => `${value}%`;

export const pick = <T,>(names: readonly T[], value: T) => Math.max(0, names.indexOf(value));

export function useRows() {
  const settings = useSettings();
  type Switch = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
  type Dial = keyof typeof RANGES;
  return {
    settings,
    toggle: (key: Switch, label: Word, note?: Word, off = false): Row => ({
      kind: "toggle",
      id: key,
      label: w(label),
      note: note && w(note),
      off,
      on: settings[key],
      set: (on) => change({ [key]: on }),
    }),
    slider: (key: Dial, label: Word, show: (value: number) => string = percent, note?: Word, off = false): Row => ({
      kind: "slider",
      id: key,
      label: w(label),
      note: note && w(note),
      off,
      min: RANGES[key][0],
      max: RANGES[key][1],
      step: RANGES[key][2],
      value: settings[key],
      show: show(settings[key]),
      set: (value) => change({ [key]: value }),
    }),
    choice: <K extends keyof Settings>(
      key: K,
      label: Word,
      values: readonly Settings[K][],
      names: Word[],
      note?: Word,
      off = false,
      more: { press?: () => void; dots?: string[] } = {},
    ): Row => ({
      kind: "choice",
      id: key,
      label: w(label),
      note: note && w(note),
      off,
      names: names.map(w),
      at: pick(values, settings[key]),
      set: (at) => change({ [key]: values[at] } as Partial<Settings>),
      ...more,
    }),
  };
}

export function useSample(at = 0) {
  const [games] = useState(() => readShelf().slice(0, 7)),
    [scene, setScene] = useState<Scene>();
  useEffect(() => {
    let current = true;
    if (games[at])
      void loadScene(games[at]).then(
        (found) => current && setScene(found),
        () => undefined,
      );
    return () => {
      current = false;
    };
  }, [at]);
  return { games, scene };
}

export const useTick = (ms: number) => {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), ms);
    return () => clearInterval(timer);
  }, []);
};

export const Facts = ({ of }: { of: [string, ReactNode][] }) => (
  <dl className="set-facts">
    {of.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
