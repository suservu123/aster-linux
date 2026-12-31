// Panel for the game that is running.
//
// Uses: ../components/corner/pads.tsx, ../core/format.ts, ../core/i18n.ts, ../input/pads.ts, ../steam/downloads.ts,
//   ../steam/playtime.ts, ../steam/steam.ts
// Used by: ../index.tsx

import { PanelSection } from "@decky/ui";
import { useEffect, useState } from "react";
import { PadPicture, PadRing } from "../components/corner/pads";
import { watchDownloads, type Download } from "../steam/downloads";
import { playedTime } from "../core/format";
import { locale, t } from "../core/i18n";
import { chargeColour, padsOf } from "../input/pads";
import { sessionMinutes } from "../steam/playtime";
import { gameById, readDetails, runningGames, type Details } from "../steam/steam";

const css = `
.aster-now { display: flex; flex-direction: column; gap: 12px; padding: 4px 0 10px; font-size: 14px; line-height: 1.3; }
.aster-now-row { display: flex; align-items: center; gap: 12px; }
.aster-now-row > div { flex: 1; min-width: 0; }
.aster-now b { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-now small { opacity: .7; font-size: 12px; }
.aster-now img { width: 48px; height: 72px; object-fit: cover; border-radius: 6px; }
.aster-now-bar { height: 4px; margin-top: 6px; border-radius: 2px; background: rgb(255 255 255 / .16); overflow: hidden; }
.aster-now-bar i { display: block; height: 100%; background: #ffcf12; transform-origin: 0 50%; }
.aster-now-pad { position: relative; display: grid; place-items: center; width: 44px; height: 44px; }
.aster-now-pad > span { width: 30px; height: 30px; color: #fff; }
.aster-now-pad > span svg { display: block; width: 100%; height: 100%; }
.aster-now .pad-charge { position: absolute; inset: 0; overflow: visible; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; }
.aster-now .pad-ring { transform-origin: 50% 50%; transform: rotate(-90deg); }
.aster-now .corner-bolt { fill: #fff; stroke: #0b0b0c; stroke-width: 1.4; paint-order: stroke; }
`;
const Bar = ({ part }: { part: number }) => (
  <div className="aster-now-bar">
    <i style={{ transform: `scaleX(${part})` }} />
  </div>
);

const read = () => {
  const id = runningGames().slice(-1)[0];
  return { id, minutes: id === undefined ? 0 : sessionMinutes(id), pads: padsOf((globalThis as any).ControllerStore) };
};

export function Now() {
  const [now, setNow] = useState(read);
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [details, setDetails] = useState<Details>();
  useEffect(() => watchDownloads(setDownloads), []);
  useEffect(() => {
    const timer = setInterval(
      () =>
        setNow((old) => {
          const next = read();
          return JSON.stringify(old) === JSON.stringify(next) ? old : next;
        }),
      2000,
    );
    return () => clearInterval(timer);
  }, []);
  const game = now.id === undefined ? null : gameById(now.id);
  useEffect(() => {
    let current = true;
    setDetails(undefined);
    const ask = () => game && void readDetails(game).then((found) => current && setDetails(found));
    ask();
    const timer = setInterval(ask, 30_000);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [now.id]);
  const load = downloads.find((one) => one.status === "running"),
    loadGame = load && gameById(load.id);
  if (!game && !now.pads.length && !load) return null;
  const won = details?.achievements;
  return (
    <PanelSection title={t("quickView")}>
      <style>{css}</style>
      <div className="aster-now">
        {game && (
          <div className="aster-now-row">
            {game.covers[0] && <img src={game.covers[0]} alt="" />}
            <div>
              <b>{game.name}</b>
              <small>
                {t("playingNow")}
                {now.minutes > 0 && ` · ${playedTime(now.minutes, locale)}`}
              </small>
              {won && (
                <>
                  <br />
                  <small>
                    {t("achievements")} {won.done}/{won.total}
                  </small>
                  <Bar part={won.done / won.total} />
                </>
              )}
            </div>
          </div>
        )}
        {load && (
          <div className="aster-now-row">
            <div>
              <b>{loadGame?.name}</b>
              <small>
                {t("running")} {Math.floor(load.percent)}%
                {load.seconds > 0 &&
                  ` · ${playedTime(Math.max(1, Math.round(load.seconds / 60)), locale)} ${t("left")}`}
              </small>
              <Bar part={load.percent / 100} />
            </div>
          </div>
        )}
        {now.pads.length > 0 && (
          <div className="aster-now-row">
            {now.pads.map((pad) => (
              <span
                key={pad.id}
                className="aster-now-pad"
                role="img"
                aria-label={pad.percent === null ? undefined : `${pad.percent}%`}
                style={pad.percent === null ? undefined : { color: chargeColour(pad.percent) }}
              >
                {pad.percent !== null && <PadRing percent={pad.percent} charging={pad.charging} />}
                <span>
                  <PadPicture {...pad} />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </PanelSection>
  );
}
