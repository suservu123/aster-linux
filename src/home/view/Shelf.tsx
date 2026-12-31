// The bottom row of game covers.
//
// Uses: ../../core/i18n.ts, ../memory.ts, ../parts/shelf.tsx, ./props.ts, ../../steam/steam.ts
// Used by: ../Home.tsx

import { t } from "../../core/i18n";

import { STEAMS_LIST } from "../../steam/steam";

import { CARD_W, GAP, FOCUS_SCALE, Cover, TonightMark, LibraryMark } from "../parts/shelf";

import { LIBRARY, TONIGHT } from "../memory.ts";
import type { ViewProps } from "./props.ts";

export function Shelf({ h, a }: ViewProps) {
  const { direction, games, here, index, live, page } = h;
  const { open, select } = a;
  const xOf = (i: number) => (i - index) * (CARD_W + GAP) + (i > index ? CARD_W * (FOCUS_SCALE - 1) : 0);
  return (
    <>
      <div className={`shelf ${STEAMS_LIST}`} role="list" data-dir={direction}>
        {[...games, null, null].map((entry, i) => (
          <div
            key={entry?.id ?? (i > games.length ? TONIGHT : LIBRARY)}
            role="listitem"
            data-id={entry && entry.id >>> 0}
            aria-current={i === index}
            aria-label={entry?.name ?? t(i > games.length ? "tonight" : "library")}
            className={`${entry && entry.id === live?.id ? "is-live " : ""}shelf-slot${i === index && here && !page ? " is-focused" : ""}${entry && !entry.installed ? " is-uninstalled" : ""}`}
            style={{
              transform: `translateX(calc(var(--aster-r) * ${xOf(i)})) scale(${i === index ? FOCUS_SCALE : 1})`,
              opacity: i < index - 1 ? 0 : i === index - 1 ? 0.4 : 1,
            }}
            onClick={() => (i === index ? open(i) : select(i))}
          >
            <div className="cover-frame">
              {entry ? (
                <Cover key={entry.covers[0]} game={entry} />
              ) : i > games.length ? (
                <TonightMark />
              ) : (
                <LibraryMark />
              )}
              <div className="cover-gloss" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
