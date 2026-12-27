import { fetchNoCors } from "@decky/api";
import { useEffect, useRef } from "react";
import { pickDashUrl, planClip } from "./trailers";

/** Long enough to run along the shelf without asking for every game's trailer. */
const DWELL_MS = 400;
const CLIP_SECONDS = 30;
const VOLUME = 0.5;

type SteamWindow = Window & typeof globalThis;
const once = (target: EventTarget, event: string, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  target.addEventListener(event, () => resolve(), { once: true, signal });
  signal.addEventListener("abort", () => reject(signal.reason), { once: true });
});

/** Feeds the clip to `video` piece by piece, so it starts on the first one. Does nothing for a game without a trailer. */
async function stream(win: SteamWindow, video: HTMLVideoElement, appId: string, sound: boolean, signal: AbortSignal): Promise<void> {
  // Steam's window normally reaches the store and its CDN itself; Decky's proxy is the way round when it cannot.
  const get = async (url: string) => {
    const response = await win.fetch(url, { signal }).catch(() => {
      signal.throwIfAborted();
      return fetchNoCors(url);
    });
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return response;
  };
  const listing = await (await get(`https://store.steampowered.com/api/appdetails?appids=${appId}&filters=movies`)).json();
  const url = pickDashUrl(listing, appId);
  if (!url) return;
  const manifest = await (await get(url)).text();
  const picture = planClip(url, manifest, CLIP_SECONDS);
  if (!picture) return;
  const audio = sound ? planClip(url, manifest, CLIP_SECONDS, "audio") : null;
  signal.throwIfAborted();

  const media = new win.MediaSource();
  const source = win.URL.createObjectURL(media);
  video.src = source;
  await once(media, "sourceopen", signal).finally(() => win.URL.revokeObjectURL(source));
  const tracks = [picture, ...(audio ? [audio] : [])].map((plan) => ({ plan, buffer: media.addSourceBuffer(plan.mime) }));
  await Promise.all(tracks.map(async ({ plan, buffer }) => {
    for (const piece of [plan.init, ...plan.chunks]) {
      const data = await (await get(piece)).arrayBuffer();
      signal.throwIfAborted();
      const added = once(buffer, "updateend", signal);
      buffer.appendBuffer(data);
      await added;
    }
  }));
  media.endOfStream();
}

/** Plays a game's trailer once over its art. */
export function Trailer({ appId, sound, leaving }: { appId: number; sound: boolean; leaving: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const doc = host.current!.ownerDocument;
    const win = doc.defaultView!;
    let stop = () => {};
    const start = () => {
      stop();
      const abort = new AbortController();
      const video = doc.createElement("video");
      video.className = "bg-trailer";
      video.muted = !sound;
      video.volume = VOLUME;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      video.onplaying = () => video.classList.add("is-shown");
      video.onended = () => video.classList.remove("is-shown");
      video.oncanplay = () => {
        video.oncanplay = null;
        // A browser may refuse sound before the first key press: the picture alone then.
        video.play().catch(() => {
          if (abort.signal.aborted) return;
          video.muted = true;
          video.play().catch(() => {});
        });
      };
      const timer = setTimeout(() => {
        host.current?.append(video);
        stream(win, video, String(appId), sound, abort.signal).catch((error) => {
          if (!abort.signal.aborted) console.warn("[Aster] trailer stopped for", appId, error);
        });
      }, DWELL_MS);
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
  }, [appId, sound]);
  // It keeps moving while the next game's art covers it, but only one trailer is heard.
  useEffect(() => {
    const video = host.current?.querySelector("video");
    if (leaving && video) video.muted = true;
  }, [leaving]);
  return <div ref={host} aria-hidden="true" />;
}
