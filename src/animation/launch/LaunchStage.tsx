// The wait for shaders. The gear's rim straightens into the bar, the pupil pushes out a new gear at its
// end, and leaves it turning there to go and play with the crab.
//
// Uses: ../NapCrab.tsx, ./Mix.tsx, ./gear.ts, ../motion.tsx, ../../core/settings.ts
// Used by: ./LaunchShaders.tsx

import { useLayoutEffect, useRef } from "react";
import { isCalm } from "../motion";
import { CrabFigure } from "../NapCrab";
import { currentSettings } from "../../core/settings";
import { BarMix, RoundMix } from "./Mix";
import { GEAR, line, OUTLINE } from "./gear.ts";

export const SPORTS = [
  "volley",
  "armwrestle",
  "badminton",
  "sumo",
  "football",
  "basketball",
  "pingpong",
  "cards",
] as const;

/** How the crab takes it when its friend leaves for the game. */
export const FAREWELLS = ["wave", "sad", "follow"] as const;
export type Farewell = (typeof FAREWELLS)[number];

/** The two meet first, then a new game every five seconds. */
export const sportAt = (seconds: number) =>
  seconds < 10 ? "meet" : SPORTS[Math.floor((seconds - 10) / 5) % SPORTS.length];

// The same forty corners laid out three ways, so one shape can turn into another.
const round = (x: number, y: number, size: number) =>
  line(OUTLINE.map(([px, py]) => [x + (px - 50) * size, y + (py - 50) * size]));
const flat = (from: number, to: number, y: number) =>
  line(OUTLINE.map((_, i) => [from + ((to - from) * i) / (OUTLINE.length - 1), y]));
const RIM = round(300, 139, 0.77),
  BAR = flat(0, 520, 110),
  PUSHED = flat(556, 486, 92),
  RING = round(566, 110, 0.6);

// The wheel opens into a slack rope, and one pull at its end snaps it straight.
const rope = (end: number, sag: number, waves: number) =>
  line(
    OUTLINE.map((_, i) => {
      const t = i / (OUTLINE.length - 1);
      return [end * t, 110 + sag * Math.sin(t * Math.PI) + waves * Math.sin(t * Math.PI * 5) * Math.sin(t * Math.PI)];
    }),
  );
const OPEN = line(
  OUTLINE.map(([px, py], i) => {
    const t = i / (OUTLINE.length - 1),
      curl = (1 - t) * Math.PI;
    return [40 + 440 * t + (px - 50) * 0.4, 110 - 70 * Math.sin(curl) + (py - 50) * 0.4];
  }),
);
const UNROLL = [
  RIM,
  OPEN,
  rope(470, 7, 11),
  rope(470, 10, 8),
  rope(452, 12, 6),
  rope(534, 0, -15),
  rope(516, 0, 6),
  BAR,
];

const Racket = ({ x }: { x: number }) => (
  <g className="racket">
    <ellipse cx={x} cy="74" rx="7" ry="13" />
    <path d={`M${x} 87v12`} />
  </g>
);

const Fan = ({ x }: { x: number }) => (
  <g className="fan">
    {[-24, 0, 24].map((turn) => (
      <rect key={turn} x={x} y="74" width="16" height="24" rx="3" transform={`rotate(${turn} ${x + 8} 98)`} />
    ))}
  </g>
);

