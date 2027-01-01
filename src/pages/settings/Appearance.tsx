// Appearance settings.
//
// Uses: ../../core/lang.ts, ../../core/settings.ts, ../../core/words.ts, ../../home/hooks/useColours.ts,
//   ../../home/parts/shelf.tsx, ./Companion.tsx, ./shared.tsx, ../../theme/look.ts
// Used by: ../panes.tsx

import { useRef, useState, type CSSProperties } from "react";
import { coverOf } from "../../home/parts/shelf";
import { useColours } from "../../home/hooks/useColours";
import { accentOf, ACCENTS, FOCI, lookOf, lookVars, sameLook, THEME_NAMES } from "../../theme/look";
import { change, defaults } from "../../core/settings";
import { w } from "../../core/words";
import { LANGUAGES, NAMES } from "../../core/lang";
import { type Shared, type Pane, useRows, useSample, pick, percent } from "./shared";
import { LID } from "./Companion";

export function Appearance({ opened, inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(),
    [at, setAt] = useState(0),
    { games, scene } = useSample(at),
    host = useRef<HTMLDivElement>(null);
  const [first] = useColours(games[at], host),
    accent = settings.dynamic && first ? first : accentOf(settings);
  const vars = {
    ...lookVars(settings),
    "--aster-accent": accent,
    "--mini": settings.scale / 100,
    "--edge": `${settings.safe}%`,
  } as CSSProperties;
  return {
    hint: "liveNote",
    art: (
      <div className={`mini is-${settings.focus} theme-${settings.theme}${inArt ? " is-steered" : ""}`} style={vars}>
        <div className="mini-art">{scene?.hero && <img key={scene.hero} src={scene.hero} alt="" />}</div>
        <div className="mini-shade" />
        <div className="mini-view" ref={host}>
          <svg className="mini-eye" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="25" fill={first ?? accent} />
            <path fill="#fff" d={LID} />
          </svg>
          {scene?.logo ? (
            <img key={scene.logo} className="mini-logo" src={scene.logo} alt="" />
          ) : (
            <b className="mini-name">{games[at]?.name ?? "Aster"}</b>
          )}
          <div className="mini-shelf">
            {games.map((game, i) => (
              <div
                key={game.id}
                onClick={() => {
                  enterArt();
                  setAt(i);
                }}
                className={i === at ? "is-chosen" : ""}
              >
                {coverOf(game)}
              </div>
            ))}
          </div>
        </div>
        <span className="mini-live">
          <i />
          {w("liveNow")}
        </span>
      </div>
    ),
    rows: [
      {
        kind: "choice",
        id: "language",
        label: w("language"),
        names: [w("auto"), ...NAMES],
        at: pick(LANGUAGES, settings.language),
        set: (to) => change({ language: LANGUAGES[to] }),
      },
      {
        kind: "choice",
        id: "theme",
        label: w("theme"),
        names: THEME_NAMES.map((name) => w(name)),
        at: pick(THEME_NAMES, settings.theme),
        set: (to) => change({ theme: THEME_NAMES[to], accent: "" }),
      },
      {
        kind: "choice",
        id: "accent",
        label: w("accent"),
        open: true,
        off: settings.dynamic,
        names: ACCENTS.map((_, i) => (i ? "" : w("ofTheme"))),
        dots: ACCENTS.map((colour) => colour || accentOf({ ...settings, accent: "" })),
        at: pick(ACCENTS, settings.accent),
        set: (to) => change({ accent: ACCENTS[to] }),
      },
      slider("glass", "glass"),
      toggle("dynamic", "dynamicColour", "dynamicNote"),
      slider("bright", "bright"),
      slider("scale", "scale"),
      slider("round", "round"),
      choice("focus", "focus", FOCI, [...FOCI]),
      slider("shade", "shade"),
      slider("safe", "safe", percent, "safeNote"),
      {
        kind: "press",
        id: "undo",
        label: w("undo"),
        note: w("undoNote"),
        off: sameLook(settings, opened),
        run: () => change(opened),
      },
      {
        kind: "press",
        id: "defaults",
        label: w("defaults"),
        off: sameLook(settings, lookOf(defaults)),
        run: () => change(lookOf(defaults)),
      },
    ],
    steer: (step) => {
      if (!games[at + step]) return false;
      setAt(at + step);
      return true;
    },
  };
}
