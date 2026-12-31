// The hidden YouTube player frame.
//
// Uses: ../../core/front.ts, ../../core/settings.ts, ../../steam/steam.ts, ../../steam/storeInfo.ts, ../quality.ts
// Used by: ../../home/hooks/useBackdrop.ts, ../../pages/settings/Trailers.tsx, ./earlyTrailer.ts, ./playIn.ts,
//   ./song.ts

import { isSeen } from "../../core/front.ts";

import type { Game } from "../../steam/steam.ts";
import { type Media } from "../../steam/storeInfo.ts";
import { LEVELS, levelNow } from "../quality.ts";
import { currentSettings } from "../../core/settings.ts";

export const WIDTHS = [1920, 1280, 854];

export let step = 0;

export let youtubeLimit: "network" | "decoding" | null = null;

let decoding: Promise<void> | undefined;

// The player is another site, so its video cannot be inspected: ask the browser instead.
// Without hardware decoding 1080p stutters.
export const checkDecoding = (win: Window) =>
  (decoding ??= (async () => {
    const video = {
      contentType: 'video/webm; codecs="vp09.00.40.08"',
      width: 1920,
      height: 1080,
      bitrate: 4e6,
      framerate: 60,
    };
    const able = await win.navigator.mediaCapabilities?.decodingInfo({ type: "media-source", video });
    if (able && !able.powerEfficient) [step, youtubeLimit] = [1, "decoding"];
  })().catch(() => {}));

export const seen = new Set<string>();

export const mark = (trailer: string) => void (seen.delete(trailer), seen.add(trailer));

export interface Playlist {
  stage?: HTMLElement;
  id?: number;
  find: (signal: AbortSignal) => Promise<Media[] | undefined>;
  sound: boolean;
  wait: number;
  still: number;
  game?: Game;
}

export let turns = 0;

export function openPlayer(host: HTMLElement): HTMLIFrameElement {
  const frame = host.ownerDocument.createElement("iframe");
  frame.className = "youtube";
  frame.allow = "autoplay; encrypted-media";
  frame.tabIndex = -1;
  frame.src = new URL("player.html", import.meta.url).href;
  const win = host.ownerDocument.defaultView!;
  // Held weakly: a frame removed before it could answer must not keep its whole page in memory.
  const held = new WeakRef(frame);
  const hear = ({ source, data }: MessageEvent) => {
    const one = held.deref();
    if (!one?.isConnected) return win.removeEventListener("message", hear);
    if (source !== one.contentWindow || data?.aster !== "here") return;
    win.removeEventListener("message", hear);
    one.dataset.ready = "1";
    one.dispatchEvent(new Event("aster-here"));
  };
  win.addEventListener("message", hear);
  host.append(frame);
  return frame;
}

export const playersIn = (stage: HTMLElement) => [...stage.querySelectorAll<HTMLIFrameElement>("iframe.youtube")];

export const post = (frame: HTMLIFrameElement, message: unknown) => frame.contentWindow?.postMessage(message, "*");

export const whenReady = (frame: HTMLIFrameElement, run: () => void, signal?: AbortSignal) => {
  if (frame.dataset.ready) run();
  else frame.addEventListener("aster-here", run, { once: true, signal });
};

// How many players may be prepared early. Without a hardware video decoder, one is enough.
export const aheadRoom = () =>
  !currentSettings().ahead ? 0 : Math.min(LEVELS[levelNow()].ahead, youtubeLimit ? 1 : 2);

export function fitPlayer(frame: HTMLIFrameElement, host: HTMLElement, size: number) {
  const cover = Math.max(host.clientWidth, (host.clientHeight * 16) / 9);
  const across = size ? WIDTHS[size] : Math.max(WIDTHS[0], cover);
  Object.assign(frame.style, {
    width: `${across}px`,
    height: `${(across * 9) / 16 + 240}px`,
    transform: `translate(-50%, -50%) scale(${cover / across})`,
  });
}

export function warmYouTube(stage: HTMLElement) {
  if (isSeen(stage.ownerDocument) && !playersIn(stage).length) openPlayer(stage);
}

export function nextTurn() {
  return ++turns;
}
export function setYoutubeLimit(value: typeof youtubeLimit) {
  youtubeLimit = value;
}

export function nextStep() {
  return ++step;
}
