// Pauses trailers when covered or when the screen sleeps.
//
// Uses: ./fade.ts
// Used by: ../../animation/eye/sleep.ts, ../../animation/eye/useEyeLife.ts, ../../animation/launch/Launch.tsx,
//   ../../home/hooks/useMenuPause.ts, ./earlyTrailer.ts, ./file.ts, ./playIn.ts, ./song.ts, ../trailer.tsx

import { fadeVolume } from "./fade.ts";

export const early = new Set<{ drop: () => void; prepare: () => void }>();

// While a game starts or a Steam menu is open, a trailer that just became ready must wait too.
export let held = false;

const holders = new Set<string>();

export function holdTrailers(hold: boolean, who = "game") {
  if (hold) holders.add(who);
  else holders.delete(who);
  if (!!holders.size === held) return;
  held = !held;
  early.forEach(({ drop, prepare }) => (held ? drop() : prepare()));
}

export function menuOpen(root: ParentNode, open: boolean) {
  holdTrailers(open, "menu");
  if (open) tellTrailers(root, "pause");
  else if (!held) tellTrailers(root, "play");
}

export let asleep = false;

export const sleepers = new Set<() => void>();

export function sleepTrailers(sleeps: boolean) {
  if (sleeps === asleep) return;
  asleep = sleeps;
  if (!asleep) [...sleepers].forEach((wake) => wake());
}

export function tellTrailers(root: ParentNode, what: "mute" | "pause" | "play") {
  root.querySelectorAll("video").forEach((video) => {
    if (what === "mute")
      fadeVolume(video, 0, 400, () => {
        video.muted = true;
      });
    else if (what === "pause") video.pause();
    else if (!video.ended) video.play().catch(() => {});
  });
  root
    .querySelectorAll<HTMLIFrameElement>("iframe.youtube, iframe.song")
    .forEach((frame) => frame.contentWindow?.postMessage(what, "*"));
}
