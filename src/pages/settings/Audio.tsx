// Sound settings.
//
// Uses: ../../core/i18n.ts, ../../core/settings.ts, ../../core/store.ts, ../../core/words.ts, ../rows.tsx,
//   ./shared.tsx, ../../steam/storeInfo.ts, ../../video/cinema.ts, ../../video/loudness.ts, ../../video/sounds.ts,
//   ../../video/trailer.tsx
// Used by: ../panes.tsx

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { hearSample, liftNow } from "../../video/cinema";
import { systemVolume, watchVolume } from "../../video/loudness";
import { loadInfo } from "../../core/store";
import type { Media } from "../../steam/storeInfo";
import { Movie } from "../../video/trailer";
import { locale } from "../../core/i18n";
import type { Row } from "../rows";
import { AUDIOS, LIFTS, change } from "../../core/settings";
import { sound as play } from "../../video/sounds";
import { w } from "../../core/words";
import { type Pane, useRows, useSample } from "./shared";

const WAVES = 28;

export function Audio(): Pane {
  const { settings, toggle, slider, choice } = useRows(),
    bars = useRef<HTMLDivElement>(null),
    run = useRef(0);
  const { games } = useSample(),
    [movie, setMovie] = useState<Media | null>(null),
    [playing, setPlaying] = useState(false);
  useSyncExternalStore(watchVolume, systemVolume);
  useEffect(
    () => () => {
      run.current = -1;
    },
    [],
  );
  useEffect(() => {
    let over = false;
    void (async () => {
      for (const game of games.filter((one) => !one.shortcut).slice(0, 6)) {
        const found = (
          await loadInfo(bars.current!.ownerDocument.defaultView!, game, false).catch(() => null)
        )?.trailers.find((one) => one.dash);
        if (over) return;
        if (found) return setMovie(found);
      }
    })();
    return () => {
      over = true;
    };
  }, [games.length]);
  const lift = liftNow(),
    decibels = (value: number) => `+${value.toLocaleString(locale, { maximumFractionDigits: 1 })} dB`;
  const hear = async (way = settings.audio) => {
    const mine = ++run.current,
      meter = await hearSample(way);
    if (!meter || run.current !== mine) return;
    const heights = new Uint8Array(meter.frequencyBinCount),
      until = performance.now() + 3000,
      win = bars.current!.ownerDocument.defaultView!;
    const draw = (now: number) => {
      if (run.current !== mine || !bars.current) return;
      meter.getByteFrequencyData(heights);
      const rest = now > until;
      [...bars.current.children].forEach((bar, i) => {
        (bar as HTMLElement).style.transform =
          `scaleY(${rest ? 0.06 : 0.06 + (heights[Math.abs(i - WAVES / 2 + 0.5) | 0] / 255) * 0.94})`;
      });
      if (!rest) win.requestAnimationFrame(draw);
    };
    win.requestAnimationFrame(draw);
  };
  const pan = () =>
    [-1, -0.6, -0.2, 0.2, 0.6, 1].forEach((x, i) => setTimeout(() => play("move", x * 1.4, 0), i * 230));
  const off = !settings.trailers || !settings.sound;
  return {
    art: (
      <div className="phones">
        <div className="phones-waves" ref={bars}>
          {Array.from({ length: WAVES }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <svg viewBox="0 0 300 260" aria-hidden="true">
          <defs>
            <linearGradient id="ph-band" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef4ff" />
              <stop offset=".4" stopColor="#7d8bab" />
              <stop offset="1" stopColor="#27314a" />
            </linearGradient>
            <linearGradient id="ph-cup" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#dfe7f7" />
              <stop offset=".35" stopColor="#5d6a88" />
              <stop offset="1" stopColor="#10172a" />
            </linearGradient>
          </defs>
          <path
            d="M58 158C46 60 96 22 150 22S254 60 242 158"
            fill="none"
            stroke="url(#ph-band)"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M74 118C74 66 108 42 150 42S226 66 226 118"
            fill="none"
            stroke="#0b1222"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${150 + side * 93} 172) rotate(${side * -7}) scale(${side} 1)`}>
              <rect x="-34" y="-46" width="28" height="92" rx="14" fill="#0a101f" />
              <rect x="-18" y="-52" width="48" height="104" rx="24" fill="url(#ph-cup)" />
              <rect x="-18" y="-52" width="48" height="104" rx="24" fill="none" stroke="#fff" strokeOpacity=".35" />
              <ellipse
                cx="9"
                cy="0"
                rx="12"
                ry="31"
                fill="none"
                stroke="var(--aster-accent)"
                strokeWidth="2.6"
                className="ph-light"
              />
            </g>
          ))}
        </svg>
        <div className="stage-light" />
        {playing && movie && !off && (
          <div className="film-view">
            <Movie item={movie} sound />
          </div>
        )}
      </div>
    ),
    rows: [
      choice("audio", "way", AUDIOS, ["original", "cinema", "headphones", "night"], "wayNote", off, {
        press: () => {
          if (!playing) void hear();
        },
      }),
      {
        ...choice("loudness", "loudness", LIFTS, ["auto", "liftLow", "liftMid", "liftHigh", "off"], undefined, off),
        note:
          settings.loudness === "off"
            ? ""
            : `${w("liftNow")} ${decibels(lift.bass)} / ${decibels(lift.treble)}. ${w(settings.loudness === "auto" ? "loudnessNote" : "liftSet")}`,
      } as Row,
      {
        kind: "press",
        id: "hear",
        label: w("tryTrailer"),
        note: w(movie ? "tryNote" : "tryNone"),
        off: off || !movie,
        value: playing ? w("on") : "",
        run: () => setPlaying(!playing),
      },
      toggle("muted", "mute"),
      toggle("sound", "trailerSound", undefined, !settings.trailers),
      toggle("music", "gameMusic", "gameMusicNote", !settings.trailers),
      slider("volume", "volume", undefined, undefined, off && !(settings.trailers && settings.music)),
      {
        ...slider("clicks", "clicks"),
        set: (clicks: number) => {
          change({ clicks });
          play("move");
        },
      } as Row,
      { kind: "press", id: "spatial", label: w("spatial"), note: w("spatialNote"), off: !settings.clicks, run: pan },
    ],
  };
}
