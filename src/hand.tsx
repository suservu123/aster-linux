// For a hand without a controller, finger or mouse: a drag and the wheel move as the D-pad does, a right click goes back,
// and what only a button could do is on the screen.
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { GamepadButton, type GamepadEvent } from "@decky/ui";
import { signOf } from "./buttons";
import { handShown, inputNow, signFor, watchInput, type Named } from "./input";
import { kindOf } from "./PadStage";
import { useSettings } from "./settings";

export interface Hand {
  ways: "x" | "y" | "xy";
  steer(event: GamepadEvent): unknown;
  back(): unknown;
  /** Brings the selection to what the hand is on; true if it was elsewhere. */
  reach?(on: Element): boolean;
  /** Closes what lies open when the press is beside it; true if the press should do nothing else. */
  beside?(on: Element): boolean;
}
/** These follow the pointer themselves. */
const OWN = ".is-split, .dl-row, .lab, input";
const WHEEL = 90;

/** Whether the buttons for a hand are shown now. */
export function useHandShown(): boolean {
  const { input } = useSettings();
  return handShown(input, useSyncExternalStore(watchInput, inputNow));
}

const onPad = (type: number | undefined, name: Named) => signOf(kindOf(type), name);
/** Names buttons after what the player holds now; empty for a hand. */
export function useSigns(): (name: Named) => string {
  const used = useSyncExternalStore(watchInput, inputNow);
  return (name) => signFor(used, name, onPad);
}

/** Listens under `root`; tells whether to show the buttons. */
export function useHand(root: RefObject<HTMLElement | null>, hand: Hand): boolean {
  const shown = useHandShown(), now = useRef(hand);
  now.current = hand;
  // An attribute of ours: React writes the class anew.
  useEffect(() => { root.current!.toggleAttribute("data-hand", shown); }, [shown]);
  useEffect(() => {
    const element = root.current!, stop = new AbortController(), { signal } = stop;
    let from: { x: number; y: number; axis?: "x" | "y"; on: Element } | null = null, dragged = false, turned = 0, last = 0;
    const own = (target: EventTarget | null) => !!(target as Element).closest?.(OWN);
    const move = (axis: "x" | "y", ahead: boolean, on: Element) => {
      if (now.current.reach?.(on)) return;
      const { DIR_LEFT, DIR_RIGHT, DIR_UP, DIR_DOWN } = GamepadButton;
      now.current.steer({ detail: { button: axis === "x" ? (ahead ? DIR_RIGHT : DIR_LEFT) : ahead ? DIR_DOWN : DIR_UP } } as GamepadEvent);
    };
    const on = <K extends keyof HTMLElementEventMap>(name: K, act: (event: HTMLElementEventMap[K]) => void, more = {}) => element.addEventListener(name, act, { signal, ...more });
    on("pointerdown", (event) => {
      if (!event.isPrimary) return;
      dragged = false;
      from = event.button || own(event.target) ? null : { x: event.clientX, y: event.clientY, on: event.target as Element };
    });
    on("pointermove", (event) => {
      if (!from || !event.isPrimary) return;
      if (!event.buttons) { from = null; return; }
      const size = Math.min(element.clientWidth, element.clientHeight) * 0.07, x = event.clientX - from.x, y = event.clientY - from.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < size) return;
      from.axis ??= Math.abs(x) > Math.abs(y) ? "x" : "y";
      dragged = true;
      const { axis } = from, far = axis === "x" ? x : y;
      if (Math.abs(far) < size) return;
      from.x = event.clientX;
      from.y = event.clientY;
      // What is under the finger goes with it, so the selection goes the other way.
      if (now.current.ways.includes(axis)) move(axis, far < 0, from.on);
    });
    for (const name of ["pointerup", "pointercancel", "pointerleave"] as const) on(name, () => { from = null; });
    // The end of a drag is not a press on what it ended on.
    on("click", (event) => {
      if (!dragged && !now.current.beside?.(event.target as Element)) return;
      event.stopPropagation();
      event.preventDefault();
      dragged = false;
    }, { capture: true });
    on("wheel", (event) => {
      if (own(event.target)) return;
      const axis = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y", much = axis === "x" ? event.deltaX : event.deltaY;
      if (event.timeStamp - last > 250 || turned * much < 0) turned = 0;
      last = event.timeStamp;
      turned += event.deltaMode ? much * 40 : much;
      if (Math.abs(turned) < WHEEL) return;
      const { ways } = now.current;
      move(ways.includes(axis) ? axis : axis === "x" ? "y" : "x", turned > 0, event.target as Element);
      turned = 0;
    }, { passive: true });
    // The browser's own dragging of a picture would end ours.
    on("dragstart", (event) => event.preventDefault());
    on("contextmenu", (event) => {
      if ((event.target as Element).closest?.(".lab")) return;
      event.preventDefault();
      now.current.back();
    });
    return () => stop.abort();
  }, []);
  return shown;
}

/** Fades while nothing is touched, and is as good to press then. */
export function HandKeys({ keys }: { keys: { label: string; run: () => void }[] }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const doc = bar.current!.ownerDocument, stop = new AbortController();
    const show = () => bar.current?.getAnimations().forEach((one) => { one.cancel(); one.play(); });
    for (const name of ["pointerdown", "pointermove", "keydown"]) doc.addEventListener(name, show, { signal: stop.signal, passive: true });
    return () => stop.abort();
  }, []);
  return <div className="hand-keys" ref={bar}>{keys.map(({ label, run }) => <div key={label} role="button" aria-label={label} className="hand-key" onClick={run}>{label}</div>)}</div>;
}

/** Lets a mouse drag what a finger scrolls by itself; a drag presses nothing. */
export function dragScroll(element: HTMLElement): () => void {
  const stop = new AbortController(), options = { signal: stop.signal, capture: true };
  let at: { y: number; top: number; box: HTMLElement } | null = null, dragged = false;
  element.addEventListener("pointerdown", (event) => {
    dragged = false;
    let box = event.target as HTMLElement | null;
    while (box && element.contains(box) && box.scrollHeight <= box.clientHeight + 1) box = box.parentElement;
    at = event.pointerType === "mouse" && !event.button && box && element.contains(box) ? { y: event.clientY, top: box.scrollTop, box } : null;
  }, options);
  element.addEventListener("pointermove", (event) => {
    if (!at || !event.buttons) return void (at = null);
    const far = at.y - event.clientY;
    if (Math.abs(far) > 8) dragged = true;
    if (dragged) at.box.scrollTop = at.top + far;
  }, options);
  element.addEventListener("click", (event) => { if (dragged) { event.stopPropagation(); event.preventDefault(); dragged = false; } }, options);
  return () => stop.abort();
}
