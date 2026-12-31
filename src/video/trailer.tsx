// Trailer and Movie components used by the screens.
//
// Uses: ../core/settings.ts, ../core/store.ts, ../steam/steam.ts, ../steam/storeInfo.ts, ./cinema.ts, ./loudness.ts,
//   ./player/fade.ts, ./player/pause.ts, ./player/playIn.ts, ./player/youtubeSound.ts
// Used by: ../home/view/Backdrop.tsx, ../pages/GamePage.tsx, ../pages/settings/Audio.tsx

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import type { Game } from "../steam/steam";
import { loadTrailers } from "../core/store";
import { type Media } from "../steam/storeInfo";
import { currentSettings, useSettings } from "../core/settings";
import { systemVolume, watchVolume } from "./loudness";
import { tuneHall } from "./cinema";
import { playIn, STILL_MS } from "./player/playIn";
import { DWELL_MS, setLoudness } from "./player/fade";
import { tellTrailers } from "./player/pause";
import { shapeYouTube } from "./player/youtubeSound";

export function Trailer({
  game,
  sound,
  youtube,
  leaving,
  stage,
}: {
  game: Game;
  sound: boolean;
  youtube: boolean;
  leaving: boolean;
  stage: RefObject<HTMLDivElement | null>;
}) {
  const host = useRef<HTMLDivElement>(null),
    { music } = useSettings();
  useEffect(
    () =>
      playIn(host.current!, {
        stage: stage.current!,
        id: game.id,
        game,
        find: (signal) => loadTrailers(host.current!.ownerDocument.defaultView!, game, youtube, signal),
        sound,
        wait: DWELL_MS + currentSettings().wait * 1000,
        still: STILL_MS,
      }),
    [game.id, sound, youtube, music],
  );
  useEffect(() => {
    if (leaving) tellTrailers(host.current!, "mute");
  }, [leaving]);
  useSound(host, sound && !leaving, ".aster-home");
  return <div ref={host} className="bg-trailer" aria-hidden="true" />;
}

function useSound(host: RefObject<HTMLDivElement | null>, on: boolean, all = ".viewer-movie") {
  const { volume, muted, audio, loudness } = useSettings(),
    system = useSyncExternalStore(watchVolume, systemVolume);
  useEffect(() => {
    setLoudness(host.current!.closest(all) ?? host.current!, on);
  }, [volume, muted]);
  useEffect(() => {
    if (!on) return;
    tuneHall(host.current!.querySelectorAll<HTMLVideoElement>(".film.is-shown video"));
    const root = host.current!.closest(all) ?? host.current!;
    if (root.querySelector("iframe.youtube.is-shown")) shapeYouTube(root.ownerDocument);
  }, [audio, loudness, volume, system]);
}

export function Movie({ item, sound }: { item: Media; sound: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, { find: async () => [item], sound, wait: 0, still: 0 }), [item, sound]);
  useSound(host, sound);
  return <div ref={host} className="viewer-movie" />;
}
