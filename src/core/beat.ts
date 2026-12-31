// Slows animations down while nobody is touching anything, to save power.
//
// Uses: ./front.ts
// Used by: ../animation/duo.ts, ../animation/eye/listen.ts, ../animation/eye/mood.ts,
//   ../animation/eye/useLidColours.ts, ../animation/motion.tsx, ../library/Library.tsx

import { isSeen, watchSeen } from "./front.ts";

const QUIET_MS = 2500;
const PLAIN_MS = 1000 / 30;
const STALLED_MS = 120;
const LEAD = 1.5;
const INPUT = ["keydown", "pointerdown", "pointermove", "wheel", "vgp_onbuttondown", "vgp_ondirection"];

type Beat = { root: HTMLElement; tend: () => void; stir: () => void; next: (draw: () => void) => (() => void) | null };
const beats = new Set<Beat>();

export const tendSoon = () => queueMicrotask(() => beats.forEach((one) => one.tend()));
export const stirred = () => beats.forEach((one) => one.stir());

export function nextPicture(at: Element, draw: () => void): () => void {
  const off = [...beats].find(({ root }) => root.contains(at))?.next(draw);
  if (off) return off;
  const win = at.ownerDocument.defaultView!,
    frame = win.requestAnimationFrame(draw);
  return () => win.cancelAnimationFrame(frame);
}

export function advance(
  move: Pick<Animation, "currentTime" | "effect" | "playbackRate" | "finish">,
  rate: number,
  ms: number,
): boolean {
  const at = Number(move.currentTime) + ms * rate,
    end = Number(move.effect?.getComputedTiming().endTime ?? 0);
  if (at < end) {
    move.currentTime = at;
    return true;
  }
  move.playbackRate = rate;
  move.finish();
  return false;
}

export const waitFor = (shownIn: number, gap: number, refresh: number) =>
  Math.max(0, shownIn + Math.min(Math.max(gap, 0), 100) - LEAD * refresh);

export function keepBeat(root: HTMLElement): () => void {
  const doc = root.ownerDocument,
    stop = new AbortController(),
    options = { signal: stop.signal, capture: true, passive: true };
  const held = new Map<Animation, number>(),
    waiting = new Set<() => void>();
  const win = doc.defaultView!;
  let quiet = false,
    last = 0,
    refresh = 1000 / 60,
    media = 0,
    frame = 0,
    settling: ReturnType<typeof setTimeout> | undefined,
    off: (() => void) | undefined;

  const beat = () => {
    off?.();
    const now = performance.now(),
      ms = Math.min(now - last, 250);
    last = now;
    for (const [move, rate] of held) {
      if (move.playbackRate || move.playState === "idle") held.delete(move);
      else if (move.playState === "running" && !advance(move, rate, ms)) held.delete(move);
    }
    const draws = [...waiting];
    waiting.clear();
    draws.forEach((draw) => draw());
    follow();
  };
  const follow = () => {
    if (!quiet || off) return;
    let moves = waiting.size > 0;
    for (const move of root.getAnimations({ subtree: true })) {
      if (move.playState !== "running" || move.currentTime === null) continue;
      moves = true;
      if (!move.playbackRate) continue;
      held.set(move, move.playbackRate);
      move.playbackRate = 0;
    }
    if (!moves) return;
    const video = [...root.querySelectorAll("video")].find(
      (one) => !one.paused && !one.ended && one.readyState > 2 && one.requestVideoFrameCallback,
    );
    let timer = setTimeout(beat, video ? STALLED_MS : PLAIN_MS);
    const picture = video?.requestVideoFrameCallback((_, { expectedDisplayTime, mediaTime }) => {
      const gap = ((mediaTime - media) * 1000) / (video.playbackRate || 1);
      media = mediaTime;
      clearTimeout(timer);
      timer = setTimeout(beat, waitFor(expectedDisplayTime - win.performance.now(), gap, refresh));
    });
    off = () => {
      off = undefined;
      clearTimeout(timer);
      if (picture !== undefined) video!.cancelVideoFrameCallback(picture);
    };
  };
  const release = () => {
    quiet = false;
    off?.();
    held.forEach((rate, move) => {
      if (!move.playbackRate) move.playbackRate = rate;
    });
    held.clear();
    const draws = [...waiting];
    waiting.clear();
    draws.forEach((draw) => win.requestAnimationFrame(draw));
  };
  const settle = () => {
    const times: number[] = [];
    const tick = (now: number) => {
      times.push(now);
      if (times.length < 12) return void (frame = win.requestAnimationFrame(tick));
      const gaps = times
        .slice(1)
        .map((time, i) => time - times[i])
        .sort((a, b) => a - b);
      refresh = Math.min(Math.max(gaps[gaps.length >> 1], 4), 34);
      quiet = true;
      last = performance.now();
      follow();
    };
    frame = win.requestAnimationFrame(tick);
  };
  const stir = () => {
    if (quiet) release();
    win.cancelAnimationFrame(frame);
    clearTimeout(settling);
    if (isSeen(doc)) settling = setTimeout(settle, QUIET_MS);
  };
  const begin = () => {
    if (!quiet || off) return;
    last = performance.now();
    follow();
  };
  const one: Beat = {
    root,
    stir,
    tend: begin,
    next: (draw) => {
      if (!quiet) return null;
      waiting.add(draw);
      begin();
      return () => void waiting.delete(draw);
    },
  };

  for (const name of INPUT)
    doc.addEventListener(
      name,
      (event) => {
        if (
          name !== "pointermove" ||
          (event as PointerEvent).pointerType !== "mouse" ||
          (event as PointerEvent).movementX ||
          (event as PointerEvent).movementY
        )
          stir();
      },
      options,
    );
  for (const name of ["animationstart", "transitionrun"]) root.addEventListener(name, begin, options);
  const unwatch = watchSeen(doc, stir);
  beats.add(one);
  stir();
  return () => {
    beats.delete(one);
    stop.abort();
    unwatch();
    win.cancelAnimationFrame(frame);
    clearTimeout(settling);
    release();
  };
}
