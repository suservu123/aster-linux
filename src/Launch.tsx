// Aster's launch effect (src/components/LaunchFlight.tsx, LaunchScene.tsx): the logo flies from the Home to the
// middle of the game's art, lands with a bounce and sends out a wave.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LaunchWave } from "./LaunchWave";
import { loadScene, type Scene } from "./scene";
import { currentSettings } from "./settings";
import { cancelLaunch, isRunning, isSteamMenuOpen, launchedGame, onGameInFront, onLaunch, type Game } from "./steam";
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
const FADE_MS = 600;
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

function Curtain({ scene, from }: { scene: Scene; from?: DOMRect }) {
  const logo = useRef<HTMLImageElement>(null);
  const [landed, setLanded] = useState<HTMLImageElement | null>(null);
  useLayoutEffect(() => {
    const image = logo.current;
    if (!image) return;
    const win = image.ownerDocument.defaultView!;
    let gone = false;
    let flight: Animation | undefined;
    let drop: ReturnType<typeof setTimeout> | undefined;
    image.decode().catch(() => {}).then(() => {
      const goal = image.getBoundingClientRect();
      if (gone || !goal.width || !goal.height) return;
      image.style.visibility = "visible";
      const still = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) return;
      flight = from
        ? image.animate(flightFrames(from, goal, win.innerHeight), { duration: FLIGHT_MS })
        : image.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], { duration: FLIGHT_MS / 2, easing: "ease-out" });
      drop = setTimeout(() => {
        setLanded(image);
        flight = image.animate(landingFrames(win.innerHeight), { duration: LANDING_MS });
      }, from ? FLIGHT_MS : FLIGHT_MS / 2);
    });
    return () => {
      gone = true;
      clearTimeout(drop);
      flight?.cancel();
    };
  }, [from]);
  return (
    <>
      {scene.hero && <div className="launch-art" style={{ backgroundImage: `url("${scene.hero}")` }} />}
      <div className="launch-center">
        {scene.logo
          ? <img ref={logo} className="launch-logo" src={scene.logo} alt="" />
          : <div className="launch-name">{scene.game.name}</div>}
      </div>
      <div className="launch-wait">{t("starting")}<i /><i /><i /></div>
      {landed && <LaunchWave logo={landed} durationMs={LANDING_MS} />}
    </>
  );
}

let current: number | null = null;
/** The Home beneath the curtain keeps the focus: it must not act on what it hides. */
export const isLaunching = () => current !== null;
export const cancelCurrent = () => void (current !== null && cancelLaunch(current));

/** Mounted for as long as the plugin is on, over every page, so it covers games started anywhere in Steam. */
export function Launch() {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<{ scene: Scene; from?: DOMRect; leaving?: boolean } | null>(null);
  useEffect(() => {
    let launch = 0;
    let game: Game | undefined;
    let endedAt = 0;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const clear = () => {
      launch++;
      current = null;
      timers.forEach(clearTimeout);
      timers = [];
    };
    const finish = (at = false) => {
      if (current === null) return;
      clear();
      holdTrailers(false);
      if (game && !isRunning(game) && root.current) tellTrailers(root.current.ownerDocument, "play");
      if (at) return setShown(null);
      setShown((now) => now && { ...now, leaving: true });
      timers = [setTimeout(() => setShown(null), FADE_MS)];
    };
    const stopFront = onGameInFront(() => finish());
    const unregister = onLaunch(async (gameId, action) => {
      const doc = root.current?.ownerDocument;
      const { enabled, launch: wanted } = currentSettings();
      const next = launchedGame(gameId);
      if (!doc || !next || !enabled || !wanted) return;
      clear();
      const mine = launch;
      game = next;
      current = action;
      endedAt = 0;
      const mark = doc.querySelector<HTMLImageElement>(`.aster-home .hero-layer:not(.is-leaving) .hero-logo[data-app="${game.id}"]`);
      const box = mark?.getBoundingClientRect();
      holdTrailers(true);
      tellTrailers(doc, "pause");
      const started = performance.now();
      let ran = false;
      const watch = setInterval(() => {
        const running = isRunning(next);
        const over = performance.now() - started > (stopFront ? LONGEST_MS : SHOWN_MS);
        // Quit or crashed, or the launch was called off, or the player opened Steam's menu.
        if (over || isSteamMenuOpen() || (ran && !running) || (endedAt && !running && performance.now() - endedAt > SETTLE_MS)) finish();
        ran ||= running;
      }, 250);
      timers = [watch];
      const scene = await Promise.race([loadScene(next), new Promise<null>((resolve) => setTimeout(resolve, ART_MS, null))]);
      if (mine === launch) setShown({ scene: scene ?? { game: next, details: { heroes: [], logos: [] } }, from: box?.width ? box : undefined });
    }, () => finish(true), () => { endedAt = performance.now(); });
    return () => {
      clear();
      holdTrailers(false);
      unregister();
      stopFront?.();
    };
  }, []);
  return (
    <div ref={root} className={`aster-launch${shown ? "" : " is-empty"}${shown?.leaving ? " is-leaving" : ""}`} aria-hidden="true">
      {shown && <><style>{css}</style><Curtain scene={shown.scene} from={shown.from} /></>}
    </div>
  );
}
