import { callable } from "@decky/api";
import { every, isSeen, watchSeen } from "./front";
import { asking, note } from "./log";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import type { Game } from "./steam";
import { get, isKnown, loadInfo, loadTrailers, type SteamWindow } from "./store";
import type { Media } from "./storeInfo";
import { isTooHeavy } from "./machine";
import { LEVELS, levelNow, tooHeavy, videoLines } from "./quality";
import { currentSettings, useSettings } from "./settings";
import { systemVolume, watchVolume } from "./loudness";
import { enterHall, leaveHall, tuneHall, liftNow } from "./cinema";
import { deal, planClip } from "./trailers";
import { upscale } from "./upscale";

/** Long enough to run along the shelf without asking for every game's trailer. */
const DWELL_MS = 150;
const loudness = () => currentSettings().volume / 100;
/** How far to load ahead: a trailer left early should not have been downloaded whole. */
const AHEAD_SECONDS = 20;
/** What was played is dropped once it is this far behind. */
const BEHIND_SECONDS = 10;
/** How long a game's own art stands before its trailer comes up through it, and between two trailers. */
const STILL_MS = 600;
const BETWEEN_MS = 1200;
/** The game now on loads first. */
const EARLY_MS = 500;
const FADE_SECONDS = 1.1;

/** YouTube picks the quality by the player's width: 1080p, 720p, 480p. */
const WIDTHS = [1920, 1280, 854];
let step = 0;
/** Why YouTube trailers are held below 1080p on this device, for the settings. */
export let youtubeLimit: "network" | "decoding" | null = null;
let decoding: Promise<void> | undefined;
/** Its video cannot be inspected from here, so the browser is asked: without a video chip 1080p stutters. */
const checkDecoding = (win: Window) => (decoding ??= (async () => {
  const video = { contentType: 'video/webm; codecs="vp09.00.40.08"', width: 1920, height: 1080, bitrate: 4e6, framerate: 60 };
  const able = await win.navigator.mediaCapabilities?.decodingInfo({ type: "media-source", video });
  if (able && !able.powerEfficient) [step, youtubeLimit] = [1, "decoding"];
})().catch(() => {}));

const ramps = new WeakMap<HTMLVideoElement, ReturnType<typeof setInterval>>();
function fadeVolume(video: HTMLVideoElement, goal: number, ms: number, then?: () => void) {
  clearInterval(ramps.get(video));
  const from = video.volume, start = performance.now();
  const timer = setInterval(() => {
    const p = Math.min(1, (performance.now() - start) / ms);
    video.volume = from + (goal - from) * p;
    if (p < 1) return;
    clearInterval(timer);
    then?.();
  }, 50);
  ramps.set(video, timer);
}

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
  const picture = planClip(url, manifest, Infinity, "video", currentSettings().tallest || videoLines());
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
      // Without this the whole trailer would stay in memory until its end.
      if (buffer.buffered.length && video.currentTime - buffer.buffered.start(0) > 2 * BEHIND_SECONDS) {
        const cut = once(buffer, "updateend", signal);
        buffer.remove(0, video.currentTime - BEHIND_SECONDS);
        await cut;
      }
    }
  }));
  media.endOfStream();
}

/** Trailers played since Steam started, the latest last. */
const seen = new Set<string>();
const mark = (trailer: string) => void (seen.delete(trailer), seen.add(trailer));

/** `stage`: where one YouTube player is kept for every game, since opening one takes seconds. */
interface Playlist { stage?: HTMLElement; id?: number; find: (signal: AbortSignal) => Promise<Media[] | undefined>; sound: boolean; wait: number; still: number }

let turns = 0;

