// The corner shortcuts (Home, Search, Downloads, Settings) and what each one opens.
//
// Uses: ./steamStores.ts, ../../core/i18n.ts, ../../core/settings.ts, ../../core/update.ts, ../../library/tabs.ts,
//   ../../steam/status.ts, ../../theme/icons.tsx
// Used by: ../Corner.tsx, ./battery.tsx, ../../home/controls/actions.ts, ../../home/controls/buttons.ts,
//   ../../home/controls/dpad.ts, ../../home/hooks/useHomeState.ts, ../../home/hooks/usePanels.ts,
//   ../../home/memory.ts, ../../home/view/TopBar.tsx, ../../index.tsx, ../../pages/AuroraPage.tsx,
//   ../../pages/DownloadPage.tsx

import { foundUpdate } from "../../core/update";
import { seatsFor } from "../../library/tabs";
import { GEAR, HOUSE, LENS, MUTED, RISE, SPEAKER, TRAY, TILES } from "../../theme/icons";
import { Navigation } from "@decky/ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { t } from "../../core/i18n";
import { change, currentSettings } from "../../core/settings";
import { batteryOf } from "../../steam/status";
import { steam } from "./steamStores";

export type CornerButton = "eye" | "wifi" | "battery" | "update" | "sound" | Going;

export type Going = "home" | "library" | "search" | "downloads" | "settings";

const PLACES = [
  ["home", HOUSE],
  ["library", TILES],
  ["search", LENS],
  ["downloads", TRAY],
  ["settings", GEAR],
] as const;

export const cornerPlaces = (here?: Going): (readonly ["update" | "sound" | Going, ReactNode])[] => [
  ...(foundUpdate().at === "newer" ? [["update", RISE] as const] : []),
  ["sound", currentSettings().muted ? MUTED : SPEAKER],
  ...seatsFor<(typeof PLACES)[number]>(PLACES, here),
];

export const cornerButtons = (): CornerButton[] => [
  "eye",
  "wifi",
  ...(batteryOf(steam.SystemPowerStore) ? ["battery" as const] : []),
];

export const besideCorner = (
  top: CornerButton[],
  at: CornerButton,
  step: number,
  here?: Going,
): CornerButton | undefined => {
  const line = [...top, ...cornerPlaces(here).map(([one]) => one)];
  return line[line.indexOf(at) + step];
};

let before: Going | null = null;

export function Here({ place }: { place: Exclude<Going, "search"> }) {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const big = box.current!.firstElementChild!,
      home = big.closest(".aster-home")!,
      last = before;
    before = place;
    if (!last || last === place || home.matches(".is-calm")) return;
    const seats = seatsFor(PLACES, place).map(([one]) => home.querySelector(`[data-seat="${one}"] svg`));
    if (seats.some((seat) => !seat)) return;
    const spots = seats.map((seat) => seat!.getBoundingClientRect()),
      row = seatsFor(PLACES, last).map(([one]) => one),
      front = big.getBoundingClientRect();
    const move = (el: Element, a: DOMRect, b: DOMRect) =>
      a.width &&
      b.width &&
      a.left !== b.left &&
      el.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`,
          },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" },
      );
    move(big, spots[row.indexOf(place)], front);
    seatsFor(PLACES, place).forEach(([one], i) =>
      move(seats[i]!, one === last ? front : spots[row.indexOf(one)], spots[i]),
    );
  }, []);
  return (
    <span className="here" role="img" aria-label={t(place)} ref={box}>
      {PLACES.find(([one]) => one === place)![1]}
    </span>
  );
}

export const SETTINGS = "/aster-settings";

export const openSettings = () => Navigation.Navigate(SETTINGS);

export const landing: { onUpdate: boolean; go?: () => void } = { onUpdate: false };

export const openUpdate = () => {
  if (landing.go) return landing.go();
  landing.onUpdate = true;
  openSettings();
};

export const toggleMute = () => change({ muted: !currentSettings().muted });

export const togglePercent = () => change({ percent: !currentSettings().percent });
