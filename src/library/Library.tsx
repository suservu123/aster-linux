// Library screen: tabs, cover grid, sort and caption.
//
// Uses: ../core/beat.ts, ../core/format.ts, ../core/front.ts, ../core/i18n.ts, ../core/words.ts, ../input/hand.tsx,
//   ./tabs.ts, ../steam/steam.ts, ../theme/icons.tsx
// Used by: ../home/controls/dpad.ts, ../home/controls/paging.ts, ../home/view/LibraryArea.tsx

import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { tendSoon } from "../core/beat";
import { isSeen } from "../core/front";
import { useSigns } from "../input/hand";
import { diskSize, lastPlayed, playedTime } from "../core/format";
import { locale, t } from "../core/i18n";
import { w } from "../core/words";
import { BOOKS, CLOUD, HEART, HOUSE, PAD, PLUS, STEAM } from "../theme/icons";
import { cardOf, taken, type Places, type Tab, type TabId, type Sort } from "./tabs";
import { STEAMS_LIST, type Game } from "../steam/steam";

const sortedBy = (game: Game, sort: Sort) =>
  sort === "size" && taken(game)
    ? ` · ${diskSize(taken(game), locale)}`
    : sort === "mostPlayed" && game.minutes > 0
      ? ` · ${playedTime(game.minutes, locale)}`
      : sort === "recent" && game.lastPlayed > 0 && game.lastPlayed * 1000 <= Date.now()
        ? ` · ${lastPlayed(game.lastPlayed, new Date(), locale)}`
        : "";

const ICONS: Record<TabId, ReactNode> = {
  installed: HOUSE,
  favorites: HEART,
  downloadable: CLOUD,
  steam: BOOKS,
  local: PAD,
};

