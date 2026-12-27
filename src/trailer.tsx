import { useEffect, useRef } from "react";
import type { Game } from "./steam";
import { get, loadInfo, type SteamWindow } from "./store";
import type { Media } from "./storeInfo";
import { currentSettings } from "./settings";
import { planClip } from "./trailers";
import { upscale } from "./upscale";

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

interface Playlist { find: () => Promise<Media[] | undefined>; sound: boolean; wait: number }

/** Plays trailers one after the other, over and over, in `host` until the returned function is called. */
function playIn(host: HTMLElement, { find, sound, wait }: Playlist): () => void {
  const doc = host.ownerDocument;
  const win = doc.defaultView!;
  let stop = () => {};

  const playSteam = (urls: string[], signal: AbortSignal) => {
    let failed = 0;
    const play = async (at: number) => {
      const video = doc.createElement("video");
      const over = new AbortController();
      const gone = () => {
        over.abort();
        video.onended = video.onplaying = video.oncanplay = null;
        video.pause();
        video.removeAttribute("src");
        video.load();
        video.remove();
      };
      signal.addEventListener("abort", gone, { once: true });
      const next = () => {
        void play((at + 1) % urls.length);
      };
      video.muted = !sound;
      video.volume = VOLUME;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      let sharpened = false;
      video.onplaying = () => {
        failed = 0;
        if (!sharpened && currentSettings().sharpen) upscale(video, over.signal);
        sharpened = true;
        video.classList.add("is-shown");
      };
      video.onended = () => {
        // A long trailer's beginning may have been dropped from the buffer: load it again then.
        if (urls.length === 1 && video.buffered.length && video.buffered.start(0) < 0.5) {
          video.currentTime = 0;
          video.play().catch(() => {});
          return;
        }
        // Its last picture stays until the next trailer has faded in over it.
        setTimeout(gone, 6000);
        next();
      };
      video.oncanplay = () => {
        video.oncanplay = null;
        if (held) return;
        // A browser may refuse sound before the first key press: the picture alone then.
        video.play().catch(() => {
          if (over.signal.aborted) return;
          video.muted = true;
          video.play().catch(() => {});
        });
      };
      host.append(video);
      try {
        await stream(win, video, urls[at], sound, over.signal);
      } catch (error) {
        if (over.signal.aborted) return;
        console.warn("[Aster] trailer stopped", error);
        gone();
        if (++failed < urls.length) next();
      }
    };
    void play(0);
  };

  const playYouTube = (ids: string[], signal: AbortSignal) => {
    const frame = doc.createElement("iframe");
    frame.className = "youtube";
    frame.allow = "autoplay; encrypted-media";
    frame.tabIndex = -1;
    // YouTube picks the quality by the player's size: never ask for less than 1080p, however small the screen.
    const cover = Math.max(host.clientWidth, host.clientHeight * 16 / 9);
    const across = Math.max(1920, cover);
    // The extra height pushes YouTube's own title and buttons off the screen.
    Object.assign(frame.style, { width: `${across}px`, height: `${across * 9 / 16 + 240}px`, transform: `translate(-50%, -50%) scale(${cover / across})` });
    frame.src = `${new URL("player.html", import.meta.url).href}?v=${ids.join()}&mute=${sound ? 0 : 1}`;
    const listen = ({ source, data }: MessageEvent) => {
      if (source !== frame.contentWindow) return;
      if (data?.aster === "playing") {
        if (held) return frame.contentWindow?.postMessage("pause", "*");
        frame.classList.add("is-shown");
      }
      if (data?.aster === "failed") frame.remove();
    };
    win.addEventListener("message", listen);
    signal.addEventListener("abort", () => {
      win.removeEventListener("message", listen);
      frame.remove();
    }, { once: true });
    host.append(frame);
  };

  const start = () => {
    stop();
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const trailers = await find() ?? [];
        if (abort.signal.aborted) return;
        const urls = trailers.flatMap((item) => item.dash ?? []);
        const ids = trailers.flatMap((item) => item.youtube ?? []);
        if (urls.length) playSteam(urls, abort.signal);
        else if (ids.length) playYouTube(ids, abort.signal);
      } catch (error) {
        console.warn("[Aster] no trailer", error);
      }
    }, wait);
    stop = () => {
      clearTimeout(timer);
      abort.abort();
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

/** While a game starts, a trailer that is only now ready must wait too. */
let held = false;
export const holdTrailers = (hold: boolean) => void (held = hold);

/** Tells every trailer under `root` to go quiet, wait, or go on. */
export function tellTrailers(root: ParentNode, what: "mute" | "pause" | "play") {
  root.querySelectorAll("video").forEach((video) => {
    if (what === "mute") video.muted = true;
    else if (what === "pause") video.pause();
    else if (!video.ended) video.play().catch(() => {});
  });
  root.querySelectorAll<HTMLIFrameElement>("iframe.youtube").forEach((frame) => frame.contentWindow?.postMessage(what, "*"));
}

/** The game's own trailers, behind the Home. */
export function Trailer({ game, sound, youtube, leaving }: { game: Game; sound: boolean; youtube: boolean; leaving: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, {
    find: async () => (await loadInfo(host.current!.ownerDocument.defaultView!, game, youtube))?.trailers, sound, wait: DWELL_MS,
  }), [game.id, sound, youtube]);
  // It keeps moving while the next game's art covers it, but only one trailer is heard.
  useEffect(() => {
    if (leaving) tellTrailers(host.current!, "mute");
  }, [leaving]);
  return <div ref={host} className="bg-trailer" aria-hidden="true" />;
}

/** One trailer from the game's page, in the viewer. */
export function Movie({ item, sound }: { item: Media; sound: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, { find: async () => [item], sound, wait: 0 }), [item, sound]);
  return <div ref={host} className="viewer-movie" />;
}
