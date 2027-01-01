// The top of the screen: corner icons, the eye, the game title and the small panels.
//
// Uses: ../../animation/Eye.tsx, ../../animation/motion.tsx, ../../components/Corner.tsx,
//   ../../components/GameSigns.tsx, ../../components/corner/places.tsx, ../../core/i18n.ts, ../memory.ts,
//   ../parts/hero.tsx, ./props.ts, ../../library/AddGame.tsx, ../../pages/Wifi.tsx
// Used by: ../Home.tsx

import { Here } from "../../components/corner/places";
import { Corner } from "../../components/Corner";
import { Friends } from "../../components/GameSigns";

import { Eye } from "../../animation/Eye";

import { t } from "../../core/i18n";

import { Presence } from "../../animation/motion";
import { AddPanel } from "../../library/AddGame";
import { WifiPanel } from "../../pages/Wifi";

import { Hero } from "../parts/hero";

import { NO_COLOURS } from "../memory.ts";
import type { ViewProps } from "./props.ts";

export function TopBar({ h, a, c }: ViewProps) {
  const {
    add,
    addAt,
    adding,
    browsing,
    colours,
    corner,
    focused,
    game,
    info,
    live,
    load,
    loadGame,
    page,
    scenes,
    seen,
    spot,
    top,
    wifi,
    wifiAt,
    wifiRows,
    zone,
  } = h;
  const { goTo, openWifi, pickAdd, pickWifi, pressEye } = a;
  const { back } = c;
  return (
    <>
      {zone !== "viewer" && (
        <Corner at={focused && wifi === null ? corner : null} onNetwork={openWifi} place={spot} onPlace={goTo} />
      )}
      {(spot === "home" || spot === "library") && zone !== "viewer" && (
        <div className="here-bar" key={spot}>
          <i />
          <Here place={spot} />
        </div>
      )}
      {zone !== "viewer" && seen && !seen.shortcut && <Friends key={seen.id} id={seen.id} />}
      {zone !== "viewer" && (
        <div
          role="button"
          aria-label={t(browsing ? "search" : "steamMenu")}
          className={`eye-button corner-button${focused && corner === "eye" ? " is-focused" : ""}`}
          onClick={pressEye}
        >
          <Eye
            load={load}
            images={loadGame?.covers ?? []}
            colours={(browsing || !seen) && !loadGame ? NO_COLOURS : colours}
          />
          {focused && corner === "eye" && <span className="btn-tip">{t(browsing ? "search" : "steamMenu")}</span>}
        </div>
      )}
      {scenes.map((scene) => (
        <div
          key={scene.serial}
          className={`hero-layer${scene === top && scene.game.id === seen?.id ? "" : " is-leaving"}`}
        >
          <Hero
            {...scene}
            info={scene.game.id === game?.id ? info : undefined}
            page={page}
            live={live?.id === scene.game.id ? live.minutes : undefined}
          />
        </div>
      ))}
      <Presence>{wifi !== null && <WifiPanel rows={wifiRows} at={focused ? wifiAt : -1} onPick={pickWifi} />}</Presence>
      {adding !== null && <div className="add-shade" onClick={back} />}
      <Presence>{adding !== null && <AddPanel {...add} at={focused ? addAt : -1} onPick={pickAdd} />}</Presence>
    </>
  );
}
