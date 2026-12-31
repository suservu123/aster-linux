// Animation settings.
//
// Uses: ../../animation/intro.ts, ../../core/words.ts, ../../home/Home.tsx, ../../home/parts/shelf.tsx, ./shared.tsx
// Used by: ../panes.tsx

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { coverOf } from "../../home/parts/shelf";
import { openHomeAt } from "../../home/Home";
import { replayIntro } from "../../animation/intro";
import { w } from "../../core/words";
import { type Shared, type Pane, useRows, useSample } from "./shared";

export function Animation({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider } = useRows(),
    { games } = useSample();
  const [at, setAt] = useState(1),
    count = Math.min(5, games.length || 5),
    fresh = useRef(true);
  useEffect(() => {
    if (fresh.current) {
      fresh.current = false;
      return;
    }
    const timer = setTimeout(() => setAt((now) => (now + 1) % count), 700);
    return () => clearTimeout(timer);
  }, [settings.tempo, settings.bounce, settings.calm]);
  return {
    art: (
      <div
        className={`moves${inArt ? " is-steered" : ""}`}
        style={{ "--moves": settings.calm ? "0s" : `${(0.42 * 100) / settings.tempo}s` } as CSSProperties}
      >
        <div className="moves-line">
          {Array.from({ length: count }, (_, i) => (
            <div
              key={i}
              onClick={() => {
                enterArt();
                setAt(i);
              }}
              className={`moves-card${i === at ? " is-chosen" : ""}`}
            >
              {games[i] && coverOf(games[i])}
            </div>
          ))}
        </div>
        <div className="moves-floor" />
        <span className="moves-tag">{w(inArt ? "movesOn" : "movesTag")}</span>
      </div>
    ),
    rows: [
      slider("tempo", "tempo"),
      slider("bounce", "bounce", undefined, undefined, settings.calm),
      toggle("calm", "calm", "calmNote"),
      toggle("launch", "launchShow"),
      toggle("intro", "intro"),
      {
        kind: "press",
        id: "introPlay",
        label: w("introPlay"),
        off: !settings.intro,
        run: () => {
          openHomeAt("home");
          setTimeout(replayIntro, 600);
        },
      },
    ],
    steer: (step) => {
      if (at + step < 0 || at + step >= count) return false;
      setAt(at + step);
      return true;
    },
  };
}
