// Runs one trailer in a given box, from start to end.
//
// Uses: ../../core/front.ts, ../../core/log.ts, ../../core/machine.ts, ../../core/settings.ts,
//   ../../steam/storeInfo.ts, ../cinema.ts, ./fade.ts, ./file.ts, ./pause.ts, ./song.ts, ./youtube.ts,
//   ./youtubeSound.ts, ../quality.ts, ../trailers.ts, ../upscale.ts
// Used by: ../trailer.tsx

import { isSeen, watchSeen } from "../../core/front.ts";
import { note } from "../../core/log.ts";
import { pickFile, type Media } from "../../steam/storeInfo.ts";
import { isTooHeavy } from "../../core/machine.ts";
import { LEVELS, levelNow, tooHeavy, videoLines } from "../quality.ts";
import { currentSettings } from "../../core/settings.ts";
import { enterHall, leaveHall } from "../cinema.ts";
import { deal } from "../trailers.ts";
import { upscale } from "../upscale.ts";
import {
  type Playlist,
  seen,
  mark,
  checkDecoding,
  playersIn,
  aheadRoom,
  openPlayer,
  post,
  WIDTHS,
  fitPlayer,
  step,
  youtubeLimit,
  whenReady,
  nextTurn,
  nextStep,
  setYoutubeLimit,
} from "./youtube.ts";
import { shapeYouTube } from "./youtubeSound.ts";
import { held, sleepers, asleep } from "./pause.ts";
import { openSong, SONG_MS } from "./song.ts";
import { fadeVolume, loudness, FADE_SECONDS, ramps, volumeNow } from "./fade.ts";
import { stream } from "./file.ts";
import { early } from "./pause.ts";

export const STILL_MS = 600;

const BETWEEN_MS = 1200;

const keyOf = ({ dash, files }: Media) => dash ?? files![0].url;

