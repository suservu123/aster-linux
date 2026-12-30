// What each page of our settings shows: a picture that answers, and its rows.
import { Navigation } from "@decky/ui";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cableOf, networkOf } from "./status";
import { hearSample, liftNow } from "./cinema";
import { systemVolume, watchVolume } from "./loudness";
import { loadInfo } from "./store";
import type { Media } from "./storeInfo";
import { Movie, youtubeLimit } from "./trailer";
import { cheer, Eye, feel } from "./Eye";
import { readDrives, type Drive } from "./drives";
import { diskSize } from "./format";
import { coverOf, openHomeAt, useColours } from "./Home";
import { locale, t } from "./i18n";
import { replayIntro } from "./intro";
import { callable } from "@decky/api";
import { asking, lines, note, reason } from "./log";
import { accentOf, ACCENTS, FOCI, lookOf, lookVars, sameLook, THEME_NAMES, type Look } from "./look";
import { Crab } from "./Crab";
import { PEOPLE, type MoodName, type Person } from "./moods";
import { chargeColour, padsOf } from "./pads";
import { kindOf, PadStage, type PadKind } from "./PadStage";
import { INPUTS } from "./input";
import { partsOf, SCREENS } from "./machine";
import { levelNow, MODES } from "./quality";
import { machineText } from "./screen";
import type { Row } from "./rows";
import { showText, updateNow, useUpdate } from "./notice";
import { lookForUpdate } from "./update";
import { version } from "./version";
import { AUDIOS, LIFTS, change, defaults, EYES, FILTERS, RANGES, useSettings, type Settings } from "./settings";
import { sound as play } from "./sounds";
import { gameById, openNetworkSettings, readShelf } from "./steam";
import { loadScene, type Scene } from "./scene";
import { refreshRate, upscale } from "./upscale";
import { canManageWifi, useWifi } from "./Wifi";
import { w, type Word } from "./words";

export interface Pane { art: ReactNode; rows: Row[]; /** The picture can be steered too: up from the rows leads there. False at its end. */ steer?: (step: number) => boolean; /** Said while no row is chosen. */ hint?: Word }
export interface Shared {
  /** The look when the settings were opened. */ opened: Look;
  openLab: () => void;
  /** The player is in the picture; `enterArt` takes a mouse there. */ inArt: boolean; enterArt: () => void;
}

const steam = globalThis as any;
const percent = (value: number) => `${value}%`;
const pick = <T,>(names: readonly T[], value: T) => Math.max(0, names.indexOf(value));

/** Rows straight from the settings. */
function useRows() {
  const settings = useSettings();
  type Switch = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
  type Dial = keyof typeof RANGES;
  return {
    settings,
    toggle: (key: Switch, label: Word, note?: Word, off = false): Row => ({ kind: "toggle", id: key, label: w(label), note: note && w(note), off, on: settings[key], set: (on) => change({ [key]: on }) }),
    slider: (key: Dial, label: Word, show: (value: number) => string = percent, note?: Word, off = false): Row => ({
      kind: "slider", id: key, label: w(label), note: note && w(note), off, min: RANGES[key][0], max: RANGES[key][1], step: RANGES[key][2], value: settings[key], show: show(settings[key]), set: (value) => change({ [key]: value }) }),
    choice: <K extends keyof Settings>(key: K, label: Word, values: readonly Settings[K][], names: Word[], note?: Word, off = false, more: { press?: () => void; dots?: string[] } = {}): Row => ({
      kind: "choice", id: key, label: w(label), note: note && w(note), off, names: names.map(w), at: pick(values, settings[key]), set: (at) => change({ [key]: values[at] } as Partial<Settings>), ...more }),
  };
}

/** The game played last lends its pictures, or the one at this place. */
function useSample(at = 0) {
  const [games] = useState(() => readShelf().slice(0, 7)), [scene, setScene] = useState<Scene>();
  useEffect(() => {
    let current = true;
    if (games[at]) void loadScene(games[at]).then((found) => current && setScene(found), () => undefined);
    return () => { current = false; };
  }, [at]);
  return { games, scene };
}

const useTick = (ms: number) => {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), ms);
    return () => clearInterval(timer);
  }, []);
};

