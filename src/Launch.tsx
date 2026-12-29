// Aster's launch effect (src/components/LaunchFlight.tsx, LaunchScene.tsx): the logo flies from the Home to the
// middle of the game's art, lands with a bounce and sends out a wave.
import { isCalm } from "./motion";
import { fontCss } from "./font";
import { sound } from "./sounds";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LaunchWave, prepareLaunchWave, type Wave } from "./LaunchWave";
import { loadScene, readyScene, type Scene } from "./scene";
import { currentSettings } from "./settings";
import { cancelLaunch, isRunning, isSteamMenuOpen, launchedGame, onGameInFront, onLaunch, play, type Game } from "./steam";
import { css } from "./style";
import { t } from "./i18n";
import { holdTrailers, tellTrailers } from "./trailer";

const FLIGHT_MS = 1020 / 1.3;
const LANDING_MS = 1010;
/** Covers Steam's loading screens until the game's window comes up; whatever happens it goes away after this. */
const LONGEST_MS = 45000;
/** Where Steam cannot tell that the game is in front. */
const SHOWN_MS = 5000;
/** From a launch's end to the game counting as running. */
const SETTLE_MS = 2000;
const FADE_MS = 450;
/** Art that takes longer would show up over the game itself. */
const ART_MS = 1000;

const smooth = (t: number) => t * t * (3 - 2 * t);

export function flightFrames(source: DOMRect, goal: DOMRect, height: number): Keyframe[] {
  const x = source.left + source.width / 2 - (goal.left + goal.width / 2);
  const y = source.top + source.height / 2 - (goal.top + goal.height / 2);
  const ratio = Math.min(source.width / goal.width, source.height / goal.height);
  return Array.from({ length: 81 }, (_, i) => {
    const p = i / 80, u = Math.max(0, (p - .215) / .785);
    const f = smooth(u), pull = smooth(Math.min(1, p / .215)) * (1 - f);
    const arc = 16 * u * u * (1 - u) * (1 - u), speed = 4 * u * (1 - u);
    const tx = x * (1 - f + .064 * pull);
    const ty = y * (1 - u * u * (2 - u) + .064 * pull) - height * .065 * arc;
    const k = (ratio + (1 - ratio) * f) * (1 - .052 * pull + .118 * arc + .012 * speed);
    return { transform: `translate3d(${tx}px,${ty}px,0) scale(${k * (1 + .024 * speed)},${k * (1 - .021 * speed)})` };
  });
}

function landingFrames(height: number): Keyframe[] {
  return Array.from({ length: 61 }, (_, i) => {
    const s = i / 60;
    const pressure = Math.sin(s * 33) * Math.exp(-s * 12.7);
    const bob = .004 * height * Math.sin(s * 26) * Math.exp(-s * 10.3);
    return { transform: `translateY(${bob}px) scale(${1 + .028 * pressure},${1 - .067 * pressure})` };
  });
}

interface Shown { game: Game; started: number; from?: { src: string; box: DOMRect }; scene?: Scene; leaving?: boolean }
const flightOf = ({ from }: Shown) => (from ? FLIGHT_MS : 350);
const releaseOf = ({ from }: Shown) => (from ? LANDING_MS : 620);

/** The art comes up out of the dark only once the logo has landed, and keeps drifting. */
function Art({ shown, src }: { shown: Shown; src: string }) {
  const art = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const image = art.current!;
    let animations: Animation[] = [];
    let gone = false;
    // Decoded first, so that a large picture does not hold up the first frames of its own fade.
    image.decode().catch(() => {}).then(() => {
      if (gone) return;
      const delay = Math.max(0, shown.started + flightOf(shown) - performance.now());
      animations = [
        image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: releaseOf(shown), delay, easing: "ease-out", fill: "both" }),
        image.animate([{ transform: "scale(1.06)" }, { transform: "none" }], { duration: 12000, delay, easing: "ease-out", fill: "both" }),
      ];
    });
    return () => {
      gone = true;
      animations.forEach((animation) => animation.cancel());
    };
  }, [src]);
  return <img ref={art} className="launch-art" src={src} alt="" />;
}

function Logo({ shown, src }: { shown: Shown; src: string }) {
  const logo = useRef<HTMLImageElement>(null);
  const [wave, setWave] = useState<Wave | null>(null);
  useLayoutEffect(() => {
    const image = logo.current!;
    const win = image.ownerDocument.defaultView!;
    let flight: Animation | undefined;
    let drop: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    const fly = () => {
      const goal = image.getBoundingClientRect();
      if (!goal.width || !goal.height) return;
      image.style.visibility = "visible";
      if (isCalm(win)) return;
      const duration = flightOf(shown);
      flight = shown.from
        ? image.animate(flightFrames(shown.from.box, goal, win.innerHeight), { duration })
        : image.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration, easing: "ease-out" });
      const ready = prepareLaunchWave(image, goal);
      drop = setTimeout(() => {
        void ready.then((next) => { if (!gone) setWave(next); });
        flight = image.animate(landingFrames(win.innerHeight), { duration: LANDING_MS });
      }, duration);
    };
    // The Home already shows this picture, so normally it is there in the very first frame.
    if (image.complete && image.naturalWidth) fly();
    else image.addEventListener("load", fly, { once: true });
    return () => {
      image.removeEventListener("load", fly);
      clearTimeout(drop);
      gone = true;
      flight?.cancel();
    };
  }, [src]);
  return (
    <>
      <div className="launch-center"><img ref={logo} className="launch-logo" src={src} alt="" /></div>
      {wave && <LaunchWave wave={wave} durationMs={LANDING_MS} />}
    </>
  );
}