function openPlayer(host: HTMLElement): HTMLIFrameElement {
  const frame = host.ownerDocument.createElement("iframe");
  frame.className = "youtube";
  frame.allow = "autoplay; encrypted-media";
  frame.tabIndex = -1;
  frame.src = new URL("player.html", import.meta.url).href;
  // It says when it can be spoken to: its "load" also waits for all of YouTube, seconds later.
  const win = host.ownerDocument.defaultView!;
  const hear = ({ source, data }: MessageEvent) => {
    if (source !== frame.contentWindow || data?.aster !== "here") return;
    win.removeEventListener("message", hear);
    frame.dataset.ready = "1";
    frame.dispatchEvent(new Event("aster-here"));
  };
  win.addEventListener("message", hear);
  host.append(frame);
  return frame;
}
/** `data-turn`: with a game now. `data-early`: made ready for the game of that number. Neither: free. */
const playersIn = (stage: HTMLElement) => [...stage.querySelectorAll<HTMLIFrameElement>("iframe.youtube")];
const post = (frame: HTMLIFrameElement, message: unknown) => frame.contentWindow?.postMessage(message, "*");
const whenReady = (frame: HTMLIFrameElement, run: () => void, signal?: AbortSignal) => {
  if (frame.dataset.ready) run();
  else frame.addEventListener("aster-here", run, { once: true, signal });
};
/** How many players may be ready ahead of their games, beside the one that is on; without a video chip one is enough. */
const aheadRoom = () => !currentSettings().ahead ? 0 : Math.min(LEVELS[levelNow()].ahead, youtubeLimit ? 1 : 2);
/** Fills `host` at the quality of that width. The extra height pushes YouTube's own title and buttons off the screen. */
function fitPlayer(frame: HTMLIFrameElement, host: HTMLElement, size: number) {
  const cover = Math.max(host.clientWidth, host.clientHeight * 16 / 9);
  const across = size ? WIDTHS[size] : Math.max(WIDTHS[0], cover);
  Object.assign(frame.style, { width: `${across}px`, height: `${across * 9 / 16 + 240}px`, transform: `translate(-50%, -50%) scale(${cover / across})` });
}
/** Opens the player ahead of the first game that needs it. */
export function warmYouTube(stage: HTMLElement) {
  if (isSeen(stage.ownerDocument) && !playersIn(stage).length) openPlayer(stage);
}

/** Stopped at once when a game starts, and begun again once it is over. */
const early = new Set<{ drop: () => void; prepare: () => void }>();

/** Gets the YouTube trailers of `next` going unseen while `current` is on, the likeliest first, so that they are there at once. */
export function useEarlyTrailer(stage: RefObject<HTMLElement | null>, current: Game | undefined, next: (Game | undefined)[]) {
  const ids = [current, ...next].map((game) => game?.id).join();
  useEffect(() => {
    const host = stage.current!, doc = host.ownerDocument;
    let over = false, tries = 0, timer: ReturnType<typeof setTimeout>;
    const wanted = ids.split(",");
    const run = async () => {
      for (const frame of playersIn(host)) {
        if (!frame.dataset.early || wanted.includes(frame.dataset.early)) continue;
        delete frame.dataset.early;
        delete frame.dataset.loaded;
        post(frame, "stop");
      }
      // The game now on comes first: until its own trailer is seen, nothing else is loaded beside it. "playing" calls this again.
      const own = current && (await loadInfo(doc.defaultView!, current, true).catch(() => null))?.trailers;
      const waits = !!own?.length && !own.some((item) => item.dash);
      const busy = () => waits && !playersIn(host).some((frame) => frame.dataset.turn && frame.classList.contains("is-shown"));
      const room = aheadRoom(), kept = new Set<string>();
      for (const game of next) {
        if (kept.size === room) return;
        if (!game) continue;
        const trailers = (await loadInfo(doc.defaultView!, game, true).catch(() => null))?.trailers ?? [];
        // A network that cannot keep up with one video is not given more.
        if (over || held || busy() || youtubeLimit === "network" || !isSeen(doc)) return;
        const videos = trailers.flatMap((item) => item.youtube ?? []);
        // As the machine starts, the network may come later than we do.
        if (!isKnown(game, true) && tries < 6) {
          tries++;
          timer = setTimeout(run, 1000);
          return;
        }
        if (!videos.length || trailers.some((item) => item.dash)) continue;
        kept.add(String(game.id));
        const frames = playersIn(host);
        if (frames.some((frame) => frame.dataset.early === String(game.id))) continue;
        const frame = frames.find(({ dataset }) => !dataset.turn && !dataset.early) ?? (frames.length <= room ? openPlayer(host) : frames.find(({ dataset }) => dataset.early && !kept.has(dataset.early)));
        if (!frame) return;
        delete frame.dataset.loaded;
        frame.dataset.early = String(game.id);
        fitPlayer(frame, host, WIDTHS.length - 1);
        whenReady(frame, () => {
          if (frame.dataset.early !== String(game.id)) return;
          frame.dataset.loaded = "1";
          post(frame, { load: deal(videos, seen), early: true, silent: true, volume: 0 });
        });
        // One at a time: the trailer now on needs the network most.
        await new Promise((resolve) => setTimeout(resolve, EARLY_MS));
        if (over) return;
      }
    };
    const prepare = () => {
      clearTimeout(timer);
      timer = setTimeout(run, EARLY_MS);
    };
    // Hidden with a live video, Steam has hung.
    const onVisibility = () => (isSeen(doc) ? prepare() : playersIn(host).forEach((frame) => frame.remove()));
    const mine = { prepare, drop: () => playersIn(host).forEach((frame) => !frame.dataset.turn && frame.remove()) };
    early.add(mine);
    prepare();
    const unwatch = watchSeen(doc, onVisibility);
    return () => {
      over = true;
      clearTimeout(timer);
      early.delete(mine);
      unwatch();
    };
  }, [ids]);
}

