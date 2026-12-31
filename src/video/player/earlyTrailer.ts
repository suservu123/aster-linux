// Starts loading a trailer before it is needed.
//
// Uses: ../../core/front.ts, ../../core/store.ts, ../../steam/steam.ts, ./pause.ts, ./youtube.ts, ../trailers.ts
// Used by: ../../home/hooks/useTrailerPreload.ts

import { every, isSeen, watchSeen } from "../../core/front.ts";
import { useEffect, type RefObject } from "react";
import type { Game } from "../../steam/steam.ts";
import { isKnown, loadInfo } from "../../core/store.ts";
import { deal } from "../trailers.ts";

import { playersIn, post, aheadRoom, youtubeLimit, openPlayer, fitPlayer, WIDTHS, whenReady, seen } from "./youtube.ts";
import { held, early } from "./pause.ts";

const EARLY_MS = 500;

export function useEarlyTrailer(
  stage: RefObject<HTMLElement | null>,
  current: Game | undefined,
  next: (Game | undefined)[],
) {
  const ids = [current, ...next].map((game) => game?.id).join();
  useEffect(() => {
    const host = stage.current!,
      doc = host.ownerDocument;
    let over = false,
      tries = 0,
      timer: ReturnType<typeof setTimeout>;
    const wanted = ids.split(",");
    const run = async () => {
      for (const frame of playersIn(host)) {
        if (!frame.dataset.early || wanted.includes(frame.dataset.early)) continue;
        delete frame.dataset.early;
        delete frame.dataset.loaded;
        post(frame, "stop");
      }
      const own = current && (await loadInfo(doc.defaultView!, current, true).catch(() => null))?.trailers;
      const waits = !!own?.length && !own.some((item) => item.dash || item.files);
      const busy = () =>
        waits && !playersIn(host).some((frame) => frame.dataset.turn && frame.classList.contains("is-shown"));
      const room = aheadRoom(),
        kept = new Set<string>();
      for (const game of next) {
        if (kept.size === room) return;
        if (!game) continue;
        const trailers = (await loadInfo(doc.defaultView!, game, true).catch(() => null))?.trailers ?? [];
        if (over || held || busy() || youtubeLimit === "network" || !isSeen(doc)) return;
        const videos = trailers.flatMap((item) => item.youtube ?? []);
        if (!isKnown(game, true) && tries < 6) {
          tries++;
          timer = setTimeout(run, 1000);
          return;
        }
        if (!videos.length || trailers.some((item) => item.dash || item.files)) continue;
        kept.add(String(game.id));
        const frames = playersIn(host);
        if (frames.some((frame) => frame.dataset.early === String(game.id))) continue;
        const frame =
          frames.find(({ dataset }) => !dataset.turn && !dataset.early) ??
          (frames.length <= room
            ? openPlayer(host)
            : frames.find(({ dataset }) => dataset.early && !kept.has(dataset.early)));
        if (!frame) return;
        delete frame.dataset.loaded;
        frame.dataset.early = String(game.id);
        fitPlayer(frame, host, WIDTHS.length - 1);
        whenReady(frame, () => {
          if (frame.dataset.early !== String(game.id)) return;
          frame.dataset.loaded = "1";
          post(frame, { load: deal(videos, seen), early: true, silent: true, volume: 0 });
        });
        await new Promise((resolve) => setTimeout(resolve, EARLY_MS));
        if (over) return;
      }
    };
    const prepare = () => {
      clearTimeout(timer);
      timer = setTimeout(run, EARLY_MS);
    };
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

export function useFoundTrailers(root: RefObject<HTMLElement | null>, games: Game[], on: boolean) {
  const ids = games.map(({ id }) => id).join();
  useEffect(() => {
    if (!on) return;
    const doc = root.current!.ownerDocument;
    const left = [...games],
      missed = new Map<Game, number>();
    const rest = every(2000, () => {
      if (held || !isSeen(doc)) return;
      const game = left.shift();
      if (game) {
        const times = missed.get(game) ?? 0;
        missed.set(game, times + 1);
        void loadInfo(doc.defaultView!, game, true)
          .catch(() => null)
          .then(() => {
            if (isKnown(game, true)) missed.delete(game);
            else if (times < 4) left.push(game);
          });
      } else if (![...missed.values()].some((times) => times < 5)) rest();
    });
    return rest;
  }, [ids, on]);
}
