// Tells whether Aster is on screen, so hidden work can stop.
//
// Used by: ../animation/eye/acts.ts, ../animation/eye/listen.ts, ../animation/eye/mood.ts,
//   ../animation/eye/useLidColours.ts, ../animation/motion.tsx, ../components/Corner.tsx,
//   ../components/corner/battery.tsx, ../controller/Skins.tsx, ./beat.ts, ./screen.ts, ../home/hooks/useLive.ts,
//   ../home/hooks/useMenuPause.ts, ../home/hooks/useSelection.ts, ../home/hooks/useShelf.ts, ../index.tsx,
//   ../input/InputWatch.tsx, ../library/Library.tsx, ../theme/theme.ts, ../video/player/earlyTrailer.ts,
//   ../video/player/playIn.ts, ../video/player/song.ts, ../video/player/youtube.ts

let covered = false;
const watchers = new Set<() => void>();
let playing: () => boolean = () => true;

export const isSeen = (doc: Document) => doc.visibilityState === "visible" && !(covered && playing());

export function setCovered(now: boolean, isPlaying = playing) {
  playing = isPlaying;
  if (now === covered) return;
  covered = now;
  watchers.forEach((tell) => tell());
}

export const wake = () => watchers.forEach((tell) => tell());

export function every(ms: number, act: () => void): () => void {
  let timer: ReturnType<typeof setInterval> | undefined;
  const turn = () => {
    clearInterval(timer);
    timer = covered && playing() ? undefined : setInterval(act, ms);
  };
  const tell = () => {
    turn();
    if (timer) act();
  };
  turn();
  watchers.add(tell);
  return () => {
    clearInterval(timer);
    watchers.delete(tell);
  };
}

export function watchSeen(doc: Document, tell: () => void): () => void {
  doc.addEventListener("visibilitychange", tell);
  watchers.add(tell);
  return () => {
    doc.removeEventListener("visibilitychange", tell);
    watchers.delete(tell);
  };
}
