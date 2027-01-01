// Small shared helpers for enter/leave transitions and reduced motion.
//
// Uses: ../core/beat.ts, ../core/front.ts, ../core/settings.ts, ../video/quality.ts
// Used by: ./launch/Launch.tsx, ./launch/LaunchShaders.tsx, ./launch/LaunchStage.tsx, ./launch/LaunchWave.tsx,
//   ./mascots/BuildCrew.tsx, ../controller/labStage.tsx, ../home/controls/actions.ts, ../home/controls/buttons.ts,
//   ../home/hooks/useBackdrop.ts, ../home/hooks/useHomeState.ts, ../home/hooks/useTrailerPreload.ts,
//   ../home/view/Backdrop.tsx, ../home/view/LibraryArea.tsx, ../home/view/Overlays.tsx, ../home/view/TopBar.tsx,
//   ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx, ../pages/GamePage.tsx

import { every, isSeen, watchSeen } from "../core/front";
import { keepBeat } from "../core/beat";
import { feelPace, LEVELS, levelNow, lowPower, watchPower } from "../video/quality";
import { currentSettings, useSettings } from "../core/settings";
import { useEffect, useRef, useState, type ReactNode } from "react";

const EASE = "cubic-bezier(.2, .8, .2, 1)";
const LEAVE_MS = 240;

export function Presence({ children, shown = !!children }: { children: ReactNode; shown?: boolean }) {
  const last = useRef<ReactNode>(null);
  if (children) last.current = children;
  const [gone, setGone] = useState(!shown);
  useEffect(() => {
    if (shown) return setGone(false);
    const timer = setTimeout(() => setGone(true), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [shown]);
  if (!shown && gone) return null;
  return (
    <div className={`presence${shown ? "" : " is-gone"}`} aria-hidden={!shown}>
      {last.current}
    </div>
  );
}

export const isCalm = (win: Window) =>
  currentSettings().calm ||
  !!(globalThis as any).settingsStore?.clientSettings?.accessibility_reduce_motion ||
  win.matchMedia("(prefers-reduced-motion: reduce)").matches;
const calm = (root: HTMLElement) => isCalm(root.ownerDocument.defaultView!);
const focusedIn = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(".is-focused")].find((one) => !one.closest(".is-gone"));

export function dip(root: HTMLElement) {
  if (!calm(root)) focusedIn(root)?.animate({ scale: ["1", ".94", "1"] }, { duration: 180, easing: "ease-out" });
}

export function nudge(root: HTMLElement, x: number, y: number) {
  if (!calm(root))
    focusedIn(root)?.animate({ translate: ["0 0", `${x * 9}px ${y * 9}px`, "0 0"] }, { duration: 240, easing: EASE });
}

export function dive(root: HTMLElement, card: HTMLElement | null | undefined, back = false) {
  const cover = card?.querySelector(".cover-frame");
  if (!card || !cover || calm(root)) return;
  const from = card.getBoundingClientRect(),
    all = root.getBoundingClientRect();
  const ghost = root.ownerDocument.createElement("div");
  ghost.className = "dive";
  Object.assign(ghost.style, {
    left: `${from.left - all.left}px`,
    top: `${from.top - all.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  });
  ghost.append(cover.cloneNode(true));
  root.append(ghost);
  const x = all.left + all.width / 2 - from.left - from.width / 2,
    y = all.top + all.height / 2 - from.top - from.height / 2;
  const near = { transform: "none", opacity: 1 },
    far = { transform: `translate(${x * 0.6}px, ${y * 0.6}px) scale(3.4)`, opacity: 0 };
  const move = ghost.animate(back ? [far, near] : [near, far], { duration: back ? 300 : 400, easing: EASE });
  move.onfinish = move.oncancel = () => ghost.remove();
}

let flown: { src: string; box: DOMRect; at: number } | undefined;
const FLIGHT_MS = 380,
  STALE_MS = 1500;
const picture = (root: HTMLElement, selector: string) =>
  [...root.querySelectorAll<HTMLImageElement>(selector)].find((one) => !one.closest(".is-leaving, .is-gone"));

export function takeOff(root: HTMLElement, selector: string) {
  const image = picture(root, selector);
  flown = image && { src: image.src, box: image.getBoundingClientRect(), at: performance.now() };
}

export function fly(root: HTMLElement, selector: string) {
  const image = picture(root, selector),
    from = flown;
  if (!image || !from || from.src !== image.src) return;
  flown = undefined;
  const to = image.getBoundingClientRect();
  if (calm(root) || !to.width || performance.now() - from.at > STALE_MS) return;
  const { box } = from,
    size = box.width / to.width;
  image.animate(
    [
      { transformOrigin: "0 0", transform: `translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${size})` },
      { transformOrigin: "0 0", transform: "none" },
    ],
    { duration: FLIGHT_MS, easing: EASE },
  );
}

export function useLowPower(): boolean {
  const { lowPower: allowed } = useSettings(),
    [low, setLow] = useState(lowPower);
  useEffect(() => {
    const read = () => setLow(lowPower());
    read();
    const rest = every(30_000, read),
      unwatch = watchPower(read);
    return () => {
      rest();
      unwatch();
    };
  }, [allowed]);
  return low;
}

export function useMood(root: { current: HTMLElement | null }): string {
  const settings = useSettings(),
    low = useLowPower();
  const [level, setLevel] = useState(levelNow),
    [seen, setSeen] = useState(true);
  useEffect(() => {
    const doc = root.current!.ownerDocument,
      win = doc.defaultView!,
      unbeat = keepBeat(root.current!);
    const read = () => setLevel(levelNow());
    read();
    const feel = () => feelPace(win, read),
      rest = every(30_000, read);
    const unwatch = watchSeen(doc, () => setSeen(isSeen(doc)));
    doc.addEventListener("vgp_ondirection", feel, true);
    doc.addEventListener("keydown", feel, true);
    return () => {
      rest();
      unwatch();
      unbeat();
      doc.removeEventListener("vgp_ondirection", feel, true);
      doc.removeEventListener("keydown", feel, true);
    };
  }, [settings.mode, low]);
  const still = !!root.current && isCalm(root.current.ownerDocument.defaultView!);
  return `${settings.calm || still || low ? " is-calm" : ""}${LEVELS[level].glass ? "" : " is-light"}${seen ? "" : " is-covered-up"}`;
}
