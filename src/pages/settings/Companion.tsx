// Eye and crab settings.
//
// Uses: ../../animation/Eye.tsx, ../../animation/eye/signals.ts, ../../animation/moods.ts, ../../core/settings.ts,
//   ../../core/words.ts, ../../home/hooks/useColours.ts, ../rows.tsx, ./shared.tsx, ../../steam/steam.ts
// Used by: ../../animation/launch/LaunchShaders.tsx, ../../controller/tabs/Diagnostics.tsx, ../panes.tsx,
//   ./Appearance.tsx, ./Misc.tsx

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cheer, feel } from "../../animation/eye/signals";
import { Eye } from "../../animation/Eye";
import { useColours } from "../../home/hooks/useColours";
import { PEOPLE, type MoodName, type Person } from "../../animation/moods";
import type { Row } from "../rows";
import { change, EYES } from "../../core/settings";
import { readShelf } from "../../steam/steam";
import { w, type Word } from "../../core/words";
import { type Shared, type Pane, useRows, pick } from "./shared";

export const LID =
    "M50 0C77.6 0 100 22.4 100 50S77.600 100 50 100V82.500C68 82.500 82.500 68 82.500 50S68 17.500 50 17.500Z",
  HEAVY = "M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z";

interface Face {
  name: Word;
  mood: MoodName;
  turn?: number;
  heavy?: boolean;
  dot?: [x: number, y: number, r: number];
  more?: ReactNode;
}

export const line = (d: string) => <path d={d} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />;

const FACES: Face[] = [
  { name: "happy", mood: "cheer", turn: 90, heavy: true, dot: [50, 42, 24] },
  { name: "curious", mood: "curious", dot: [58, 44, 30] },
  { name: "surprised", mood: "startle", dot: [50, 50, 14], more: line("M50 -10V-20M10 6L2 -2M90 6L98 -2") },
  { name: "sad", mood: "sulk", turn: -108, heavy: true, dot: [46, 62, 22] },
  { name: "sleepy", mood: "sleepy", turn: -90, heavy: true, dot: [50, 70, 18], more: line("M78 -22H98L78 -2H98") },
  { name: "focused", mood: "intent", turn: -90, heavy: true, dot: [50, 58, 24] },
  {
    name: "confused",
    mood: "dizzy",
    turn: 30,
    dot: [50, 50, 0],
    more: line("M50 50c0-8 12-8 12 2c0 14-24 14-24-4c0-22 38-20 36 6"),
  },
  { name: "awake", mood: "wake", dot: [50, 50, 26], more: line("M-14 50H-4M0 14L8 20M0 86L8 80") },
  {
    name: "party",
    mood: "party",
    turn: 90,
    dot: [50, 40, 24],
    more: (
      <>
        <circle cx="2" cy="4" r="7" fill="#ffcf12" />
        <circle cx="98" cy="-4" r="7" fill="#ff7ac6" />
        <circle cx="52" cy="-14" r="6" fill="#63e6af" />
      </>
    ),
  },
  { name: "offline", mood: "offline", dot: [50, 50, 22], more: line("M4 4L96 96") },
  {
    name: "low",
    mood: "worry",
    turn: -90,
    dot: [50, 60, 18],
    more: <path d="M94 56c10 14 12 18 12 24a12 12 0 0 1-24 0c0-6 2-10 12-24z" fill="#ff6878" />,
  },
  {
    name: "almost",
    mood: "almost",
    turn: -60,
    dot: [50, 50, 22],
    more: <path d="M50 8A42 42 0 1 1 14 29" fill="none" stroke="var(--face)" strokeWidth="8" strokeLinecap="round" />,
  },
];

export function FaceArt({ name }: { name: Word }) {
  const { turn = 0, heavy, dot: [x, y, r] = [50, 50, 25], more } = FACES.find((one) => one.name === name)!;
  return (
    <svg className="lab-face" viewBox="-24 -24 148 148" aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill="var(--face)" />
      <path d={heavy ? HEAVY : LID} fill="#fff" transform={`rotate(${turn} 50 50)`} />
      {more}
    </svg>
  );
}

const NATURES: [Person, Word][] = [
  ["calm", "calmOne"],
  ["playful", "playful"],
  ["curious", "curiousOne"],
  ["energetic", "energetic"],
  ["minimal", "minimal"],
];

