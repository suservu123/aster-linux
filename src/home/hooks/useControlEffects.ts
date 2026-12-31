// Small reactions that need the controls: leave empty panels, hide the tip, keys for page turning.
//
// Uses: ../controls/actions.ts, ../view/types.ts
// Used by: ../Home.tsx

import { useEffect, useRef } from "react";

import type { HomeActions } from "../controls/actions.ts";
import type { HomeView } from "../view/types.ts";

export function useControlEffects(
  h: HomeView,
  a: HomeActions,
  c: { back: () => boolean; leaf: (way: number) => boolean },
) {
  const { adding, browsing, grown, here, room, root, search, setTip, setZone, tabAt, zone } = h;
  const { steamTrophies } = a;
  const { back, leaf } = c;
  useEffect(() => {
    if (zone !== "trophies" || room !== null) return;
    setZone("actions");
    steamTrophies();
  }, [zone, room]);
  useEffect(() => {
    if (grown && adding !== null) back();
  }, [grown]);
  useEffect(() => {
    setTip(false);
  }, [zone, tabAt, search === null, here]);
  const leafNow = useRef(leaf);
  leafNow.current = leaf;
  useEffect(() => {
    if (!browsing) return;
    const doc = root.current!.ownerDocument,
      onKey = (event: KeyboardEvent) => {
        const way = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0;
        if (way && (event.repeat || leafNow.current(way))) event.preventDefault();
      };
    doc.addEventListener("keydown", onKey);
    return () => doc.removeEventListener("keydown", onKey);
  }, [browsing]);
}
