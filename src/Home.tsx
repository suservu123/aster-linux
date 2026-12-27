// Aster's Home (src/views/Home.tsx in LoZazaMastro/Aster), rebuilt on Steam's own data and focus.
import { Focusable, GamepadButton, Navigation, type GamepadEvent } from "@decky/ui";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { lastPlayed, playedTime } from "./format";
import { locale, t } from "./i18n";
import { useSettings } from "./settings";
import { play, readDetails, readShelf, type Details, type Game } from "./steam";
import { css } from "./style";
import { Trailer } from "./trailer";

/** Card geometry in rem, from Aster; mirrors .shelf-slot in the CSS. */
const CARD_W = 10.2;
const GAP = 1.25;
const FOCUS_SCALE = 1.32;
const LIBRARY = -1;
const SETTLE_MS = 90;
const FADE_MS = 1100;

/** The selection survives leaving Home for a game's page and coming back. */
let lastSelected: number | null = null;

const signature = (games: Game[]) => games.map((g) => [g.id, g.installed, g.minutes, g.lastPlayed, g.covers[0]].join()).join("|");

function useShelf(): Game[] {
  const [games, setGames] = useState(readShelf);
  useEffect(() => {
    const timer = setInterval(() => {
      const next = readShelf();
      setGames((now) => (signature(now) === signature(next) ? now : next));
    }, 5000);
    return () => clearInterval(timer);
  }, []);
  return games;
}

const loads = (src: string) => new Promise<boolean>((resolve) => {
  const image = new Image();
  image.onload = () => resolve(true);
  image.onerror = () => resolve(false);
  image.src = src;
});
async function firstThatLoads(sources: string[]): Promise<string | undefined> {
  for (const src of sources) if (await loads(src)) return src;
  return undefined;
}

interface Scene { game: Game; details: Details; hero?: string; logo?: string }
async function loadScene(game: Game): Promise<Scene> {
  const details = await readDetails(game);
  const [hero, logo] = await Promise.all([firstThatLoads(details.heroes), firstThatLoads(details.logos)]);
  return { game, details, hero, logo };
}

type Shown = Scene & { serial: number };
/** The selected game's scene once it is ready, last, after the one still fading out beneath it. */
function useScenes(game: Game | undefined): Shown[] {
  const [scenes, setScenes] = useState<Shown[]>([]);
  const serial = useRef(0);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const scene = game && await loadScene(game);
      if (!current) return;
      if (!scene) return setScenes([]);
      const next = ++serial.current;
      setScenes((shown) => {
        const last = shown[shown.length - 1];
        return last?.game.id === scene.game.id ? [...shown.slice(0, -1), { ...scene, serial: last.serial }] : [...shown.slice(-1), { ...scene, serial: next }];
      });
    }, SETTLE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [game]);
  useEffect(() => {
    if (scenes.length < 2) return;
    const timer = setTimeout(() => setScenes((shown) => shown.slice(-1)), FADE_MS);
    return () => clearTimeout(timer);
  }, [scenes]);
  return scenes;
}

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="stat"><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
);

function Hero({ game, details, logo }: Scene) {
  const { achievements } = details;
  const notes = [game.shortcut ? t("nonSteam") : "Steam", !game.installed && t("notInstalled")].filter(Boolean);
  return (
    <section className="hero">
      <div className="hero-eyebrow">{notes.join(" · ")}</div>
      <div className="hero-title">
        {logo ? <img className="hero-logo" src={logo} alt={game.name} /> : <div className="hero-name">{game.name}</div>}
      </div>
      <div className="hero-stats">
        {game.minutes > 0 && <Stat value={playedTime(game.minutes, locale)} label={t("played")} />}
        {game.lastPlayed > 0 && <Stat value={lastPlayed(game.lastPlayed, new Date(), locale)} label={t("lastPlayed")} />}
        {achievements && <Stat value={`${achievements.done}/${achievements.total}`} label={t("achievements")} />}
        {game.score > 0 && <Stat value={String(game.score)} label={t("score")} />}
      </div>
    </section>
  );
}

function Cover({ game }: { game: Game }) {
  const [attempt, setAttempt] = useState(0);
  const src = game.covers[attempt];
  return src
    ? <img className="cover-img" src={src} alt="" draggable={false} onError={() => setAttempt(attempt + 1)} />
    : <div className="cover-placeholder">{game.name}</div>;
}

const LibraryMark = () => (
  <div className="library-card">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </svg>
    <span>{t("library")}</span>
  </div>
);

