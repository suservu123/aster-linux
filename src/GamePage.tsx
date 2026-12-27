// Aster's game page (src/views/Details.tsx), opened in place over the Home: actions, what the game is, trailers and pictures.
import { Navigation } from "@decky/ui";
import { useEffect, useRef, type ReactNode } from "react";
import { t } from "./i18n";
import { install, isRunning, play, type Game } from "./steam";
import type { Media, StoreInfo } from "./storeInfo";
import { Movie } from "./trailer";

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>
);
const PLAY = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" /></svg>;

export interface Action { label: string; icon: ReactNode; run: () => void }

export function actionsFor(game: Game, achievements: boolean): Action[] {
  const go = (path: string) => () => Navigation.Navigate(path);
  const main = !game.installed ? { label: t("install"), run: () => install(game) }
    : isRunning(game) ? { label: t("resume"), run: go("/apprunning") }
    : { label: t("play"), run: () => play(game) };
  return [
    { ...main, icon: game.installed ? PLAY : icon(<path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />) },
    ...(achievements ? [{ label: t("achievements"), run: go(`/library/app/${game.id}/achievements`),
      icon: icon(<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H5v1.5A3 3 0 0 0 8 9.5M16 5h3v1.5A3 3 0 0 1 16 9.5M12 13v4M8.5 20h7M10 20l.5-3h3l.5 3" />) }] : []),
    { label: t("steamPage"), run: go(`/library/app/${game.id}`), icon: icon(<path d="M5 7h14M5 12h14M5 17h14" />) },
    { label: t("properties"), run: go(`/app/${game.id}/properties`),
      icon: icon(<><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>) },
  ];
}

/** The store escapes its text; DOMParser reads it without running anything. */
const plain = (html: string) => new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";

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
    <div className="page">
      <div className="page-actions" role="toolbar">
        {actions.map((item, i) => (
          <div key={item.label} role="button" aria-label={item.label} onClick={() => onAction(i)}
            className={`btn ${i ? "btn-round" : "btn-play"}${i === action ? " is-focused" : ""}`}>
            {item.icon}{i === 0 ? item.label : i === action && <span className="btn-tip">{item.label}</span>}
          </div>
        ))}
      </div>
      {info && (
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
              {item.dash && <><div className="shot-play">{PLAY}</div><div className="shot-title">{item.title}</div></>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const Viewer = ({ item, sound }: { item: Media; sound: boolean }) => (
  <div className="viewer">
    <img src={item.full ?? item.thumb} alt="" draggable={false} />
    {item.dash && <Movie dash={item.dash} sound={sound} />}
  </div>
);
