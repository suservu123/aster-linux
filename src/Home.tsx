import { note } from "./log";
// Aster's Home (src/views/Home.tsx in LoZazaMastro/Aster), rebuilt on Steam's own data and focus.
import { Focusable, GamepadButton, Navigation, type GamepadEvent, TextField } from "@decky/ui";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { every } from "./front";
import { gameColours } from "./colours";
import { besideCorner, Corner, cornerButtons, openSettings, cornerPlaces, Here, openUpdate, toggleMute, togglePercent, type CornerButton, type Going } from "./Corner";
import { diskSize, lastPlayed, playedTime } from "./format";
import { watchDownloads, type Download } from "./downloads";
import { actsOf, MOODS, stillAt, verdict, type MoodName } from "./moods";
import { fontCss } from "./font";
import { cheer, duet, Eye, feel, leaveDuet, lookAt, refuse, rest, stand, sulk } from "./Eye";
import { actionsFor, GamePage, Options, optionsFor, Viewer } from "./GamePage";
import { locale, t } from "./i18n";
import { CALENDAR, CLOCK, CLOUD, DISK, genreIcon, PAD, STAR, STEAM, THUMB, TROPHY } from "./icons";
import { Library } from "./Library";
import { columnsOf } from "./unit";
import { useFit } from "./useFit";
import { panelStep, cardOf, libraryTabs, stepGrid, SORTS, findGames, sortGames, type Places } from "./tabs";
import { cancelCurrent, isLaunching, launch } from "./Launch";
import { loadScene, readyScene, type Scene } from "./scene";
import { change, currentSettings, useSettings } from "./settings";
import { dip, dive, fly, nudge, Presence, takeOff, useLowPower, useMood } from "./motion";
import { AddPanel, canAdd, useAddable } from "./AddGame";
import { canManageWifi, useWifi, WifiPanel } from "./Wifi";
import { Tonight } from "./TonightReel";
import { pickTonight, reelOf, STOP_AT } from "./tonight";
import { loadTrophies, type Trophies } from "./trophies";
import { TrophyRoom, type Place } from "./TrophyRoom";
import { mainWindow, gameById, isMainMenuOpen, isRunning, runningGames, openNetworkSettings, readLibrary, readShelf, STEAMS_LIST, type Game } from "./steam";
import { openGameMenu } from "./steamMenu";
import { get, isKnown, loadInfo, RETRY_MS } from "./store";
import type { StoreInfo } from "./storeInfo";
import { pickFinale } from "./finales";
import { onReplay, takeIntro } from "./intro";
import { skipWaking, Waking } from "./Waking";
import { sessionMinutes } from "./playtime";
import { HandKeys, useHand, useSigns } from "./hand";
import { inputNow, watchInput } from "./input";
import { sound as play, warmSounds } from "./sounds";
import { barsCss, css } from "./style";
import { menuOpen, Trailer, useEarlyTrailer, useFoundTrailers, warmYouTube } from "./trailer";

/** Card geometry in rem, from Aster; mirrors .shelf-slot in the CSS. */
const CARD_W = 10.2;
const GAP = 1.25;
const FOCUS_SCALE = 1.32;
const LIBRARY = -1;
const TONIGHT = -2;
const SETTLE_MS = 90;
const FADE_MS = 1100;

/** The selection survives leaving Home for a game's page and coming back. */
let lastSelected: number | null = null;
/** The last download the eye showed. */
let lastLoad = 0;
/** The game whose page is open, so that quitting it, or leaving a Steam page, comes back there. */
let openPage: number | null = null;
/** We opened this screen ourselves, and said where. */
let asked = false;
/** Steam's menu opens this address anew, and means its first screen; its Back returns to what was left. */
const cameAnew = () => !asked && mainWindow()?.m_history?.action === "PUSH";
/** Where the Library was left; `within`: the open page belongs to it, not to the shelf. */
const lastLibrary = { /** Shown at the address Steam's own menu gives its Library. */ routed: false, tab: 0, places: {} as Places, within: false, search: null as string | null };

/** Comes back from another screen of ours to that place, or to the page of a game. */
export function openHomeAt(place: Going | "page", id?: number) {
  if (place === "downloads" || place === "settings") return;
  const shelved = readShelf().some((game) => game.id === id);
  lastLibrary.routed = false;
  lastLibrary.within = place === "page" ? !shelved : place !== "home";
  lastLibrary.search = place === "search" ? "" : null;
  openPage = place === "page" ? id! : null;
  asked = true;
  if (place === "page" && shelved) lastSelected = id!;
  Navigation.Navigate("/library/home");
}

const signature = (games: Game[]) => games.map((g) => [g.id, g.installed, g.minutes, g.lastPlayed, g.covers[0]].join()).join("|");

function useShelf(): Game[] {
  const [games, setGames] = useState(readShelf);
  useEffect(() => {
    return every(2000, () => {
      const next = readShelf();
      setGames((now) => (signature(now) === signature(next) ? now : next));
    });
  }, []);
  return games;
}

/** Another way to begin each time; which ones were seen is kept. */
function nextFinale(): string {
  const { name, seen } = pickFinale(currentSettings().wakings);
  change({ wakings: seen });
  return name;
}

/** The running game and how long it has been on. */
function useLive(): { id: number; minutes: number } | null {
  const read = () => {
    const id = runningGames().slice(-1)[0];
    return id === undefined ? null : { id, minutes: sessionMinutes(id) };
  };
  const [live, setLive] = useState(read);
  useEffect(() => {
    return every(1000, () => setLive((now) => {
      const next = read();
      return now?.id === next?.id && now?.minutes === next?.minutes ? now : next;
    }));
  }, []);
  return live;
}

type Shown = Scene & { serial: number; /** On the last screen already: it does not fade in. */ ready?: boolean };
/** The selected game's scene once it is ready, last, after the one still fading out beneath it. */
/** The eye goes through a game's genres this often, with a rest between; then it may doze off. */
const ROUNDS = 3, PAUSE_MS = 2500;