const Facts = ({ of }: { of: [string, ReactNode][] }) => <dl className="set-facts">{of.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

function Appearance({ opened, inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(), [at, setAt] = useState(0), { games, scene } = useSample(at), host = useRef<HTMLDivElement>(null);
  const [first] = useColours(games[at], host), accent = settings.dynamic && first ? first : accentOf(settings);
  const vars = { ...lookVars(settings), "--aster-accent": accent, "--mini": settings.scale / 100, "--edge": `${settings.safe}%` } as CSSProperties;
  return {
    hint: "liveNote",
    art: (
      <div className={`mini is-${settings.focus} theme-${settings.theme}${inArt ? " is-steered" : ""}`} style={vars}>
        <div className="mini-art">{scene?.hero && <img key={scene.hero} src={scene.hero} alt="" />}</div>
        <div className="mini-shade" />
        <div className="mini-view" ref={host}>
          <svg className="mini-eye" viewBox="0 0 100 100"><circle cx="50" cy="50" r="25" fill={first ?? accent} /><path fill="#fff" d={LID} /></svg>
          {scene?.logo ? <img key={scene.logo} className="mini-logo" src={scene.logo} alt="" /> : <b className="mini-name">{games[at]?.name ?? "Aster"}</b>}
          <div className="mini-shelf">{games.map((game, i) => <div key={game.id} onClick={() => { enterArt(); setAt(i); }} className={i === at ? "is-chosen" : ""}>{coverOf(game)}</div>)}</div>
        </div>
        <span className="mini-live"><i />{w("liveNow")}</span>
      </div>
    ),
    rows: [
      { kind: "choice", id: "theme", label: w("theme"), names: THEME_NAMES.map((name) => w(name)), at: pick(THEME_NAMES, settings.theme), set: (to) => change({ theme: THEME_NAMES[to], accent: "" }) },
      { kind: "choice", id: "accent", label: w("accent"), open: true, off: settings.dynamic, names: ACCENTS.map((_, i) => (i ? "" : w("ofTheme"))), dots: ACCENTS.map((colour) => colour || accentOf({ ...settings, accent: "" })), at: pick(ACCENTS, settings.accent), set: (to) => change({ accent: ACCENTS[to] }) },
      slider("glass", "glass"), toggle("dynamic", "dynamicColour", "dynamicNote"), slider("bright", "bright"), slider("scale", "scale"), slider("round", "round"),
      choice("focus", "focus", FOCI, [...FOCI]), slider("shade", "shade"), slider("safe", "safe", percent, "safeNote"),
      { kind: "press", id: "undo", label: w("undo"), note: w("undoNote"), off: sameLook(settings, opened), run: () => change(opened) },
      { kind: "press", id: "defaults", label: w("defaults"), off: sameLook(settings, lookOf(defaults)), run: () => change(lookOf(defaults)) },
    ],
    steer: (step) => {
      if (!games[at + step]) return false;
      setAt(at + step);
      return true;
    },
  };
}

function Animation({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider } = useRows(), { games } = useSample();
  const [at, setAt] = useState(1), count = Math.min(5, games.length || 5), fresh = useRef(true);
  // Shows a new speed once, when the player's hand rests: the covers must not seem to follow the slider.
  useEffect(() => {
    if (fresh.current) { fresh.current = false; return; }
    const timer = setTimeout(() => setAt((now) => (now + 1) % count), 700);
    return () => clearTimeout(timer);
  }, [settings.tempo, settings.bounce, settings.calm]);
  return {
    art: (
      <div className={`moves${inArt ? " is-steered" : ""}`} style={{ "--moves": settings.calm ? "0s" : `${(0.42 * 100) / settings.tempo}s` } as CSSProperties}>
        <div className="moves-line">{Array.from({ length: count }, (_, i) => <div key={i} onClick={() => { enterArt(); setAt(i); }} className={`moves-card${i === at ? " is-chosen" : ""}`}>{games[i] && coverOf(games[i])}</div>)}</div>
        <div className="moves-floor" /><span className="moves-tag">{w(inArt ? "movesOn" : "movesTag")}</span>
      </div>
    ),
    rows: [
      slider("tempo", "tempo"), slider("bounce", "bounce", undefined, undefined, settings.calm), toggle("calm", "calm", "calmNote"),
      toggle("launch", "launchShow"), toggle("intro", "intro"),
      { kind: "press", id: "introPlay", label: w("introPlay"), off: !settings.intro, run: () => { openHomeAt("home"); setTimeout(replayIntro, 600); } },
    ],
    steer: (step) => {
      if (at + step < 0 || at + step >= count) return false;
      setAt(at + step);
      return true;
    },
  };
}

const LID = "M50 0C77.6 0 100 22.4 100 50S77.600 100 50 100V82.500C68 82.500 82.500 68 82.500 50S68 17.500 50 17.500Z", HEAVY = "M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z";
/** Each expression, and how its small picture is drawn: the lid's turn, whether it hangs heavy, the pupil, and what else there is. */
interface Face { name: Word; mood: MoodName; turn?: number; heavy?: boolean; dot?: [x: number, y: number, r: number]; more?: ReactNode }
const line = (d: string) => <path d={d} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />;
const FACES: Face[] = [
  { name: "happy", mood: "cheer", turn: 90, heavy: true, dot: [50, 42, 24] }, { name: "curious", mood: "curious", dot: [58, 44, 30] },
  { name: "surprised", mood: "startle", dot: [50, 50, 14], more: line("M50 -10V-20M10 6L2 -2M90 6L98 -2") }, { name: "sad", mood: "sulk", turn: -108, heavy: true, dot: [46, 62, 22] },
  { name: "sleepy", mood: "sleepy", turn: -90, heavy: true, dot: [50, 70, 18], more: line("M78 -22H98L78 -2H98") }, { name: "focused", mood: "intent", turn: -90, heavy: true, dot: [50, 58, 24] },
  { name: "confused", mood: "dizzy", turn: 30, dot: [50, 50, 0], more: line("M50 50c0-8 12-8 12 2c0 14-24 14-24-4c0-22 38-20 36 6") }, { name: "awake", mood: "wake", dot: [50, 50, 26], more: line("M-14 50H-4M0 14L8 20M0 86L8 80") },
  { name: "party", mood: "party", turn: 90, dot: [50, 40, 24], more: <><circle cx="2" cy="4" r="7" fill="#ffcf12" /><circle cx="98" cy="-4" r="7" fill="#ff7ac6" /><circle cx="52" cy="-14" r="6" fill="#63e6af" /></> },
  { name: "offline", mood: "offline", dot: [50, 50, 22], more: line("M4 4L96 96") }, { name: "low", mood: "worry", turn: -90, dot: [50, 60, 18], more: <path d="M94 56c10 14 12 18 12 24a12 12 0 0 1-24 0c0-6 2-10 12-24z" fill="#ff6878" /> },
  { name: "almost", mood: "almost", turn: -60, dot: [50, 50, 22], more: <path d="M50 8A42 42 0 1 1 14 29" fill="none" stroke="var(--face)" strokeWidth="8" strokeLinecap="round" /> },
];
/** One expression as a small picture. */
export function FaceArt({ name }: { name: Word }) {
  const { turn = 0, heavy, dot: [x, y, r] = [50, 50, 25], more } = FACES.find((one) => one.name === name)!;
  return <svg className="lab-face" viewBox="-24 -24 148 148" aria-hidden="true"><circle cx={x} cy={y} r={r} fill="var(--face)" /><path d={heavy ? HEAVY : LID} fill="#fff" transform={`rotate(${turn} 50 50)`} />{more}</svg>;
}
const NATURES: [Person, Word][] = [["calm", "calmOne"], ["playful", "playful"], ["curious", "curiousOne"], ["energetic", "energetic"], ["minimal", "minimal"]];
const EYE_COLOURS = ["", "#7d95f4", "#38e8ff", "#63e6af", "#ffcf12", "#ff9f5a", "#ff6878", "#ff7ac6", "#b48cff"], LID_COLOURS = ["", "#ffffff", ...EYE_COLOURS.slice(1)];

/** The eye, large, on a ground that takes its light. */
function BigEye({ load, colours, children }: { load?: any; colours: string[]; children?: ReactNode }) {
  const [game] = readShelf();
  return <div className="stage-eye"><Eye load={load} images={game?.covers ?? []} colours={colours} /><div className="stage-light" />{children}</div>;
}

function Companion({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(), host = useRef<HTMLDivElement>(null);
  const [game] = useState(() => readShelf()[0]), colours = useColours(game, host);
  const [face, setFace] = useState(0), [done, setDone] = useState<number | null>(null);
  useEffect(() => {
    if (done === null) return;
    const timer = setTimeout(() => setDone(done >= 100 ? null : done + 2), done >= 100 ? 700 : 60);
    return () => clearTimeout(timer);
  }, [done]);
  const quiet = settings.eye !== "full", iris = settings.eyeColour || colours[0] || "#7d95f4", person = NATURES[pick(NATURES.map(([name]) => name), settings.person)];
  const colour = (key: "eyeColour" | "lidColour", label: Word, all: string[]): Row => ({ kind: "choice", id: key, open: true, label: w(label), names: all.map((one) => (one ? "" : w("ofGame"))), dots: all.map((one) => one || colours[0] || "#7d95f4"), at: pick(all, settings[key]), set: (at) => change({ [key]: all[at] }) });
  const show = (at: number) => { setFace(at); if (!quiet) feel(FACES[at].mood); };
  return {
    hint: "stageNote",
    art: (
      <div ref={host} className={`stage${inArt ? " is-steered" : ""}`} style={{ "--stage-eye": settings.eyeSize / 100, "--aster-eye": 1, "--face": iris } as CSSProperties}>
        <div className="stage-rings" />
        <BigEye colours={colours} load={done === null ? undefined : { id: game?.id ?? 0, percent: done, status: "running" }} />
        <div className="stage-about" key={face}><h2>{w(FACES[face].name)}</h2><p>{w(person[1])}</p></div>
        <div className={`faces${quiet ? " is-off" : ""}`} role="listbox" aria-label={w("express")}>
          {FACES.map(({ name }, i) => (
            <div key={name} role="option" aria-label={w(name)} aria-selected={i === face} className={`face${i === face ? " is-chosen" : ""}`} onClick={() => { enterArt(); show(i); }}>
              <FaceArt name={name} />
            </div>
          ))}
        </div>
      </div>
    ),
    rows: [
      { kind: "choice", id: "person", label: w("person"), names: NATURES.map(([, name]) => w(name)), at: NATURES.indexOf(person), set: (at) => { change({ person: NATURES[at][0], eye: PEOPLE[NATURES[at][0]].eye }); cheer(); } },
      colour("eyeColour", "eyeColour", EYE_COLOURS), colour("lidColour", "lidColour", LID_COLOURS), slider("eyeSize", "eyeSize"),
      slider("mood", "mood", undefined, undefined, quiet), slider("blinks", "blinks"),
      toggle("idle", "idle", "idleNote"), toggle("loads", "loads", "loadsNote"),
      { kind: "press", id: "loadsTry", label: w("loadsTry"), off: !settings.loads || done !== null, run: () => setDone(0) },
      choice("eye", "expressions", EYES, ["allMoods", "looksOnly", "quietEye"]),
      toggle("genres", "genres", undefined, quiet), toggle("duo", "duo", "duoNote", quiet || !settings.genres), toggle("mouse", "mouse"), toggle("sticks", "sticks"),
    ],
    steer: (step) => {
      if (!FACES[face + step]) return false;
      show(face + step);
      return true;
    },
  };
}

const allPads = (): any[] => steam.ControllerStore?.GetControllers?.() ?? [];
/** Steam's own word about the pad that came last; a Deck's built-in one, without any. */
export const padInUse = () => {
  const pads = padsOf(steam.ControllerStore), all = allPads();
  return all.find((one) => one.nControllerIndex === pads[pads.length - 1]?.index) ?? all.find((one) => one.eControllerType === 4);
};
const BLUETOOTH = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7.500l10 9L12 21V3l5 4.500l-10 9" /></svg>, PLUG = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v5M15 3v5M6.500 8h11v3a5.500 5.500 0 0 1-11 0zM12 16.500V21" /></svg>;

/** Steam's page for a pad needs its place in the list. */
const openPadSettings = () => steam.SteamUIStore?.WindowStore?.GamepadUIMainWindowInstance?.Navigator?.Settings?.("Controller") ?? Navigation.Navigate("/settings/controller");

export const padNames = (): Record<PadKind, string> => ({ dualsense: "DualSense", dualshock: "DualShock 4", xbox: "Xbox Controller", switch: "Switch Pro Controller", deck: "Steam Deck", generic: w("generic") });
function Controller({ openLab }: Shared): Pane {
  const inputRow = useRows().choice("input", "input", INPUTS, ["auto", "inputPad", "inputTouch", "inputMouse", "inputStream"], "inputNote");
  useTick(1000);
  const raw = padInUse(), pad = padsOf(steam.ControllerStore).find(({ index }) => index === raw?.nControllerIndex);
  const last = useRef(raw);
  if (raw) last.current = raw;
  const shown = raw ?? last.current, kind = kindOf(shown?.eControllerType);
  const line = !raw ? w("noPadNote") : kind === "deck" ? w("builtIn") : raw.bBluetooth ? w("bluetooth") : raw.bWireless ? w("wireless") : w("usb");
  const rumble = raw?.eRumblePreference;
  return {
    art: (
      <div className={"pad-view"}>
        <PadStage kind={kind} index={raw?.nControllerIndex} away={!raw} />
        <div className="pad-about">
          <h2>{raw ? raw.strName || padNames()[kind] : w("noPad")}</h2>
          {raw ? <p className="pad-on"><i />{w("connected")}</p> : <p className="pad-line">{line}</p>}
          {raw && <p className="pad-line">{raw.bBluetooth || raw.bWireless ? BLUETOOTH : PLUG}{line}{pad?.percent != null && <><em /><span className="pad-cell" style={{ "--charge": chargeColour(pad.percent) } as CSSProperties}><i style={{ transform: `scaleX(${pad.percent / 100})` }} /></span>{pad.percent}%</>}</p>}
          {raw && kind !== "deck" && (pad?.charging || pad?.percent == null) && <p className="pad-small">{pad?.charging ? w("charging") : w("batteryUnknown")}</p>}
        </div>
      </div>
    ),
    rows: [
      inputRow,
      { kind: "press", id: "test", label: "Controller Lab", note: w("testNote"), run: openLab },
      ...(raw && rumble != null && steam.SteamClient?.Input?.SetControllerRumbleSetting ? [{ kind: "toggle", id: "rumble", label: w("vibration"), note: w("vibrationNote"), on: rumble === 1, set: (on: boolean) => steam.SteamClient.Input.SetControllerRumbleSetting(raw.nControllerIndex, on) } as Row] : []),
      { kind: "press", id: "prompts", label: w("prompts"), note: w("inSteam"), run: openPadSettings },
      { kind: "press", id: "steamPad", label: w("steamPad"), note: w("inSteam"), run: openPadSettings },
    ],
  };
}

const SMALL = [640, 360] as const;
/** One still picture as a video, so that the very filter for trailers can work on it. */
async function sharpenStill(host: HTMLElement, src: string, signal: AbortSignal, fine: boolean) {
  const doc = host.ownerDocument, image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  const canvas = doc.createElement("canvas");
  [canvas.width, canvas.height] = SMALL;
  const draw = canvas.getContext("2d")!, scale = Math.max(SMALL[0] / image.width, SMALL[1] / image.height);
  const put = () => draw.drawImage(image, (SMALL[0] - image.width * scale) / 2, (SMALL[1] - image.height * scale) / 2, image.width * scale, image.height * scale);
  put();
  const video = doc.createElement("video"), stream = canvas.captureStream(4);
  video.muted = true;
  video.srcObject = stream;
  host.append(video);
  // A stream sends a picture only when something was drawn.
  const beat = setInterval(put, 250);
  signal.addEventListener("abort", () => {
    clearInterval(beat);
    stream.getTracks().forEach((track) => track.stop());
    video.remove();
  });
  await video.play();
  if (signal.aborted) throw signal.reason;
  upscale(video, signal, !fine, fine);
  // Taken from the video too: on the way into one, colours change a little, and that is not the filter's doing.
  const plain = doc.createElement("canvas");
  [plain.width, plain.height] = SMALL;
  plain.getContext("2d")!.drawImage(video, 0, 0);
  return plain.toDataURL("image/jpeg", 0.95);
}

function Trailers({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(), { scene } = useSample();
  const after = useRef<HTMLDivElement>(null), run = useRef<AbortController>(undefined);
  const [plain, setPlain] = useState<string | null>(null), [split, setSplit] = useState(50), [failed, setFailed] = useState(false);
  const hero = settings.trailers && settings.sharpen ? scene?.hero : undefined;
  // The real filter, once for this picture: both halves are ready as the page opens.
  useEffect(() => {
    setPlain(null);
    setFailed(false);
    if (!hero) return;
    const mine = (run.current = new AbortController());
    sharpenStill(after.current!, hero, mine.signal, settings.filter === "m").then((still) => !mine.signal.aborted && setPlain(still), () => {
      if (mine.signal.aborted) return;
      mine.abort();
      setFailed(true);
    });
    return () => mine.abort();
  }, [hero, settings.filter]);
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!plain || !(event.buttons & 1)) return;
    if (event.type === "pointerdown") { event.currentTarget.setPointerCapture(event.pointerId); enterArt(); }
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setSplit(Math.max(0, Math.min(100, Math.round(((event.clientX - left) / width) * 100))));
  };
  const off = !settings.trailers, dull = off || !settings.sharpen;
  const rows: Row[] = [
    toggle("trailers", "trailersOn"), { ...toggle("youtube", "youtube", undefined, off), ...(youtubeLimit && { note: t(youtubeLimit) }) },
    choice("tallest", "quality", [0, 720, 1080, 2160], ["auto", "auto", "auto", "best"], undefined, off),
    toggle("sharpen", "sharpen", undefined, off), choice("filter", "filter", FILTERS, ["auto", "small", "medium"], undefined, dull),
    { kind: "slider", id: "split", label: w("compare"), note: w(failed ? "noCompare" : "compareNote"), off: !plain, min: 0, max: 100, step: 5, value: split, show: percent(split), set: setSplit },
    slider("wait", "wait", (value) => `${value.toLocaleString(locale)} s`, undefined, off), slider("fade", "fade", (value) => `${(value / 1000).toLocaleString(locale)} s`, undefined, off),
    toggle("ahead", "ahead", "aheadNote", off),
  ];
  return {
    art: (
      <div className={`film-view${plain ? " is-split" : ""}${inArt ? " is-steered" : ""}`} onPointerDown={drag} onPointerMove={drag} style={{ "--split": `${split}%` } as CSSProperties}>
        {scene?.hero && <img src={scene.hero} alt="" />}
        <div className="film-after" ref={after} />
        {plain && <img className="film-before" src={plain} alt="" />}
        {plain && <><i className="film-line"><u /></i><b className="film-tag">{w("before")}</b><b className="film-tag is-after">{w("after")}</b></>}
        {!plain && scene?.logo && <img className="film-logo" src={scene.logo} alt="" />}
      </div>
    ),
    rows: rows.map((row) => (row.id === "tallest" ? { ...row, names: [w("auto"), "720p", "1080p", w("best")] } as Row : row)),
    hint: "compareHint",
    ...(plain && { steer: (step: number) => {
      if (step < 0 ? split <= 0 : split >= 100) return false;
      setSplit(Math.max(0, Math.min(100, split + step * 4)));
      return true;
    } }),
  };
}

const WAVES = 28;
function Audio(): Pane {
  const { settings, toggle, slider, choice } = useRows(), bars = useRef<HTMLDivElement>(null), run = useRef(0);
  const { games } = useSample(), [movie, setMovie] = useState<Media | null>(null), [playing, setPlaying] = useState(false);
  useSyncExternalStore(watchVolume, systemVolume);
  useEffect(() => () => { run.current = -1; }, []);
  // The first of the player's own games that has a trailer whose sound can be shaped.
  useEffect(() => {
    let over = false;
    void (async () => {
      for (const game of games.filter((one) => !one.shortcut).slice(0, 6)) {
        const found = (await loadInfo(bars.current!.ownerDocument.defaultView!, game, false).catch(() => null))?.trailers.find((one) => one.dash);
        if (over) return;
        if (found) return setMovie(found);
      }
    })();
    return () => { over = true; };
  }, [games.length]);
  const lift = liftNow(), decibels = (value: number) => `+${value.toLocaleString(locale, { maximumFractionDigits: 1 })} dB`;
  const hear = async (way = settings.audio) => {
    const mine = ++run.current, meter = await hearSample(way);
    if (!meter || run.current !== mine) return;
    const heights = new Uint8Array(meter.frequencyBinCount), until = performance.now() + 3000, win = bars.current!.ownerDocument.defaultView!;
    const draw = (now: number) => {
      if (run.current !== mine || !bars.current) return;
      meter.getByteFrequencyData(heights);
      const rest = now > until;
      [...bars.current.children].forEach((bar, i) => { (bar as HTMLElement).style.transform = `scaleY(${rest ? 0.06 : 0.06 + (heights[Math.abs(i - WAVES / 2 + 0.5) | 0] / 255) * 0.94})`; });
      if (!rest) win.requestAnimationFrame(draw);
    };
    win.requestAnimationFrame(draw);
  };
  const pan = () => [-1, -0.6, -0.2, 0.2, 0.6, 1].forEach((x, i) => setTimeout(() => play("move", x * 1.4, 0), i * 230));
  const off = !settings.trailers || !settings.sound;
  return {
    art: (
      <div className="phones">
        <div className="phones-waves" ref={bars}>{Array.from({ length: WAVES }, (_, i) => <i key={i} />)}</div>
        <svg viewBox="0 0 300 260" aria-hidden="true">
          <defs>
            <linearGradient id="ph-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4ff" /><stop offset=".4" stopColor="#7d8bab" /><stop offset="1" stopColor="#27314a" /></linearGradient>
            <linearGradient id="ph-cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dfe7f7" /><stop offset=".35" stopColor="#5d6a88" /><stop offset="1" stopColor="#10172a" /></linearGradient>
          </defs>
          <path d="M58 158C46 60 96 22 150 22S254 60 242 158" fill="none" stroke="url(#ph-band)" strokeWidth="17" strokeLinecap="round" />
          <path d="M74 118C74 66 108 42 150 42S226 66 226 118" fill="none" stroke="#0b1222" strokeWidth="9" strokeLinecap="round" />
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${150 + side * 93} 172) rotate(${side * -7}) scale(${side} 1)`}>
              <rect x="-34" y="-46" width="28" height="92" rx="14" fill="#0a101f" />
              <rect x="-18" y="-52" width="48" height="104" rx="24" fill="url(#ph-cup)" />
              <rect x="-18" y="-52" width="48" height="104" rx="24" fill="none" stroke="#fff" strokeOpacity=".35" />
              <ellipse cx="9" cy="0" rx="12" ry="31" fill="none" stroke="var(--aster-accent)" strokeWidth="2.6" className="ph-light" />
            </g>
          ))}
        </svg>
        <div className="stage-light" />
        {playing && movie && !off && <div className="film-view"><Movie item={movie} sound /></div>}
      </div>
    ),
    rows: [
      choice("audio", "way", AUDIOS, ["original", "cinema", "headphones", "night"], "wayNote", off, { press: () => { if (!playing) void hear(); } }),
      { ...choice("loudness", "loudness", LIFTS, ["auto", "liftLow", "liftMid", "liftHigh", "off"], undefined, off), note: settings.loudness === "off" ? "" : `${w("liftNow")} ${decibels(lift.bass)} / ${decibels(lift.treble)}. ${w(settings.loudness === "auto" ? "loudnessNote" : "liftSet")}` } as Row,
      { kind: "press", id: "hear", label: w("tryTrailer"), note: w(movie ? "tryNote" : "tryNone"), off: off || !movie, value: playing ? w("on") : "", run: () => setPlaying(!playing) },
      toggle("muted", "mute"), toggle("sound", "trailerSound", undefined, !settings.trailers), toggle("music", "gameMusic", "gameMusicNote", !settings.trailers), slider("volume", "volume", undefined, undefined, off && !(settings.trailers && settings.music)),
      { ...slider("clicks", "clicks"), set: (clicks: number) => { change({ clicks }); play("move"); } } as Row,
      { kind: "press", id: "spatial", label: w("spatial"), note: w("spatialNote"), off: !settings.clicks, run: pan },
    ],
  };
}

const PINS = [70, 95, 120, 145, 170, 195];
function Performance(): Pane {
  const { choice, toggle } = useRows(), host = useRef<HTMLDivElement>(null);
  const [hz, setHz] = useState(0);
  const measure = () => {
    setHz(0);
    void refreshRate(host.current!.ownerDocument.defaultView!).then((found) => setHz(Math.round(found)));
  };
  useEffect(measure, []);
  const heap = (globalThis.performance as any).memory?.usedJSHeapSize, level = levelNow();
  return {
    art: (
      <div className="chip-view" ref={host}>
        <svg className={`chip is-level-${level}`} viewBox="0 0 265 265" aria-hidden="true">
          <defs><linearGradient id="chip-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a5b80" /><stop offset=".5" stopColor="#1a2540" /><stop offset="1" stopColor="#0a1122" /></linearGradient></defs>
          {PINS.flatMap((n, i) => [`M${n} 52V${18 - (i % 2) * 14}`, `M${n} 213V${247 + (i % 2) * 14}`, `M52 ${n}H${18 - (i % 2) * 14}`, `M213 ${n}H${247 + (i % 2) * 14}`]).map((d, i) => <path key={d} className="chip-pin" d={d} style={{ animationDelay: `${(i % 7) * 0.35}s` }} />)}
          <rect x="48" y="48" width="169" height="169" rx="20" fill="#0c1426" stroke="#5d7099" strokeOpacity=".6" />
          <rect x="70" y="70" width="125" height="125" rx="13" fill="url(#chip-top)" stroke="#fff" strokeOpacity=".28" />
          <circle cx="132.500" cy="132.500" r="22" className="chip-core" /><path fill="#f5f7ff" d="M132.500 88.500a44 44 0 0 1 0 88V161a28.500 28.500 0 0 0 0-57z" />
        </svg>
        <div className="view-side"><h2>{w(level === 2 ? "quality2" : level ? "balanced" : "saver")}</h2><p>{w("level")}</p>
          <Facts of={[[w("refresh"), hz ? `${hz} Hz` : "…"], ...(heap ? [[w("memory"), `${Math.round(heap / 1e6)} MB`] as [string, string]] : [])]} /></div>
      </div>
    ),
    rows: [choice("mode", "mode", MODES, ["auto", "quality2", "balanced", "saver"], "modeNote"), ...(partsOf(globalThis).battery ? [toggle("lowPower", "lowPower", "lowPowerNote")] : []), { kind: "press", id: "measure", label: w("measure"), note: w("noChip"), run: measure }, { kind: "press", id: "machine", label: w("machine"), note: w("machineNote"), run: () => void machineText(host.current!.ownerDocument.defaultView!).then(showText) }],
  };
}

function Network(): Pane {
  useTick(1000);
  const wifi = useWifi(canManageWifi()), now = networkOf(steam.SystemNetworkStore, navigator.onLine), cable = cableOf(steam.SystemNetworkStore);
  const online = now.kind !== "offline", name = wifi.find(({ network }) => network?.state === "connected")?.label;
  const speed = now.kind === "wired" && cable?.speed ? (cable.speed >= 1000 ? `${cable.speed / 1000} Gbps` : `${cable.speed} Mbps`) : null;
  const node = (label: string, children: ReactNode) => <div className="net-node"><span><svg viewBox="0 0 64 64">{children}</svg></span><b>{label}</b></div>;
  return {
    art: (
      <div className={`net-view${online ? " is-online" : ""} is-${now.kind}`}>
        <div className="net-line">
          {node(w("device"), <><rect x="5" y="17" width="54" height="30" rx="9" /><rect x="18" y="22" width="28" height="20" rx="2" /><circle cx="11.500" cy="28" r="2" /><circle cx="52.500" cy="28" r="2" /></>)}
          <i className="net-way" />
          {node(w("router"), <><rect x="8" y="34" width="48" height="16" rx="6" /><path d="M18 34V14M46 34V14M17 42h.1M25 42h.1M33 42h14" /></>)}
          <i className="net-way is-far" />
          {node(w("internet"), <><circle cx="32" cy="32" r="22" /><path d="M10 32h44M32 10c13 13 13 31 0 44c-13-13-13-31 0-44" /></>)}
        </div>
        <Facts of={[[now.kind === "wired" ? w("cable") : w("wifi"), online ? name && now.kind === "wifi" ? name : w("online") : w("noNetwork")], ...(now.kind === "wifi" ? [[w("signal"), `${now.level}/4`] as [string, string]] : []), ...(speed ? [[w("speed"), speed] as [string, string]] : [])]} />
      </div>
    ),
    rows: canManageWifi() ? wifi.map((row): Row => ({ kind: "press", id: row.key, label: row.label, value: row.note, run: () => row.run?.() })) : [{ kind: "press", id: "settings", label: w("steamNetwork"), note: w("inSteam"), run: openNetworkSettings }],
  };
}

function Storage(): Pane {
  const [drives, setDrives] = useState<Drive[] | null>(null), [at, setAt] = useState(0);
  useEffect(() => {
    let current = true;
    readDrives().catch(() => []).then((found) => {
      if (!current) return;
      setDrives(found);
      setAt(Math.max(0, found.findIndex(({ standard }) => standard)));
    });
    return () => { current = false; };
  }, []);
  const drive = drives?.[at], part = (bytes: number) => ({ flexGrow: drive?.total ? bytes / drive.total : 0 }), size = (bytes: number) => diskSize(bytes, locale);
  const tight = !!drive && drive.total > 0 && drive.free / drive.total < 0.1;
  return {
    art: (
      <div className="disk-view">
        <svg className="disk" viewBox="0 0 300 190" aria-hidden="true">
          <defs><linearGradient id="dk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b6d96" /><stop offset=".5" stopColor="#1d2946" /><stop offset="1" stopColor="#0a1122" /></linearGradient></defs>
          {drive?.card ? <><path d="M92 14H176L212 50V168a10 10 0 0 1-10 10H92a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z" fill="url(#dk)" stroke="#fff" strokeOpacity=".35" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={96 + i * 17} y="26" width="9" height="26" rx="2" fill="#e9c46a" />)}</>
            : <><rect x="14" y="44" width="272" height="102" rx="12" fill="url(#dk)" stroke="#fff" strokeOpacity=".3" /><rect x="40" y="62" width="62" height="66" rx="5" fill="#0b1326" stroke="#8ea2cf" strokeOpacity=".5" /><rect x="116" y="62" width="62" height="66" rx="5" fill="#0b1326" stroke="#8ea2cf" strokeOpacity=".5" /><rect x="192" y="74" width="40" height="42" rx="4" fill="#0b1326" stroke="var(--aster-accent)" strokeOpacity=".8" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x="264" y={54 + i * 11} width="20" height="6" rx="1.500" fill="#e9c46a" />)}</>}
        </svg>
        <div className="view-side">
          {drive ? <>
            <h2>{size(drive.free)} <small>{w("free")} {size(drive.total)}</small></h2>
            <p className={tight ? "is-tight" : ""}>{w(drive.card ? "card" : "inside")}{tight && ` · ${w("wantsRoom")}`}</p>
            <div className="disk-bar"><i className="is-games" style={part(drive.games)} /><i className="is-other" style={part(drive.other)} /><i className="is-free" style={part(drive.free)} /></div>
            <ul className="disk-key"><li className="is-games">{w("games")} <b>{size(drive.games)}</b></li><li className="is-other">{w("other")} <b>{size(drive.other)}</b></li><li className="is-free">{w("room")} <b>{size(drive.free)}</b></li></ul>
          </> : <h2>{drives ? w("noDrives") : "…"}</h2>}
        </div>
      </div>
    ),
    rows: [
      ...(drives && drives.length > 1 ? [{ kind: "choice", id: "drive", label: w("drive"), names: drives.map(({ name }) => name), at, set: setAt } as Row] : []),
      { kind: "press", id: "manage", label: w("manage"), note: w("inSteam"), run: () => Navigation.Navigate("/settings/storage") },
      ...(drive?.apps ?? []).slice(0, 12).map((app): Row => ({ kind: "press", id: `app${app.id}`, label: gameById(app.id)?.name || app.name, value: size(app.bytes), off: !gameById(app.id), run: () => openHomeAt("page", app.id) })),
    ],
  };
}

function Accessibility(): Pane {
  const { settings, toggle, slider, choice } = useRows();
  return {
    art: <div className={`read-view${settings.contrast ? " is-strong" : ""}`}><span>Aa</span><div><h2>{w("sample")}</h2><p>{w("sampleNote")}</p><b>{w("apply")}</b></div></div>,
    rows: [
      slider("text", "text"), toggle("contrast", "contrast", "contrastNote"), slider("scale", "scale"), toggle("calm", "calm", "calmNote"),
      choice("input", "input", INPUTS, ["auto", "inputPad", "inputTouch", "inputMouse", "inputStream"], "inputNote"),
      choice("screen", "screenKind", SCREENS, ["auto", "handheld", "tv"], "screenNote"),
      slider("safe", "safe", percent, "safeNote"), slider("notch", "notch", percent, "notchNote"),
    ],
  };
}

export const showLog = () => showText(lines.slice(0, 24).join("\n"));
const saveLog = asking(callable<[string], string>("export_log"));
export const exportLog = () => void saveLog([`Aster ${version}`, new Date().toLocaleString(), navigator.userAgent, "", ...lines].join("\n"))
  .then((file) => showText(`${w("exported")}\n${file}`), (error) => { note("log export failed", error); showText(`${w("exportFailed")}\n${reason(error)}`); });

const LAYERS = ["enabled", "downloads", "settings", "media", "friends", "store"] as const;
function Advanced(): Pane {
  const { settings, toggle } = useRows(), { scene } = useSample();
  return {
    art: <div className="layers">{LAYERS.map((key, i) => <div key={key} className={`layer${settings[key] ? " is-on" : ""}`} style={{ "--i": i } as CSSProperties}>{scene?.hero && <img src={scene.hero} alt="" />}<b>{w(key === "enabled" ? "home" : key)}</b></div>)}</div>,
    rows: [
      toggle("enabled", "home", "homeOff"), ...(["downloads", "settings", "media", "friends", "store", "menus"] as const).map((key) => toggle(key, key, undefined, !settings.enabled)),
      { kind: "press", id: "log", label: w("log"), run: showLog }, { kind: "press", id: "exportLog", label: w("exportLog"), note: w("exportNote"), run: exportLog },
    ],
  };
}

function About(): Pane {
  const found = useUpdate();
  const host = useRef<HTMLDivElement>(null), colours = useColours(readShelf()[0], host);
  return {
    art: <div ref={host} className="about"><div className="stage" style={{ "--stage-eye": 0.82, "--aster-eye": 1 } as CSSProperties}><BigEye colours={colours}><Crab /></BigEye></div><div className="view-side"><h1>Aster</h1><p>{w("version")} {version} · Linux</p><p>{w("by")}</p><p>{w("builtWith")}</p><small>{w("licence")}</small></div></div>,
    rows: [
      found.at === "newer" ? { kind: "press", id: "update", label: `${w("update")} v${found.release.version}`, note: w("updateNote"), run: () => updateNow() }
        : { kind: "press", id: "update", label: w("updateCheck"), value: found.at === "unknown" ? undefined : w(found.at), run: () => void lookForUpdate(true) },
      { kind: "press", id: "play", label: w("play"), run: () => feel((["cheer", "party", "curious", "startle", "smile"] as const)[(Math.random() * 5) | 0]) }, { kind: "press", id: "source", label: w("source"), value: "github.com/suservu123/aster-linux", run: () => Navigation.NavigateToExternalWeb("https://github.com/suservu123/aster-linux") }],
  };
}

export const PANES = { appearance: Appearance, animation: Animation, companion: Companion, controller: Controller, trailers: Trailers, audio: Audio, performance: Performance, network: Network, storage: Storage, accessibility: Accessibility, advanced: Advanced, about: About } satisfies Partial<Record<Word, (shared: Shared) => Pane>>;
export type PaneName = keyof typeof PANES;
export const PANE_NAMES = Object.keys(PANES) as PaneName[];
