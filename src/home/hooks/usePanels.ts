// What is open over the screen: corner focus, Wi-Fi list, "add a game" panel.
//
// Uses: ../../components/corner/places.tsx, ../memory.ts, ../../library/AddGame.tsx, ../../pages/Wifi.tsx,
//   ../../steam/steam.ts
// Used by: ./useHomeState.ts

import { useMemo, useState } from "react";

import { type CornerButton } from "../../components/corner/places";

import { useAddable } from "../../library/AddGame";
import { useWifi } from "../../pages/Wifi";

import { readLibrary } from "../../steam/steam";

import { clamp } from "../memory.ts";

export function usePanels(onAddDone: () => void) {
  const [corner, setCorner] = useState<CornerButton | null>(null);
  const [wifi, setWifi] = useState<number | null>(null);
  const wifiRows = useWifi(wifi !== null);
  const wifiAt = clamp(wifi ?? 0, wifiRows.length);
  const [adding, setAdding] = useState<number | null>(null);
  const [plus, setPlus] = useState(false),
    [tip, setTip] = useState(false);
  const [grown, setGrown] = useState(0);
  const local = useMemo(
    () =>
      adding === null
        ? []
        : readLibrary()
            .games.filter((one) => one.shortcut)
            .map((one) => one.name),
    [adding === null],
  );
  const add = useAddable(
    adding !== null,
    local,
    (at) => setAdding((now) => (now === null ? null : at)),
    () => setTimeout(() => setGrown((n) => n + 1), 600),
    onAddDone,
  );
  const addRows = add.rows,
    addAt = clamp(adding ?? 0, addRows.length);
  return {
    corner,
    setCorner,
    wifi,
    setWifi,
    wifiRows,
    wifiAt,
    adding,
    setAdding,
    plus,
    setPlus,
    tip,
    setTip,
    grown,
    setGrown,
    add,
    addRows,
    addAt,
  };
}
