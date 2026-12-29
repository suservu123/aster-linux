// What the player steers with. Not guessed from the machine: only from what they really use, and from what is connected.
export const INPUTS = ["auto", "pad", "touch", "mouse", "stream"] as const;
export type Input = (typeof INPUTS)[number];
export type Way = "pad" | "keys" | "touch" | "mouse";

/** Steam sends its own word for a key right after the key. */
const ECHO_MS = 120;
export interface Used { way: Way | null; pads: number; tapped: boolean }

/** Whether what only a button could do is on the screen. A choice may hide it from a mouse that only moves, never from one that taps: there is always a way out. */
export function handShown(chosen: Input, { way, pads, tapped }: Used): boolean {
  if (chosen === "touch" || chosen === "mouse" || chosen === "stream") return true;
  const hand = way === "touch" || way === "mouse";
  return chosen === "pad" ? hand && tapped : hand || !pads;
}

let used: Used = { way: null, pads: 0, tapped: false }, keyAt = -Infinity;
const tellers = new Set<() => void>();
export const inputNow = (): Used => used;
export function watchInput(tell: () => void): () => void {
  tellers.add(tell);
  return () => void tellers.delete(tell);
}
function put(next: Partial<Used>) {
  const now = { ...used, ...next };
  if (now.way === used.way && now.pads === used.pads && now.tapped === used.tapped) return;
  used = now;
  tellers.forEach((tell) => tell());
}
export const setPads = (pads: number) => put({ pads });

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