export function LaunchStage(props: { from?: DOMRect; percent: number; seconds: number; bye?: Farewell }) {
  const { from, percent, seconds, bye } = props;
  const calm = isCalm(window),
    friends = currentSettings().duo && !calm,
    play = !friends ? "solo" : bye ? "bye" : sportAt(seconds);
  const rim = useRef<SVGPathElement>(null);
  // Chromium skipped the middle shapes of an SVG morph here, so the script animates it.

  // The last game's things stay while they fade, instead of vanishing at the goodbye.
  const last = useRef(play);
  if (!bye) last.current = play;
  const kit = last.current;
  const court = !["solo", "meet", "bye", "armwrestle", "sumo"].includes(play),
    played = !["solo", "meet", "bye", "armwrestle", "sumo"].includes(kit);
  const stage = useRef<SVGSVGElement>(null);
  // Where both were in the middle of the game, read before the goodbye's styles land.
  const held = useRef<[Element, string][]>(null);
  if (bye && !held.current && stage.current)
    held.current = [...stage.current.querySelectorAll(".pupil-go, .player")].map((one) => [
      one,
      getComputedStyle(one).transform,
    ]);
  useLayoutEffect(() => {
    if (calm) return;
    const at = [0, 0.22, 0.45, 0.56, 0.69, 0.78, 0.88, 1];
    const shapes = [...UNROLL];
    const screen = from?.width ? stage.current?.getScreenCTM?.()?.inverse() : undefined;
    if (from && screen) {
      const middle = new DOMPoint(from.x + from.width / 2, from.y + from.height / 2).matrixTransform(screen);
      shapes[0] = round(middle.x, middle.y, (from.width * screen.a) / 100);
      // The pupil leaves from the middle of that gear too.
      stage.current
        ?.querySelector(".pupil-go")
        ?.animate?.([{ transform: `translate(${middle.x - 400}px, ${middle.y - 90}px)` }, {}], 350);
    }
    rim.current?.animate?.(
      shapes.map((shape, i) => ({ d: `path("${shape}")`, offset: at[i] })),
      { duration: 1000, fill: "forwards" },
    );
  }, [calm]);
  // They settle out of that pose rather than jumping back to their places.
  useLayoutEffect(() => {
    if (bye) for (const [one, transform] of held.current ?? []) one.animate?.([{ transform }, {}], 350);
  }, [bye]);
  return (
    <svg
      ref={stage}
      className={`stage play-${play}${court ? " is-court" : ""}${bye ? ` bye-${bye}` : ""}`}
      viewBox="0 0 600 130"
    >
      <BarMix id="aster-mix-bar" width={520} />
      <RoundMix id="aster-mix-pupil" />
      <g className="stage-bar">
        <path ref={rim} className="rim" d={calm ? BAR : RIM} />
        <rect className="stage-fill" x="0" y="106" width={percent * 5.2} height="8" rx="4" />
      </g>
      {bye && <circle className="burst" cx="300" cy="76" r="30" />}
      <g className="station">
        {!calm && (
          <path className="pushed" d={PUSHED}>
            <animate attributeName="d" from={PUSHED} to={RING} begin="1.2s" dur=".7s" fill="freeze" />
          </path>
        )}
        <g transform="translate(536 80) scale(.6)">
          {/* A slice is missing from the wheel, so its turning reads as loading. */}
          <mask id="aster-notch" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <rect width="100" height="100" fill="#fff" />
            <path d="M50 50L104 30V52Z" fill="#000" />
          </mask>
          <path className="ring" d={GEAR} fillRule="evenodd" mask="url(#aster-notch)" />
        </g>
      </g>
      {(kit === "volley" || kit === "badminton" || kit === "pingpong") && (
        <path key={`${kit}-net`} className="prop" d={kit === "pingpong" ? "M270 106V90" : "M270 106V56M262 56h16"} />
      )}
      {kit === "football" && <path key={`${kit}-net`} className="prop" d="M46 106V66H22v40M478 106V66h24v40" />}
      {kit === "basketball" && <path key={`${kit}-net`} className="prop" d="M270 106V44M252 44h36l-8 16h-20z" />}
      <g className="pupil-go">
        <g className="player is-pupil">
          <circle className="gear-iris" cx="400" cy="90" r="14" />
          {(kit === "badminton" || kit === "pingpong") && <Racket x={374} />}
          {kit === "cards" && <Fan x={364} />}
        </g>
      </g>
      {/* While they meet, the crab is hidden below the bar until it climbs up. */}
      <clipPath id="aster-ledge">
        <rect x="-200" y="-200" width="1000" height="305" />
      </clipPath>
      {friends && (
        <g className="leap" clipPath={play === "meet" ? "url(#aster-ledge)" : undefined}>
          <g className="friend">
            <g className="player">
              <svg x="60" y="63" width="78" height="43">
                <CrabFigure />
              </svg>
              {bye === "sad" && <path className="tear" d="M82 82q7 10 0 13q-7-3 0-13z" />}
              {(kit === "badminton" || kit === "pingpong") && <Racket x={150} />}
              {kit === "cards" && <Fan x={146} />}
            </g>
          </g>
        </g>
      )}
      {kit === "cards" && <rect className="dealt" x="170" y="74" width="16" height="24" rx="3" />}
      {kit === "armwrestle" && (
        <>
          <path key={`${kit}-table`} className="prop" d="M240 106V86h60v20" />
          <g className="arms">
            <path className="arm-crab" d="M228 86L268 62" />
            <path className="arm-pupil" d="M306 88L268 62" />
            <circle cx="268" cy="62" r="7" />
          </g>
        </>
      )}
      {kit === "sumo" && <path className="clash" d="M270 56l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" />}
      {played && kit !== "cards" && (
        <g key={`${kit}-ball`} className="ball-x">
          <g className="ball-y">
            {kit === "badminton" ? (
              <path className="ball" d="M166 80l-14-9v18z" />
            ) : (
              <circle className="ball" cx="166" cy="80" r={kit === "pingpong" ? 5 : 11} />
            )}
          </g>
        </g>
      )}
    </svg>
  );
}
