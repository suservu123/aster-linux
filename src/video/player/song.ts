// Background music from YouTube.
//
// Uses: ../../core/front.ts, ../../core/log.ts, ../../core/store.ts, ../../steam/steam.ts, ./fade.ts, ./pause.ts,
//   ./youtube.ts
// Used by: ./playIn.ts

import { isSeen } from "../../core/front.ts";
import { note } from "../../core/log.ts";
import type { Game } from "../../steam/steam.ts";
import { findSongs } from "../../core/store.ts";

import { openPlayer, post, whenReady } from "./youtube.ts";
import { volumeNow } from "./fade.ts";
import { held, asleep, sleepers } from "./pause.ts";

export const SONG_MS = 10_000;

export function openSong(host: HTMLElement, game: Game, signal: AbortSignal): () => void {
  let begin = () => {
      early = false;
    },
    early = true;
  const open = async () => {
    const load = await findSongs(game);
    if (signal.aborted || !load.length || !isSeen(host.ownerDocument)) return;
    const win = host.ownerDocument.defaultView!,
      frame = openPlayer(host);
    frame.className = "song";
    let over = false;
    const start = () => {
      over = false;
      post(frame, { load, song: true, early, volume: volumeNow() });
    };
    const again = () => {
      if (over) start();
    };
    begin = () => {
      if (!early) return;
      early = false;
      if (frame.dataset.ready) post(frame, { begin: true, volume: volumeNow() });
    };
    const listen = ({ source, data }: MessageEvent) => {
      if (source !== frame.contentWindow || !data?.aster) return;
      note(`song ${data.id ?? ""} ${data.aster}`);
      if (data.aster === "playing" && held) post(frame, "pause");
      if (data.aster !== "ended" || !asleep) return;
      over = true;
      post(frame, "stop");
    };
    win.addEventListener("message", listen);
    sleepers.add(again);
    signal.addEventListener(
      "abort",
      () => {
        sleepers.delete(again);
        win.removeEventListener("message", listen);
        post(frame, "mute");
        setTimeout(() => frame.remove(), isSeen(host.ownerDocument) ? 450 : 0);
      },
      { once: true },
    );
    whenReady(frame, start, signal);
  };
  open().catch((error) => note("no game music", error));
  return () => begin();
}
