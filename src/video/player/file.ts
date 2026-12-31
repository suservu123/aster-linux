// Plays a video file from the Steam store.
//
// Uses: ../../core/log.ts, ../../core/settings.ts, ../../core/store.ts, ./fade.ts, ./pause.ts, ../quality.ts,
//   ../trailers.ts
// Used by: ./playIn.ts

import { note } from "../../core/log.ts";
import { get, type SteamWindow } from "../../core/store.ts";
import { videoLines } from "../quality.ts";
import { currentSettings } from "../../core/settings.ts";
import { patiently, planClip } from "../trailers.ts";
import { held } from "./pause.ts";
import { once } from "./fade.ts";

const AHEAD_SECONDS = 20;

const BEHIND_SECONDS = 10;

function playFile(video: HTMLVideoElement, url: string, signal: AbortSignal): Promise<void> {
  video.crossOrigin = "anonymous";
  video.src = url;
  return new Promise((_, reject) => {
    let spot = video.currentTime,
      still = 0;
    const watch = setInterval(() => {
      const waits = !held && video.readyState < 3 && video.currentTime === spot;
      spot = video.currentTime;
      still = waits ? still + 1 : 0;
      if (still >= 15) reject(new Error("no more of the video came"));
    }, 1000);
    video.addEventListener("error", () => reject(video.error), { signal });
    signal.addEventListener(
      "abort",
      () => {
        clearInterval(watch);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

export async function stream(
  win: SteamWindow,
  video: HTMLVideoElement,
  url: string,
  sound: boolean,
  signal: AbortSignal,
): Promise<void> {
  if (/\.mp4(\?|$)/.test(url)) return playFile(video, url, signal);
  const manifest = await (await get(win, url, signal)).text();
  const picture = planClip(url, manifest, Infinity, "video", currentSettings().tallest || videoLines());
  if (!picture) return;
  const audio = sound ? planClip(url, manifest, Infinity, "audio") : null;
  signal.throwIfAborted();

  const media = new win.MediaSource();
  const source = win.URL.createObjectURL(media);
  video.src = source;
  await once(media, "sourceopen", signal).finally(() => win.URL.revokeObjectURL(source));
  const tracks = [picture, ...(audio ? [audio] : [])].map((plan) => ({
    plan,
    buffer: media.addSourceBuffer(plan.mime),
  }));
  let lost: unknown;
  await Promise.all(
    tracks.map(async ({ plan, buffer }) => {
      const pieces = [plan.init, ...plan.chunks];
      for (const [i, piece] of pieces.entries()) {
        while (
          buffer.buffered.length &&
          buffer.buffered.end(buffer.buffered.length - 1) - video.currentTime > AHEAD_SECONDS
        ) {
          await once(video, "timeupdate", signal);
        }
        if (lost) return;
        let data: ArrayBuffer;
        try {
          data = await patiently(async (one) => (await get(win, piece, one)).arrayBuffer(), signal);
        } catch (error) {
          if (i === pieces.length - 1 && !signal.aborted) break;
          signal.throwIfAborted();
          lost = error;
          return;
        }
        signal.throwIfAborted();
        const added = once(buffer, "updateend", signal);
        buffer.appendBuffer(data);
        await added;
        if (buffer.buffered.length && video.currentTime - buffer.buffered.start(0) > 2 * BEHIND_SECONDS) {
          const cut = once(buffer, "updateend", signal);
          buffer.remove(0, video.currentTime - BEHIND_SECONDS);
          await cut;
        }
      }
    }),
  );
  if (lost) {
    const ends = tracks.map(({ buffer }) =>
        buffer.buffered.length ? buffer.buffered.end(buffer.buffered.length - 1) : 0,
      ),
      end = Math.min(...ends);
    if (end - video.currentTime < 1) throw lost;
    note("trailer cut short", lost);
    for (const [i, { buffer }] of tracks.entries()) {
      if (ends[i] - end < 0.05) continue;
      const cut = once(buffer, "updateend", signal);
      buffer.remove(end, Infinity);
      await cut;
    }
  }
  media.endOfStream();
}
