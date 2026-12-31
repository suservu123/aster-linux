// Decides when the opening animation is due.
//
// Used by: ./Waking.tsx, ../home/hooks/useHomeState.ts, ../index.tsx, ../pages/settings/Animation.tsx

const KEY = "aster-intro";
const FRESH_MS = 120_000;

export const isDue = (played: boolean, sinceStart: number) => !played && sinceStart < FRESH_MS;
let due = isDue(!!globalThis.sessionStorage?.getItem(KEY), performance.now());

export function takeIntro(wanted: boolean): boolean {
  if (!due || !wanted) return false;
  due = false;
  sessionStorage.setItem(KEY, "1");
  return true;
}

const steamsLayer = (doc?: Document) => doc?.querySelector('img[alt^="Steam Spinner"]')?.parentElement;
export const steamIsStarting = (doc: Document) => !!steamsLayer(doc);

export function replaceSteamsVideo(wanted: boolean, steam: () => Document | undefined): () => void {
  if (!due || !wanted) return () => {};
  const timer = setInterval(() => {
    steamsLayer(steam())
      ?.querySelectorAll("video")
      .forEach((video) => {
        video.muted = true;
        video.dispatchEvent(new Event("ended"));
      });
    if (performance.now() > FRESH_MS) clearInterval(timer);
  }, 100);
  return () => clearInterval(timer);
}

const watchers = new Set<() => void>();
export const replayIntro = () => watchers.forEach((watch) => watch());
export const onReplay = (watch: () => void) => {
  watchers.add(watch);
  return () => void watchers.delete(watch);
};