// Lifecycle: show the game's art, wait, fade in the trailer, then the next one; at the end leave the art and music.
// It runs until the returned function is called. YouTube side: ./youtube.ts. Video files: ./file.ts.
export function playIn(host: HTMLElement, { stage, id, find, sound, wait, still, game }: Playlist): () => void {
  const doc = host.ownerDocument;
  const win = doc.defaultView!;
  let stop = () => {};

  let song: { begin: () => void; end: () => void } | undefined, soon: ReturnType<typeof setTimeout> | undefined;
  const readySong = (signal: AbortSignal) => {
    if (!game || song || held || signal.aborted || !currentSettings().music) return;
    const music = new AbortController();
    const end = () => {
      song = undefined;
      music.abort();
    };
    song = { begin: openSong(host, game, music.signal), end };
    signal.addEventListener("abort", end, { once: true });
  };
  const lastIsOn = (signal: AbortSignal, roomy: () => boolean) => {
    clearTimeout(soon);
    const look = () => {
      if (roomy()) readySong(signal);
      else soon = setTimeout(look, 3000);
    };
    soon = setTimeout(look, SONG_MS);
  };
  const settle = (signal: AbortSignal, more?: () => void) => {
    if (!game || signal.aborted) return;
    clearTimeout(soon);
    readySong(signal);
    song?.begin();
    if (!more) return;
    const wake = () => {
      sleepers.delete(wake);
      song?.end();
      more();
    };
    sleepers.add(wake);
    signal.addEventListener("abort", () => sleepers.delete(wake), { once: true });
  };

  const playSteam = (trailers: Media[], signal: AbortSignal, from: number) => {
    const urls = trailers.map(keyOf),
      sizes = new Map(trailers.map((one) => [keyOf(one), one.files]));
    let failed = 0,
      left = urls;
    const play = async (notBefore: number) => {
      const [url] = deal(left, seen);
      if (game) left = left.filter((other) => other !== url);
      mark(url);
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
        const go = () => void play(performance.now() + BETWEEN_MS);
        if (!left.length) settle(signal);
        else if (game && asleep) settle(signal, go);
        else go();
      };
      video.muted = !sound;
      video.volume = 0;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      let dry: ReturnType<typeof setTimeout> | undefined;
      video.onwaiting = () => {
        clearTimeout(dry);
        if (video.currentTime > 1)
          dry = setTimeout(() => {
            if (over.signal.aborted || held || video.readyState > 2) return;
            note(`network too slow for ${video.videoHeight} lines`);
            tooHeavy(video.videoHeight);
          }, 1000);
      };
      let sharpened = false,
        judged = false,
        before = [0, 0];
      video.onplaying = () => {
        failed = 0;
        if (game && !left.length)
          lastIsOn(
            signal,
            () => video.buffered.length > 0 && video.buffered.end(video.buffered.length - 1) - video.currentTime > 10,
          );
        if (!sharpened && currentSettings().sharpen && LEVELS[levelNow()].sharpen)
          upscale(
            video,
            over.signal,
            currentSettings().filter === "auto" ? !LEVELS[levelNow()].fine : currentSettings().filter === "s",
            currentSettings().filter === "m",
          );
        sharpened = true;
        if (sound) enterHall(video);
        show(true);
      };
      video.ontimeupdate = () => {
        const rest = video.duration - video.currentTime;
        if (!judged && video.currentTime > 6) {
          judged = true;
          const { droppedVideoFrames: lost = 0, totalVideoFrames: all = 0 } = video.getVideoPlaybackQuality?.() ?? {};
          if (isTooHeavy(lost - before[0], all - before[1])) {
            note(`video too heavy: ${lost} of ${all} pictures lost at ${video.videoHeight} lines`);
            tooHeavy(video.videoHeight);
          }
        } else if (!before[1] && video.currentTime > 3.2)
          before = [
            video.getVideoPlaybackQuality?.().droppedVideoFrames ?? 0,
            video.getVideoPlaybackQuality?.().totalVideoFrames ?? 0,
          ];
        if (video.currentTime > 2 && rest > 0 && rest < FADE_SECONDS && film.classList.contains("is-shown")) {
          show(false);
          if (!left.length) song?.begin();
        }
      };
      video.onended = () => {
        if (!game && urls.length === 1 && video.buffered.length && video.buffered.start(0) < 0.5) {
          video.currentTime = 0;
          waiting = setTimeout(() => {
            if (!held) video.play().catch(() => {});
          }, BETWEEN_MS);
          return;
        }
        gone();
        next();
      };
      video.oncanplay = () => {
        video.oncanplay = null;
        waiting = setTimeout(
          () => {
            if (held) return;
            video.play().catch(() => {
              if (over.signal.aborted) return;
              video.muted = true;
              video.play().catch(() => {});
            });
          },
          Math.max(0, notBefore - performance.now()),
        );
      };
      host.append(film);
      try {
        const files = sizes.get(url);
        await stream(
          win,
          video,
          files ? pickFile(files, currentSettings().tallest || videoLines()) : url,
          sound,
          over.signal,
        );
      } catch (error) {
        if (over.signal.aborted) return;
        note("trailer stopped", error);
        gone();
        if (++failed < urls.length || !left.length) next();
      }
    };
    void play(from);
  };

  const playYouTube = async (ids: string[], signal: AbortSignal) => {
    await checkDecoding(win);
    if (signal.aborted) return;
    const players = stage ? playersIn(stage) : [];
    const ahead = players.find(({ dataset }) => dataset.early === String(id));
    const kept =
      ahead ??
      players.find(({ dataset }) => !dataset.turn && !dataset.early) ??
      players.find(({ dataset }) => dataset.turn) ??
      (players.length > aheadRoom() ? players[0] : undefined);
    const frame = kept ?? openPlayer(stage ?? host);
    const busy = !!frame.dataset.turn;
    for (const other of players) {
      if (!other.dataset.turn) continue;
      other.classList.remove("is-shown");
      post(other, "mute");
    }
    const turn = (frame.dataset.turn = String(nextTurn()));
    const loaded = !!ahead?.dataset.loaded;
    delete frame.dataset.early;
    delete frame.dataset.loaded;
    if (busy) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (signal.aborted || frame.dataset.turn !== turn) return;
    }
    let size = WIDTHS.length - 1;
    const fit = () => fitPlayer(frame, host, size);
    fit();
    const how = { silent: !sound, volume: volumeNow() };
    const done = new Set<string>();
    let ending: ReturnType<typeof setTimeout> | undefined;
    const listen = ({ source, data }: MessageEvent) => {
      if (source !== frame.contentWindow || !data?.aster) return;
      note(`YouTube ${data.id ?? ""} ${data.aster}`);
      if (!ids.includes(data.id)) return;
      if (data.aster === "playing") {
        if (held) return frame.contentWindow?.postMessage("pause", "*");
        frame.classList.add("is-shown");
        mark(data.id);
        if (sound) shapeYouTube(doc);
        early.forEach(({ prepare }) => prepare());
        size = step;
        fit();
      }
      if (data.aster === "stalled" && step < WIDTHS.length - 1) {
        size = nextStep();
        setYoutubeLimit("network");
        fit();
      }
      if (/^(ending|again|failed|stuck|error)/.test(data.aster)) frame.classList.remove("is-shown");
      if (!game || held) return;
      if (data.aster === "playing" || /^(error|stuck)/.test(data.aster)) done.add(data.id);
      const left = ids.filter((one) => !done.has(one));
      if (data.aster === "playing" && !left.length) lastIsOn(signal, () => youtubeLimit !== "network");
      if (data.aster === "failed" || (data.aster === "ending" && (asleep || !left.length))) {
        if (!left.length) song?.begin();
        clearTimeout(ending);
        ending = setTimeout(() => {
          if (signal.aborted || held) return;
          post(frame, "stop");
          settle(
            signal,
            left.length && data.aster !== "failed" ? () => post(frame, { load: deal(left, seen), ...how }) : undefined,
          );
        }, 1000);
      }
    };
    win.addEventListener("message", listen);
    whenReady(frame, () => post(frame, loaded ? { begin: true, ...how } : { load: deal(ids, seen), ...how }), signal);
    signal.addEventListener(
      "abort",
      () => {
        win.removeEventListener("message", listen);
        // Removed, not paused: hiding a window that holds a live video has hung Steam.
        if (!stage || !isSeen(doc)) return frame.remove();
        if (frame.dataset.turn !== turn) return;
        delete frame.dataset.turn;
        frame.classList.remove("is-shown");
        post(frame, "stop");
      },
      { once: true },
    );
  };

  const start = () => {
    stop();
    const abort = new AbortController();
    const from = performance.now() + still;
    const timer = setTimeout(async () => {
      try {
        const trailers = (await find(abort.signal)) ?? [];
        if (abort.signal.aborted) return;
        const films = trailers.filter((item) => item.dash || item.files);
        const ids = trailers.flatMap((item) => item.youtube ?? []);
        if (films.length) playSteam(films, abort.signal, from);
        else if (ids.length) {
          note(`YouTube ${ids[0]} asked to play, ${ids.length} found`);
          void playYouTube(ids, abort.signal);
        } else settle(abort.signal);
      } catch (error) {
        note("no trailer", error);
      }
    }, wait);
    stop = () => {
      clearTimeout(timer);
      clearTimeout(soon);
      abort.abort();
      stop = () => {};
    };
  };
  const onVisibility = () => (isSeen(doc) ? start() : stop());
  onVisibility();
  const unwatch = watchSeen(doc, onVisibility);
  return () => {
    unwatch();
    stop();
  };
}
