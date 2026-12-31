// Volume fades.
//
// Uses: ../../core/settings.ts
// Used by: ./file.ts, ./pause.ts, ./playIn.ts, ./song.ts, ../trailer.tsx

import { currentSettings } from "../../core/settings.ts";

export const DWELL_MS = 150;

export const volumeNow = () => (currentSettings().muted ? 0 : currentSettings().volume);

export const loudness = () => volumeNow() / 100;

export const FADE_SECONDS = 1.1;

export const ramps = new WeakMap<HTMLVideoElement, ReturnType<typeof setInterval>>();

export function fadeVolume(video: HTMLVideoElement, goal: number, ms: number, then?: () => void) {
  clearInterval(ramps.get(video));
  const from = video.volume,
    start = performance.now();
  const timer = setInterval(() => {
    const p = Math.min(1, (performance.now() - start) / ms);
    video.volume = from + (goal - from) * p;
    if (p < 1) return;
    clearInterval(timer);
    then?.();
  }, 50);
  ramps.set(video, timer);
}

export const once = (target: EventTarget, event: string, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const aborted = () => reject(signal.reason);
    signal.addEventListener("abort", aborted, { once: true });
    target.addEventListener(
      event,
      () => {
        signal.removeEventListener("abort", aborted);
        resolve();
      },
      { once: true },
    );
  });

export function setLoudness(root: ParentNode, trailers: boolean) {
  if (trailers)
    root
      .querySelectorAll<HTMLVideoElement>(".film.is-shown video")
      .forEach((video) => fadeVolume(video, loudness(), 100));
  root
    .querySelectorAll<HTMLIFrameElement>(trailers ? "iframe.youtube, iframe.song" : "iframe.song")
    .forEach((frame) => frame.contentWindow?.postMessage({ volume: volumeNow() }, "*"));
}