const EYE_COLOURS = ["", "#7d95f4", "#38e8ff", "#63e6af", "#ffcf12", "#ff9f5a", "#ff6878", "#ff7ac6", "#b48cff"],
  LID_COLOURS = ["", "#ffffff", ...EYE_COLOURS.slice(1)];

export function BigEye({ load, colours, children }: { load?: any; colours: string[]; children?: ReactNode }) {
  const [game] = readShelf();
  return (
    <div className="stage-eye">
      <Eye load={load} images={game?.covers ?? []} colours={colours} />
      <div className="stage-light" />
      {children}
    </div>
  );
}

export function Companion({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(),
    host = useRef<HTMLDivElement>(null);
  const [game] = useState(() => readShelf()[0]),
    colours = useColours(game, host);
  const [face, setFace] = useState(0),
    [done, setDone] = useState<number | null>(null);
  useEffect(() => {
    if (done === null) return;
    const timer = setTimeout(() => setDone(done >= 100 ? null : done + 2), done >= 100 ? 700 : 60);
    return () => clearTimeout(timer);
  }, [done]);
  const quiet = settings.eye !== "full",
    iris = settings.eyeColour || colours[0] || "#7d95f4",
    person =
      NATURES[
        pick(
          NATURES.map(([name]) => name),
          settings.person,
        )
      ];
  const colour = (key: "eyeColour" | "lidColour", label: Word, all: string[]): Row => ({
    kind: "choice",
    id: key,
    open: true,
    label: w(label),
    names: all.map((one) => (one ? "" : w("ofGame"))),
    dots: all.map((one) => one || colours[0] || "#7d95f4"),
    at: pick(all, settings[key]),
    set: (at) => change({ [key]: all[at] }),
  });
  const show = (at: number) => {
    setFace(at);
    if (!quiet) feel(FACES[at].mood);
  };
  return {
    hint: "stageNote",
    art: (
      <div
        ref={host}
        className={`stage${inArt ? " is-steered" : ""}`}
        style={{ "--stage-eye": settings.eyeSize / 100, "--aster-eye": 1, "--face": iris } as CSSProperties}
      >
        <div className="stage-rings" />
        <BigEye
          colours={colours}
          load={done === null ? undefined : { id: game?.id ?? 0, percent: done, status: "running" }}
        />
        <div className="stage-about" key={face}>
          <h2>{w(FACES[face].name)}</h2>
          <p>{w(person[1])}</p>
        </div>
        <div className={`faces${quiet ? " is-off" : ""}`} role="listbox" aria-label={w("express")}>
          {FACES.map(({ name }, i) => (
            <div
              key={name}
              role="option"
              aria-label={w(name)}
              aria-selected={i === face}
              className={`face${i === face ? " is-chosen" : ""}`}
              onClick={() => {
                enterArt();
                show(i);
              }}
            >
              <FaceArt name={name} />
            </div>
          ))}
        </div>
      </div>
    ),
    rows: [
      {
        kind: "choice",
        id: "person",
        label: w("person"),
        names: NATURES.map(([, name]) => w(name)),
        at: NATURES.indexOf(person),
        set: (at) => {
          change({ person: NATURES[at][0], eye: PEOPLE[NATURES[at][0]].eye });
          cheer();
        },
      },
      colour("eyeColour", "eyeColour", EYE_COLOURS),
      colour("lidColour", "lidColour", LID_COLOURS),
      slider("eyeSize", "eyeSize"),
      slider("mood", "mood", undefined, undefined, quiet),
      slider("blinks", "blinks"),
      toggle("idle", "idle", "idleNote"),
      toggle("loads", "loads", "loadsNote"),
      {
        kind: "press",
        id: "loadsTry",
        label: w("loadsTry"),
        off: !settings.loads || done !== null,
        run: () => setDone(0),
      },
      choice("eye", "expressions", EYES, ["allMoods", "looksOnly", "quietEye"]),
      toggle("genres", "genres", undefined, quiet),
      toggle("duo", "duo", "duoNote", quiet || !settings.genres),
      toggle("mouse", "mouse"),
      toggle("sticks", "sticks"),
    ],
    steer: (step) => {
      if (!FACES[face + step]) return false;
      show(face + step);
      return true;
    },
  };
}
