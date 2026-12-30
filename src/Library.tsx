// Aster's Library (src/views/Library.tsx): tabs over a grid of covers, inside the Home's one focus target.
import { memo, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useSigns } from "./hand";
import { t } from "./i18n";
import { w } from "./words";
import { BOOKS, CLOUD, HEART, HOUSE, PAD, PLUS, STEAM } from "./icons";
import { cardOf, type Places, type Tab, type TabId, type Sort } from "./tabs";
import { STEAMS_LIST, type Game } from "./steam";

const ICONS: Record<TabId, ReactNode> = { installed: HOUSE, favorites: HEART, downloadable: CLOUD, steam: BOOKS, local: PAD };

const Grid = memo(function Grid({ games, columns, at, offset, focused, cover, onPick }: {
  games: Game[]; columns: number; at: number; /** In screens from the chosen tab. */ offset: number; focused: boolean; cover: (game: Game) => ReactNode; onPick?: (at: number) => void;
}) {
  const row = Math.floor(at / columns), top = Math.max(0, row - 1);
  // Only the rows on the screen and one around them exist: a library may hold thousands.
  const from = Math.max(0, top - 1) * columns;
  return (
    <div className="lib-grid" role="list" aria-hidden={offset !== 0} style={{ transform: `translateX(${offset * 100}vw)` }}>
      <div className={`lib-rows ${STEAMS_LIST}`} style={{ transform: `translateY(calc(var(--aster-row) * ${-top}))` }}>
        {games.slice(from, (top + 5) * columns).map((game, i) => {
          const n = from + i;
          return (
            <div key={game.id} role="listitem" data-id={game.id >>> 0} aria-label={game.name} aria-current={n === at} data-at={n}
              className={`lib-card${focused && n === at ? " is-focused" : ""}`}
              style={{ left: `calc(var(--aster-column) * ${n % columns})`, top: `calc(var(--aster-row) * ${Math.floor(n / columns)})` }}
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

export function Library({ columns, tabs, tab, places, found, searching, focus, sort, cover, onTab, onPick, onSort, onAdd, onPlus }: {
  /** Opens the list of programs, where Steam has one. */ onAdd?: () => void; /** The button for it is the chosen one, not a tab. */ onPlus: boolean;
  columns: number; tabs: Tab[]; tab: number; places: Places; /** What a search shows over the tabs: nothing yet without a word. */ found: Game[] | null; searching: boolean; focus: "tabs" | "grid" | null; cover: (game: Game) => ReactNode; onTab: (tab: number) => void; onPick: (at: number) => void; sort: Sort; onSort: () => void;
}) {
  // The neighbours' covers load once the slide is over: decoding dozens of them during it costs frames.
  const [near, setNear] = useState(-2), sign = useSigns();
  useEffect(() => {
    const timer = setTimeout(() => setNear(tab), 600);
    return () => clearTimeout(timer);
  }, [tab]);
  const placeOf = ({ id, games }: Tab) => cardOf(games, places[id]);
  const foundAt = cardOf(found ?? [], places.search);
  const name = found ? found[foundAt]?.name : tabs[tab]?.games[placeOf(tabs[tab])]?.name;
  return (
    <div className={`library${searching ? " is-searching" : ""}${found ? " is-found" : ""}`} style={{ "--aster-columns": columns } as CSSProperties}>
      {/* The tabs lie side by side; the neighbours are there already, so a change only slides. */}
      <div className="lib-strip">
        {tabs.map((one, i) => (i === tab || Math.abs(i - near) <= 1) && (
          <Grid key={one.id} columns={columns} games={one.games} at={placeOf(one)} offset={i - tab} focused={focus === "grid" && i === tab && !found} cover={cover} onPick={i === tab ? onPick : undefined} />
        ))}
      </div>
      {found && (
        <div className="lib-found">
          {found.length ? <Grid columns={columns} games={found} at={foundAt} offset={0} focused={focus === "grid"} cover={cover} onPick={onPick} /> : <div className="lib-none">{t("nothingFound")}</div>}
        </div>
      )}
      <div className="lib-head">
        {sign("l1") && <span className="lib-key is-turn" role="button" aria-label={sign("l1")} onClick={() => onTab(tab - 1)}>{sign("l1")}</span>}
        <div className={`lib-tabs${focus === "tabs" ? " is-active" : ""}`} role="tablist">
          {/* One light slides from tab to tab. */}<div className="lib-blob" style={{ transform: `translateX(calc(var(--aster-r) * 3.4 * ${tab} + var(--aster-r) * .4 + var(--aster-between) * ${tab}))` }} />
          {tabs.map(({ id }, i) => (
            <div key={id} role="tab" aria-label={t(id)} aria-selected={i === tab} className={`lib-tab${focus === "tabs" && !onPlus && i === tab ? " is-focused" : ""}`} onClick={() => onTab(i)}>
              {ICONS[id]}
            </div>
          ))}
          {onAdd && <div role="button" aria-label={w("addGame")} className={`lib-tab lib-add${focus === "tabs" && onPlus ? " is-focused" : ""}`} onClick={onAdd}>{PLUS}</div>}
        </div>
        {sign("r1") && <span className="lib-key is-turn" role="button" aria-label={sign("r1")} onClick={() => onTab(tab + 1)}>{sign("r1")}</span>}
      </div>
      <div className="lib-name"><span>{name}</span>
        <div className="lib-sort" role="button" aria-label={`${t("sort")}: ${t(sort)}`} onClick={onSort}>{sign("y") && <span className="lib-key">{sign("y")}</span>}{t("sort")}: {t(sort)}</div>
      </div>
    </div>
  );
}
