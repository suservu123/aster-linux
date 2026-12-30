import { useUpdate } from "./notice";
import { foundUpdate } from "./update";
import { seatsFor } from "./tabs";
import { w } from "./words";
// The top right corner in Aster's style: the eye, date, time, network and battery.
import { GEAR, HOUSE, LENS, MUTED, RISE, SPEAKER, TRAY, TILES } from "./icons";
import { findModuleExport, Navigation } from "@decky/ui";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { every } from "./front";
import { activePad, feel, kick } from "./Eye";
import { locale, t } from "./i18n";
import { icon } from "./icons";
import { chargeColour, flight, PAD_AT, padsOf, type Pad } from "./pads";
import { PAD } from "./shapes";
import { change, currentSettings, useSettings } from "./settings";
import { lowPower } from "./quality";
import { batteryOf, needOf, networkOf, type Battery, type Network } from "./status";

const steam = globalThis as any;
const read = () => ({
  minute: Math.floor(Date.now() / 60_000),
  network: networkOf(steam.SystemNetworkStore, navigator.onLine),
  battery: batteryOf(steam.SystemPowerStore),
  pads: padsOf(steam.ControllerStore),
  active: activePad,
});

const WAVES = ["M12 19h.01", "M9 15.7a4.5 4.5 0 0 1 6 0", "M6 12.4a9 9 0 0 1 12 0", "M3 9.1a13.5 13.5 0 0 1 18 0"];
export const bars = (level: number) => icon(<>{WAVES.map((wave, i) => <path key={wave} d={wave} opacity={i < level ? 1 : 0.28} strokeWidth={i ? 2 : 3} />)}</>);

export const CABLE = <><rect x="9" y="3.5" width="6" height="5" rx="1.2" /><rect x="3.5" y="15.5" width="6" height="5" rx="1.2" /><rect x="14.5" y="15.5" width="6" height="5" rx="1.2" /><path d="M12 8.5V12M6.5 15.5V12h11v3.5" /></>;

function NetworkIcon({ network, focused, onPress }: { network: Network; focused: boolean; onPress: () => void }) {
  const label = network.kind === "wifi" ? `Wi-Fi ${network.level}/4` : t(network.kind);
  const shape = network.kind === "wifi" ? null : {
    wired: () => CABLE,
    online: () => <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17c-5-5-5-12 0-17" /></>,
    offline: () => <>{WAVES.map((wave) => <path key={wave} d={wave} opacity="0.28" />)}<path d="M4 4l16 16" /></>,
  }[network.kind]();
  return (
    <span className={`corner-net corner-button is-${network.kind}${focused ? " is-focused" : ""}`} role="button" aria-label={label} onClick={onPress}>
      {network.kind === "wifi" ? bars(network.level) : icon(shape)}
      {focused && <span className="btn-tip">{t("networkTip")}</span>}
    </span>
  );
}

export type CornerButton = "eye" | "wifi" | "battery" | "update" | "sound" | Going;
export type Going = "home" | "library" | "search" | "downloads" | "settings";
/** Under the clock: the places to go. */
const PLACES = [["home", HOUSE], ["library", TILES], ["search", LENS], ["downloads", TRAY], ["settings", GEAR]] as const;
/** The same with the sound before them, and the way to a new version while there is one. */
export const cornerPlaces = (here?: Going): (readonly ["update" | "sound" | Going, ReactNode])[] =>
  [...(foundUpdate().at === "newer" ? [["update", RISE] as const] : []), ["sound", currentSettings().muted ? MUTED : SPEAKER], ...seatsFor<(typeof PLACES)[number]>(PLACES, here)];
export const cornerButtons = (): CornerButton[] => ["eye", "wifi", ...(batteryOf(steam.SystemPowerStore) ? ["battery" as const] : [])];
/** Left and right go through `top` and then the places below it, as one line. */
export const besideCorner = (top: CornerButton[], at: CornerButton, step: number, here?: Going): CornerButton | undefined => {
  const line = [...top, ...cornerPlaces(here).map(([one]) => one)];
  return line[line.indexOf(at) + step];
};
/** The page before this one. */
let before: Going | null = null;
/** The page the player is on, large beside the eye. It comes from its seat in the corner, the page before goes back to its own, and the rest move up. */
export function Here({ place }: { place: Exclude<Going, "search"> }) {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const big = box.current!.firstElementChild!, home = big.closest(".aster-home")!, last = before;
    before = place;
    if (!last || last === place || home.matches(".is-calm")) return;
    const seats = seatsFor(PLACES, place).map(([one]) => home.querySelector(`[data-seat="${one}"] svg`));
    if (seats.some((seat) => !seat)) return;
    // Both rows have as many seats, in the same spots.
    const spots = seats.map((seat) => seat!.getBoundingClientRect()), row = seatsFor(PLACES, last).map(([one]) => one), front = big.getBoundingClientRect();
    const move = (el: Element, a: DOMRect, b: DOMRect) => a.width && b.width && a.left !== b.left && el.animate(
      [{ transformOrigin: "0 0", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: "0 0", transform: "none" }],
      { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" });
    move(big, spots[row.indexOf(place)], front);
    seatsFor(PLACES, place).forEach(([one], i) => move(seats[i]!, one === last ? front : spots[row.indexOf(one)], spots[i]));
  }, []);
  return <span className="here" role="img" aria-label={t(place)} ref={box}>{PLACES.find(([one]) => one === place)![1]}</span>;
}
/** The address of our own settings. */
export const SETTINGS = "/aster-settings";
export const openSettings = () => Navigation.Navigate(SETTINGS);
/** Where a new version is installed: a row of our settings, also when they are open already. */
export const landing: { onUpdate: boolean; go?: () => void } = { onUpdate: false };
export const openUpdate = () => {
  if (landing.go) return landing.go();
  landing.onUpdate = true;
  openSettings();
};
export const toggleMute = () => change({ muted: !currentSettings().muted });
export const togglePercent = () => change({ percent: !currentSettings().percent });