function AsterHome({ games, trailers }: { games: Game[]; trailers: boolean }) {
  const [selected, setSelected] = useState(lastSelected);
  const [focused, setFocused] = useState(true);
  const [direction, setDirection] = useState<"l" | "r">("r");
  const lastIndex = useRef(0);

  // Focus follows a game, not a slot: the shelf reorders when something gets played.
  const found = selected === LIBRARY ? games.length : games.findIndex((g) => g.id === selected);
  const index = found >= 0 ? found : Math.min(lastIndex.current, games.length - 1);
  lastIndex.current = index;
  const game: Game | undefined = games[index];
  const scenes = useScenes(game);
  const top = scenes[scenes.length - 1];

  const select = (next: number) => {
    lastSelected = games[next]?.id ?? LIBRARY;
    setDirection(next > index ? "r" : "l");
    setSelected(lastSelected);
  };
  const open = (at: number) => Navigation.Navigate(games[at] ? `/library/app/${games[at].id}` : "/library");
  // Steam takes `false` as "not handled here" and moves the focus itself, e.g. up to its own header.
  const onDirection = (event: GamepadEvent) => {
    const { button } = event.detail;
    const step = button === GamepadButton.DIR_LEFT ? -1 : button === GamepadButton.DIR_RIGHT ? 1 : 0;
    if (!step) return false;
    const next = index + step;
    if (next >= 0 && next <= games.length) select(next);
    return true;
  };

  const xOf = (i: number) => (i - index) * (CARD_W + GAP) + (i > index ? CARD_W * (FOCUS_SCALE - 1) : 0);
  const playable = game?.installed ? game : undefined;
  return (
    <div className="aster-home">
      <style>{css}</style>
      <div className="bg">
        {scenes.map((scene) => (
          <div key={scene.serial} className="bg-layer">
            {scene.hero && <div className="bg-image" style={{ backgroundImage: `url("${scene.hero}")` }} />}
            {trailers && !scene.game.shortcut && <Trailer appId={scene.game.id} />}
          </div>
        ))}
        <div className="bg-shade" />
        <div className="bg-grain" />
      </div>
      {scenes.map((scene) => (
        <div key={scene.serial} className={`hero-layer${scene === top && scene.game.id === game?.id ? "" : " is-leaving"}`}>
          <Hero {...scene} />
        </div>
      ))}
      <Focusable
        className="shelf"
        role="listbox"
        aria-label={game?.name ?? t("library")}
        data-dir={direction}
        noFocusRing
        preferredFocus
        {...{ autoFocus: true, focusable: true }}
        onGamepadFocus={() => setFocused(true)}
        onGamepadBlur={() => setFocused(false)}
        onGamepadDirection={onDirection}
        onOKButton={() => open(index)}
        onOKActionDescription={t("open")}
        onSecondaryButton={playable && (() => play(playable))}
        onSecondaryActionDescription={playable && t("play")}
      >
        {[...games, null].map((entry, i) => (
          <div
            key={entry?.id ?? LIBRARY}
            role="option"
            aria-selected={i === index}
            aria-label={entry?.name ?? t("library")}
            className={`shelf-slot${i === index && focused ? " is-focused" : ""}${entry && !entry.installed ? " is-uninstalled" : ""}`}
            style={{
              transform: `translateX(calc(var(--aster-r) * ${xOf(i)})) scale(${i === index ? FOCUS_SCALE : 1})`,
              opacity: i < index - 1 ? 0 : i === index - 1 ? 0.4 : 1,
            }}
            onClick={() => (i === index ? open(i) : select(i))}
          >
            <div className="cover-frame">
              {entry ? <Cover key={entry.covers[0]} game={entry} /> : <LibraryMark />}
              <div className="cover-gloss" />
            </div>
          </div>
        ))}
      </Focusable>
    </div>
  );
}

/** A Steam update can break anything here: Steam's own Home takes over then. */
class Fallback extends Component<{ original: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("[Aster] back to Steam's Home", error);
  }
  render() {
    return this.state.failed ? this.props.original : this.props.children;
  }
}

function Switch({ original }: { original: ReactNode }) {
  const { enabled, trailers } = useSettings();
  const games = useShelf();
  return enabled && games.length ? <AsterHome games={games} trailers={trailers} /> : original;
}

export const Home = ({ original }: { original: ReactNode }) => (
  <Fallback original={original}><Switch original={original} /></Fallback>
);