function Curtain({ shown }: { shown: Shown }) {
  const { game, scene, from } = shown;
  const logo = from?.src ?? scene?.logo;
  return (
    <>
      <div className="launch-dark" style={{ animationDuration: `${flightOf(shown)}ms` }} />
      {scene?.hero && <Art shown={shown} src={scene.hero} />}
      <div className="launch-veil" style={{ animationDelay: `${flightOf(shown)}ms` }} />
      {logo ? <Logo shown={shown} src={logo} /> : scene && <div className="launch-center"><div className="launch-name">{game.name}</div></div>}
      <div className="launch-wait">{t("starting")}<i /><i /><i /></div>
    </>
  );
}

/** Steam has not been asked to start the game yet. */
const NOT_YET = -1;
let current: number | null = null;
let begin: ((game: Game) => void) | null = null;
let stop: (() => void) | null = null;
/** The Home beneath the curtain keeps the focus: it must not act on what it hides. */
export const isLaunching = () => current !== null;
export function cancelCurrent() {
  if (current === NOT_YET) stop?.();
  else if (current !== null) cancelLaunch(current);
}
/** Starts a game from the Home, with the effect when it is on. */
export function launch(game: Game) {
  sound("launch");
  if (begin && currentSettings().launch) begin(game);
  else play(game);
}

/** Mounted for as long as the plugin is on, over every page, so it covers games started anywhere in Steam. */
export function Launch() {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  useEffect(() => {
    let serial = 0;
    let game: Game | undefined;
    let endedAt = 0;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const homes = () => root.current?.ownerDocument.querySelectorAll<HTMLElement>(".aster-home") ?? [];
    const clear = () => {
      serial++;
      current = null;
      timers.forEach(clearTimeout);
      timers = [];
    };
    const finish = () => {
      if (current === null) return;
      clear();
      holdTrailers(false);
      homes().forEach((home) => delete home.dataset.launching);
      if (game && !isRunning(game) && root.current) tellTrailers(root.current.ownerDocument, "play");
      setShown((now) => now && { ...now, leaving: true });
      timers = [setTimeout(() => setShown(null), FADE_MS)];
    };
    const stopFront = onGameInFront((front) => front && finish());
    const start = async (next: Game, action: number) => {
      const doc = root.current?.ownerDocument;
      if (!doc) return;
      clear();
      const mine = serial;
      game = next;
      current = action;
      endedAt = 0;
      const mark = doc.querySelector<HTMLImageElement>(`.aster-home .hero-layer:not(.is-leaving) .hero-logo[data-app="${next.id}"]`);
      const box = mark?.getBoundingClientRect();
      const started = performance.now();
      setShown({ game: next, started, from: mark && box?.width ? { src: mark.currentSrc || mark.src, box } : undefined });
      homes().forEach((home) => { home.dataset.launching = mark ? "logo" : ""; });
      holdTrailers(true);
      tellTrailers(doc, "pause");
      let ran = false;
      timers = [setInterval(() => {
        const running = isRunning(next);
        const spent = performance.now() - started;
        const over = spent > (current === NOT_YET ? SHOWN_MS : stopFront ? LONGEST_MS : SHOWN_MS);
        // Quit or crashed, or the launch was called off, or the player opened Steam's menu.
        if (over || isSteamMenuOpen() || (ran && !running) || (endedAt && !running && performance.now() - endedAt > SETTLE_MS)) finish();
        ran ||= running;
      }, 250)];
      // Starting a game keeps the machine busy: the logo lands first.
      if (action === NOT_YET) timers.push(setTimeout(() => play(next, true), FLIGHT_MS));
      const scene = readyScene(next) ?? await Promise.race([loadScene(next), new Promise<null>((resolve) => setTimeout(resolve, ART_MS, null))]);
      if (mine === serial) setShown((now) => now && { ...now, scene: scene ?? { game: next, details: { heroes: [], logos: [] } } });
    };
    begin = (next) => void start(next, NOT_YET);
    stop = finish;
    const unregister = onLaunch((gameId, action) => {
      const { enabled, launch: wanted } = currentSettings();
      const next = launchedGame(gameId);
      if (!next || !enabled || !wanted) return;
      if (current === NOT_YET && next.id === game?.id) current = action;
      else void start(next, action);
    }, finish, () => { endedAt = performance.now(); });
    return () => {
      begin = stop = null;
      clear();
      holdTrailers(false);
      homes().forEach((home) => delete home.dataset.launching);
      unregister();
      stopFront?.();
    };
  }, []);
  return (
    <div ref={root} className={`aster-launch${shown ? "" : " is-empty"}${shown?.leaving ? " is-leaving" : ""}`} aria-hidden="true">
      {/* Always there: adding it at a launch would restyle the page in the effect's first frame. */}
      <style>{fontCss}</style>
      <style>{css}</style>
      {shown && <Curtain key={shown.started} shown={shown} />}
    </div>
  );
}
