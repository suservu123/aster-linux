// Big title area: game logo and facts.
//
// Uses: ../../core/format.ts, ../../core/i18n.ts, ../../core/scene.ts, ../../input/hand.tsx, ../../steam/storeInfo.ts,
//   ../../theme/icons.tsx
// Used by: ../hooks/useScenes.ts, ../view/TopBar.tsx

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { diskSize, lastPlayed, playedTime } from "../../core/format";
import { locale, t } from "../../core/i18n";
import { CALENDAR, CLOCK, CLOUD, DISK, genreIcon, PAD, STAR, STEAM, THUMB, TROPHY } from "../../theme/icons";
import { type Scene } from "../../core/scene";
import type { StoreInfo } from "../../steam/storeInfo";
import { useSigns } from "../../input/hand";

export type Shown = Scene & { serial: number; ready?: boolean };

const Stat = ({ icon, value, label }: { icon: ReactNode; value: string; label: string }) => (
  <div className="stat">
    <div className="stat-value">
      {icon}
      {value}
    </div>
    <div className="stat-label">{label}</div>
  </div>
);

function Eyebrow({ children }: { children: ReactNode }) {
  const line = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = line.current!,
      home = el.closest(".aster-home")!,
      corner = home.querySelector(".corner"),
      win = el.ownerDocument.defaultView as any;
    if (!corner) return;
    const fit = () => {
      const share = () => {
        const { left, height } = el.getBoundingClientRect();
        const end =
          win.getComputedStyle(el).position === "absolute"
            ? corner.getBoundingClientRect().left - height
            : home.getBoundingClientRect().right - 20;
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
  return (
    <div className="hero-eyebrow" ref={line}>
      {children}
    </div>
  );
}

export function Hero({
  game,
  details,
  logo,
  info,
  page,
  live,
}: Scene & { info?: StoreInfo | null; page: boolean; live?: number }) {
  const { achievements } = details,
    sign = useSigns();
  const notes: [ReactNode, string][] = [
    game.shortcut ? [PAD, t("nonSteam")] : [STEAM, "Steam"],
    ...(game.installed ? [] : [[CLOUD, t("notInstalled")] as [ReactNode, string]]),
    ...(info?.genres ?? []).map(({ id, name }): [ReactNode, string] => [genreIcon(id), name]),
  ];
  const sparse = !game.minutes && !achievements && !game.score && !game.userScore;
  const bare = page && info !== undefined && !info?.about;
  return (
    <section className={`hero${sparse ? " is-sparse" : ""}${bare ? " is-bare" : ""}`}>
      <Eyebrow>
        {live !== undefined && (
          <span className="hero-live">
            <i />
            {t("playingNow")}
            {live > 0 && ` · ${playedTime(live, locale)}`}
          </span>
        )}
        {notes.map(([sign, note]) => (
          <span key={note}>
            {sign}
            <b>{note}</b>
          </span>
        ))}
      </Eyebrow>
      <div className="hero-title">
        {logo ? (
          <span key={game.id} className="hero-mark">
            <img className="hero-halo" src={logo} alt="" aria-hidden />
            <img className="hero-logo" data-app={game.id} src={logo} alt={game.name} />
            {/* The logo is its own stencil, so the light shows on the lettering only. */}
            <i className="hero-shine" style={{ WebkitMaskImage: `url("${logo}")`, maskImage: `url("${logo}")` }} />
          </span>
        ) : (
          <div className="hero-name">{game.name}</div>
        )}
      </div>
      <div className="hero-stats">
        {game.minutes > 0 && <Stat icon={CLOCK} value={playedTime(game.minutes, locale)} label={t("played")} />}
        {game.lastPlayed > 0 && (
          <Stat icon={CALENDAR} value={lastPlayed(game.lastPlayed, new Date(), locale)} label={t("lastPlayed")} />
        )}
        {achievements && (
          <Stat icon={TROPHY} value={`${achievements.done}/${achievements.total}`} label={t("achievements")} />
        )}
        {game.score > 0 && <Stat icon={STAR} value={String(game.score)} label={t("score")} />}
        {game.userScore > 0 && <Stat icon={THUMB} value={String(game.userScore)} label={t("userScore")} />}
        {page && game.installed && game.bytes > 0 && (
          <Stat icon={DISK} value={diskSize(game.bytes, locale)} label={t("size")} />
        )}
        {live !== undefined && !page && (
          <div className="hero-resume">
            {sign("x") && <b>{sign("x")}</b>}
            {t("resume")}
          </div>
        )}
      </div>
    </section>
  );
}