const Grid = memo(function Grid({
  games,
  columns,
  at,
  offset,
  focused,
  cover,
  onPick,
}: {
  games: Game[];
  columns: number;
  at: number;
  offset: number;
  focused: boolean;
  cover: (game: Game) => ReactNode;
  onPick?: (at: number) => void;
}) {
  const row = Math.floor(at / columns),
    top = Math.max(0, row - 1);
  const from = Math.max(0, top - 1) * columns;
  return (
    <div
      className="lib-grid"
      role="list"
      aria-hidden={offset !== 0}
      style={{ transform: `translateX(${offset * 100}vw)` }}
    >
      <div
        className={`lib-rows ${STEAMS_LIST}`}
        style={{ transform: `translateY(calc(var(--aster-row) * (${-top} - ${row - top} * var(--aster-lone, 0))))` }}
      >
        {games.slice(from, (top + 5) * columns).map((game, i) => {
          const n = from + i;
          return (
            <div
              key={game.id}
              role="listitem"
              data-id={game.id >>> 0}
              aria-label={game.name}
              aria-current={n === at}
              data-at={n}
              className={`lib-card${focused && n === at ? " is-focused" : ""}`}
              style={{
                left: `calc(var(--aster-column) * ${n % columns})`,
                top: `calc(var(--aster-row) * ${Math.floor(n / columns)})`,
              }}
              onClick={() => onPick?.(n)}
            >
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

function Title({ name, beside, still }: { name: string; beside: string; still: boolean }) {
  const root = useRef<HTMLSpanElement>(null),
    letters = [...name],
    cut = letters.length > 28 ? letters.length - 14 : letters.length;
  useEffect(() => {
    if (still) return;
    const box = root.current!,
      text = box.firstElementChild!;
    let slide: Animation | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      clearTimeout(timer);
      slide?.cancel();
      box.classList.remove("is-sliding");
    };
    const go = () => {
      const far = box.scrollWidth - box.clientWidth;
      if (far < 2 || !isSeen(box.ownerDocument) || box.closest(".is-calm")) return;
      box.classList.add("is-sliding");
      const there = far * 22 + 400,
        whole = there + 1000 + 500,
        end = `translateX(${-far}px)`;
      slide = text.animate(
        [
          { transform: "none", easing: "ease-in-out" },
          { transform: end, offset: there / whole },
          { transform: end, offset: (there + 1000) / whole, easing: "ease-in-out" },
          { transform: "none" },
        ],
        whole,
      );
      slide.onfinish = () => box.classList.remove("is-sliding");
      tendSoon();
    };
    const watch = new (box.ownerDocument.defaultView as any).ResizeObserver(() => {
      stop();
      timer = setTimeout(go, 1200);
    });
    watch.observe(box);
    return () => {
      watch.disconnect();
      stop();
    };
  }, [name, beside, still]);
  return (
    <span ref={root} className="lib-title">
      <span>
        <span>{letters.slice(0, cut).join("")}</span>
        <span>{letters.slice(cut).join("")}</span>
      </span>
    </span>
  );
}

function Tip({ back, next, onEnd }: { back: string; next: string; onEnd: (told: boolean) => void }) {
  const root = useRef<HTMLSpanElement>(null),
    end = useRef(onEnd);
  end.current = onEnd;
  useLayoutEffect(() => {
    const name = root.current!.parentElement!.querySelector(".lib-title")!;
    if (name.scrollWidth - name.clientWidth > 1) end.current(false);
  });
  useEffect(() => {
    const timer = setTimeout(() => end.current(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <span ref={root} className="lib-tip">
      <span className="lib-key">{back}</span>
      <span className="lib-key">{next}</span>
      {w("turnPages")}
    </span>
  );
}

export function rowsSeen(grid: HTMLElement, columns: number): number {
  const lower = [...grid.querySelectorAll<HTMLElement>(".lib-card")].find((card) => Number(card.dataset.at) >= columns);
  const title = grid.closest(".library")!.querySelector(".lib-title")!;
  if (!lower) return 1;
  const pitch = lower.offsetTop / Math.floor(Number(lower.dataset.at) / columns),
    gap = pitch - lower.offsetHeight;
  return Math.max(
    1,
    Math.floor(
      (title.getBoundingClientRect().top - lower.closest(".lib-grid")!.getBoundingClientRect().top + gap) / pitch,
    ),
  );
}

export function Library({
  columns,
  tabs,
  tab,
  places,
  found,
  searching,
  focus,
  sort,
  cover,
  onTab,
  onPick,
  onSort,
  onClear,
  onAdd,
  onPlus,
  tip,
  onTip,
}: {
  tip: boolean;
  onTip: (told: boolean) => void;
  onClear: () => void;
  onAdd?: () => void;
  onPlus: boolean;
  columns: number;
  tabs: Tab[];
  tab: number;
  places: Places;
  found: Game[] | null;
  searching: boolean;
  focus: "tabs" | "grid" | null;
  cover: (game: Game) => ReactNode;
  onTab: (tab: number) => void;
  onPick: (at: number) => void;
  sort: Sort;
  onSort: () => void;
}) {
  const [near, setNear] = useState(-2),
    sign = useSigns();
  useEffect(() => {
    const timer = setTimeout(() => setNear(tab), 600);
    return () => clearTimeout(timer);
  }, [tab]);
  const placeOf = ({ id, games }: Tab) => cardOf(games, places[id]);
  const foundAt = cardOf(found ?? [], places.search);
  const shown = found ?? tabs[tab]?.games ?? [],
    at = found ? foundAt : tabs[tab] ? placeOf(tabs[tab]) : 0;
  const [last, setLast] = useState({ tab, places, focus, told: false });
  if (last.tab !== tab || last.places !== places || last.focus !== focus)
    setLast({ tab, places, focus, told: last.tab !== tab });
  useEffect(() => {
    if (!last.told) return;
    const timer = setTimeout(() => setLast((now) => ({ ...now, told: false })), 1400);
    return () => clearTimeout(timer);
  }, [last]);
  const adding = focus === "tabs" && onPlus,
    naming = !found && tabs[tab] && (focus === "tabs" || last.told);
  return (
    <div
      className={`library${searching ? " is-searching" : ""}${found ? " is-found" : ""}`}
      style={{ "--aster-columns": columns } as CSSProperties}
    >
      <span className="lib-jump" aria-hidden />
      <div className="lib-strip">
        {tabs.map(
          (one, i) =>
            (i === tab || Math.abs(i - near) <= 1) && (
              <Grid
                key={one.id}
                columns={columns}
                games={one.games}
                at={placeOf(one)}
                offset={i - tab}
                focused={focus === "grid" && i === tab && !found}
                cover={cover}
                onPick={i === tab ? onPick : undefined}
              />
            ),
        )}
      </div>
      {found && (
        <div className="lib-found">
          {found.length ? (
            <Grid
              columns={columns}
              games={found}
              at={foundAt}
              offset={0}
              focused={focus === "grid"}
              cover={cover}
              onPick={onPick}
            />
          ) : (
            <div className="lib-none">
              <span>{t("nothingFound")}</span>
              <div
                role="button"
                className={`btn${focus === "grid" ? " is-focused" : ""}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={onClear}
              >
                {w("clearSearch")}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="lib-head">
        {sign("l1") && (
          <span className="lib-key is-turn" role="button" aria-label={sign("l1")} onClick={() => onTab(tab - 1)}>
            {sign("l1")}
          </span>
        )}
        <div className={`lib-tabs${focus === "tabs" ? " is-active" : ""}`} role="tablist">
          <div
            className="lib-blob"
            style={{
              transform: `translateX(calc(var(--aster-r) * 3.4 * ${tab} + var(--aster-r) * .4 + var(--aster-between) * ${tab}))`,
            }}
          />
          {tabs.map(({ id }, i) => (
            <div
              key={id}
              role="tab"
              aria-label={t(id)}
              aria-selected={i === tab}
              className={`lib-tab${focus === "tabs" && !onPlus && i === tab ? " is-focused" : ""}`}
              onClick={() => onTab(i)}
            >
              {ICONS[id]}
            </div>
          ))}
          {onAdd && (
            <div
              role="button"
              aria-label={w("addGame")}
              className={`lib-tab lib-add${focus === "tabs" && onPlus ? " is-focused" : ""}`}
              onClick={onAdd}
            >
              {PLUS}
            </div>
          )}
        </div>
        {sign("r1") && (
          <span className="lib-key is-turn" role="button" aria-label={sign("r1")} onClick={() => onTab(tab + 1)}>
            {sign("r1")}
          </span>
        )}
      </div>
      <div className="lib-name">
        <Title
          name={adding ? w("addGame") : naming ? t(tabs[tab].id) : (shown[at]?.name ?? "")}
          beside={sort + at}
          still={focus === null}
        />
        {shown.length > 0 && !adding && (
          <small className="lib-count">
            {naming ? shown.length : `${at + 1}/${shown.length}${sortedBy(shown[at], sort)}`}
          </small>
        )}
        {tip && focus === "grid" && sign("r2") && <Tip back={sign("l2")} next={sign("r2")} onEnd={onTip} />}
        <div className="lib-sort" role="button" aria-label={`${t("sort")}: ${t(sort)}`} onClick={onSort}>
          {sign("y") && <span className="lib-key">{sign("y")}</span>}
          {t("sort")}: {t(sort)}
        </div>
      </div>
    </div>
  );
}