/** Finds the trailers of every game on the shelf, one by one while nothing else happens: only their addresses, kept in memory. */
export function useFoundTrailers(root: RefObject<HTMLElement | null>, games: Game[], on: boolean) {
  const ids = games.map(({ id }) => id).join();
  useEffect(() => {
    if (!on) return;
    const doc = root.current!.ownerDocument;
    const left = [...games], missed = new Map<Game, number>();
    const rest = every(2000, () => {
      if (held || !isSeen(doc)) return;
      const game = left.shift();
      // One that got no answer goes to the end of the line, a few times.
      if (game) {
        const times = missed.get(game) ?? 0;
        missed.set(game, times + 1);
        void loadInfo(doc.defaultView!, game, true).catch(() => null).then(() => {
          if (isKnown(game, true)) missed.delete(game);
          else if (times < 4) left.push(game);
        });
      }
      else if (![...missed.values()].some((times) => times < 5)) rest();
    });
    return rest;
  }, [ids, on]);
}

/** Plays trailers one after the other in a random order, over and over, in `host` until the returned function is called. */
function playIn(host: HTMLElement, { stage, id, find, sound, wait, still }: Playlist): () => void {
  const doc = host.ownerDocument;
  const win = doc.defaultView!;
  let stop = () => {};

  const playSteam = (urls: string[], signal: AbortSignal, from: number) => {
    let failed = 0;
    const play = async (notBefore: number) => {
      const [url] = deal(urls, seen);
      mark(url);
      // The video and its sharper copy fade as one.
      const film = doc.createElement("div");
      film.className = "film";
      const video = doc.createElement("video");
      film.append(video);
      const over = new AbortController();
      let waiting: ReturnType<typeof setTimeout> | undefined;
      const show = (shown: boolean) => {
        film.classList.toggle("is-shown", shown);
        fadeVolume(video, shown ? loudness() : 0, FADE_SECONDS * 1000);
      };
      const gone = () => {
        over.abort();
        clearTimeout(waiting);
        clearInterval(ramps.get(video));
        video.onended = video.onplaying = video.oncanplay = video.ontimeupdate = null;
        video.pause();
        leaveHall(video);
        video.removeAttribute("src");
        video.load();
        film.remove();
      };
      signal.addEventListener("abort", gone, { once: true });
      const next = () => {
        void play(performance.now() + BETWEEN_MS);
      };
      video.muted = !sound;
      video.volume = 0;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      let sharpened = false, judged = false, before = [0, 0];
      video.onplaying = () => {
        failed = 0;
        if (!sharpened && currentSettings().sharpen && LEVELS[levelNow()].sharpen) upscale(video, over.signal, currentSettings().filter === "auto" ? !LEVELS[levelNow()].fine : currentSettings().filter === "s", currentSettings().filter === "m");
        sharpened = true;
        if (sound) enterHall(video);
        show(true);
      };
      // Out before the end, so that the last picture never just disappears.
      video.ontimeupdate = () => {
        const left = video.duration - video.currentTime;
        // Judged once, and late enough that a filter too slow for this chip has already gone.
        if (!judged && video.currentTime > 6) {
          judged = true;
          const { droppedVideoFrames: lost = 0, totalVideoFrames: all = 0 } = video.getVideoPlaybackQuality?.() ?? {};
          if (isTooHeavy(lost - before[0], all - before[1])) {
            note(`video too heavy: ${lost} of ${all} pictures lost at ${video.videoHeight} lines`);
            tooHeavy(video.videoHeight);
          }
        } else if (!before[1] && video.currentTime > 3.2) before = [video.getVideoPlaybackQuality?.().droppedVideoFrames ?? 0, video.getVideoPlaybackQuality?.().totalVideoFrames ?? 0];
        if (video.currentTime > 2 && left > 0 && left < FADE_SECONDS && film.classList.contains("is-shown")) show(false);
      };
      video.onended = () => {
        // A long trailer's beginning may have been dropped from the buffer: load it again then.
        if (urls.length === 1 && video.buffered.length && video.buffered.start(0) < 0.5) {
          video.currentTime = 0;
          waiting = setTimeout(() => { if (!held) video.play().catch(() => {}); }, BETWEEN_MS);
          return;
        }
        gone();
        next();
      };
      video.oncanplay = () => {
        video.oncanplay = null;
        waiting = setTimeout(() => {
          if (held) return;
          // A browser may refuse sound before the first key press: the picture alone then.
          video.play().catch(() => {
            if (over.signal.aborted) return;
            video.muted = true;
            video.play().catch(() => {});
          });
        }, Math.max(0, notBefore - performance.now()));
      };
      host.append(film);
      try {
        await stream(win, video, url, sound, over.signal);
      } catch (error) {
        if (over.signal.aborted) return;
        note("trailer stopped", error);
        gone();
        if (++failed < urls.length) next();
      }
    };
    void play(from);
  };

  const playYouTube = async (ids: string[], signal: AbortSignal) => {
    await checkDecoding(win);
    if (signal.aborted) return;
    const players = stage ? playersIn(stage) : [];
    const ahead = players.find(({ dataset }) => dataset.early === String(id));
    const kept = ahead ?? players.find(({ dataset }) => !dataset.turn && !dataset.early) ?? players.find(({ dataset }) => dataset.turn) ?? (players.length > aheadRoom() ? players[0] : undefined);
    const frame = kept ?? openPlayer(stage ?? host);
    // The game before may still be on, in this player or the other: it leaves first.
    const busy = !!frame.dataset.turn;
    for (const other of players) {
      if (!other.dataset.turn) continue;
      other.classList.remove("is-shown");
      post(other, "mute");
    }
    const turn = frame.dataset.turn = String(++turns);
    const loaded = !!ahead?.dataset.loaded;
    delete frame.dataset.early;
    delete frame.dataset.loaded;
    if (busy) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (signal.aborted || frame.dataset.turn !== turn) return;
    }
    // It starts small, which loads sooner, and grows once it plays.
    let size = WIDTHS.length - 1;
    const fit = () => fitPlayer(frame, host, size);
    fit();
    const listen = ({ source, data }: MessageEvent) => {
      if (source !== frame.contentWindow || !data?.aster) return;
      note(`YouTube ${data.id ?? ""} ${data.aster}`);
      if (!ids.includes(data.id)) return;
      if (data.aster === "playing") {
        if (held) return frame.contentWindow?.postMessage("pause", "*");
        frame.classList.add("is-shown");
        mark(data.id);
        if (sound) shapeYouTube(doc);
        // Now the network is free for the games beside it.
        early.forEach(({ prepare }) => prepare());
        size = step;
        fit();
      }
      if (data.aster === "stalled" && step < WIDTHS.length - 1) {
        size = ++step;
        youtubeLimit = "network";
        fit();
      }
      if (data.aster === "ending" || data.aster === "failed") frame.classList.remove("is-shown");
    };
    win.addEventListener("message", listen);
    const how = { silent: !sound, volume: currentSettings().volume };
    whenReady(frame, () => post(frame, loaded ? { begin: true, ...how } : { load: deal(ids, seen), ...how }), signal);
    signal.addEventListener("abort", () => {
      win.removeEventListener("message", listen);
      // Hidden with a live video, Steam has hung: see below.
      if (!stage || !isSeen(doc)) return frame.remove();
      if (frame.dataset.turn !== turn) return;
      delete frame.dataset.turn;
      frame.classList.remove("is-shown");
      post(frame, "stop");
    }, { once: true });
  };

  const start = () => {
    stop();
    const abort = new AbortController();
    const from = performance.now() + still;
    const timer = setTimeout(async () => {
      try {
        const trailers = await find(abort.signal) ?? [];
        if (abort.signal.aborted) return;
        const urls = trailers.flatMap((item) => item.dash ?? []);
        const ids = trailers.flatMap((item) => item.youtube ?? []);
        if (urls.length) playSteam(urls, abort.signal, from);
        else if (ids.length) {
          note(`YouTube ${ids[0]} asked to play, ${ids.length} found`);
          void playYouTube(ids, abort.signal);
        }
      } catch (error) {
        note("no trailer", error);
      }
    }, wait);
    stop = () => {
      clearTimeout(timer);
      abort.abort();
      stop = () => {};
    };
  };
  // Removed, not paused: Steam's main process has hung on hiding a window with a live video (decky-trailer-hero).
  const onVisibility = () => (isSeen(doc) ? start() : stop());
  onVisibility();
  const unwatch = watchSeen(doc, onVisibility);
  return () => {
    unwatch();
    stop();
  };
}

