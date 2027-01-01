// Downloads page.
//
// Uses: ../animation/Eye.tsx, ../animation/eye/signals.ts, ../animation/launch/Launch.tsx,
//   ../animation/mascots/TeaParty.tsx, ../animation/motion.tsx, ../components/Corner.tsx,
//   ../components/corner/places.tsx, ../core/format.ts, ../core/i18n.ts, ../core/settings.ts, ../home/Home.tsx,
//   ../home/hooks/useColours.ts, ../home/hooks/useScenes.ts, ../home/parts/shelf.tsx, ../input/hand.tsx,
//   ./GamePage.tsx, ../steam/downloads.ts, ../steam/steam.ts, ../steam/transfers.ts, ../theme/font.ts,
//   ../theme/icons.tsx, ../theme/style.ts, ../theme/useFit.ts, ../video/sounds.ts
// Used by: ../index.tsx

import { TeaParty } from "../animation/mascots/TeaParty";
import { twoWays, type Ask } from "./GamePage";
import { useFit } from "../theme/useFit";
import { Focusable, GamepadButton, Navigation, type GamepadEvent } from "@decky/ui";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  besideCorner,
  cornerButtons,
  openSettings,
  cornerPlaces,
  Here,
  openUpdate,
  toggleMute,
  togglePercent,
  type CornerButton,
  type Going,
} from "../components/corner/places";
import { Corner } from "../components/Corner";
import { canWatch, downloadNow, launchWhenDone, stopDownload, toggleDownload, watchSteam } from "../steam/downloads";
import { cheer, lookAt, refuse, sulk } from "../animation/eye/signals";
import { Eye } from "../animation/Eye";
import { fontCss } from "../theme/font";
import { diskSize, playedTime, speedOf } from "../core/format";
import { coverOf } from "../home/parts/shelf";
import { Fallback, openHomeAt } from "../home/Home";
import { useColours } from "../home/hooks/useColours";
import { useScenes } from "../home/hooks/useScenes";
import { locale, phase, t } from "../core/i18n";
import { icon, PAUSE, PLAY, SQUARE, TRAY } from "../theme/icons";
import { dip, fly, nudge, Presence, takeOff, useMood } from "../animation/motion";
import { useSettings } from "../core/settings";
import { HandKeys, useHand, dropPill, pillAt, takePill } from "../input/hand";
import { sound as play } from "../video/sounds";
import { gameById, openNetworkSettings, readShelf, type Game } from "../steam/steam";
import { launch } from "../animation/launch/Launch";
import { barsCss, css } from "../theme/style";
import { transfersOf, type Transfer, type Transfers } from "../steam/transfers";

