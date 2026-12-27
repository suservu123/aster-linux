import { fetchNoCors } from "@decky/api";
import { useEffect, useRef } from "react";
import { pickDashUrl, planClip } from "./trailers";

const DWELL_MS = 1500;
const CLIP_SECONDS = 30;

/** The clip as one MP4, or null for a game without a trailer. `win` is Steam's visible window. */
async function download(win: Window & typeof globalThis, appId: string, signal: AbortSignal): Promise<Blob | null> {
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
  const manifest = pickDashUrl(listing, appId);
  const plan = manifest && planClip(manifest, await (await get(manifest)).text(), CLIP_SECONDS);
  if (!plan) return null;
  const parts = await Promise.all([plan.init, ...plan.chunks].map(async (url) => (await get(url)).arrayBuffer()));
  return new win.Blob(parts, { type: "video/mp4" });
}

/** Plays a game's trailer once over its art. */
export function Trailer({ appId }: { appId: number }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const doc = host.current!.ownerDocument;
    const win = doc.defaultView!;
    let stop = () => {};
    const start = () => {
      stop();
      const abort = new AbortController();
      let video: HTMLVideoElement | undefined;
      let url: string | undefined;
      const timer = setTimeout(async () => {
        try {
          const clip = await download(win, String(appId), abort.signal);
          if (!clip || abort.signal.aborted) return;
          url = win.URL.createObjectURL(clip);
          video = doc.createElement("video");
          video.className = "bg-trailer";
          video.muted = true;
          video.playsInline = true;
          video.disablePictureInPicture = true;
          video.onplaying = () => video?.classList.add("is-shown");
          video.onended = () => video?.classList.remove("is-shown");
          video.src = url;
          host.current?.append(video);
          await video.play();
        } catch (error) {
          if (!abort.signal.aborted) console.warn("[Aster] no trailer for", appId, error);
        }
      }, DWELL_MS);
      stop = () => {
        clearTimeout(timer);
        abort.abort();
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
          video.remove();
        }
        if (url) win.URL.revokeObjectURL(url);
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
  }, [appId]);
  return <div ref={host} aria-hidden="true" />;
}
