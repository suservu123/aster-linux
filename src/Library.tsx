// Aster's Library (src/views/Library.tsx): tabs over a grid of covers, inside the Home's one focus target.
import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { t } from "./i18n";
import { BOOKS, CLOUD, HEART, HOUSE, PAD, STEAM } from "./icons";
import { COLUMNS, type Places, type Tab, type TabId, type Sort } from "./tabs";
import type { Game } from "./steam";

const ICONS: Record<TabId, ReactNode> = { installed: HOUSE, favorites: HEART, downloadable: CLOUD, steam: BOOKS, local: PAD };

const Grid = memo(function Grid({ games, at, offset, focused, cover, onPick }: {
  games: Game[]; at: number; /** In screens from the chosen tab. */ offset: number; focused: boolean; cover: (game: Game) => ReactNode; onPick?: (at: number) => void;
}) {
  const row = Math.floor(at / COLUMNS), top = Math.max(0, row - 1);
  // Only the rows on the screen and one around them exist: a library may hold thousands.
  const from = Math.max(0, top - 1) * COLUMNS;
  return (
    <div className="lib-grid" role="listbox" aria-hidden={offset !== 0} style={{ transform: `translateX(${offset * 100}vw)` }}>
      <div className="lib-rows" style={{ transform: `translateY(calc(var(--aster-row) * ${-top}))` }}>
        {games.slice(from, (top + 5) * COLUMNS).map((game, i) => {
          const n = from + i;
          return (
            <div key={game.id} role="option" aria-label={game.name} aria-selected={n === at} data-at={n}
              className={`lib-card${focused && n === at ? " is-focused" : ""}`}
              style={{ left: `calc(var(--aster-column) * ${n % COLUMNS})`, top: `calc(var(--aster-row) * ${Math.floor(n / COLUMNS)})` }}
              onClick={() => onPick?.(n)}>
              <div className="cover-frame">
                {cover(game)}
                <div className="cover-gloss" />
                {!game.installed && <span className="lib-get">{CLOUD}</span>}
                <span className="lib-from">{game.shortcut ? PAD : STEAM}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export function Library({ tabs, tab, places, found, searching, focus, sort, cover, onTab, onPick, onSort }: {
  tabs: Tab[]; tab: number; places: Places; /** What a search shows over the tabs: nothing yet without a word. */ found: Game[] | null; searching: boolean; focus: "tabs" | "grid" | null; cover: (game: Game) => ReactNode; onTab: (tab: number) => void; onPick: (at: number) => void; sort: Sort; onSort: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null), blob = useRef<HTMLDivElement>(null);
  // One piece of glass slides from tab to tab.
  useLayoutEffect(() => {
    const chosen = bar.current!.querySelector<HTMLElement>("[aria-selected=true]");
    if (chosen) Object.assign(blob.current!.style, { transform: `translateX(${chosen.offsetLeft}px)`, width: `${chosen.offsetWidth}px` });
  }, [tab, tabs]);
  // The neighbours' covers load once the slide is over: decoding dozens of them during it costs frames.
  const [near, setNear] = useState(-2);
  useEffect(() => {
    const timer = setTimeout(() => setNear(tab), 600);
    return () => clearTimeout(timer);
  }, [tab]);
  const placeOf = ({ id, games }: Tab) => Math.min(places[id] ?? 0, games.length - 1);
  const foundAt = Math.min(places.search ?? 0, (found?.length ?? 0) - 1);
  const name = found ? found[foundAt]?.name : tabs[tab]?.games[placeOf(tabs[tab])]?.name;
  return (
    <div className={`library${searching ? " is-searching" : ""}${found ? " is-found" : ""}`}>
      {/* The tabs lie side by side; the neighbours are there already, so a change only slides. */}
      <div className="lib-strip">
        {tabs.map((one, i) => (i === tab || Math.abs(i - near) <= 1) && (
          <Grid key={one.id} games={one.games} at={placeOf(one)} offset={i - tab} focused={focus === "grid" && i === tab && !found} cover={cover} onPick={i === tab ? onPick : undefined} />
        ))}
      </div>
      {found && (
        <div className="lib-found">
          {found.length ? <Grid games={found} at={foundAt} offset={0} focused={focus === "grid"} cover={cover} onPick={onPick} /> : <div className="lib-none">{t("nothingFound")}</div>}
        </div>
      )}
      <div className="lib-head">
        <span className="lib-key">LB</span>
        <div className={`lib-tabs${focus === "tabs" ? " is-active" : ""}`} ref={bar} role="tablist">
          <div className="lib-blob" ref={blob} />
          {tabs.map(({ id }, i) => (
            <div key={id} role="tab" aria-label={t(id)} aria-selected={i === tab} className={`lib-tab${focus === "tabs" && i === tab ? " is-focused" : ""}`} onClick={() => onTab(i)}>
              {ICONS[id]}
            </div>
          ))}
        </div>
        <span className="lib-key">RB</span>
      </div>
      <div className="lib-name"><span>{name}</span>
        <div className="lib-sort" role="button" aria-label={`${t("sort")}: ${t(sort)}`} onClick={onSort}><span className="lib-key">Y</span>{t(sort)}</div>
      </div>
    </div>
  );
}
