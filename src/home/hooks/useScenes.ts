// Cross-fades the background art.
//
// Uses: ../../animation/finales.ts, ../../core/scene.ts, ../../core/settings.ts, ../parts/hero.tsx, ../timing.ts,
//   ../../steam/steam.ts, ../../steam/trophies.ts
// Used by: ./useBackdrop.ts, ./useEyeStory.ts, ./useHomeState.ts, ./useTrophyRoom.ts, ../../pages/DownloadPage.tsx

import { useEffect, useRef, useState } from "react";
import { loadScene, readyScene } from "../../core/scene";
import { change, currentSettings } from "../../core/settings";
import { loadTrophies } from "../../steam/trophies";
import { type Game } from "../../steam/steam";
import { pickFinale } from "../../animation/finales";
import { type Shown } from "../parts/hero";
import { SETTLE_MS, FADE_MS } from "../timing.ts";

export function nextFinale(): string {
  const { name, seen } = pickFinale(currentSettings().wakings);
  change({ wakings: seen });
  return name;
}

export const ROUNDS = 3,
  PAUSE_MS = 2500;

export function useScenes(game: Game | undefined): Shown[] {
  const [scenes, setScenes] = useState<Shown[]>(() => {
    const scene = game && readyScene(game);
    return scene ? [{ ...scene, serial: 0, ready: true }] : [];
  });
  const serial = useRef(0);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const scene = game && (await loadScene(game));
      if (!current) return;
      if (!scene) return setScenes([]);
      const next = ++serial.current;
      setScenes((shown) => {
        const last = shown[shown.length - 1];
        return last?.game.id === scene.game.id
          ? [...shown.slice(0, -1), { ...scene, serial: last.serial, ready: last.ready }]
          : [...shown.slice(-1), { ...scene, serial: next }];
      });
      for (const wait of scene.game.shortcut || scene.details.achievements ? [] : [0, 3000, 10000]) {
        await new Promise((resolve) => setTimeout(resolve, wait));
        if (!current) return;
        const all = await loadTrophies(scene.game.id);
        if (!current) return;
        const achievements = all && { done: all.done.length, total: all.done.length + all.locked.length };
        if (achievements)
          return setScenes((shown) =>
            shown.map((one) =>
              one.game.id === scene.game.id ? { ...one, details: { ...one.details, achievements } } : one,
            ),
          );
      }
    }, SETTLE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [game]);
  useEffect(() => {
    if (scenes.length < 2) return;
    const timer = setTimeout(() => setScenes((shown) => shown.slice(-1)), FADE_MS);
    return () => clearTimeout(timer);
  }, [scenes]);
  return scenes;
}
