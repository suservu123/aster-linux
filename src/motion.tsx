// What ties one screen to the next. All of it runs on transform and opacity, and none of it holds input back.
import { useEffect, useRef, useState, type ReactNode } from "react";

const EASE = "cubic-bezier(.2, .8, .2, 1)";
const LEAVE_MS = 240;

/** Lets its children fade when they are taken away, instead of vanishing within one frame. */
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
  return <div className={`presence${shown ? "" : " is-gone"}`} aria-hidden={!shown}>{last.current}</div>;
}

const calm = (root: HTMLElement) => root.ownerDocument.defaultView!.matchMedia("(prefers-reduced-motion: reduce)").matches;
const focusedIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".is-focused")].find((one) => !one.closest(".is-gone"));

/** The focused thing gives a little under the button. */
export function dip(root: HTMLElement) {
  if (!calm(root)) focusedIn(root)?.animate({ scale: ["1", ".94", "1"] }, { duration: 220, easing: "ease-out" });
}

/** Nothing further that way: the focused thing leans over and comes back. */
export function nudge(root: HTMLElement, x: number, y: number) {
  if (!calm(root)) focusedIn(root)?.animate({ translate: ["0 0", `${x * 9}px ${y * 9}px`, "0 0"] }, { duration: 240, easing: EASE });
}

/** The cover of a card opens up into the game's page, or with `back` settles into its card again. */
export function dive(root: HTMLElement, card: HTMLElement | null | undefined, back = false) {
  const cover = card?.querySelector(".cover-frame");
  if (!card || !cover || calm(root)) return;
  const from = card.getBoundingClientRect(), all = root.getBoundingClientRect();
  const ghost = root.ownerDocument.createElement("div");
  ghost.className = "dive";
  Object.assign(ghost.style, { left: `${from.left - all.left}px`, top: `${from.top - all.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  ghost.append(cover.cloneNode(true));
  root.append(ghost);
  const x = all.left + all.width / 2 - from.left - from.width / 2, y = all.top + all.height / 2 - from.top - from.height / 2;
  const near = { transform: "none", opacity: 1 }, far = { transform: `translate(${x * .6}px, ${y * .6}px) scale(3.4)`, opacity: 0 };
  const move = ghost.animate(back ? [far, near] : [near, far], { duration: back ? 360 : 480, easing: EASE });
  move.onfinish = move.oncancel = () => ghost.remove();
}