export function useScenes(game: Game | undefined): Shown[] {
  // The scene of the last screen goes on without a break.
  const [scenes, setScenes] = useState<Shown[]>(() => {
    const scene = game && readyScene(game);
    return scene ? [{ ...scene, serial: 0, ready: true }] : [];
  });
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
        return last?.game.id === scene.game.id ? [...shown.slice(0, -1), { ...scene, serial: last.serial, ready: last.ready }] : [...shown.slice(-1), { ...scene, serial: next }];
      });
      // Not in Steam's summary: its full list is asked for, as its own Library does. Without them the cup is missing.
      for (const wait of scene.game.shortcut || scene.details.achievements ? [] : [0, 3000, 10000]) {
        await new Promise((resolve) => setTimeout(resolve, wait));
        if (!current) return;
        const all = await loadTrophies(scene.game.id);
        if (!current) return;
        const achievements = all && { done: all.done.length, total: all.done.length + all.locked.length };
        if (achievements) return setScenes((shown) => shown.map((one) => (one.game.id === scene.game.id ? { ...one, details: { ...one.details, achievements } } : one)));
      }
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

/** Where the game is from and its genres, on the line of the clock: smaller where there is little room, and then only their signs. */
function Eyebrow({ children }: { children: ReactNode }) {
  const line = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = line.current!, home = el.closest(".aster-home")!, corner = home.querySelector(".corner"), win = el.ownerDocument.defaultView as any;
    if (!corner) return;
    const fit = () => {
      const share = () => {
        const { left, height } = el.getBoundingClientRect();
        // In a narrow window it stands on a line of its own.
        const end = win.getComputedStyle(el).position === "absolute" ? corner.getBoundingClientRect().left - height : home.getBoundingClientRect().right - 20;
        return el.offsetWidth ? (end - left) / el.offsetWidth : 1;
      };
      el.classList.remove("is-signs");
      el.style.scale = "";
      if (share() < 0.72) el.classList.add("is-signs");
      const now = share();
      if (now < 1) el.style.scale = `${Math.max(0.5, now)}`;
    };
    fit();
    const watch = new win.ResizeObserver(fit);
    watch.observe(home);
    watch.observe(corner);
    return () => watch.disconnect();
  });
  return <div className="hero-eyebrow" ref={line}>{children}</div>;
}

function Hero({ game, details, logo, info, page, live }: Scene & { info?: StoreInfo | null; page: boolean; /** Minutes of the session, while it runs. */ live?: number }) {
  const { achievements } = details, sign = useSigns();
  const notes: [ReactNode, string][] = [
    game.shortcut ? [PAD, t("nonSteam")] : [STEAM, "Steam"],
    ...(game.installed ? [] : [[CLOUD, t("notInstalled")] as [ReactNode, string]]),
    ...(info?.genres ?? []).map(({ id, name }): [ReactNode, string] => [genreIcon(id), name]),
  ];
  // Usually a game added by hand. "Last played" alone does not fill the row.
  const sparse = !game.minutes && !achievements && !game.score && !game.userScore;
  // Until the store has answered there is no telling, and the logo must not jump.
  const bare = page && info !== undefined && !info?.about;
  return (
    <section className={`hero${sparse ? " is-sparse" : ""}${bare ? " is-bare" : ""}`}>
      <Eyebrow>{live !== undefined && <span className="hero-live"><i />{t("playingNow")}{live > 0 && ` · ${playedTime(live, locale)}`}</span>}{notes.map(([sign, note]) => <span key={note}>{sign}<b>{note}</b></span>)}</Eyebrow>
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
        {live !== undefined && !page && <div className="hero-resume">{sign("x") && <b>{sign("x")}</b>}{t("resume")}</div>}
      </div>
    </section>
  );
}

function Cover({ game }: { game: Game }) {
  const [attempt, setAttempt] = useState(0);
  const src = game.covers[attempt];
  // The role is Steam's: see STEAMS_LIST.
  return <div className="cover-art" role="link">
    {src
      ? <img className="cover-img" src={src} alt="" decoding="async" draggable={false} onError={() => setAttempt(attempt + 1)} />
      : <div className="cover-placeholder">{game.name}</div>}
  </div>;
}

export const coverOf = (game: Game) => <Cover key={game.covers[0]} game={game} />;

const LibraryMark = () => (
  <div className="library-card">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </svg>
    <span>{t("library")}</span>
  </div>
);

const TonightMark = () => (
  <div className="library-card">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M6.5 3h11A3.5 3.5 0 0 1 21 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-11A3.5 3.5 0 0 1 6.5 3zM8 6.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4zM12 10.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4zM16 14.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4z" /></svg>
    <span>{t("tonight")}</span>
  </div>
);

/** The game's own colours once they are read; none before that. */
export function useColours(game: Game | null | undefined, root: RefObject<HTMLDivElement | null>): string[] {
  const [found, setFound] = useState<{ id: number; colours: string[] }>();
  const id = game?.id;
  useEffect(() => {
    let current = true;
    if (game) void gameColours(root.current!.ownerDocument.defaultView!, game, get).then((colours) => current && setFound({ id: game.id, colours }));
    return () => { current = false; };
  }, [id]);
  const { dynamic } = useSettings(), first = found?.colours[0];
  useEffect(() => {
    if (dynamic && first) root.current?.style.setProperty("--aster-accent", first);
    else root.current?.style.removeProperty("--aster-accent");
  }, [dynamic, first]);
  // Until then the last game's stay, so that one fades into the other.
  return found?.colours ?? [];
}

type Zone = "shelf" | "library" | "tabs" | "actions" | "options" | "media" | "viewer" | "trophies" | "tonight";

/** The store's words about the selected game, asked for at once; its neighbours' follow, since one of them is likely next. */
function useInfo(game: Game | undefined, near: (Game | undefined)[], youtube: boolean, root: RefObject<HTMLDivElement | null>): StoreInfo | null | undefined {
  const [found, setFound] = useState<{ id: number; info: StoreInfo | null }>();
  const id = game?.id;
  useEffect(() => {
    if (!game) return;
    let current = true;
    const win = root.current!.ownerDocument.defaultView!;
    let again: ReturnType<typeof setTimeout>;
    // What is there shows at once; what failed is asked for again while the game stays.
    const ask = async (tries: number) => {
      const info = await loadInfo(win, game, youtube).catch(() => null);
      if (!current) return;
      setFound({ id: game.id, info });
      if (!isKnown(game, youtube) && tries < RETRY_MS.length) again = setTimeout(ask, RETRY_MS[tries], tries + 1);
    };
    void ask(0);
    const timer = setTimeout(() => near.forEach((other) => other && loadInfo(win, other, youtube).catch(() => {})), 300);
    return () => {
      current = false;
      clearTimeout(timer);
      clearTimeout(again);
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
        { duration: page ? 400 : 300, easing: "cubic-bezier(.2, .8, .2, 1)" });
    }
    before.current.clear();
  }, [page]);
  return () => parts().forEach((part) => before.current.set(part, part.getBoundingClientRect()));
}