/** While a game starts or Steam's menu is open, a trailer that is only now ready must wait too. */
let held = false;
const holders = new Set<string>();
export function holdTrailers(hold: boolean, who = "game") {
  if (hold) holders.add(who);
  else holders.delete(who);
  if (!!holders.size === held) return;
  held = !held;
  early.forEach(({ drop, prepare }) => (held ? drop() : prepare()));
}
/** Pauses the trailers under `root` while Steam's menu is open. */
export function menuOpen(root: ParentNode, open: boolean) {
  holdTrailers(open, "menu");
  if (open) tellTrailers(root, "pause");
  else if (!held) tellTrailers(root, "play");
}

/** Tells every trailer under `root` to go quiet, wait, or go on. */
export function tellTrailers(root: ParentNode, what: "mute" | "pause" | "play") {
  root.querySelectorAll("video").forEach((video) => {
    if (what === "mute") fadeVolume(video, 0, 400, () => { video.muted = true; });
    else if (what === "pause") video.pause();
    else if (!video.ended) video.play().catch(() => {});
  });
  root.querySelectorAll<HTMLIFrameElement>("iframe.youtube").forEach((frame) => frame.contentWindow?.postMessage(what, "*"));
}

const reach = asking(callable<[string, number, number, number], string>("shape_youtube"));
let reached = false, reaching: Promise<void> | undefined, next: Document | undefined;
/** YouTube's frame is closed to this page, so its sound is lifted from outside. Where that fails it is heard as it is. */
function shapeYouTube(doc: Document) {
  if (!reached && !liftNow().bass) return;
  next = doc;
  reaching ??= (async () => {
    while (next) {
      const { bass, treble, level } = liftNow(), { title } = next;
      next = undefined;
      try {
        const said = await reach(title, bass, treble, level);
        reached ||= said.includes("shaped");
        note(`YouTube sound: ${said}`);
      } catch (error) {
        note("YouTube sound left as it is", error);
      }
    }
    reaching = undefined;
  })();
}

