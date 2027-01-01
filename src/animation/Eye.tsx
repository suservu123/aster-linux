// The eye in the top left corner. This file draws it; its behaviour is in ./eye/ (start at useEyeLife.ts).
//
// Uses: ./NapCrab.tsx, ./eye/signals.ts, ./eye/state.ts, ./eye/timing.ts, ./eye/useEyeLife.ts, ./eye/useLidColours.ts,
//   ../core/settings.ts, ../steam/downloads.ts, ../theme/shapes.ts
// Used by: ../controller/Skins.tsx, ../home/view/TopBar.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx,
//   ../pages/settings/Companion.tsx

import { useSettings } from "../core/settings.ts";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { Download } from "../steam/downloads.ts";
import { HidingCrab, NapCrab } from "./NapCrab.tsx";
import { SHAPES } from "../theme/shapes.ts";
import { NEAR, NOTES } from "./eye/timing.ts";
import { cheer } from "./eye/signals.ts";
import type { Crab } from "./eye/state.ts";
import { useLidColours } from "./eye/useLidColours.ts";
import { useEyeLife } from "./eye/useEyeLife.ts";

export function Eye({
  load: loading,
  images,
  colours: given,
}: {
  load?: Download;
  images: string[];
  colours: string[];
}) {
  const { loads, eyeColour, lidColour } = useSettings();
  const load = loads ? loading : undefined,
    colours = eyeColour ? [eyeColour, ...given.slice(1)] : given;
  const root = useRef<HTMLDivElement>(null);
  const mark = `aster${useId().replace(/\W/g, "")}`,
    url = (part: string) => `url(#${mark}${part})`;
  const [attempt, setAttempt] = useState(0);
  const [asleep, setAsleep] = useState(false);
  const [crab, setCrab] = useState<Crab>(null);
  const near = load?.status === "running" && load.percent >= NEAR;
  useEffect(() => setAttempt(0), [load?.id]);
  const stir = useLidColours(root, colours, lidColour);
  // A download that reached the end gets a cheer.
  const before = useRef(load);
  useEffect(() => {
    if (!load && before.current && before.current.percent > 98) cheer();
    before.current = load;
  }, [load]);
  useEyeLife(root, stir, setAsleep, setCrab);
  return (
    <div
      ref={root}
      className={`eye${load ? " is-loading" : ""}${load?.status === "paused" ? " is-paused" : ""}${near ? " is-near" : ""}`}
      aria-hidden="true"
      style={
        {
          "--aster-iris": colours[0],
          // The art's other colours blend in; a colour picked in the settings stays on its own.
          "--aster-iris-2": eyeColour ? undefined : colours[1],
          "--aster-iris-3": eyeColour ? undefined : (colours[2] ?? colours[1]),
        } as CSSProperties
      }
    >
      <svg className="eye-face" viewBox="0 0 100 100">
        <linearGradient id={`${mark}lid`} gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="50" y2="100">
          {[0, 0.5, 1].map((offset) => (
            <stop key={offset} className="lid-stop" offset={offset} stopColor={lidColour || "#fff"} />
          ))}
        </linearGradient>
        <radialGradient id={`${mark}iris`} cx=".42" cy=".36" r=".72">
          <stop className="iris-light" offset="0" />
          <stop className="iris" offset=".55" />
          <stop className="iris-dark" offset="1" />
        </radialGradient>
        <mask id={`${mark}eye`}>
          <rect width="100" height="100" fill="#fff" />
          <circle className="eye-dot" cx="50" cy="50" r="32.5" fill="#000" />
        </mask>
        <clipPath id={`${mark}ball`}>
          <circle className="eye-dot" cx="50" cy="50" r="25.6" />
        </clipPath>
        <g className="eye-mark">
          <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill={url("iris")} />
          <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          <g className="eye-lid">
            <path fill={url("lid")} mask={url("eye")} />
          </g>
          <g className="eye-blink" clipPath={url("ball")}>
            <path fill={url("lid")} d="M0 -60H100V74Q50 100 0 74Z" />
          </g>
          <g className="eye-tool">
            <path className="eye-morph" fill={url("lid")} style={{ d: SHAPES.lid } as CSSProperties} />
          </g>
          <path className="eye-extra" />
          <g className="eye-over">
            <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill={url("iris")} />
            <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          </g>
          <path className="eye-sign eye-tick" pathLength="1" d="M38 51l8.5 8.5L62.5 42" />
          <path className="eye-sign eye-cross" pathLength="1" d="M40 40l20 20M60 40L40 60" />
        </g>
        {load && (
          <g className="eye-load">
            <clipPath id={`${mark}pupil`}>
              <circle cx="50" cy="50" r="33" />
            </clipPath>
            <circle cx="50" cy="50" r="33" fill={url("iris")} />
            <circle cx="41" cy="39" r="6.5" fill="#fff" opacity=".92" />
            {images[attempt] && (
              <image
                key={images[attempt]}
                href={images[attempt]}
                x="17"
                y="17"
                width="66"
                height="66"
                preserveAspectRatio="xMidYMid slice"
                clipPath={url("pupil")}
                onError={() => setAttempt(attempt + 1)}
              />
            )}
            <g className="eye-pause">
              <circle cx="50" cy="50" r="33" />
              <path d="M41 37v26M59 37v26" />
            </g>
            <circle className="eye-track" cx="50" cy="50" r="44" />
            <circle
              className="eye-ring"
              cx="50"
              cy="50"
              r="44"
              pathLength="100"
              style={{ stroke: url("lid"), strokeDasharray: `${load.percent} 100` }}
            />
          </g>
        )}
      </svg>
      {asleep &&
        !load &&
        [0, 1, 2].map((i) => (
          <svg key={i} className={`eye-note eye-snore note-${i}`} viewBox="0 0 24 24">
            <path d="M7 7h10L7 17h10" />
          </svg>
        ))}
      {near &&
        [0, 1, 2, 3].map((i) => (
          <svg key={i} className={`eye-note note-${i}`} viewBox="0 0 24 24">
            <path d={NOTES[i % 2]} />
          </svg>
        ))}
      {crab && !load && (crab === "here" ? <NapCrab /> : <HidingCrab caught={crab === "wakes" ? undefined : crab} />)}
    </div>
  );
}