const clamp = (n: number, length: number) => Math.max(0, Math.min(length - 1, n));

/** In the Library, among many games, the eye is the Steam Deck's own blue. */
const NO_COLOURS: string[] = [];

function AsterHome({ games, trailers: chosen, sound, youtube, library }: { games: Game[]; trailers: boolean; sound: boolean; youtube: boolean; library: boolean }) {
  const trailers = !useLowPower() && chosen;
  const root = useRef<HTMLDivElement>(null), columns = useFit<number>(root, columnsOf, 8);
  useEffect(() => {
    const timer = setTimeout(warmSounds, 600);
    return () => clearTimeout(timer);
  }, []);
  const [selected, setSelected] = useState(lastSelected);
  const [focused, setFocused] = useState(true);
  const [direction, setDirection] = useState<"l" | "r">("r");
  // Steam's menu takes the focus when it opens.
  useEffect(() => {
    if (focused) return;
    let open = false;
    const tell = (now: boolean) => {
      if (now === open) return;
      open = now;
      menuOpen(root.current!, now);
    };
    const here = root.current!, rest = every(150, () => tell(isMainMenuOpen()));
    return () => {
      rest();
      if (open) menuOpen(here, false);
    };
  }, [focused]);
  const [zone, setZone] = useState<Zone>(() => {
    const anew = cameAnew();
    asked = false;
    if (anew || lastLibrary.routed !== library) {
      openPage = null;
      lastLibrary.within = false;
    }
    lastLibrary.routed = library;
    if (library) lastLibrary.within = true;
    const kept = openPage !== null && (lastLibrary.within || (openPage === lastSelected && games.some((g) => g.id === openPage)));
    return kept ? "actions" : lastLibrary.within ? "library" : "shelf";
  });
  // The corner has buttons too: the eye opens Steam's main menu, or in the Library the search; the network its panel, the battery shows or hides its number.
  const [corner, setCorner] = useState<CornerButton | null>(null);
  const [wifi, setWifi] = useState<number | null>(null);
  const wifiRows = useWifi(wifi !== null);
  const wifiAt = clamp(wifi ?? 0, wifiRows.length);
  // The panel that adds a game from outside Steam, opened by the button after the Library's tabs.
  const [adding, setAdding] = useState<number | null>(null);
  const [plus, setPlus] = useState(false);
  const [grown, setGrown] = useState(0);
  const local = useMemo(() => adding === null ? [] : readLibrary().games.filter((one) => one.shortcut).map((one) => one.name), [adding === null]);
  // Steam puts a new game into its lists a moment later.
  const add = useAddable(adding !== null, local, (at) => setAdding((now) => now === null ? null : at), () => setTimeout(() => setGrown((n) => n + 1), 600), () => back());
  const addRows = add.rows, addAt = clamp(adding ?? 0, addRows.length);
  const here = focused && !corner && adding === null;
  const [button, setButton] = useState(0);
  const [shot, setShot] = useState(0);
  const [option, setOption] = useState(0);
  const [armed, setArmed] = useState(false);
  // "Press again" is forgotten when a controller comes or goes or the screen sleeps, so nothing confirms itself later.
  useEffect(() => {
    if (!armed) return;
    const { pads } = inputNow(), doc = root.current!.ownerDocument, forget = () => setArmed(false);
    const stop = watchInput(() => { if (inputNow().pads !== pads) forget(); });
    doc.addEventListener("visibilitychange", forget);
    return () => { stop(); doc.removeEventListener("visibilitychange", forget); };
  }, [armed]);
  const lastIndex = useRef(0);

  // Focus follows a game, not a slot: the shelf reorders when something gets played.
  const slot = selected === LIBRARY ? games.length : selected === TONIGHT ? games.length + 1 : games.findIndex((g) => g.id === selected);
  const index = slot >= 0 ? slot : Math.min(lastIndex.current, games.length - 1);
  lastIndex.current = index;
  // A game opened from the Library need not be on the shelf.
  const [guest, setGuest] = useState(() => (lastLibrary.within && openPage !== null ? gameById(openPage) : null));
  // Steam's menu, opened over this very screen.
  useEffect(() => mainWindow()?.m_history?.listen?.((to: { pathname?: string }) => {
    if (to?.pathname !== (library ? "/library" : "/library/home") || !cameAnew()) return;
    openPage = null;
    lastLibrary.within = library;
    setGuest(null);
    setZone(library ? "library" : "shelf");
  }), []);
  const guestId = guest?.id;
  useEffect(() => {
    if (!guestId) return;
    return every(2000, () => {
      const next = gameById(guestId);
      if (next) setGuest((now) => (now && signature([now]) !== signature([next]) ? next : now));
    });
  }, [guestId]);
  const game: Game | undefined = guest ?? games[index];
  const browsing = zone === "library" || zone === "tabs";
  const [tab, setTab] = useState(lastLibrary.tab);
  // Every tab keeps its own place.
  const [places, setPlaces] = useState(lastLibrary.places);
  const [downloads, setDownloads] = useState<Download[]>([]);
  useEffect(() => watchDownloads(setDownloads), []);
  const { sort } = useSettings();
  // What is searched for in the Library, and whether the player is typing it or among what it found.
  const [search, setSearch] = useState(lastLibrary.search);
  const [typing, setTyping] = useState(lastLibrary.search === "");
  const { tabs, found } = useMemo(() => {
    if (!browsing) return { tabs: [], found: null };
    const { games: all, favorites } = readLibrary(), sorted = sortGames(all, sort);
    return { tabs: libraryTabs(sorted, favorites), found: search?.trim() ? findGames(sorted, search) : null };
  }, [browsing, downloads.length, sort, search, grown]);
  const tabAt = clamp(tab, tabs.length);
  const tabId = found ? "search" : tabs[tabAt]?.id, cards = found ?? tabs[tabAt]?.games ?? [];
  const cardAt = cardOf(cards, places[tabId]);
  const gridOf = found ? ".lib-found" : ".lib-grid:not([aria-hidden=true])";
  // Nothing by that name shows at once; joy waits until the player stops to look.
  const [hit, setHit] = useState(false);
  useEffect(() => {
    setHit(false);
    if (!found?.length) return;
    const timer = setTimeout(() => setHit(true), 260);
    return () => clearTimeout(timer);
  }, [search]);
  const verdictOfSearch = !browsing || !found ? "" : !found.length ? ` is-miss miss-${search!.length % 2}` : hit ? " is-hit" : "";
  const setCard = (at: number) => setPlaces((now) => ({ ...now, [tabId]: { at, id: cards[at].id } }));
  Object.assign(lastLibrary, { tab, places, search });
  const seen = browsing ? cards[cardAt] : game;
  const scenes = useScenes(seen);
  const stage = useRef<HTMLDivElement>(null);
  const willNeedYouTube = trailers && youtube && games.some((one) => one.shortcut);
  useEffect(() => {
    if (!willNeedYouTube) return;
    // At once when the first game needs it.
    const timer = setTimeout(() => warmYouTube(stage.current!), game?.shortcut ? 0 : 1500);
    return () => clearTimeout(timer);
  }, [willNeedYouTube]);
  // A download paused long ago should not hold the eye for good: only one seen running here counts.
  const running = downloads.find((one) => one.status === "running");
  if (running) lastLoad = running.id;
  const load = running ?? downloads.find((one) => one.status === "paused" && one.id === lastLoad);
  const loadGame = load && gameById(load.id);
  const colours = useColours(loadGame ?? seen, root);
  const top = scenes[scenes.length - 1];
  const lively = useMood(root);
  useLayoutEffect(() => fly(root.current!, ".hero-logo"), [top?.logo]);
  const info = useInfo(browsing ? undefined : game, guest ? [] : [games[index + 1], games[index - 1]], trailers && youtube, root);
  const media = info?.media ?? [];
  const { intro } = useSettings();
  const [waking, setWaking] = useState(() => (takeIntro(intro) ? nextFinale() : ""));
  useEffect(() => onReplay(() => {
    setZone("shelf");
    setWaking(nextFinale());
  }), []);
  const page = zone !== "shelf" && zone !== "tonight" && !browsing;
  const spot = page ? undefined : !browsing ? "home" : search === null ? "library" : "search";
  const buttons = cornerButtons();
  useEffect(() => stand(!browsing ? null : search === null ? "search" : "field"), [browsing, search === null]);
  // The field is gone once the player moves on to what it found: the pad has the buttons again.
  useEffect(() => {
    if (!typing) return;
    return () => root.current?.querySelector<HTMLElement>(".pad")?.focus();
  }, [typing]);
  const remember = usePageMove(root, page);
  // In the Library the eye tells at once what players think of a game not here yet. On the Home it waits for the game's page.
  const opinion = seen && !seen.installed ? verdict(seen.userScore || seen.score) : undefined;
  useEffect(() => {
    if (!opinion || search !== null || zone !== "library") return;
    const timer = setTimeout(() => feel(opinion), 380);
    return () => clearTimeout(timer);
  }, [seen?.id, opinion, zone]);
  // Staying on a game, the player sees all that it is, one shape turning into the next; then the eye loves it with them, or looks closer.
  const { genres } = useSettings();
  const acts = info === undefined ? undefined : !genres ? "" : actsOf(info?.genres ?? [], info?.facts.join()).join();
  useEffect(() => {
    if (!game || guest || zone !== "shelf" || acts === undefined) return;
    const last: MoodName = game.minutes >= 3000 || readLibrary().favorites.has(game.id) ? "smile" : "curious";
    const all = [...(acts ? acts.split(",") as MoodName[] : []), last];
    let timer = setTimeout(function show(i: number) {
      const name = all[i % all.length], ends = (i + 1) % all.length === 0;
      const together = duet(name);
      if (!together) feel(name);
      if (i + 1 < all.length * ROUNDS) timer = setTimeout(show, (together ? together + 200 : MOODS[name].ms * (ends ? 1 : stillAt(MOODS[name].ms))) + (ends ? PAUSE_MS : 0), i + 1);
    }, 900, 0);
    return () => { clearTimeout(timer); leaveDuet(); };
  }, [game?.id, zone, acts]);
  const ahead = direction === "r" ? 1 : -1;
  // While the eye wakes up, the network belongs to the first trailer alone.
  useEarlyTrailer(stage, waking ? undefined : game, !trailers || !youtube || browsing || guest ? [] : waking ? [game] : [games[index + ahead], games[index - ahead], ...games.map((one, i) => [Math.abs(i - index), one] as const).filter(([far, one]) => far > 1 && one.shortcut).sort(([a], [b]) => a - b).slice(0, 2).map(([, one]) => one)]);
  useFoundTrailers(root, games, trailers && youtube);
  // A trailer rests under the Library and the viewer; each return starts it afresh.
  const quiet = !!waking || browsing || zone === "viewer" || zone === "tonight";
  const rests = useRef({ quiet, count: 0 });
  if (rests.current.quiet && !quiet) rests.current.count++;
  rests.current.quiet = quiet;
  // Back from a game's page to the Library: the picture returns to the card it came from.
  const returning = useRef(false);
  useLayoutEffect(() => {
    if (!browsing || !returning.current) return;
    returning.current = false;
    root.current!.querySelector(".lib-strip")?.getAnimations().forEach((rise) => rise.finish());
    dive(root.current!, root.current!.querySelector<HTMLElement>(`${gridOf} .lib-card[aria-current=true]`), true);
  }, [browsing]);
  const actions = game && page ? actionsFor(game, !!top?.details.achievements, () => {
    if (openGameMenu(game.app, root.current!)) return;
    play("show");
    setOption(0);
    setArmed(false);
    setZone("options");
  }, () => void openTrophies(), () => goTo("downloads"), downloads.find((one) => one.id === game.id)) : [];
  // Asked for as soon as the page opens, so that they are there when the player wants them.
  const [trophies, setTrophies] = useState<{ id: number; all: Trophies | null }>();
  const [place, setPlace] = useState<Place>({ side: "locked", locked: 0, done: 0 });
  const wanted = page && top?.game.id === game?.id && top?.details.achievements ? game?.id : undefined;
  const tally = top?.details.achievements;
  useEffect(() => {
    if (page && game && top?.game.id === game.id) note(`${game.name}: ${game.shortcut ? "not from Steam, no achievements" : tally ? `${tally.done}/${tally.total} achievements` : "achievements not known yet"}`);
  }, [page, top?.game.id, tally?.total]);
  useEffect(() => {
    if (wanted === undefined) return;
    let current = true;
    void loadTrophies(wanted).then((all) => current && setTrophies({ id: wanted, all }));
    return () => { current = false; };
  }, [wanted]);
  const room = trophies?.id === game?.id ? trophies?.all : undefined;
  const steamTrophies = () => Navigation.Navigate(`/library/app/${game!.id}/achievements/my/individual`);
  const openTrophies = () => {
    // Steam's own page of them, where Steam does not hand them out.
    if (room === null) return steamTrophies();
    play("show");
    setPlace({ side: room && !room.locked.length ? "done" : "locked", locked: 0, done: 0 });
    setZone("trophies");
  };
  useEffect(() => {
    if (zone !== "trophies" || room !== null) return;
    setZone("actions");
    steamTrophies();
  }, [zone, room]);
  const live = useLive();
  // The game that is running comes to the player, when it starts and whenever they return.
  useEffect(() => {
    if (!live) return;
    const doc = root.current!.ownerDocument;
    const show = () => {
      if (doc.visibilityState === "visible" && zoneNow.current === "shelf" && gamesNow.current.some(({ id }) => id === live.id)) setSelected(lastSelected = live.id);
    };
    show();
    doc.addEventListener("visibilitychange", show);
    return () => doc.removeEventListener("visibilitychange", show);
  }, [live?.id]);
  const zoneNow = useRef(zone), gamesNow = useRef(games);
  zoneNow.current = zone;
  gamesNow.current = games;
  // A game that ended takes its buttons with it: back to Play.
  const runs = !!game && isRunning(game);
  useEffect(() => { if (!runs) setButton(0); }, [runs]);
  const start = (one: Game) => (isRunning(one) ? Navigation.Navigate("/apprunning") : launch(one));
  const [reel, setReel] = useState<Game[]>([]), [landed, setLanded] = useState(false), [answer, setAnswer] = useState(0);
  const shownTonight = useRef(new Set<number>());
  const openTonight = () => {
    const { games: all } = readLibrary(), chosen = pickTonight(all, Date.now() / 1000, shownTonight.current, new Set(games.map(({ id }) => id)));
    if (isLaunching() || !chosen) return refuse();
    shownTonight.current.add(chosen.id);
    play("show");
    setCorner(null);
    setLanded(false);
    setAnswer(0);
    setReel(reelOf(all, chosen));
    setZone("tonight");
  };
  const answerTonight = (at: number) => {
    if (!landed) return;
    if (at) return openTonight();
    const chosen = reel[STOP_AT], onShelf = games.findIndex(({ id }) => id === chosen.id);
    if (onShelf >= 0) return open(onShelf);
    play("into");
    visit(chosen);
  };
  // It has a word on each button too; the hop that opened the page ends first.
  const mood = corner ? undefined : zone === "trophies" ? (room && !room.locked.length ? "smile" : "trophy") : zone === "options" ? "settings" : zone === "media" && media[shot] ? (media[shot].dash || media[shot].youtube ? "video" : "picture")
    : zone === "actions" ? actions[clamp(button, actions.length)]?.mood : undefined;
  const cameFrom = useRef(zone);
  useEffect(() => {
    const opened = zone === "actions" && !["actions", "options", "media", "viewer", "trophies"].includes(cameFrom.current);
    cameFrom.current = zone;
    if (!mood) return void rest();
    const timer = setTimeout(() => feel(mood), opened ? 1300 : 300);
    return () => clearTimeout(timer);
  }, [mood, button, shot, zone]);
  const options = game && zone === "options" ? optionsFor(game) : [];
  const playable = seen?.installed ? seen : undefined;

  const select = (next: number) => {
    lastSelected = games[next]?.id ?? (next > games.length ? TONIGHT : LIBRARY);
    setDirection(next > index ? "r" : "l");
    setSelected(lastSelected);
  };
  const open = (at: number) => {
    if (at > games.length) return openTonight();
    if (!games[at]) {
      lastLibrary.within = true;
      play("into");
      return setZone("library");
    }
    play("into");
    remember();
    openPage = lastSelected = games[at].id;
    setSelected(lastSelected);
    setButton(0);
    setShot(0);
    setZone("actions");
  };
  const openCard = (at: number) => {
    if (!cards[at]) return;
    play("into");
    dive(root.current!, root.current!.querySelector<HTMLElement>(`${gridOf} .lib-card[data-at="${at}"]`));
    setCard(at);
    visit(cards[at]);
  };
  const visit = (one: Game) => {
    setGuest(one);
    openPage = one.id;
    setButton(0);
    setShot(0);
    setZone("actions");
  };
  const look = (word: string | null) => {
    if (isLaunching()) return;
    setCorner(null);
    setZone("library");
    setSearch(word);
    setTyping(word !== null);
    setPlaces((now) => ({ ...now, search: undefined }));
  };
  const turnTo = (next: number) => {
    setPlus(false);
    if (clamp(next, tabs.length) === tabAt) return bump(next - tabAt, 0);
    play("tab");
    setTab(clamp(next, tabs.length));
  };
  /** The next order, seen from its beginning. */
  const resort = () => {
    if (isLaunching()) return;
    play("tab");
    setPlaces({});
    change({ sort: SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length] });
    root.current!.querySelector(".lib-strip")?.animate([{ opacity: 0, translate: "0 1.5%" }, { opacity: 1, translate: "0 0" }], { duration: 320, easing: "cubic-bezier(.2, .8, .2, 1)" });
  };
  const pick = (at: number) => {
    const item = options[at];
    setOption(at);
    if (!item) return;
    if (item.confirm && !(armed && at === option)) return setArmed(true);
    setZone("actions");
    item.run();
  };
  const openMenu = () => {
    if (isLaunching()) return;
    setCorner(null);
    Navigation.OpenMainMenu();
  };
  const openDownloads = () => {
    takeOff(root.current!, ".hero-logo");
    Navigation.Navigate("/library/downloads");
  };
  const goTo = (place: Going) => {
    if (isLaunching()) return;
    play(place === "home" ? "out" : "into");
    if (place === "downloads") return openDownloads();
    if (place === "settings") return openSettings();
    if (page) {
      openPage = null;
      setGuest(null);
    }
    if (place !== "home") {
      lastLibrary.within = true;
      return look(place === "search" ? "" : null);
    }
    setCorner(null);
    if (browsing || page) leaveLibrary();
  };
  /** At the address of Steam's Library, its menu could not bring the player back to it. */
  const leaveLibrary = () => {
    lastLibrary.within = false;
    if (library) Navigation.Navigate("/library/home");
    else setZone("shelf");
  };
  const pressEye = browsing ? () => { play(search === null ? "show" : "hide"); look(search === null ? "" : null); } : openMenu;
  /** Nothing further that way. */
  const bumped = useRef(false);
  const bump = (x: number, y: number) => {
    bumped.current = true;
    nudge(root.current!, x, y);
    play("edge", x, y);
    refuse();
  };
  const openWifi = () => {
    setCorner("wifi");
    if (wifi !== null) setWifi(null);
    else if (canManageWifi()) {
      play("show");
      setWifi(0);
    }
    else openNetworkSettings();
  };
  const openAdd = () => {
    play("show");
    setCorner(null);
    setZone("tabs");
    setPlus(true);
    setGrown(0);
    setAdding(0);
  };
  const pickAdd = (at: number) => {
    if (at < add.list) setAdding(at);
    if (addRows[at].run) addRows[at].run!();
    else bump(1, 0);
  };
  const pickWifi = (at: number) => {
    const row = wifiRows[at];
    setWifi(row.key === "settings" || row.key === "cable" ? null : at);
    if (row.run) row.run();
    else bump(1, 0);
  };
  const toFound = () => {
    if (cards.length && search?.trim()) setTyping(false);
  };
  const press = () => {
    if (isLaunching()) return;
    if (typing) return toFound();
    cheer();
    dip(root.current!);
    play("ok");
    if (zone === "tonight") return answerTonight(answer);
    if (wifi !== null) return pickWifi(wifiAt);
    if (adding !== null) return pickAdd(addAt);
    if (corner) return corner === "eye" ? pressEye?.() : corner === "wifi" ? openWifi() : corner === "battery" ? togglePercent() : corner === "sound" ? toggleMute() : corner === "update" ? openUpdate() : goTo(corner);
    if (zone === "shelf") open(index);
    else if (zone === "library") openCard(cardAt);
    else if (zone === "tabs") plus ? openAdd() : setZone("library");
    else if (zone === "actions") actions[clamp(button, actions.length)]?.run();
    else if (zone === "options") pick(option);
    else if (zone === "media") {
      play("show");
      setZone("viewer");
    }
  };
  const back = () => {
    if (isLaunching()) {
      sulk();
      cancelCurrent();
      return true;
    }
    if (zone !== "shelf" || corner) play(!corner && (zone === "actions" || zone === "media" || browsing) ? "out" : "hide");
    if (adding !== null) {
      setAdding(null);
      // On to where the new games are.
      const at = tabs.findIndex(({ id }) => id === "local");
      if (grown && at >= 0) {
        setPlus(false);
        setTab(at);
        setGrown(0);
      }
      return true;
    }
    if (wifi !== null) {
      setWifi(null);
      return true;
    }
    if (corner) {
      setCorner(null);
      return true;
    }
    if (zone === "shelf") return false;
    if (browsing && search !== null) {
      look(null);
      return true;
    }
    sulk();
    if (browsing) {
      leaveLibrary();
      return true;
    }
    if (zone === "actions" || zone === "media") {
      openPage = null;
      remember();
    }
    if (zone === "actions" || zone === "media") {
      returning.current = !!guest && lastLibrary.within;
      setGuest(null);
    }
    setZone(zone === "viewer" ? "media" : zone === "options" || zone === "trophies" ? "actions" : guest && lastLibrary.within ? "library" : "shelf");
    return true;
  };
  // The game is in the Library: the panel has done its work.
  useEffect(() => { if (grown && adding !== null) back(); }, [grown]);
  const onDirection = (event: GamepadEvent) => {
    if (isLaunching()) return true;
    bumped.current = false;
    const handled = steer(event);
    const { DIR_LEFT, DIR_RIGHT, DIR_UP, DIR_DOWN } = GamepadButton, { button } = event.detail;
    if (!bumped.current) play("move", +(button === DIR_RIGHT) - +(button === DIR_LEFT), +(button === DIR_DOWN) - +(button === DIR_UP));
    return handled;
  };
  const steer = (event: GamepadEvent) => {
    const key = event.detail.button;
    const down = key === GamepadButton.DIR_UP ? -1 : key === GamepadButton.DIR_DOWN ? 1 : 0;
    const step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
    lookAt(step, down);
    const stuck = () => bump(step, down);
    if (wifi !== null) {
      if (clamp(wifiAt + down, wifiRows.length) === wifiAt) stuck();
      else setWifi(wifiAt + down);
      return true;
    }
    if (adding !== null) {
      const to = panelStep(addAt, step, down, add.list, add.chosen);
      if (to === addAt) stuck();
      else setAdding(to);
      return true;
    }
    if (corner) {
      const below: CornerButton[] = cornerPlaces(spot).map(([one]) => one), row: CornerButton[] = below.includes(corner) ? below : buttons;
      const next = besideCorner(buttons, corner, step, spot);
      // In the Library the tabs lie between the eye and the rest.
      const beside = zone === "tabs" || (zone === "library" && search === null);
      if (beside && ((corner === "eye" && step > 0) || (next === "eye" && step < 0))) {
        setCorner(null);
        setZone("tabs");
      }
      else if (down > 0 && row === below && zone === "tabs") {
        setCorner(null);
        setZone("library");
      }
      else if (down > 0) setCorner(row === buttons && corner !== "eye" ? (spot === "home" ? "library" : "home") : null);
      else if (down < 0 && row !== buttons) setCorner(buttons[buttons.length - 1]);
      else if (step && next) setCorner(next);
      else stuck();
      return true;
    }
    if (typing) {
      if (down > 0) toFound();
      return true;
    }
    if (zone === "tabs") {
      if (step > 0 && !plus && canAdd() && tabAt >= tabs.length - 1) setPlus(true);
      else if (step > 0 && (plus || tabAt >= tabs.length - 1)) setCorner("wifi");
      else if (step < 0 && plus) setPlus(false);
      else if (step < 0 && !tabAt) setCorner("eye");
      else if (step) turnTo(tabAt + step);
      else if (down < 0) setCorner("eye");
      else if (down > 0) setZone("library");
      return true;
    }
    if (zone === "library") {
      const next = stepGrid(cardAt, cards.length, step, down, columns);
      if (next === null) search === null ? setZone("tabs") : setTyping(true);
      else if (next === cardAt) stuck();
      else setCard(next);
      return true;
    }
    if (zone === "options") {
      if (clamp(option + down, options.length) === option) stuck();
      else {
        setOption((now) => clamp(now + down, options.length));
        setArmed(false);
      }
      return true;
    }
    if (zone === "tonight") {
      if (landed && step && clamp(answer + step, 2) !== answer) setAnswer(answer + step);
      else stuck();
      return true;
    }
    if (zone === "trophies") {
      const side = step < 0 ? "locked" : step > 0 ? "done" : place.side, length = room?.[side].length ?? 0;
      const next = clamp(place[side] + down, length);
      if (!length || (side === place.side && next === place[side])) stuck();
      else setPlace({ ...place, side, [side]: next });
      return true;
    }
    if (step) {
      const [at, length, go] = zone === "actions" ? [clamp(button, actions.length), actions.length, setButton] as const
        : page ? [shot, media.length, setShot] as const : [index, games.length + 2, select] as const;
      if (clamp(at + step, length) === at) stuck();
      else go(at + step);
      return true;
    }
    if (key === GamepadButton.DIR_DOWN && zone === "actions" && media.length) setZone("media");
    else if (key === GamepadButton.DIR_UP && zone === "media") setZone("actions");
    else if (key === GamepadButton.DIR_UP) setCorner(buttons[0]);
    // Nothing of Steam's is left on the screen to move to.
    else stuck();
    return true;
  };
  const onButton = (event: GamepadEvent) => {
    const step = event.detail.button === GamepadButton.BUMPER_LEFT ? -1 : event.detail.button === GamepadButton.BUMPER_RIGHT ? 1 : 0;
    if (!browsing || !step || search !== null) return false;
    lookAt(step, 0);
    turnTo(tabAt + step);
    return true;
  };

  const xOf = (i: number) => (i - index) * (CARD_W + GAP) + (i > index ? CARD_W * (FOCUS_SCALE - 1) : 0);
  const byHand = useHand(root, {
    ways: adding !== null ? "xy" : wifi !== null || zone === "library" || zone === "tabs" ? "y" : zone === "shelf" ? "x" : "xy",
    steer: waking ? skipWaking : onDirection, back: waking ? skipWaking : back,
    reach: () => {
      if (!corner || wifi !== null) return false;
      setCorner(null);
      return true;
    },
    beside: (on) => {
      if (waking || adding !== null || on.closest(".options, .search-bar, .hand-keys")) return false;
      if (wifi !== null) {
        if (on.closest(".corner")) return false;
        setWifi(null);
        return true;
      }
      if (zone === "options") return back();
      if (!browsing || search === null || on.closest(".corner, .eye-button")) return false;
      // What was found is there to be pressed; without a word, so are the games and tabs under the field.
      if (on.closest(search.trim() ? ".lib-card, .lib-sort" : "[role=button], [role=tab], .lib-card, .lib-sort")) return false;
      look(null);
      return true;
    },
  });
  return (
    <div ref={root} onPointerDown={waking ? skipWaking : undefined} className={`aster-home${lively}${page ? " is-page" : ""}${browsing ? " is-library" : ""}${zone === "trophies" || zone === "tonight" ? " is-covered" : ""}${verdictOfSearch}`}>
      <style>{fontCss}</style>
      <style>{css + barsCss()}</style>
      <div className="bg">
        {scenes.map((scene) => (
          <div key={scene.serial} className={`bg-layer${scene.ready ? " is-ready" : ""}`}>
            {scene.hero && <div className="bg-image" style={{ backgroundImage: `url("${scene.hero}")` }} />}
            {trailers && <Presence shown={!quiet}><Trailer key={rests.current.count} game={scene.game} sound={sound} youtube={youtube} leaving={quiet || scene !== top} stage={stage} /></Presence>}
          </div>
        ))}
        <div ref={stage} className="bg-layer" />
        <div className="bg-shade" />
        <div className="bg-page-shade" />
        <div className="bg-grain" />
      </div>
      {zone !== "viewer" && <Corner at={focused && wifi === null ? corner : null} onNetwork={openWifi} place={spot} onPlace={goTo} />}
      {(spot === "home" || spot === "library") && zone !== "viewer" && <div className="here-bar" key={spot}><i /><Here place={spot} /></div>}
      {zone !== "viewer" && (
        <div role="button" aria-label={t(browsing ? "search" : "steamMenu")} className={`eye-button corner-button${focused && corner === "eye" ? " is-focused" : ""}`} onClick={pressEye}>
          <Eye load={load} images={loadGame?.covers ?? []} colours={(browsing || !seen) && !loadGame ? NO_COLOURS : colours} />
          {focused && corner === "eye" && <span className="btn-tip">{t(browsing ? "search" : "steamMenu")}</span>}
        </div>
      )}
      {scenes.map((scene) => (
        <div key={scene.serial} className={`hero-layer${scene === top && scene.game.id === seen?.id ? "" : " is-leaving"}`}>
          <Hero {...scene} info={scene.game.id === game?.id ? info : undefined} page={page} live={live?.id === scene.game.id ? live.minutes : undefined} />
        </div>
      ))}
      <Presence>{wifi !== null && <WifiPanel rows={wifiRows} at={focused ? wifiAt : -1} onPick={pickWifi} />}</Presence>
      {adding !== null && <div className="add-shade" onClick={back} />}
      <Presence>{adding !== null && <AddPanel {...add} at={focused ? addAt : -1} onPick={pickAdd} />}</Presence>
      {/* One Steam focus target for the whole screen: what is selected inside it is Aster's own. */}
      <Focusable
        className="pad"
        aria-label={seen?.name ?? t("library")}
        noFocusRing
        preferredFocus
        {...{ autoFocus: true, focusable: true }}
        onGamepadFocus={() => setFocused(true)}
        onGamepadBlur={() => setFocused(false)}
        onGamepadDirection={onDirection}
        onOKButton={press}
        onButtonDown={onButton}
        onOKActionDescription={page ? t("select") : t("open")}
        onCancelButton={back}
        onCancelActionDescription={zone === "shelf" ? undefined : t("back")}
        onOptionsButton={browsing ? resort : zone === "shelf" ? openTonight : undefined}
        onOptionsActionDescription={browsing ? t("sort") : zone === "shelf" ? t("tonight") : undefined}
        onSecondaryButton={playable && !typing && zone !== "tonight" ? (() => { if (!isLaunching()) { cheer(); start(playable); } }) : undefined}
        onSecondaryActionDescription={playable && t(live?.id === playable.id ? "resume" : "play")}
        {...(waking && { onGamepadDirection: skipWaking, onOKButton: skipWaking, onButtonDown: skipWaking, onCancelButton: skipWaking, onOptionsButton: skipWaking, onSecondaryButton: skipWaking })}
      >
        <div className={`shelf ${STEAMS_LIST}`} role="list" data-dir={direction}>
          {[...games, null, null].map((entry, i) => (
            <div
              key={entry?.id ?? (i > games.length ? TONIGHT : LIBRARY)}
              role="listitem"
              data-id={entry && entry.id >>> 0}
              aria-current={i === index}
              aria-label={entry?.name ?? t(i > games.length ? "tonight" : "library")}
              className={`${entry && entry.id === live?.id ? "is-live " : ""}shelf-slot${i === index && here && !page ? " is-focused" : ""}${entry && !entry.installed ? " is-uninstalled" : ""}`}
              style={{
                transform: `translateX(calc(var(--aster-r) * ${xOf(i)})) scale(${i === index ? FOCUS_SCALE : 1})`,
                opacity: i < index - 1 ? 0 : i === index - 1 ? 0.4 : 1,
              }}
              onClick={() => (i === index ? open(i) : select(i))}
            >
              <div className="cover-frame">
                {entry ? <Cover key={entry.covers[0]} game={entry} /> : i > games.length ? <TonightMark /> : <LibraryMark />}
                <div className="cover-gloss" />
              </div>
            </div>
          ))}
        </div>
        <Presence>{browsing && (
          <Library columns={columns} tabs={tabs} tab={tabAt} places={places} found={found} searching={search !== null} focus={!here || typing ? null : zone === "tabs" ? "tabs" : "grid"}
            cover={coverOf} onTab={(i) => { turnTo(i); setZone("library"); }} onPick={openCard} sort={sort} onSort={resort} onAdd={canAdd() ? openAdd : undefined} onPlus={plus} />
        )}</Presence>
        {browsing && search !== null && (
          <div className="search-bar" onClick={() => setTyping(true)}>
            {!search && <span className="search-hint">{t("search")}</span>}
            {typing ? <TextField focusOnMount value={search} onChange={(event) => look(event.target.value)} onKeyDown={(event: any) => { if (event.key === "Enter") toFound(); }} {...{ onEnterKeyPress: toFound, spellCheck: false }} /> : <span>{search}</span>}
            {found && <b>{found.length}</b>}
          </div>
        )}
        <Presence>{page && game && (
          <GamePage actions={actions} info={info}
            action={here && zone === "actions" ? clamp(button, actions.length) : -1}
            shot={here && zone === "media" ? shot : -1}
            onAction={(i) => { setZone("actions"); setButton(i); actions[i].run(); }}
            onShot={(i) => { setShot(i); setZone("viewer"); }} />
        )}</Presence>
        <Presence>{zone === "trophies" && game && <TrophyRoom name={game.name} all={room ?? undefined} place={place} focused={here} onPick={(side, at) => setPlace({ ...place, side, [side]: at })} />}</Presence>
        <Presence>{zone === "tonight" && <Tonight reel={reel} landed={landed} at={here ? answer : -1} cover={coverOf} onLanded={() => setLanded(true)} onPick={answerTonight} />}</Presence>
        <Presence>{zone === "options" && <Options items={options} at={option} armed={armed} onPick={pick} />}</Presence>
        <Presence>{zone === "viewer" && media[shot] && <Viewer key={media[shot].thumb} item={media[shot]} sound={sound} />}</Presence>
      </Focusable>
      {byHand && !waking && (zone !== "shelf" || wifi !== null) && <HandKeys keys={[{ label: t("back"), run: back }]} />}
      {waking && <Waking key={waking} finale={waking} onDone={() => setWaking("")} />}
    </div>
  );
}

/** A Steam update can break anything here: Steam's own Home takes over then. */
export class Fallback extends Component<{ original: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    note("back to Steam's Home", error);
  }
  render() {
    return this.state.failed ? this.props.original : this.props.children;
  }
}

interface HomeProps { original: ReactNode; /** At the address of Steam's Library. */ library?: boolean }

function Switch({ original, library = false }: HomeProps) {
  const { enabled, trailers, sound, youtube } = useSettings();
  const games = useShelf();
  return enabled && games.length ? <AsterHome games={games} trailers={trailers} sound={sound} youtube={youtube} library={library} /> : original;
}

export const Home = ({ original, library }: HomeProps) => (
  <Fallback original={original}><Switch original={original} library={library} /></Fallback>
);
