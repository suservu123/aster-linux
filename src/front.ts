// Whether the player can see Steam's interface. Steam may leave its window "visible" behind a running game.

let covered = false;
const watchers = new Set<() => void>();
/** Steam closes or crashes without a word now and then: with no game left, nothing covers the interface. */
let playing: () => boolean = () => true;

export const isSeen = (doc: Document) => doc.visibilityState === "visible" && !(covered && playing());

/** A game came to the front, or Steam did. */
export function setCovered(now: boolean, isPlaying = playing) {
  playing = isPlaying;
  if (now === covered) return;
  covered = now;
  watchers.forEach((tell) => tell());
}

/** The machine woke up: what played or waited before is begun anew. */
export const wake = () => watchers.forEach((tell) => tell());

/** Does `act` every `ms`, but never behind a game: then it waits, and is done at once when the game is left. */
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

/** Calls `tell` when the interface is covered, hidden or seen again, and after the machine slept. */
export function watchSeen(doc: Document, tell: () => void): () => void {
  doc.addEventListener("visibilitychange", tell);
  watchers.add(tell);
  return () => {
    doc.removeEventListener("visibilitychange", tell);
    watchers.delete(tell);
  };
}