const PATIENCE_MS = 1500;
const BOLT = icon(<path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z" fill="currentColor" strokeLinejoin="round" />);
const OPTIONS = icon(<path d="M5 7h14M5 12h14M5 17h14" />);
const TICK = icon(<path d="M5 12.500l4.500 4.500L19 7.500" strokeWidth="2.600" />);
const clamp = (n: number, length: number) => Math.max(0, Math.min(n, length - 1));

interface Item {
  label: string;
  said?: boolean;
  icon?: ReactNode;
  run: () => void;
  main?: boolean;
  /** The menu stays open for a second press. */
  stays?: boolean;
}
type Card = { game: Game; load?: Transfer };

const halt = (load: Transfer, game: Game) => {
  sulk();
  stopDownload(load, game.installed);
};

const sizes = ({ done, total }: Transfer) =>
  total > 0 ? `${diskSize(done, locale)} / ${diskSize(total, locale)}` : "";
const timeLeft = ({ seconds }: Transfer) =>
  seconds > 0 ? `${playedTime(Math.max(1, Math.round(seconds / 60)), locale)} ${t("left")}` : "";
const goalOf = (line: HTMLElement, card: HTMLElement) =>
  Math.max(0, Math.min(card.offsetLeft - line.clientWidth * 0.3, line.scrollWidth - line.clientWidth));
const stateOf = (load: Transfer) =>
  load.error
    ? t("failed")
    : load.scheduled
      ? t("scheduled")
      : load.phases.length
        ? load.phases.map(phase).join(" · ")
        : t(load.status);

function menuFor({ game, load }: Card, openGame: (game: Game) => void, ask: Ask): Item[] {
  return [
    ...(load ? [{ label: t("downloadNow"), run: () => downloadNow(load, load.scheduled) }] : []),
    ...(load?.status === "paused"
      ? []
      : load
        ? [{ label: t("launchWhenDone"), run: () => launchWhenDone(load, !load.launches) }]
        : []),
    ...(game.installed ? [{ label: t("play"), run: () => launch(game) }] : []),
    { label: t("showGame"), run: () => openGame(game) },
    ...(load
      ? [
          ask.on === `menu${load.id}`
            ? { label: t("again"), run: () => (ask.set(), halt(load, game)) }
            : { label: t("stop"), stays: true, run: () => ask.set(`menu${load.id}`) },
        ]
      : []),
  ];
}

function Screen({ transfers }: { transfers: Transfers }) {
  const root = useRef<HTMLDivElement>(null);
  useFit(root, () => 0, 0);
  const cards = useMemo(
    () =>
      [...transfers.waiting, ...transfers.finished].flatMap((one): Card[] => {
        const game = gameById(one.id);
        return game ? [{ game, load: "status" in one ? one : undefined }] : [];
      }),
    [transfers],
  );
  const active = transfers.active && gameById(transfers.active.id);
  const main: Card | undefined = active ? { game: active, load: transfers.active } : cards[0];
  const rest = active ? cards : cards.slice(1);
  const { game, load } = main ?? {};
  const shown = useMemo(() => game ?? readShelf()[0], [game?.id, game?.installed]);
  const scenes = useScenes(shown),
    scene = scenes[scenes.length - 1];
  const colours = useColours(shown, root);

  const [focused, setFocused] = useState(true);
  const [corner, setCorner] = useState<CornerButton | null>(null);
  const [zone, setZone] = useState<"actions" | "cards" | "menu">("actions");
  const [button, setButton] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [option, setOption] = useState(0);
  const at = clamp(
    rest.findIndex(({ game }) => game.id === picked),
    rest.length,
  );
  const place = zone !== "actions" && !rest.length ? "actions" : zone;

  const openGame = ({ id }: Game) => {
    takeOff(root.current!, ".dl-logo");
    openHomeAt("page", id);
  };
  const [asked, setAsked] = useState<string>();
  const ask: Ask = { on: asked, set: setAsked };
  // Moving off takes the question back.
  useEffect(() => setAsked(undefined), [zone, picked, game?.id]);
  const actions: Item[] = !game
    ? [{ label: t("library"), run: () => openHomeAt("library"), main: true }]
    : load
      ? [
          load.status === "running"
            ? { label: t("pause"), icon: PAUSE, run: () => toggleDownload(load), main: true }
            : {
                label: t(load.error ? "retry" : load.status === "paused" ? "resume" : "downloadNow"),
                icon: PLAY,
                run: () => (load.status === "paused" ? toggleDownload(load) : downloadNow(load, load.scheduled)),
                main: true,
              },
          ...twoWays(ask, `stop${load.id}`, { label: t("stop"), icon: SQUARE }, () => halt(load, game)).map((one) => ({
            ...one,
            said: true,
          })),
          {
            label: t("launchWhenDone"),
            icon: load.launches ? TICK : BOLT,
            run: () => launchWhenDone(load, !load.launches),
          },
          { label: t("showGame"), icon: OPTIONS, run: () => openGame(game) },
        ]
      : [
          ...(game.installed ? [{ label: t("play"), icon: PLAY, run: () => launch(game), main: true }] : []),
          { label: t("showGame"), icon: OPTIONS, run: () => openGame(game), main: !game.installed },
        ];
  const menu = rest[at] ? menuFor(rest[at], openGame, ask) : [];
  const buttonAt = clamp(button, actions.length),
    optionAt = clamp(option, menu.length);

  useLayoutEffect(() => fly(root.current!, ".dl-logo"), [scene?.logo]);
  const row = useRef<HTMLDivElement>(null),
    mood = useMood(root);
  useEffect(() => {
    const card = row.current?.children[at] as HTMLElement | undefined;
    if (!card) return;
    const line = row.current!,
      left = goalOf(line, card),
      away = card.offsetLeft - line.scrollLeft;
    line.scrollTo({ left, behavior: away < 0 || away + card.offsetWidth > line.clientWidth ? "instant" : "smooth" });
  }, [at, place]);
  const last = useRef(transfers.active);
  useEffect(() => {
    if (last.current && last.current.percent > 98 && last.current.id !== transfers.active?.id) cheer();
    last.current = transfers.active;
  }, [transfers.active?.id, transfers.active?.percent]);

  const go = (going: Going) => {
    if (going === "downloads") return;
    play(going === "home" ? "out" : "into");
    if (going === "settings") return openSettings();
    openHomeAt(going);
  };
  const pressCorner = (which: CornerButton) =>
    which === "eye"
      ? Navigation.OpenMainMenu()
      : which === "wifi"
        ? openNetworkSettings()
        : which === "battery"
          ? togglePercent()
          : which === "sound"
            ? toggleMute()
            : which === "update"
              ? openUpdate()
              : go(which);
  const press = () => {
    dip(root.current!);
    play("ok");
    const pill = pillAt(root.current);
    if (pill) return pill.click();
    if (corner) return pressCorner(corner);
    if (place === "actions") return actions[buttonAt].run();
    if (place === "cards") {
      setOption(0);
      return setZone("menu");
    }
    if (!menu[optionAt]?.stays) setZone("cards");
    menu[optionAt]?.run();
  };
  const back = () => {
    dropPill(root.current);
    play(corner || place === "menu" ? "hide" : "out");
    if (corner) setCorner(null);
    else if (place === "menu") setZone("cards");
    else {
      takeOff(root.current!, ".dl-logo");
      Navigation.NavigateBack();
    }
    return true;
  };
  const steer = (event: GamepadEvent) => {
    const key = event.detail.button;
    const down = key === GamepadButton.DIR_UP ? -1 : key === GamepadButton.DIR_DOWN ? 1 : 0;
    const step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
    if (pillAt(root.current)) {
      if (down < 0 || step < 0) dropPill(root.current);
      return true;
    }
    lookAt(step, down);
    const stuck = () => {
      // Below the last thing on screen is the Back pill, when the pointer or the keys have it showing.
      if (down > 0) takePill(root.current);
      nudge(root.current!, step, down);
      play("edge", step, down);
      refuse();
      return true;
    };
    const moved = (change: () => void) => {
      play("move", step, down);
      change();
      return true;
    };
    if (corner) {
      const top = cornerButtons(),
        below: CornerButton[] = cornerPlaces("downloads").map(([one]) => one),
        line = below.includes(corner) ? below : top;
      const next = besideCorner(top, corner, step, "downloads");
      if (down > 0) return moved(() => setCorner(line === top && corner !== "eye" ? "home" : null));
      if (down < 0) return line === below ? moved(() => setCorner(top[top.length - 1])) : stuck();
      return next ? moved(() => setCorner(next)) : stuck();
    }
    if (place === "menu")
      return down && clamp(optionAt + down, menu.length) !== optionAt
        ? moved(() => setOption(optionAt + down))
        : stuck();
    if (down < 0) return moved(() => (place === "cards" ? setZone("actions") : setCorner("eye")));
    if (down > 0) return place === "actions" && rest.length ? moved(() => setZone("cards")) : stuck();
    const [now, length, move] =
      place === "cards"
        ? ([at, rest.length, (to: number) => setPicked(rest[to].game.id)] as const)
        : ([buttonAt, actions.length, setButton] as const);
    return clamp(now + step, length) === now ? stuck() : moved(() => move(now + step));
  };

  const here = focused && !corner;
  const menuLeft = () => {
    const card = row.current?.children[at] as HTMLElement | undefined;
    return (
      card &&
      Math.max(0, Math.min(card.offsetLeft - goalOf(row.current!, card), row.current!.clientWidth - card.offsetWidth))
    );
  };
  const byHand = useHand(root, { ways: "xy", steer, back });
  return (
    <div ref={root} lang={locale} className={`aster-home is-downloads${mood}${place === "menu" ? " is-menu" : ""}`}>
      <style>{fontCss}</style>
      <style>{css + barsCss()}</style>
      <TeaParty id={game?.id} on={load?.status === "running"} beside={!!rest.length} />
      <div className="bg">
        {scenes.map(({ serial, hero, ready }) => (
          <div key={serial} className={`bg-layer${ready ? " is-ready" : ""}`}>
            {hero && <div className="bg-image" style={{ backgroundImage: `url("${hero}")` }} />}
          </div>
        ))}
        <div className="dl-shade" />
        <div className="bg-grain" />
      </div>
      <Corner at={focused ? corner : null} onNetwork={openNetworkSettings} place="downloads" onPlace={go} />
      <div
        role="button"
        aria-label={t("steamMenu")}
        className={`eye-button corner-button${focused && corner === "eye" ? " is-focused" : ""}`}
        onClick={() => pressCorner("eye")}
      >
        <Eye load={load} images={game?.covers ?? []} colours={colours} />
        {focused && corner === "eye" && <span className="btn-tip">{t("steamMenu")}</span>}
      </div>
      <div className="dl-head">
        <i />
        <Here place="downloads" />
        <h1>{t("downloads")}</h1>
      </div>
      <Focusable
        className="pad"
        aria-label={t("downloads")}
        noFocusRing
        preferredFocus
        {...{ autoFocus: true, focusable: true }}
        onGamepadFocus={() => setFocused(true)}
        onGamepadBlur={() => setFocused(false)}
        onGamepadDirection={steer}
        onOKButton={press}
        onOKActionDescription={t("select")}
        onCancelButton={back}
        onCancelActionDescription={t("back")}
        onSecondaryButton={
          load
            ? () => {
                cheer();
                toggleDownload(load);
              }
            : undefined
        }
        onSecondaryActionDescription={load && t(load.status === "running" ? "pause" : "resume")}
      >
        <div className="dl-main">
          {game && (
            <div className="dl-cover" key={game.id}>
              <div className="cover-frame">
                {coverOf(game)}
                <div className="cover-gloss" />
              </div>
            </div>
          )}
          <div className="dl-column">
            {game ? (
              scene?.game.id === game.id && scene?.logo ? (
                <img className="dl-logo" src={scene.logo} alt={game.name} />
              ) : (
                <h1 className={`dl-name${game.name.length > 44 ? " is-long" : ""}`}>{game.name}</h1>
              )
            ) : (
              <h1 className="dl-name">{t("nothingLoads")}</h1>
            )}
            {!game && <p className="dl-note">{t("nothingLoadsNote")}</p>}
            {load && (
              <>
                <div className="dl-line">
                  <span className={`dl-state${load.error ? " is-failed" : ""}`}>
                    {load.status === "running" && !load.error && <i />}
                    {stateOf(load)}
                    {load.kind && ` · ${t(load.kind)}`}
                  </span>
                  <b className="dl-percent">
                    {Math.floor(load.percent)}
                    <small>%</small>
                  </b>
                </div>
                <div
                  key={`bar${load.id}`}
                  className={`dl-bar${load.status === "running" ? "" : " is-held"}`}
                  role="progressbar"
                  aria-valuenow={Math.floor(load.percent)}
                >
                  <div style={{ transform: `translateX(${load.percent - 100}%)` }} />
                </div>
                <div className="dl-stats">
                  {load.error && (
                    <span className="is-failed">{load.error.startsWith("#") ? t("failedNote") : load.error}</span>
                  )}
                  {[
                    [sizes(load), ""],
                    [load.speed > 0 && speedOf(load.speed, locale), TRAY],
                    [load.disk > 0 && `${t("disk")} ${speedOf(load.disk, locale)}`, ""],
                    [timeLeft(load), ""],
                  ].map(
                    ([text, sign], i) =>
                      text && (
                        <span key={i}>
                          {sign}
                          {text}
                        </span>
                      ),
                  )}
                </div>
              </>
            )}
            {game && !load && (
              <div className="dl-line">
                <span className="dl-state is-done">
                  {TICK}
                  {t("downloaded")}
                </span>
              </div>
            )}
            <div className="dl-actions" role="toolbar">
              {actions.map((item, i) => (
                <div
                  key={item.main ? "main" : item.label}
                  role="button"
                  aria-label={item.label}
                  onClick={() => {
                    setButton(i);
                    setZone("actions");
                    item.run();
                  }}
                  className={`btn ${item.main ? "btn-play dl-go" : item.said ? "dl-said" : "btn-round"}${here && place === "actions" && i === buttonAt ? " is-focused" : ""}`}
                >
                  {item.icon}
                  {item.main || item.said
                    ? item.label
                    : here && place === "actions" && i === buttonAt && <span className="btn-tip">{item.label}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
        {rest.length > 0 && (
          <div className="dl-next">
            <div className="dl-title">
              {t(rest[0].load ? "upNext" : "downloaded")}
              <span>{rest.length}</span>
            </div>
            <div className="dl-row" ref={row} role="list">
              {rest.map((card, i) => (
                <div
                  key={card.game.id}
                  role="listitem"
                  aria-label={card.game.name}
                  className={`dl-card${here && place !== "actions" && i === at ? " is-focused" : ""}${card.load ? "" : " is-done"}`}
                  onClick={() => {
                    setPicked(card.game.id);
                    setOption(0);
                    setZone("menu");
                  }}
                >
                  <div className="cover-frame">
                    {coverOf(card.game)}
                    {!card.load && <em className="dl-tick">{TICK}</em>}
                  </div>
                  <div className="dl-about">
                    <b>{card.game.name}</b>
                    <span className={card.load?.error ? "is-failed" : ""}>
                      {card.load
                        ? [stateOf(card.load), card.load.total > 0 && diskSize(card.load.total, locale)]
                            .filter(Boolean)
                            .join(" · ")
                        : t("downloaded")}
                    </span>
                    {!!card.load?.percent && (
                      <em>
                        <i style={{ transform: `scaleX(${card.load.percent / 100})` }} />
                      </em>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <Presence>
          {place === "menu" && (
            <div className="options" role="menu" style={{ left: menuLeft() }}>
              <div className="options-title">{rest[at].game.name}</div>
              {menu.map((item, i) => (
                <div
                  key={item.label}
                  role="menuitem"
                  className={`option${i === optionAt ? " is-focused" : ""}`}
                  onClick={() => {
                    setZone("cards");
                    item.run();
                  }}
                >
                  {item.label}
                  {item.label === t("launchWhenDone") && rest[at].load?.launches && " ✓"}
                </div>
              ))}
            </div>
          )}
        </Presence>
      </Focusable>
      {byHand && <HandKeys keys={[{ label: t("back"), run: back }]} />}
    </div>
  );
}

function Switch({ original }: { original: ReactNode }) {
  const { enabled, downloads } = useSettings();
  const [transfers, setTransfers] = useState<Transfers>();
  const [silent, setSilent] = useState(!canWatch());
  const on = enabled && downloads;
  useEffect(() => {
    if (!on || silent) return;
    let known = false;
    const timer = setTimeout(() => !known && setSilent(true), PATIENCE_MS);
    const stop = watchSteam(
      (overview, items) => (overview ? transfersOf(overview, items) : null),
      (now) => {
        if (!now) return;
        known = true;
        setTransfers(now);
      },
    );
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [on, silent]);
  if (!on || silent) return original;
  return transfers ? (
    <Screen transfers={transfers} />
  ) : (
    <div className="aster-home">
      <style>{css + barsCss()}</style>
    </div>
  );
}

export const Downloads = ({ original }: { original: ReactNode }) => (
  <Fallback original={original}>
    <Switch original={original} />
  </Fallback>
);