const NEEDS = ["", " is-saving", " is-low", " is-low"], REMIND_MS = 60_000, START_MS = 5000;
/** What the eye last told of, on whichever page that was. */
let told: string | null = null;

function BatteryIcon({ percent, charging, focused }: Battery & { focused: boolean }) {
  const { percent: shown, calm } = useSettings(), need = needOf({ percent, charging }), [dim, setDim] = useState(false);
  // One new picture a second, where a CSS animation would have the screen draw all the time.
  useEffect(() => {
    if (need < 3 || calm) return;
    const rest = every(1000, () => setDim((old) => !old));
    return () => {
      rest();
      setDim(false);
    };
  }, [need, calm]);
  const tip = t(shown ? "hidePercent" : "showPercent"), saving = lowPower();
  return (
  <span role="button" aria-label={`${percent}%, ${saving ? `${w("lowPower")}, ` : ""}${tip}`} onClick={togglePercent}
    className={`corner-battery corner-button${focused ? " is-focused" : ""}${charging ? " is-charging" : NEEDS[need]}${dim ? " is-dim" : ""}`}>
    <svg viewBox="0 0 34 18" aria-hidden="true">
      <rect x="1" y="1" width="28" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" opacity=".6" />
      <path d="M31.5 6.5v5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />
      <rect className="corner-level" x="3.8" y="3.8" width={Math.max(2, 22.4 * percent / 100)} height="10.4" rx="2.6" />
      {charging && <path className="corner-bolt" d="M16.5 2.5l-5.5 7.5h3.6l-1.1 5.5 5.5-7.5h-3.6z" />}
    </svg>
    <span className={`corner-percent${shown ? "" : " is-hidden"}`}>{percent}%</span>
    {focused && <span className="btn-tip">{tip}</span>}
  </span>
  );
}

/** Steam's own picture of the pad, from its own code: the drawings are Valve's. Without it, a plain one. */
let steamPad: ComponentType<{ controllerType: number; controllerStyle?: number }> | null | undefined;
export function PadPicture({ type, style }: Pad) {
  if (steamPad === undefined) {
    try {
      steamPad = findModuleExport((one: any) => typeof one === "function" && /controllerType/.test(one.toString()) && /8bitdo_ultimate/.test(one.toString())) ?? null;
    } catch { steamPad = null; }
  }
  const Picture = steamPad;
  if (Picture) return <Picture controllerType={type} controllerStyle={style} />;
  return <svg viewBox="0 0 40 40"><path fill="currentColor" fillRule="evenodd" stroke="currentColor" strokeLinejoin="round" d={`M${PAD.map((point) => point.join(" ")).join("L")}ZM13 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM27 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6Z`} /></svg>;
}

/** The pad's battery: a ring around it, as long as it is full. */
export const PadRing = ({ percent, charging }: Battery) => (
  <svg className="pad-charge" viewBox="0 0 36 36" aria-hidden="true">
    <circle cx="18" cy="18" r="16.5" opacity=".22" />
    <circle className="pad-ring" cx="18" cy="18" r="16.5" pathLength="100" style={{ strokeDasharray: `${percent} 100` }} />
    {charging && <path className="corner-bolt" d="M19.2 30.5l-4 4.5h2.7l-.9 3.3 4-4.5h-2.7z" />}
  </svg>
);

