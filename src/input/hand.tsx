// Touch and mouse support: swipe, scroll, right click, on-screen buttons.
//
// Uses: ../controller/PadStage.tsx, ../core/settings.ts, ./buttons.ts, ./input.ts
// Used by: ../controller/ControllerLab.tsx, ../home/Home.tsx, ../home/controls/buttons.ts, ../home/controls/dpad.ts,
//   ../home/parts/hero.tsx, ../library/Library.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx,
//   ../theme/theme.ts

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { GamepadButton, type GamepadEvent } from "@decky/ui";
import { signOf } from "./buttons";
import { handShown, inputNow, signFor, watchInput, type Named } from "./input";
import { kindOf } from "../controller/PadStage";
import { useSettings } from "../core/settings";

export interface Hand {
  ways: "x" | "y" | "xy";
  steer(event: GamepadEvent): unknown;
  back(): unknown;
  /** Opens the menu of the game at this spot, or of the chosen one; false when there is none there. */
  menu?(on?: Element): boolean;
  reach?(on: Element): boolean;
  beside?(on: Element): boolean;
}
const OWN = ".is-split, .dl-row, .lab, input";
const WHEEL = 90;

export function useHandShown(): boolean {
  const { input } = useSettings();
  return handShown(input, useSyncExternalStore(watchInput, inputNow));
}

const onPad = (type: number | undefined, name: Named) => signOf(kindOf(type), name);
export function useSigns(): (name: Named) => string {
  const used = useSyncExternalStore(watchInput, inputNow);
  return (name) => signFor(used, name, onPad);
}

// Turns swipes, wheel and right click into the same events as the D-pad and B button.
export function useHand(root: RefObject<HTMLElement | null>, hand: Hand): boolean {
  const shown = useHandShown(),
    now = useRef(hand);
  now.current = hand;
  useEffect(() => {
    root.current!.toggleAttribute("data-hand", shown);
  }, [shown]);
  useEffect(() => {
    const element = root.current!,
      stop = new AbortController(),
      { signal } = stop;
    let from: { x: number; y: number; axis?: "x" | "y"; on: Element } | null = null,
      dragged = false,
      turned = 0,
      last = 0;
    const own = (target: EventTarget | null) => !!(target as Element).closest?.(OWN);
    const move = (axis: "x" | "y", ahead: boolean, on: Element) => {
      if (now.current.reach?.(on)) return;
      const { DIR_LEFT, DIR_RIGHT, DIR_UP, DIR_DOWN } = GamepadButton;
      now.current.steer({
        detail: { button: axis === "x" ? (ahead ? DIR_RIGHT : DIR_LEFT) : ahead ? DIR_DOWN : DIR_UP },
      } as GamepadEvent);
    };
    const on = <K extends keyof HTMLElementEventMap>(
      name: K,
      act: (event: HTMLElementEventMap[K]) => void,
      more = {},
    ) => element.addEventListener(name, act, { signal, ...more });
    on("pointerdown", (event) => {
      if (!event.isPrimary) return;
      dragged = false;
      from =
        event.button || own(event.target) ? null : { x: event.clientX, y: event.clientY, on: event.target as Element };
    });
    on("pointermove", (event) => {
      if (!from || !event.isPrimary) return;
      if (!event.buttons) {
        from = null;
        return;
      }
      const size = Math.min(element.clientWidth, element.clientHeight) * 0.07,
        x = event.clientX - from.x,
        y = event.clientY - from.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < size) return;
      from.axis ??= Math.abs(x) > Math.abs(y) ? "x" : "y";
      dragged = true;
      const { axis } = from,
        far = axis === "x" ? x : y;
      if (Math.abs(far) < size) return;
      from.x = event.clientX;
      from.y = event.clientY;
      if (now.current.ways.includes(axis)) move(axis, far < 0, from.on);
    });
    for (const name of ["pointerup", "pointercancel", "pointerleave"] as const)
      on(name, () => {
        from = null;
      });
    on(
      "click",
      (event) => {
        if (!dragged && !now.current.beside?.(event.target as Element)) return;
        event.stopPropagation();
        event.preventDefault();
        dragged = false;
      },
      { capture: true },
    );
    on(
      "wheel",
      (event) => {
        if (own(event.target)) return;
        const axis = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y",
          much = axis === "x" ? event.deltaX : event.deltaY;
        if (event.timeStamp - last > 250 || turned * much < 0) turned = 0;
        last = event.timeStamp;
        turned += event.deltaMode ? much * 40 : much;
        if (Math.abs(turned) < WHEEL) return;
        const { ways } = now.current;
        move(ways.includes(axis) ? axis : axis === "x" ? "y" : "x", turned > 0, event.target as Element);
        turned = 0;
      },
      { passive: true },
    );
    on("dragstart", (event) => event.preventDefault());
    on("contextmenu", (event) => {
      if ((event.target as Element).closest?.(".lab")) return;
      event.preventDefault();
      if (!now.current.menu?.(event.target as Element)) now.current.back();
    });
    on("keydown", (event) => {
      if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
      if (now.current.menu?.()) event.preventDefault();
    });
    return () => stop.abort();
  }, []);
  return shown;
}

/** The Back pill can be walked to: Down from a dead end lands on it, Up or Left leaves, OK presses it. */
export const pillAt = (root: HTMLElement | null) => root?.querySelector<HTMLElement>(".hand-key.is-focused");
export const dropPill = (root: HTMLElement | null) => pillAt(root)?.classList.remove("is-focused");
export const takePill = (root: HTMLElement | null) => root?.querySelector(".hand-key")?.classList.add("is-focused");

export function HandKeys({ keys }: { keys: { label: string; run: () => void }[] }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const doc = bar.current!.ownerDocument,
      stop = new AbortController();
    const show = () =>
      bar.current?.getAnimations().forEach((one) => {
        one.cancel();
        one.play();
      });
    for (const name of ["pointerdown", "pointermove", "keydown"])
      doc.addEventListener(name, show, { signal: stop.signal, passive: true });
    return () => stop.abort();
  }, []);
  return (
    <div className="hand-keys" ref={bar}>
      {keys.map(({ label, run }) => (
        <div key={label} role="button" aria-label={label} className="hand-key" onClick={run}>
          {label}
        </div>
      ))}
    </div>
  );
}

export function dragScroll(element: HTMLElement): () => void {
  const stop = new AbortController(),
    options = { signal: stop.signal, capture: true };
  let at: { y: number; top: number; box: HTMLElement } | null = null,
    dragged = false;
  element.addEventListener(
    "pointerdown",
    (event) => {
      dragged = false;
      let box = event.target as HTMLElement | null;
      while (box && element.contains(box) && box.scrollHeight <= box.clientHeight + 1) box = box.parentElement;
      at =
        event.pointerType === "mouse" && !event.button && box && element.contains(box)
          ? { y: event.clientY, top: box.scrollTop, box }
          : null;
    },
    options,
  );
  element.addEventListener(
    "pointermove",
    (event) => {
      if (!at || !event.buttons) return void (at = null);
      const far = at.y - event.clientY;
      if (Math.abs(far) > 8) dragged = true;
      if (dragged) at.box.scrollTop = at.top + far;
    },
    options,
  );
  element.addEventListener(
    "click",
    (event) => {
      if (dragged) {
        event.stopPropagation();
        event.preventDefault();
        dragged = false;
      }
    },
    options,
  );
  return () => stop.abort();
}
