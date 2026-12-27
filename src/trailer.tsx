import { useEffect, useRef } from "react";
import { get, loadStore, type SteamWindow } from "./store";
import { planClip } from "./trailers";

/** Long enough to run along the shelf without asking for every game's trailer. */
const DWELL_MS = 400;
const VOLUME = 0.5;
/** How far to load ahead: a trailer left early should not have been downloaded whole. */
const AHEAD_SECONDS = 20;

const once = (target: EventTarget, event: string, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const aborted = () => reject(signal.reason);
  signal.addEventListener("abort", aborted, { once: true });
  target.addEventListener(event, () => {
    signal.removeEventListener("abort", aborted);
    resolve();
  }, { once: true });
});

/** Feeds the whole trailer to `video` piece by piece, so it starts on the first one. */
async function stream(win: SteamWindow, video: HTMLVideoElement, url: string, sound: boolean, signal: AbortSignal): Promise<void> {
  const manifest = await (await get(win, url, signal)).text();
  const picture = planClip(url, manifest, Infinity);
  if (!picture) return;
  const audio = sound ? planClip(url, manifest, Infinity, "audio") : null;
  signal.throwIfAborted();

  const media = new win.MediaSource();
  const source = win.URL.createObjectURL(media);
  video.src = source;
  await once(media, "sourceopen", signal).finally(() => win.URL.revokeObjectURL(source));
  const tracks = [picture, ...(audio ? [audio] : [])].map((plan) => ({ plan, buffer: media.addSourceBuffer(plan.mime) }));
  await Promise.all(tracks.map(async ({ plan, buffer }) => {
    const pieces = [plan.init, ...plan.chunks];
    for (const [i, piece] of pieces.entries()) {
      while (buffer.buffered.length && buffer.buffered.end(buffer.buffered.length - 1) - video.currentTime > AHEAD_SECONDS) {
        await once(video, "timeupdate", signal);
      }
      let data: ArrayBuffer;
      try {
        data = await (await get(win, piece, signal)).arrayBuffer();
      } catch (error) {
        // The last piece is counted from the rounded length, and may not exist.
        if (i === pieces.length - 1 && !signal.aborted) break;
        throw error;
      }
      signal.throwIfAborted();
      const added = once(buffer, "updateend", signal);
      buffer.appendBuffer(data);
      await added;
    }
  }));
  media.endOfStream();
}

interface Clip { url: () => Promise<string | null | undefined>; sound: boolean; wait: number }

/** Plays a trailer over and over in `host` until the returned function is called. */
function playIn(host: HTMLElement, { url, sound, wait }: Clip): () => void {
  const doc = host.ownerDocument;
  const win = doc.defaultView!;
  let stop = () => {};
  const start = () => {
    stop();
    const abort = new AbortController();
    const video = doc.createElement("video");
    video.muted = !sound;
    video.volume = VOLUME;
    video.onended = () => {
      // A long trailer's beginning may have been dropped from the buffer: load it again then.
      if (!video.buffered.length || video.buffered.start(0) > 0.5) return start();
      video.currentTime = 0;
      video.play().catch(() => {});
    };
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.onplaying = () => video.classList.add("is-shown");
    video.oncanplay = () => {
      video.oncanplay = null;
      // A browser may refuse sound before the first key press: the picture alone then.
      video.play().catch(() => {
        if (abort.signal.aborted) return;
        video.muted = true;
        video.play().catch(() => {});
      });
    };
    const timer = setTimeout(async () => {
      try {
        const address = await url();
        if (!address || abort.signal.aborted) return;
        host.append(video);
        await stream(win, video, address, sound, abort.signal);
      } catch (error) {
        if (!abort.signal.aborted) console.warn("[Aster] trailer stopped", error);
      }
    }, wait);
    stop = () => {
      clearTimeout(timer);
      abort.abort();
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
      stop = () => {};
    };
  };
  // Removed, not paused: Steam's main process has hung on hiding a window with a live video (decky-trailer-hero).
  const onVisibility = () => (doc.visibilityState === "visible" ? start() : stop());
  onVisibility();
  doc.addEventListener("visibilitychange", onVisibility);
  return () => {
    doc.removeEventListener("visibilitychange", onVisibility);
    stop();
  };
}

/** The game's own trailer, behind the Home. */
export function Trailer({ appId, sound, leaving }: { appId: number; sound: boolean; leaving: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, {
    url: async () => (await loadStore(host.current!.ownerDocument.defaultView!, appId))?.trailer, sound, wait: DWELL_MS,
  }), [appId, sound]);
  // It keeps moving while the next game's art covers it, but only one trailer is heard.
  useEffect(() => {
    const video = host.current?.querySelector("video");
    if (leaving && video) video.muted = true;
  }, [leaving]);
  return <div ref={host} className="bg-trailer" aria-hidden="true" />;
}

/** One trailer from the game's page, in the viewer. */
export function Movie({ dash, sound }: { dash: string; sound: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, { url: async () => dash, sound, wait: 0 }), [dash, sound]);
  return <div ref={host} className="viewer-movie" />;
}
