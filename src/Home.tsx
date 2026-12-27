// Aster's Home (src/views/Home.tsx in LoZazaMastro/Aster), rebuilt on Steam's own data and focus.
import { Focusable, GamepadButton, Navigation, type GamepadEvent } from "@decky/ui";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { gameColours } from "./colours";
import { Corner } from "./Corner";
import { diskSize, lastPlayed, playedTime } from "./format";
import { watchDownloads, type Download } from "./downloads";
import { cheer, Eye, lookAt, sulk } from "./Eye";
import { actionsFor, GamePage, Options, optionsFor, Viewer } from "./GamePage";
import { locale, t } from "./i18n";
import { CALENDAR, CLOCK, DISK, STAR, THUMB, TROPHY } from "./icons";
import { cancelCurrent, isLaunching, launch } from "./Launch";
import { loadScene, type Scene } from "./scene";
import { useSettings } from "./settings";
import { gameById, readShelf, type Game } from "./steam";
import { openGameMenu } from "./steamMenu";
import { get, loadInfo } from "./store";
import type { StoreInfo } from "./storeInfo";
import { barsCss, css } from "./style";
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
/** The last download the eye showed. */
let lastLoad = 0;
/** The game whose page is open, so that quitting it, or leaving a Steam page, comes back there. */
let openPage: number | null = null;

const signature = (games: Game[]) => games.map((g) => [g.id, g.installed, g.minutes, g.lastPlayed, g.covers[0]].join()).join("|");

