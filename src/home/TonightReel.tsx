// "What to play tonight" screen.
//
// Uses: ../animation/eye/signals.ts, ../core/format.ts, ../core/i18n.ts, ./tonight.ts, ../steam/steam.ts,
//   ../video/sounds.ts
// Used by: ./view/Overlays.tsx

import { useEffect, useRef, type ReactNode } from "react";
import { cheer, lookAt } from "../animation/eye/signals";
import { lastPlayed } from "../core/format";
import { locale, t } from "../core/i18n";
import { sound as play } from "../video/sounds";
import { STEAMS_LIST, type Game } from "../steam/steam";
import { STOP_AT } from "./tonight";

const SPIN_MS = 3600;

export function Tonight({
  reel,
  landed,
  at,
  cover,
  onLanded,
  onPick,
}: {
  reel: Game[];
  landed: boolean;
  at: number;
  cover: (game: Game) => ReactNode;
  onLanded: () => void;
  onPick: (at: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = strip.current!,
      win = rail.ownerDocument.defaultView!;
    const place = (n: number) => `translateX(calc((100% + var(--aster-r) * 1.6) * ${-n / reel.length}))`;
    const spin = rail.animate(
      [
        { transform: place(0), easing: "cubic-bezier(.12, .62, .16, 1)" },
        { offset: 0.9, transform: place(STOP_AT + 0.22), easing: "ease-in-out" },
        { transform: place(STOP_AT) },
      ],
      { duration: SPIN_MS, fill: "forwards" },
    );
    let frame = 0,
      before = 0,
      clicked = 0;
    const watch = (now: number) => {
      const step = (rail.children[1] as HTMLElement).offsetLeft - (rail.children[0] as HTMLElement).offsetLeft;
      const passed = Math.round(-new DOMMatrix(win.getComputedStyle(rail).transform).m41 / step);
      if (passed !== before && now - clicked > 60) {
        play("move", 0.4);
        lookAt(passed % 2 ? 1 : -0.4, 0.8);
        clicked = now;
      }
      before = passed;
      frame = win.requestAnimationFrame(watch);
    };
    frame = win.requestAnimationFrame(watch);
    spin.finished.then(
      () => {
        win.cancelAnimationFrame(frame);
        play("launch");
        cheer();
        onLanded();
      },
      () => {},
    );
    return () => {
      win.cancelAnimationFrame(frame);
      spin.cancel();
    };
  }, [reel]);
  const chosen = reel[STOP_AT];
  return (
    <div className={`tonight${landed ? " is-landed" : ""}`}>
      <div className="tonight-title">{t("tonight")}</div>
      <div className="reel">
        <div role="list" className={`reel-strip ${STEAMS_LIST}`} ref={strip}>
          {reel.map((game, i) => (
            <div
              key={i}
              role="listitem"
              data-id={game.id >>> 0}
              className={`reel-card${i === STOP_AT ? " is-chosen" : Math.abs(i - STOP_AT) > 5 ? " is-past" : ""}`}
            >
              <div className="cover-frame">{cover(game)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="tonight-answer" aria-hidden={!landed}>
        <b>{chosen.name}</b>
        <span>
          {chosen.lastPlayed
            ? `${t("lastPlayed")}: ${lastPlayed(chosen.lastPlayed, new Date(), locale)}`
            : t("neverPlayed")}
          {!chosen.installed && ` · ${t("notInstalled")}`}
        </span>
        <div className="tonight-buttons">
          {(["showGame", "spinAgain"] as const).map((label, i) => (
            <div
              key={label}
              role="button"
              className={`btn${i ? "" : " btn-play"}${landed && at === i ? " is-focused" : ""}`}
              onClick={() => onPick(i)}
            >
              {t(label)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