/** The pad beside the network, with a bar between them. A new one is kicked over by the eye, hits the bar and rolls back; the room that leaves is its battery's. */
function Pads({ pads, active }: { pads: Pad[]; active: number }) {
  const [lead, setLead] = useState(() => pads[pads.length - 1]?.id);
  const [way, setWay] = useState<"" | " is-coming" | " is-landed">("");
  const picture = useRef<HTMLSpanElement>(null), bar = useRef<HTMLElement>(null), known = useRef(pads.map(({ id }) => id));
  useEffect(() => {
    const used = pads.find(({ index }) => index === active);
    if (used) setLead(used.id);
  }, [active]);
  useEffect(() => {
    const fresh = pads.find(({ id }) => !known.current.includes(id));
    known.current = pads.map(({ id }) => id);
    if (!fresh) return;
    setLead(fresh.id);
    setWay(" is-coming");
    kick((eye) => {
      const pad = picture.current, wall = bar.current;
      if (!eye || !pad || !wall) return setWay("");
      const to = pad.getBoundingClientRect(), size = eye.width * PAD_AT.size / 100;
      const from = { x: eye.x + eye.width * PAD_AT.x / 100 - size / 2, y: eye.y + eye.height * PAD_AT.y / 100 - to.height / 2, width: size };
      const { frames, ms, hit } = flight(from, to, wall.getBoundingClientRect().left - to.right);
      const shake = (much: number) => [0, 1, -0.6, 0.35, -0.15, 0].map((part) => ({ transform: `translateX(${part * much}px) rotate(${part * much}deg)` }));
      const late = { delay: ms * hit, duration: 480, easing: "ease-out" };
      wall.animate(shake(to.width * 0.16), late);
      wall.nextElementSibling?.animate(shake(to.width * 0.07), { ...late, delay: late.delay + 30 });
      pad.animate(frames, { duration: ms }).finished.then(() => setWay(" is-landed"), () => setWay(""));
    });
  }, [pads]);
  const now = pads.find(({ id }) => id === lead) ?? pads[pads.length - 1] ?? null, last = useRef(now);
  // One that is gone fades out as it was.
  const pad = now ?? last.current;
  last.current = pad;
  const level = pad?.percent ?? null;
  const state = `${now ? "" : " is-away"}${way}`;
  return (
    <>
      <span className={`corner-pad${state}`} aria-hidden={!now}>
        {pads.length > 1 && <span className="corner-count">×{pads.length}</span>}
        {/* The picture stays the same element with a battery or without: it may be on its way. */}
        <span className="pad-round" style={level === null ? undefined : { color: chargeColour(level) }} {...(level !== null && { role: "img", "aria-label": `${level}%` })}>
          {level !== null && <PadRing percent={level} charging={pad!.charging} />}
          <span ref={picture} className="corner-picture">{pad && <PadPicture {...pad} />}</span>
        </span>
      </span>
      <i ref={bar} className={`corner-bar${now ? "" : " is-away"}`} />
    </>
  );
}

export function Corner({ at, onNetwork, place, onPlace }: { /** The focused button. */ at: CornerButton | null; onNetwork: () => void; /** Where the player is now. */ place?: Going; onPlace: (place: Going) => void }) {
  const [now, setNow] = useState(read);
  useEffect(() => {
    return every(1000, () => setNow((old) => {
      const next = read();
      return JSON.stringify(old) === JSON.stringify(next) ? old : next;
    }));
  }, []);
  // Worried when the network goes and at each step down of the battery, again and again at its end; glad once when that is over.
  const need = needOf(now.battery), trouble = now.network.kind === "offline" ? "offline" : need ? `worry${need}` : null;
  useEffect(() => {
    const tell = () => feel(trouble === "offline" ? trouble : trouble ? "worry" : "cheer");
    // At the start the eye is still opening.
    const first = trouble !== told && setTimeout(() => {
      told = trouble;
      tell();
    }, told === null ? START_MS : 0);
    const again = need === 3 && every(REMIND_MS, tell);
    return () => {
      clearTimeout(first || undefined);
      again && again();
    };
  }, [trouble]);
  const date = new Date(now.minute * 60_000), found = useUpdate();
  const { muted } = useSettings();
  const nameOf = (one: "update" | "sound" | Going) => one === "sound" ? w(muted ? "unmute" : "mute") : one === "update" ? `${w("update")} ${found.at === "newer" ? found.release.version : ""}` : t(one);
  return (
    <div className="corner">
      <Pads pads={now.pads} active={now.active} />
      <NetworkIcon network={now.network} focused={at === "wifi"} onPress={onNetwork} />
      {now.battery && <BatteryIcon {...now.battery} focused={at === "battery"} />}
      <span className="corner-date">{date.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}</span>
      <span className="corner-time">{date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}</span>
      <div className="corner-places">
        {cornerPlaces(place).map(([one, icon]) => (
          <span key={one} role="button" aria-label={nameOf(one)} data-seat={one} className={`corner-button corner-place${one === "update" ? " is-new" : one === "sound" && muted ? " is-muted" : ""}${at === one ? " is-focused" : ""}`} onClick={() => one === "sound" ? toggleMute() : one === "update" ? openUpdate() : onPlace(one)}>
            {icon}
            {at === one && <span className="btn-tip">{nameOf(one)}</span>}
          </span>
        ))}
        <span role="button" aria-label={w("quick")} className="corner-button corner-place corner-quick" onClick={() => Navigation.OpenQuickAccessMenu()}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
        </span>
      </div>
    </div>
  );
}
