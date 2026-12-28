// Aster's game page (src/views/Details.tsx), opened in place over the Home: actions, what the game is, trailers and pictures.
import { ConfirmModal, Navigation, showModal } from "@decky/ui";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { stopDownload, toggleDownload, type Download } from "./downloads";
import { sulk } from "./Eye";
import { diskSize, playedTime, speedOf } from "./format";
import { locale, t } from "./i18n";
import { STOP, TROPHY, icon } from "./icons";
import { launch } from "./Launch";
import { install, isRunning, quit, uninstall, type Game } from "./steam";
import { verdict, type MoodName } from "./moods";
import type { Media, StoreInfo } from "./storeInfo";
import { Movie } from "./trailer";

const PLAY = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" /></svg>;

export interface Action { label: string; icon?: ReactNode; run: () => void; confirm?: boolean; load?: Download; /** Gets the game rather than starts it. */ fetches?: boolean; /** What the eye does when it is selected. */ mood?: MoodName }
const PAUSE = icon(<path d="M9 6v12M15 6v12" strokeWidth="3" />);
const SQUARE = icon(<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" />);
const go = (path: string) => () => Navigation.Navigate(path);

/** The row of buttons; the last one opens the options. */
export function actionsFor(game: Game, achievements: boolean, openOptions: () => void, openTrophies: () => void, load?: Download): Action[] {
  const main = !game.installed ? { label: t("install"), run: () => install(game), fetches: true, mood: verdict(game.userScore || game.score) }
    : isRunning(game) ? { label: t("resume"), run: go("/apprunning"), mood: "nod" as const }
    : { label: t("play"), run: () => launch(game), mood: "nod" as const };
  // An installed game with an update that waits can still be played.
  const loading: Action | null = load && (!game.installed || load.status === "running")
    ? { label: t(load.status), icon: load.status === "running" ? PAUSE : PLAY, run: () => toggleDownload(load), load } : null;
  return [
    loading ?? { ...main, icon: game.installed ? PLAY : icon(<path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />) },
    ...(loading && load ? [{ label: t("stop"), icon: SQUARE,
      run: () => void showModal(<ConfirmModal strTitle={`${t("stop")}: ${game.name}`} strDescription={t(game.installed ? "stopUpdate" : "stopSure")} strOKButtonText={t("stop")} onOK={() => { sulk(); stopDownload(load, game.installed); }} />) }] : []),
    ...(achievements ? [{ label: t("achievements"), run: openTrophies, icon: TROPHY, mood: "trophy" as const }] : []),
    ...(isRunning(game) ? [{ label: t("exit"), icon: STOP,
      run: () => void showModal(<ConfirmModal strTitle={`${t("exit")}: ${game.name}`} strDescription={t("exitSure")} strOKButtonText={t("exit")} onOK={() => { sulk(); quit(game); }} />) }] : []),
    { label: t("options"), run: openOptions, mood: "settings", icon: icon(<path d="M5 7h14M5 12h14M5 17h14" />) },
  ];
}

/** Used where Steam's own menu for a game cannot be had. */
export function optionsFor(game: Game): Action[] {
  return [
    { label: t("properties"), run: go(`/app/${game.id}/properties`) },
    ...(game.installed && !game.shortcut ? [{ label: t("uninstall"), run: () => uninstall(game), confirm: true }] : []),
  ];
}

export const Options = ({ items, at, armed, onPick }: { items: Action[]; at: number; armed: boolean; onPick: (i: number) => void }) => (
  <div className="options" role="menu">
    <div className="options-title">{t("options")}</div>
    {items.map((item, i) => (
      <div key={item.label} role="menuitem" className={`option${i === at ? " is-focused" : ""}`} onClick={() => onPick(i)}>
        {i === at && armed ? t("again") : item.label}
      </div>
    ))}
  </div>
);

/** The store escapes its text; DOMParser reads it without running anything. */
const plain = (html: string) => new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";

const loadNote = ({ done, total, speed, seconds }: Download) => [
  total > 0 && `${diskSize(done, locale)} / ${diskSize(total, locale)}`, speed > 0 && speedOf(speed, locale), seconds > 0 && `${playedTime(Math.max(1, Math.round(seconds / 60)), locale)} ${t("left")}`,
].filter(Boolean).join("  ·  ");

export function GamePage({ actions, info, action, shot, onAction, onShot }: {
  actions: Action[]; info?: StoreInfo | null;
  /** The focused button or picture, or -1. */
  action: number; shot: number; onAction: (i: number) => void; onShot: (i: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = strip.current, picture = rail?.children[shot] as HTMLElement | undefined;
    if (rail && picture) rail.scrollTo({ left: picture.offsetLeft - rail.clientWidth * .3, behavior: "smooth" });
  }, [shot]);
  return (
    <div className={`page${shot >= 0 ? " on-shots" : ""}${info?.about ? "" : " is-bare"}`}>
      <div className="page-actions" role="toolbar">
        {actions.map((item, i) => (
          <div key={i ? item.label : "main"} role="button" aria-label={item.load ? `${item.label} ${Math.floor(item.load.percent)}%` : item.label} onClick={() => onAction(i)}
            className={`btn ${i ? "btn-round" : item.load ? `btn-load${item.load.status === "running" ? "" : " is-held"}` : `btn-play${item.fetches ? " is-fetch" : ""}`}${i === action ? " is-focused" : ""}`}>
            {item.load && <div className="load-bar"><div className="load-fill" style={{ transform: `scaleX(${item.load.percent / 100})` }} /></div>}
            {item.icon}{i === 0 ? <span>{item.label}</span> : i === action && <span className="btn-tip">{item.label}</span>}
            {item.load && <><span className="load-percent">{Math.floor(item.load.percent)}%</span><span className="load-note">{loadNote(item.load)}</span></>}
          </div>
        ))}
      </div>
      {info?.about && (
        <div className="page-info">
          <p className="page-about">{plain(info.about)}</p>
          <div className="page-facts">{info.facts.map((fact) => <span key={fact}>{fact}</span>)}</div>
          <div className="page-features">{info.features.map((feature) => <span key={feature}>{feature}</span>)}</div>
        </div>
      )}
      {!!info?.media.length && (
        <div className="shots" ref={strip} role="listbox">
          {info.media.map((item, i) => (
            <div key={i} role="option" aria-selected={i === shot} aria-label={item.title || `${t("picture")} ${i + 1}`}
              className={`shot${i === shot ? " is-focused" : ""}`} onClick={() => onShot(i)}>
              <img src={item.thumb} alt="" draggable={false} />
              {(item.dash || item.youtube) && <><div className="shot-play">{PLAY}</div><div className="shot-title">{item.title}</div></>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Viewer({ item, sound }: { item: Media; sound: boolean }) {
  const [src, setSrc] = useState(item.full ?? item.thumb);
  // YouTube answers with a tiny grey picture where a video has no large one.
  return (
    <div className="viewer">
      <img src={src} alt="" draggable={false} onError={() => setSrc(item.thumb)} onLoad={({ currentTarget }) => currentTarget.naturalWidth <= 120 && setSrc(item.thumb)} />
      {(item.dash || item.youtube) && <Movie item={item} sound={sound} />}
    </div>
  );
}
