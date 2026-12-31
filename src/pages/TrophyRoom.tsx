// Achievements page.
//
// Uses: ../core/i18n.ts, ../steam/trophies.ts, ../theme/icons.tsx
// Used by: ../home/hooks/useTrophyRoom.ts, ../home/view/Overlays.tsx

import { locale, t } from "../core/i18n";
import { TROPHY, icon } from "../theme/icons";
import type { Trophies, Trophy } from "../steam/trophies";

const LOCK = icon(
  <>
    <rect x="5.5" y="11" width="13" height="9" rx="2" />
    <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
  </>,
);
const SEEN = 6;

export interface Place {
  side: "locked" | "done";
  locked: number;
  done: number;
}

const Row = ({ one, focused, onClick }: { one: Trophy; focused: boolean; onClick: () => void }) => (
  <div
    role="option"
    aria-selected={focused}
    className={`trophy${focused ? " is-focused" : ""}${one.when ? "" : " is-locked"}`}
    onClick={onClick}
  >
    <span className="trophy-picture">
      {one.hidden || !one.image ? LOCK : <img src={one.image} alt="" draggable={false} />}
    </span>
    <span className="trophy-words">
      <b>{one.hidden ? t("hiddenTrophy") : one.name}</b>
      <small>{one.hidden ? t("hiddenNote") : one.note}</small>
      {one.part !== null && (
        <i className="trophy-bar">
          <i style={{ transform: `scaleX(${one.part})` }} />
        </i>
      )}
    </span>
    <span className="trophy-side">
      {one.when > 0 && (
        <span>
          {new Date(one.when * 1000).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
        </span>
      )}
      {one.common > 0 && (
        <span>
          {one.common < 10 ? one.common.toFixed(1) : Math.round(one.common)}% {t("ofPlayers")}
        </span>
      )}
    </span>
  </div>
);

export function TrophyRoom({
  name,
  all,
  place,
  focused,
  onPick,
}: {
  name: string;
  all: Trophies | undefined;
  place: Place;
  focused: boolean;
  onPick: (side: Place["side"], at: number) => void;
}) {
  const done = all?.done.length ?? 0,
    total = done + (all?.locked.length ?? 0);
  return (
    <div className="trophies">
      <div className="trophies-head">
        <div>
          <small>{t("achievements")}</small>
          <b>{name}</b>
        </div>
        {all && (
          <div className="trophies-count">
            {TROPHY}
            <b>{done}</b>
            <span>/ {total}</span>
            <em>{done === total ? t("allDone") : `${total - done} ${t("toGo")}`}</em>
          </div>
        )}
      </div>
      <i className="trophies-bar">
        <i style={{ transform: `scaleX(${total ? done / total : 0})` }} />
      </i>
      {!all ? (
        <div className="trophies-wait">
          <i />
          <i />
          <i />
        </div>
      ) : (
        <div className="trophies-sides">
          {(["locked", "done"] as const).map((side) => {
            const list = all[side],
              at = place[side],
              top = Math.max(0, Math.min(at - 2, list.length - SEEN)),
              from = Math.max(0, top - 3);
            return (
              <div key={side} className="trophies-side">
                <h3>
                  {t(side === "locked" ? "stillLocked" : "unlocked")}
                  <span>{list.length}</span>
                </h3>
                <div
                  className="trophies-window"
                  role="listbox"
                  aria-label={t(side === "locked" ? "stillLocked" : "unlocked")}
                >
                  <div
                    className="trophies-list"
                    style={{ transform: `translateY(calc(var(--aster-trophy) * ${-top}))` }}
                  >
                    {list.slice(from, top + SEEN + 3).map((one, i) => (
                      <div
                        key={one.id}
                        className="trophy-place"
                        style={{ top: `calc(var(--aster-trophy) * ${from + i})` }}
                      >
                        <Row
                          one={one}
                          focused={focused && place.side === side && at === from + i}
                          onClick={() => onPick(side, from + i)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
