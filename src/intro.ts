// When the eye wakes up instead of Steam's startup video. Once for each start of Steam.
const KEY = "aster-intro";
/** Later than this Steam was already in use: the plugin was installed or reloaded. */
const FRESH_MS = 120_000;

export const isDue = (played: boolean, sinceStart: number) => !played && sinceStart < FRESH_MS;
let due = isDue(!!globalThis.sessionStorage?.getItem(KEY), performance.now());

export function takeIntro(wanted: boolean): boolean {
  if (!due || !wanted) return false;
  due = false;
  sessionStorage.setItem(KEY, "1");
  return true;
}

/** Steam's startup video lies over its whole interface until it has ended. */
const steamsLayer = (doc?: Document) => doc?.querySelector('img[alt^="Steam Spinner"]')?.parentElement;
export const steamIsStarting = (doc: Document) => !!steamsLayer(doc);

/** Steam has no setting for "no video", so its video is told that it has ended, and Steam fades it out as usual. */
export function replaceSteamsVideo(wanted: boolean, steam: () => Document | undefined): () => void {
  if (!due || !wanted) return () => {};
  const timer = setInterval(() => {
    steamsLayer(steam())?.querySelectorAll("video").forEach((video) => {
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