/** The volume was changed: heard at once in whatever plays under `root`. */
function setLoudness(root: ParentNode) {
  root.querySelectorAll<HTMLVideoElement>(".film.is-shown video").forEach((video) => fadeVolume(video, loudness(), 100));
  root.querySelectorAll<HTMLIFrameElement>("iframe.youtube").forEach((frame) => frame.contentWindow?.postMessage({ volume: currentSettings().volume }, "*"));
}

/** The game's own trailers, behind the Home. */
export function Trailer({ game, sound, youtube, leaving, stage }: { game: Game; sound: boolean; youtube: boolean; leaving: boolean; stage: RefObject<HTMLDivElement | null> }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, {
    stage: stage.current!, id: game.id, find: (signal) => loadTrailers(host.current!.ownerDocument.defaultView!, game, youtube, signal), sound, wait: DWELL_MS + currentSettings().wait * 1000, still: STILL_MS,
  }), [game.id, sound, youtube]);
  // It keeps moving while the next game's art covers it, but only one trailer is heard.
  useEffect(() => {
    if (leaving) tellTrailers(host.current!, "mute");
  }, [leaving]);
  useSound(host, sound && !leaving, ".aster-home");
  return <div ref={host} className="bg-trailer" aria-hidden="true" />;
}

/** What is changed about the sound is heard at once in the videos now on. */
function useSound(host: RefObject<HTMLDivElement | null>, on: boolean, all = ".viewer-movie") {
  const { volume, audio, loudness } = useSettings(), system = useSyncExternalStore(watchVolume, systemVolume);
  useEffect(() => {
    if (on) setLoudness(host.current!.closest(all) ?? host.current!);
  }, [volume]);
  useEffect(() => {
    if (!on) return;
    tuneHall(host.current!.querySelectorAll<HTMLVideoElement>(".film.is-shown video"));
    const root = host.current!.closest(all) ?? host.current!;
    if (root.querySelector("iframe.youtube.is-shown")) shapeYouTube(root.ownerDocument);
  }, [audio, loudness, volume, system]);
}

/** One trailer from the game's page, in the viewer. */
export function Movie({ item, sound }: { item: Media; sound: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => playIn(host.current!, { find: async () => [item], sound, wait: 0, still: 0 }), [item, sound]);
  useSound(host, sound);
  return <div ref={host} className="viewer-movie" />;
}
