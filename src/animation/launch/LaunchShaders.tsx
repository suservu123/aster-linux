// While a game starts, the eye leaves its corner, settles at the bottom and turns into a gear.
//
// Uses: ../NapCrab.tsx, ./LaunchStage.tsx, ./Mix.tsx, ./gear.ts, ../motion.tsx, ../../core/i18n.ts,
//   ../../core/settings.ts, ../../core/words.ts, ../../pages/settings/Companion.tsx
// Used by: ./Launch.tsx

import { currentSettings } from "../../core/settings";
import { CrabFigure } from "../NapCrab";
import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { isCalm } from "../motion";
import { t } from "../../core/i18n";
import { w } from "../../core/words";
import { GEAR } from "./gear.ts";
import { FAREWELLS, LaunchStage } from "./LaunchStage";
import { RoundMix } from "./Mix";
import { LID } from "../../pages/settings/Companion";

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** How long is still to go at the pace so far; nothing while there is too little to judge by. */
export const secondsLeft = (seconds: number, percent: number) =>
  seconds < 3 || percent < 5 ? undefined : Math.round((seconds * (100 - percent)) / percent);

const FLIGHT = { duration: 900, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" } as const;

export function LaunchShaders(props: {
  colours?: string[];
  from?: DOMRect;
  percent?: number;
  seconds: number;
  skip: () => void;
}) {
  const { colours, from, percent, seconds, skip } = props,
    left = percent === undefined ? undefined : secondsLeft(seconds, percent),
    gear = useRef<SVGSVGElement>(null),
    worked = useRef(false),
    [bye] = useState(() => FAREWELLS[Math.floor(Math.random() * FAREWELLS.length)]);
  worked.current ||= percent !== undefined;
  const done = worked.current && percent === undefined;
  useLayoutEffect(() => {
    const drawn = gear.current!;
    if (!drawn || !from || isCalm(drawn.ownerDocument.defaultView!)) return;
    const goal = drawn.getBoundingClientRect(),
      x = from.left + from.width / 2 - (goal.left + goal.width / 2),
      y = from.top + from.height / 2 - (goal.top + goal.height / 2);
    const part = (name: string) => drawn.querySelector(name)!;
    const moving = [
      drawn.animate(
        [{ transform: `translate(${x}px,${y}px) scale(${from.width / goal.width})` }, { transform: "none" }],
        FLIGHT,
      ),
      part(".gear-lid").animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0, transform: "rotate(240deg) scale(.6)" }],
        FLIGHT,
      ),
      part(".gear-teeth").animate(
        [
          { opacity: 0, transform: "scale(.4)" },
          { opacity: 0, transform: "scale(.4)", offset: 0.35 },
          { opacity: 1, transform: "none" },
        ],
        FLIGHT,
      ),
    ];
    return () => moving.forEach((animation) => animation.cancel());
  }, []);
  // Where the big gear was when the scene took over, so the rope unrolls from there.
  const unrollFrom = useRef<DOMRect>(undefined);
  if (percent !== undefined) unrollFrom.current ??= gear.current?.getBoundingClientRect();
  // The bar, the pupil and the gear wear the colours the eye had for this game.
  return (
    <div
      className="launch-gear"
      style={
        Object.fromEntries(
          (colours ?? []).flatMap((colour, i) =>
            colour ? [[`--aster-mix-${i + 1}`, colour], ...(i ? [] : [["--aster-accent", colour]])] : [],
          ),
        ) as CSSProperties
      }
    >
      {(percent !== undefined || done) && (
        <LaunchStage
          from={unrollFrom.current}
          percent={percent ?? 100}
          seconds={seconds}
          bye={done ? bye : undefined}
        />
      )}
      {/* No shaders to wait for: the crab hides behind the wheel, looks round it and waves. */}
      {percent === undefined && !done && currentSettings().duo && !isCalm(window) && (
        <span className="peek" aria-hidden>
          <CrabFigure />
        </span>
      )}
      <svg ref={gear} className={`gear${percent !== undefined || done ? " is-away" : ""}`} viewBox="0 0 100 100">
        <RoundMix id="aster-mix-gear" />
        <g className="gear-teeth">
          <path d={GEAR} fill="#fff" fillRule="evenodd" />
        </g>
        <path className="gear-lid" d={LID} fill="#fff" />
        <circle className="gear-iris" cx="50" cy="50" r="19" />
      </svg>
      {percent === undefined && !done ? (
        <div className="launch-told">{t("starting")}</div>
      ) : (
        <>
          {/* At 100% the words and the button fade where they are, and "Starting" follows the goodbye. */}
          <div className={`launch-told${done ? " is-leaving" : ""}`}>
            {w("shaderWork")} · {percent ?? 100}% · {clock(seconds)}
            {left !== undefined && ` · ~${clock(left)}`}
          </div>
          <button className={done ? "is-leaving" : undefined} onClick={skip}>
            {w("skipStep")}
          </button>
          {done && <div className="launch-told launch-later">{t("starting")}</div>}
        </>
      )}
    </div>
  );
}
