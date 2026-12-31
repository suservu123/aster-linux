// Decides what the player is using: controller, keyboard, mouse or touch.
//
// Used by: ../core/prefs.ts, ../home/hooks/useCursor.ts, ./InputWatch.tsx, ./hand.tsx,
//   ../pages/settings/Controller.tsx, ../pages/settings/Misc.tsx, ../theme/theme.ts

export const INPUTS = ["auto", "pad", "touch", "mouse", "stream"] as const;
export type Input = (typeof INPUTS)[number];
export type Way = "pad" | "keys" | "touch" | "mouse";

const ECHO_MS = 120;
const CLICK_MS = 350;
const STILL_MS = 250;
// Things a mouse may be heading for. While it is over one of these the layout stays still.
const PRESSED =
  ["button", "tab", "menuitem", "link"].map((role) => `[role=${role}]`).join() + ",.corner,.search-bar,.lib-card";
export interface Used {
  way: Way | null;
  pads: number;
  tapped: boolean;
  type?: number;
}
export type Named = "a" | "b" | "x" | "y" | "l1" | "r1" | "l2" | "r2";
const KEYS: Record<Named, string> = {
  a: "Enter",
  b: "Esc",
  x: "F3",
  y: "F4",
  l1: "F6",
  r1: "F7",
  l2: "PgUp",
  r2: "PgDn",
};

export function handShown(chosen: Input, { way, pads, tapped }: Used): boolean {
  if (chosen === "touch" || chosen === "mouse" || chosen === "stream") return true;
  const hand = way === "touch" || way === "mouse";
  return chosen === "pad" ? hand && tapped : hand || !pads;
}

export const signFor = (
  { way, type }: Used,
  name: Named,
  onPad: (type: number | undefined, name: Named) => string,
): string =>
  way === "keys" ? KEYS[name] : way === "pad" || (way === null && type !== undefined) ? onPad(type, name) : "";

let used: Used = { way: null, pads: 0, tapped: false },
  keyAt = -Infinity;
const tellers = new Set<() => void>();
export const inputNow = (): Used => used;
export function watchInput(tell: () => void): () => void {
  tellers.add(tell);
  return () => void tellers.delete(tell);
}
function put(next: Partial<Used>) {
  const now = { ...used, ...next };
  if (now.way === used.way && now.pads === used.pads && now.tapped === used.tapped && now.type === used.type) return;
  used = now;
  tellers.forEach((tell) => tell());
}
export const setPads = (pads: number, type?: number) =>
  put({ pads, type, ...(used.way === "pad" && used.type !== undefined && type === undefined && { way: null }) });

// The layout changes when the input kind changes (touch buttons appear), which moves other buttons.
// So a press counts only after its click, and a moving mouse only after it stops on empty space.
export function followInput(doc: Document, clock = () => performance.now()): () => void {
  const stop = new AbortController(),
    options = { signal: stop.signal, capture: true, passive: true };
  let press: Partial<Used> | null = null,
    ending: ReturnType<typeof setTimeout> | undefined;
  const other = (next: Partial<Used>) => {
    press = null;
    clearTimeout(ending);
    put(next);
  };
  const over = (wait: number) => {
    if (!press) return;
    clearTimeout(ending);
    ending = setTimeout(() => press && other(press), wait);
  };
  const pad = () => {
    if (clock() - keyAt > ECHO_MS) other({ way: "pad", tapped: false });
  };
  doc.addEventListener(
    "pointerdown",
    (event) => {
      clearTimeout(ending);
      press = { way: event.pointerType === "mouse" ? "mouse" : "touch", tapped: true };
    },
    options,
  );
  doc.addEventListener("click", () => over(0), options);
  for (const name of ["pointerup", "pointercancel"]) doc.addEventListener(name, () => over(CLICK_MS), options);
  doc.addEventListener(
    "pointermove",
    (event) => {
      if (
        event.pointerType !== "mouse" ||
        event.buttons ||
        used.way === "mouse" ||
        used.way === "touch" ||
        !(event.movementX || event.movementY)
      )
        return;
      clearTimeout(ending);
      press = (event.target as Element | null)?.closest?.(PRESSED) ? null : { way: "mouse" };
      over(STILL_MS);
    },
    options,
  );
  doc.addEventListener(
    "keydown",
    () => {
      keyAt = clock();
      other({ way: "keys", tapped: false });
    },
    options,
  );
  for (const name of ["vgp_onbuttondown", "vgp_ondirection"]) doc.addEventListener(name, pad, options);
  return () => {
    stop.abort();
    clearTimeout(ending);
  };
}

export function closeOutside(doc: Document, isOpen: () => boolean, close: () => void): () => void {
  const stop = new AbortController(),
    options = { signal: stop.signal, capture: true };
  let closed = false;
  doc.addEventListener(
    "pointerdown",
    (event) => {
      closed = isOpen() && !(event.target as Element | null)?.closest?.("[data-aster-menu]");
      if (closed) close();
    },
    options,
  );
  doc.addEventListener(
    "click",
    (event) => {
      if (!closed) return;
      closed = false;
      event.stopPropagation();
      event.preventDefault();
    },
    options,
  );
  return () => stop.abort();
}

export const menuZoom = (input: Input, width: number, height: number): number =>
  input === "stream" ? Math.max(1, Math.round(Math.min((height * 0.113) / 48, (width * 0.6) / 240) * 100) / 100) : 1;
