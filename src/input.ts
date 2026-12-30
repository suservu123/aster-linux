// What the player steers with. Not guessed from the machine: only from what they really use, and from what is connected.
export const INPUTS = ["auto", "pad", "touch", "mouse", "stream"] as const;
export type Input = (typeof INPUTS)[number];
export type Way = "pad" | "keys" | "touch" | "mouse";

/** Steam sends its own word for a key right after the key. */
const ECHO_MS = 120;
/** `type` is Steam's number for the controller that came last; a Deck's own counts there, but not among `pads`. */
export interface Used { way: Way | null; pads: number; tapped: boolean; type?: number }
export type Named = "a" | "b" | "x" | "y" | "l1" | "r1";
/** The keys Steam itself takes for a controller's buttons. */
const KEYS: Record<Named, string> = { a: "Enter", b: "Esc", x: "F3", y: "F4", l1: "F6", r1: "F7" };

/** Whether what only a button could do is on the screen. A choice may hide it from a mouse that only moves, never from one that taps: there is always a way out. */
export function handShown(chosen: Input, { way, pads, tapped }: Used): boolean {
  if (chosen === "touch" || chosen === "mouse" || chosen === "stream") return true;
  const hand = way === "touch" || way === "mouse";
  return chosen === "pad" ? hand && tapped : hand || !pads;
}

/** What to call a button on the screen: as on the controller in use, as a key, or nothing for a finger or a mouse, which press the words themselves. */
export const signFor = ({ way, type }: Used, name: Named, onPad: (type: number | undefined, name: Named) => string): string =>
  way === "keys" ? KEYS[name] : way === "pad" || way === null && type !== undefined ? onPad(type, name) : "";

let used: Used = { way: null, pads: 0, tapped: false }, keyAt = -Infinity;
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
/** Once the last controller is gone, nothing is named after it. */
export const setPads = (pads: number, type?: number) => put({ pads, type, ...(used.way === "pad" && used.type !== undefined && type === undefined && { way: null }) });

/** Follows what is used in a window. A streaming app's finger may come as a mouse, which is shown the same buttons. */
export function followInput(doc: Document, clock = () => performance.now()): () => void {
  const stop = new AbortController(), options = { signal: stop.signal, capture: true, passive: true };
  const pad = () => { if (clock() - keyAt > ECHO_MS) put({ way: "pad", tapped: false }); };
  doc.addEventListener("pointerdown", (event) => put({ way: event.pointerType === "mouse" ? "mouse" : "touch", tapped: true }), options);
  // The browser reports a mouse that lies still whenever the page moves under it.
  doc.addEventListener("pointermove", (event) => { if (event.pointerType === "mouse" && used.way !== "mouse" && used.way !== "touch" && (event.movementX || event.movementY)) put({ way: "mouse" }); }, options);
  doc.addEventListener("keydown", () => { keyAt = clock(); put({ way: "keys", tapped: false }); }, options);
  for (const name of ["vgp_onbuttondown", "vgp_ondirection"]) doc.addEventListener(name, pad, options);
  return () => stop.abort();
}

/** Closes Steam's menu on a press beside it. That press does nothing else: it does not reach the game that lies under it. */
export function closeOutside(doc: Document, isOpen: () => boolean, close: () => void): () => void {
  const stop = new AbortController(), options = { signal: stop.signal, capture: true };
  let closed = false;
  doc.addEventListener("pointerdown", (event) => {
    closed = isOpen() && !(event.target as Element | null)?.closest?.("[data-aster-menu]");
    if (closed) close();
  }, options);
  doc.addEventListener("click", (event) => {
    if (!closed) return;
    closed = false;
    event.stopPropagation();
    event.preventDefault();
  }, options);
  return () => stop.abort();
}

/** How much larger the Steam menu is drawn for a stream to a phone: its entries, 48 px here, get the height of Aster's own buttons, and it leaves some of the page to press beside it. */
export const menuZoom = (input: Input, width: number, height: number): number =>
  input === "stream" ? Math.max(1, Math.round(Math.min((height * 0.113) / 48, (width * 0.6) / 240) * 100) / 100) : 1;