function useShelf(): Game[] {
  const [games, setGames] = useState(readShelf);
  useEffect(() => {
    const timer = setInterval(() => {
      const next = readShelf();
      setGames((now) => (signature(now) === signature(next) ? now : next));
    }, 2000);
    return () => clearInterval(timer);
  }, []);
  return games;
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

const Stat = ({ icon, value, label }: { icon: ReactNode; value: string; label: string }) => (
  <div className="stat"><div className="stat-value">{icon}{value}</div><div className="stat-label">{label}</div></div>
);

function Hero({ game, details, logo, info, page }: Scene & { info?: StoreInfo | null; page: boolean }) {
  const { achievements } = details;
  const notes = [game.shortcut ? t("nonSteam") : "Steam", !game.installed && t("notInstalled"), ...(info?.genres ?? [])].filter(Boolean);
  // Usually a game added by hand. "Last played" alone does not fill the row.
  const sparse = !game.minutes && !achievements && !game.score && !game.userScore;
  // Until the store has answered there is no telling, and the logo must not jump.
  const bare = page && info !== undefined && !info?.about;
  return (
    <section className={`hero${sparse ? " is-sparse" : ""}${bare ? " is-bare" : ""}`}>
      <div className="hero-eyebrow">{notes.join(" · ")}</div>
      <div className="hero-title">
        {logo ? <img className="hero-logo" data-app={game.id} src={logo} alt={game.name} /> : <div className="hero-name">{game.name}</div>}
      </div>
      <div className="hero-stats">
        {game.minutes > 0 && <Stat icon={CLOCK} value={playedTime(game.minutes, locale)} label={t("played")} />}
        {game.lastPlayed > 0 && <Stat icon={CALENDAR} value={lastPlayed(game.lastPlayed, new Date(), locale)} label={t("lastPlayed")} />}
        {achievements && <Stat icon={TROPHY} value={`${achievements.done}/${achievements.total}`} label={t("achievements")} />}
        {game.score > 0 && <Stat icon={STAR} value={String(game.score)} label={t("score")} />}
        {game.userScore > 0 && <Stat icon={THUMB} value={String(game.userScore)} label={t("userScore")} />}
        {page && game.installed && game.bytes > 0 && <Stat icon={DISK} value={diskSize(game.bytes, locale)} label={t("size")} />}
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

/** The game's own colours once they are read; none before that. */
function useColours(game: Game | null | undefined, root: RefObject<HTMLDivElement | null>): string[] {
  const [found, setFound] = useState<{ id: number; colours: string[] }>();
  const id = game?.id;
  useEffect(() => {
    let current = true;
    if (game) void gameColours(root.current!.ownerDocument.defaultView!, game, get).then((colours) => current && setFound({ id: game.id, colours }));
    return () => { current = false; };
  }, [id]);
  return found && found.id === id ? found.colours : [];
}

type Zone = "shelf" | "actions" | "options" | "media" | "viewer";

/** The store's words about the selected game, asked for at once; its neighbours' follow, since one of them is likely next. */
function useInfo(game: Game | undefined, near: (Game | undefined)[], youtube: boolean, root: RefObject<HTMLDivElement | null>): StoreInfo | null | undefined {
  const [found, setFound] = useState<{ id: number; info: StoreInfo | null }>();
  const id = game?.id;
  useEffect(() => {
    if (!game) return;
    let current = true;
    const win = root.current!.ownerDocument.defaultView!;
    loadInfo(win, game, youtube).then((info) => current && setFound({ id: game.id, info }), () => {});
    const timer = setTimeout(() => near.forEach((other) => other && loadInfo(win, other, youtube).catch(() => {})), 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [id, youtube]);
  return found && found.id === id ? found.info : undefined;
}

/** Moves the title and numbers between the Home and the game's page by transform alone, which stays smooth where layout does not. */
function usePageMove(root: RefObject<HTMLDivElement | null>, page: boolean): () => void {
  const parts = () => [...root.current!.querySelectorAll<HTMLElement>(".hero-layer:not(.is-leaving) :is(.hero-eyebrow, .hero-logo, .hero-name, .hero-stats)")];
  const before = useRef(new Map<HTMLElement, DOMRect>());
  useLayoutEffect(() => {
    for (const part of parts()) {
      const old = before.current.get(part), now = part.getBoundingClientRect();
      if (!old || !now.width || !now.height) continue;
      // Only the logo changes size; text keeps its own.
      const scale = part.matches(".hero-logo") ? old.height / now.height : 1;
      part.animate([{ transformOrigin: "0 0", transform: `translate(${old.left - now.left}px, ${old.top - now.top}px) scale(${scale})` }, { transformOrigin: "0 0", transform: "none" }],
        { duration: 480, easing: "cubic-bezier(.2, .8, .2, 1)" });
    }
    before.current.clear();
  }, [page]);
  return () => parts().forEach((part) => before.current.set(part, part.getBoundingClientRect()));
}

const clamp = (n: number, length: number) => Math.max(0, Math.min(length - 1, n));

function AsterHome({ games, trailers, sound, youtube }: { games: Game[]; trailers: boolean; sound: boolean; youtube: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(lastSelected);
  const [focused, setFocused] = useState(true);
  const [direction, setDirection] = useState<"l" | "r">("r");
  const [zone, setZone] = useState<Zone>(() => (openPage !== null && openPage === lastSelected && games.some((g) => g.id === openPage) ? "actions" : "shelf"));
  const [button, setButton] = useState(0);
  const [shot, setShot] = useState(0);
  const [option, setOption] = useState(0);
  const [armed, setArmed] = useState(false);
  const lastIndex = useRef(0);

  // Focus follows a game, not a slot: the shelf reorders when something gets played.
  const found = selected === LIBRARY ? games.length : games.findIndex((g) => g.id === selected);
  const index = found >= 0 ? found : Math.min(lastIndex.current, games.length - 1);
  lastIndex.current = index;
  const game: Game | undefined = games[index];
  const scenes = useScenes(game);
  const [downloads, setDownloads] = useState<Download[]>([]);
  useEffect(() => watchDownloads(setDownloads), []);
  // A download paused long ago should not hold the eye for good: only one seen running here counts.
  const running = downloads.find((one) => one.status === "running");
  if (running) lastLoad = running.id;
  const load = running ?? downloads.find((one) => one.status === "paused" && one.id === lastLoad);
  const loadGame = load && gameById(load.id);
  const colours = useColours(loadGame ?? game, root);
  const top = scenes[scenes.length - 1];
  const info = useInfo(game, [games[index + 1], games[index - 1]], trailers && youtube, root);
  const media = info?.media ?? [];
  const page = zone !== "shelf";
  const remember = usePageMove(root, page);
  const actions = game && page ? actionsFor(game, !!top?.details.achievements, () => {
    if (openGameMenu(game.app, root.current!)) return;
    setOption(0);
    setArmed(false);
    setZone("options");
  }, downloads.find((one) => one.id === game.id)) : [];
  const options = game && zone === "options" ? optionsFor(game) : [];
  const playable = game?.installed ? game : undefined;

  const select = (next: number) => {
    lastSelected = games[next]?.id ?? LIBRARY;
    setDirection(next > index ? "r" : "l");
    setSelected(lastSelected);
  };
  const open = (at: number) => {
    if (!games[at]) return Navigation.Navigate("/library");
    remember();
    openPage = lastSelected = games[at].id;
    setSelected(lastSelected);
    setButton(0);
    setShot(0);
    setZone("actions");
  };
  const pick = (at: number) => {
    const item = options[at];
    setOption(at);
    if (!item) return;
    if (item.confirm && !(armed && at === option)) return setArmed(true);
    setZone("actions");
    item.run();
  };
  const press = () => {
    if (isLaunching()) return;
    cheer();
    if (zone === "shelf") open(index);
    else if (zone === "actions") actions[clamp(button, actions.length)]?.run();
    else if (zone === "options") pick(option);
    else if (zone === "media") setZone("viewer");
  };
  const back = () => {
    if (isLaunching()) {
      sulk();
      cancelCurrent();
      return true;
    }
    if (!page) return false;
    sulk();
    if (zone === "actions" || zone === "media") {
      openPage = null;
      remember();
    }
    setZone(zone === "viewer" ? "media" : zone === "options" ? "actions" : "shelf");
    return true;
  };
  // Steam takes `false` as "not handled here" and moves the focus itself, e.g. up to its own header.
  const onDirection = (event: GamepadEvent) => {
    if (isLaunching()) return true;
    const key = event.detail.button;
    const down = key === GamepadButton.DIR_UP ? -1 : key === GamepadButton.DIR_DOWN ? 1 : 0;
    const step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
    lookAt(step, down);
    if (zone === "options") {
      if (down) {
        setOption((now) => clamp(now + down, options.length));
        setArmed(false);
      }
      return true;
    }
    if (step) {
      if (zone === "actions") setButton((now) => clamp(now + step, actions.length));
      else if (page) setShot((now) => clamp(now + step, media.length));
      else if (index + step >= 0 && index + step <= games.length) select(index + step);
      return true;
    }
    if (key === GamepadButton.DIR_DOWN && zone === "actions" && media.length) setZone("media");
    else if (key === GamepadButton.DIR_UP && zone === "media") setZone("actions");
    else return zone === "viewer";
    return true;
  };

  const xOf = (i: number) => (i - index) * (CARD_W + GAP) + (i > index ? CARD_W * (FOCUS_SCALE - 1) : 0);
  return (
    <div ref={root} className={`aster-home${page ? " is-page" : ""}`}>
      <style>{css + barsCss}</style>
      <div className="bg">
        {scenes.map((scene) => (
          <div key={scene.serial} className="bg-layer">
            {scene.hero && <div className="bg-image" style={{ backgroundImage: `url("${scene.hero}")` }} />}
            {trailers && zone !== "viewer" && <Trailer game={scene.game} sound={sound} youtube={youtube} leaving={scene !== top} />}
          </div>
        ))}
        <div className="bg-shade" />
        <div className="bg-page-shade" />
        <div className="bg-grain" />
      </div>
      {zone !== "viewer" && <Corner><Eye load={load} images={loadGame?.covers ?? []} colours={colours} tinted={page} /></Corner>}
      {scenes.map((scene) => (
        <div key={scene.serial} className={`hero-layer${scene === top && scene.game.id === game?.id ? "" : " is-leaving"}`}>
          <Hero {...scene} info={scene.game.id === game?.id ? info : undefined} page={page} />
        </div>
      ))}
      {/* One Steam focus target for the whole screen: what is selected inside it is Aster's own. */}
      <Focusable
        className="pad"
        aria-label={game?.name ?? t("library")}
        noFocusRing
        preferredFocus
        {...{ autoFocus: true, focusable: true }}
        onGamepadFocus={() => setFocused(true)}
        onGamepadBlur={() => setFocused(false)}
        onGamepadDirection={onDirection}
        onOKButton={press}
        onOKActionDescription={page ? t("select") : t("open")}
        onCancelButton={back}
        onCancelActionDescription={page ? t("back") : undefined}
        onSecondaryButton={playable && (() => { if (!isLaunching()) { cheer(); launch(playable); } })}
        onSecondaryActionDescription={playable && t("play")}
      >
        <div className="shelf" role="listbox" data-dir={direction}>
          {[...games, null].map((entry, i) => (
            <div
              key={entry?.id ?? LIBRARY}
              role="option"
              aria-selected={i === index}
              aria-label={entry?.name ?? t("library")}
              className={`shelf-slot${i === index && focused && !page ? " is-focused" : ""}${entry && !entry.installed ? " is-uninstalled" : ""}`}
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
        </div>
        {page && game && (
          <GamePage actions={actions} info={info}
            action={focused && zone === "actions" ? clamp(button, actions.length) : -1}
            shot={focused && zone === "media" ? shot : -1}
            onAction={(i) => { setZone("actions"); setButton(i); actions[i].run(); }}
            onShot={(i) => { setShot(i); setZone("viewer"); }} />
        )}
        {zone === "options" && <Options items={options} at={option} armed={armed} onPick={pick} />}
        {zone === "viewer" && media[shot] && <Viewer key={media[shot].thumb} item={media[shot]} sound={sound} />}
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
  const { enabled, trailers, sound, youtube } = useSettings();
  const games = useShelf();
  return enabled && games.length ? <AsterHome games={games} trailers={trailers} sound={sound} youtube={youtube} /> : original;
}

export const Home = ({ original }: { original: ReactNode }) => (
  <Fallback original={original}><Switch original={original} /></Fallback>
);
