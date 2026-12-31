// Game covers in the bottom row.
//
// Uses: ../../core/i18n.ts, ../../steam/steam.ts
// Used by: ../view/LibraryArea.tsx, ../view/Overlays.tsx, ../view/Shelf.tsx, ../../pages/DownloadPage.tsx,
//   ../../pages/settings/Animation.tsx, ../../pages/settings/Appearance.tsx

import { useEffect, useRef, useState } from "react";
import { t } from "../../core/i18n";
import { type Game } from "../../steam/steam";

export const CARD_W = 10.2;

export const GAP = 1.25;

export const FOCUS_SCALE = 1.32;

function NoCover({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null),
    [lines, setLines] = useState(3);
  useEffect(() => {
    const el = root.current!,
      win = el.ownerDocument.defaultView as any;
    const watch = new win.ResizeObserver(([{ contentRect }]: ResizeObserverEntry[]) =>
      setLines(
        Math.max(1, Math.floor(contentRect.height / parseFloat(win.getComputedStyle(el).lineHeight) + 0.05) || 1),
      ),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={root} className="cover-placeholder">
      <span style={{ WebkitLineClamp: lines }}>{name}</span>
    </div>
  );
}

export function Cover({ game }: { game: Game }) {
  const [attempt, setAttempt] = useState(0);
  const src = game.covers[attempt];
  return (
    <div className="cover-art" role="link">
      {src ? (
        <img
          className="cover-img"
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          onError={() => setAttempt(attempt + 1)}
        />
      ) : (
        <NoCover name={game.name} />
      )}
    </div>
  );
}

export const coverOf = (game: Game) => <Cover key={game.covers[0]} game={game} />;

export const LibraryMark = () => (
  <div className="library-card">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </svg>
    <span>{t("library")}</span>
  </div>
);

export const TonightMark = () => (
  <div className="library-card">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M6.5 3h11A3.5 3.5 0 0 1 21 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-11A3.5 3.5 0 0 1 6.5 3zM8 6.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4zM12 10.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4zM16 14.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4z"
      />
    </svg>
    <span>{t("tonight")}</span>
  </div>
);
