// Settings page.
//
// Uses: ../animation/Eye.tsx, ../animation/eye/signals.ts, ../animation/motion.tsx, ../components/Corner.tsx,
//   ../components/corner/places.tsx, ../controller/ControllerLab.tsx, ../core/i18n.ts, ../core/settings.ts,
//   ../core/unit.ts, ../core/words.ts, ../home/Home.tsx, ../input/hand.tsx, ./panes.tsx, ./rows.tsx,
//   ./settings/shared.tsx, ../steam/steam.ts, ../theme/art.ts, ../theme/auroraStyle.ts, ../theme/font.ts,
//   ../theme/icons.tsx, ../theme/labStyle.ts, ../theme/look.ts, ../theme/style.ts, ../theme/useFit.ts,
//   ../video/sounds.ts
// Used by: ../index.tsx

import { LOW } from "../core/unit";
import { useFit } from "../theme/useFit";
import { Focusable, GamepadButton, Navigation, type GamepadEvent } from "@decky/ui";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject } from "react";
import { auroraCss } from "../theme/auroraStyle";
import {
  landing,
  besideCorner,
  cornerButtons,
  cornerPlaces,
  Here,
  openUpdate,
  toggleMute,
  togglePercent,
  type CornerButton,
  type Going,
} from "../components/corner/places";
import { Corner } from "../components/Corner";
import { Eye } from "../animation/Eye";
import { lookAt, refuse } from "../animation/eye/signals";
import { fontCss } from "../theme/font";
import { Fallback, openHomeAt } from "../home/Home";
import { t, locale } from "../core/i18n";
import { icon } from "../theme/icons";
import { lookOf, lookVars, settingsLook } from "../theme/look";
import { dip, nudge, useMood } from "../animation/motion";
import { PANE_NAMES, PANES, type PaneName } from "./panes";
import { type Pane, type Shared } from "./settings/shared";
import { press as pressRow, RowView, turn, type Row } from "./rows";
import { change, save, useSettings } from "../core/settings";
import { AURORA } from "../theme/art";
import { useHand, useSigns } from "../input/hand";
import { sound as play } from "../video/sounds";
import { openNetworkSettings } from "../steam/steam";
import { barsCss, css } from "../theme/style";
import { Lab } from "../controller/ControllerLab";
import { labCss } from "../theme/labStyle";
import { w } from "../core/words";

const ICONS: Record<PaneName, string> = {
  appearance: "M3 5h18v11.500H3zM9 20h6M12 16.500V20",
  animation:
    "M12 3c.8 5.400 3.600 8.200 9 9c-5.400.8-8.200 3.600-9 9c-.8-5.400-3.600-8.200-9-9c5.400-.8 8.200-3.600 9-9z",
  companion: "M12 3.500a8.500 8.500 0 0 1 0 17M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7z",
  controller:
    "M7.500 7h9a4.500 4.500 0 0 1 4.400 3.700l.8 4.300a2.500 2.500 0 0 1-4.400 2L15.500 15h-7l-1.800 2a2.500 2.500 0 0 1-4.400-2l.8-4.300A4.500 4.500 0 0 1 7.500 7zM8 9.500v3M6.500 11h3M15.500 11h.01",
  trailers: "M3 5.500h18v13H3zM10 9.500l4.500 2.500-4.500 2.500z",
  audio: "M3.500 9.500v5h3.500l5 4v-13l-5 4zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",
  performance: "M5.200 18.500a9 9 0 1 1 13.600 0M12 13l4-4.500M12 13h.01M7 13.500h.01M8.500 9.500h.01",
  network: "M3 9.100a13.500 13.500 0 0 1 18 0M6 12.400a9 9 0 0 1 12 0M9 15.700a4.500 4.500 0 0 1 6 0M12 19h.01",
  storage: "M5.500 5h13l2 9v5h-17v-5zM3.500 14h17M16.500 16.500h.01",
  accessibility:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7.200h.01M8 10l4 .8l4-.8M12 10.800v2.700l-2 3.800M12 13.500l2 3.800",
  advanced: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5",
  about: "M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17zM12 11v5M12 8h.01",
};
const REST_MS = 110;
const clamp = (n: number, length: number) => Math.max(0, Math.min(n, length - 1));
const PREVIEWED: PaneName[] = ["appearance", "companion", "trailers", "accessibility"];
const last = { page: 0 };
const ABOUT = PANE_NAMES.indexOf("about");

function useSight(at: number, length: number) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = list.current,
      one = box?.querySelectorAll<HTMLElement>("[data-line]")[at];
    if (!box || !one) return;
    const top = Math.max(
        0,
        Math.min(one.offsetTop - (box.clientHeight - one.offsetHeight) / 2, box.scrollHeight - box.clientHeight),
      ),
      away = one.offsetTop - box.scrollTop;
    box.scrollTo({ top, behavior: away < -one.offsetHeight || away > box.clientHeight ? "instant" : "smooth" });
  }, [at, length]);
  return list;
}

function PaneView({
  name,
  shared,
  rows,
  hand,
  at,
  big,
  onBig,
  onPick,
}: {
  big: boolean;
  onBig?: (open: boolean) => void;
  name: PaneName;
  shared: Shared;
  rows: MutableRefObject<Row[]>;
  hand: MutableRefObject<Pane["steer"]>;
  at: number | null;
  onPick: (at: number) => void;
}) {
  const { art, rows: own, steer, hint }: Pane = PANES[name](shared);
  const found: Row[] = onBig
    ? [{ kind: "press", id: "preview", label: w("preview"), run: () => onBig(true) }, ...own]
    : own;
  rows.current = found;
  hand.current = steer;
  const kept = useRef(0);
  if (at !== null) kept.current = clamp(at, found.length);
  const list = useSight(kept.current, found.length),
    chosen = found[kept.current];
  return (
    <div className={`pane is-${name}`}>
      <div className={`pane-art${big ? " is-big" : ""}`}>
        {art}
        {big && (
          <div role="button" className="big-close" onClick={() => onBig!(false)}>
            {w("previewClose")}
          </div>
        )}
      </div>
      <div className="pane-rows" ref={list}>
        <div className="pane-lines" style={{ "--at": kept.current } as CSSProperties}>
          <div className={`set-pill${at === null ? " is-away" : ""}`} />
          {found.map((row, i) => (
            <div key={row.id} data-line="">
              <RowView row={row} focused={at !== null && i === kept.current} onPick={() => onPick(i)} />
            </div>
          ))}
        </div>
      </div>
      <p className="pane-note" key={at === null ? "" : chosen?.id}>
        {at === null ? hint && w(hint) : chosen?.note}
      </p>
    </div>
  );
}

function Screen() {
  const settings = useSettings(),
    root = useRef<HTMLDivElement>(null),
    rows = useRef<Row[]>([]),
    hand = useRef<Pane["steer"]>(undefined),
    mood = useMood(root);
  const low = useFit<boolean>(root, (_, high) => high <= LOW, false);
  const [focused, setFocused] = useState(true),
    [corner, setCorner] = useState<CornerButton | null>(null);
  const [zone, setZone] = useState<"side" | "rows" | "art">(landing.onUpdate ? "rows" : "side"),
    [side, setSide] = useState(landing.onUpdate ? ABOUT : last.page),
    [page, setPage] = useState(landing.onUpdate ? ABOUT : last.page),
    [row, setRow] = useState(0);
  const [opened] = useState(() => lookOf(settings)),
    [lab, setLab] = useState(false);
  const list = useSight(side, PANE_NAMES.length);
  const turned = useRef(0),
    name = PANE_NAMES[page],
    framed = low && PREVIEWED.includes(name);
  const was = useRef(framed);
  useLayoutEffect(() => {
    if (was.current === framed) return;
    was.current = framed;
    if (zone === "rows" && page === side) setRow((now) => Math.max(0, now + (framed ? 1 : -1)));
    if (zone === "art" && !framed && !hand.current) setZone("rows");
  }, [low]);

  useEffect(() => {
    last.page = side;
    if (side === page) return;
    const timer = setTimeout(() => {
      setPage(side);
      setRow(0);
    }, REST_MS);
    return () => clearTimeout(timer);
  }, [side]);
  useEffect(() => save, []);
  const [asking, setAsking] = useState(0),
    before = useRef(settings.input);
  useEffect(() => {
    if (settings.input === "stream" && before.current !== "stream") return setAsking(15);
    setAsking(0);
    before.current = settings.input;
  }, [settings.input]);
  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => (asking > 1 ? setAsking(asking - 1) : undo()), 1000);
    return () => clearTimeout(timer);
  }, [asking]);
  useEffect(() => {
    landing.onUpdate = false;
    landing.go = () => {
      setLab(false);
      setCorner(null);
      setSide(ABOUT);
      setPage(ABOUT);
      setZone("rows");
      setRow(0);
    };
    return () => {
      landing.go = undefined;
    };
  }, []);

  const go = (place: Going) => {
    if (place === "settings") return;
    play(place === "home" ? "out" : "into");
    if (place === "downloads") Navigation.Navigate("/library/downloads");
    else openHomeAt(place);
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
  const enter = () => {
    if (side !== page) {
      setPage(side);
      setRow(0);
    }
    play("into");
    setZone("rows");
  };
  const keep = () => {
      before.current = "stream";
      setAsking(0);
    },
    undo = () => {
      setAsking(0);
      change({ input: before.current });
    };
  const press = () => {
    if (asking) return keep();
    dip(root.current!);
    if (corner) {
      play("ok");
      return pressCorner(corner);
    }
    if (zone === "side") return enter();
    if (zone === "art") return play("ok");
    const chosen = rows.current[clamp(row, rows.current.length)];
    if (!chosen || chosen.off) {
      play("edge");
      return refuse();
    }
    play("ok");
    pressRow(chosen);
  };
  const back = () => {
    if (asking) {
      undo();
      return true;
    }
    play(corner || zone !== "side" ? "hide" : "out");
    if (corner) setCorner(null);
    else if (zone !== "side") setZone(zone === "art" ? "rows" : "side");
    else Navigation.NavigateBack();
    return true;
  };
  const leave = () => {
    if (lab) return;
    if (zone === "art" && framed) {
      back();
      return;
    }
    play("out");
    Navigation.NavigateBack();
  };
  const steer = (event: GamepadEvent) => {
    const key = event.detail.button;
    const down = key === GamepadButton.DIR_UP ? -1 : key === GamepadButton.DIR_DOWN ? 1 : 0,
      step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
    lookAt(step, down);
    const stuck = () => {
      nudge(root.current!, step, down);
      play("edge", step, down);
      refuse();
      return true;
    };
    const moved = (act: () => void) => {
      play("move", step, down);
      act();
      return true;
    };
    if (corner) {
      const top = cornerButtons(),
        below: CornerButton[] = cornerPlaces("settings").map(([one]) => one),
        line = below.includes(corner) ? below : top,
        next = besideCorner(top, corner, step, "settings");
      if (down > 0) return moved(() => setCorner(line === top && corner !== "eye" ? "home" : null));
      if (down < 0) return line === below ? moved(() => setCorner(top[top.length - 1])) : stuck();
      return next ? moved(() => setCorner(next)) : stuck();
    }
    if (zone === "side") {
      if (step > 0) {
        enter();
        return true;
      }
      if (step < 0) return stuck();
      if (down < 0 && !side) return moved(() => setCorner("eye"));
      return clamp(side + down, PANE_NAMES.length) === side ? stuck() : moved(() => setSide(side + down));
    }
    if (zone === "art") {
      if (down) return moved(() => (down > 0 || framed ? setZone("rows") : setCorner("settings")));
      if (!hand.current?.(step)) return stuck();
      play("move", step, 0);
      return true;
    }
    const all = rows.current,
      at = clamp(row, all.length);
    if (down) {
      if (down < 0 && !at)
        return moved(() => (hand.current && (!low || name === "animation") ? setZone("art") : setCorner("settings")));
      return clamp(at + down, all.length) === at ? stuck() : moved(() => setRow(at + down));
    }
    const now = performance.now(),
      held = now - turned.current < 260;
    turned.current = now;
    if (turn(all[at], step)) {
      play("move", step, 0);
      return true;
    }
    if (step < 0 && !held && all[at]?.kind !== "slider") return moved(() => setZone("side"));
    return stuck();
  };

  const here = focused && !corner;
  const shared: Shared = {
    opened,
    openLab: () => setLab(true),
    inArt: here && zone === "art",
    enterArt: () => {
      setCorner(null);
      setZone("art");
    },
  };
  const look = lookVars(settingsLook(settings)),
    sign = useSigns(),
    [a, b] = [sign("a"), sign("b")];
  useHand(root, {
    ways: "y",
    steer,
    back: leave,
    reach: (on) => {
      const to = on.closest(".side") ? "side" : "rows";
      if (lab || zone === "art" || (zone === to && !corner)) return false;
      setCorner(null);
      setZone(to);
      return true;
    },
  });
  return (
    <div
      ref={root}
      lang={locale}
      className={`aster-home is-settings${mood}`}
      data-theme={settings.theme}
      style={{ ...look, "--aurora": `url("${AURORA}")` } as CSSProperties}
    >
      <style>{fontCss}</style>
      <style>{css + barsCss() + auroraCss + labCss}</style>
      <div className="bg">
        <div className="aurora" />
        <div className="aurora-tint" />
        <div className="bg-grain" />
      </div>
      <Corner at={focused ? corner : null} onNetwork={openNetworkSettings} place="settings" onPlace={go} />
      <div
        role="button"
        aria-label={t("steamMenu")}
        className={`eye-button corner-button${focused && corner === "eye" ? " is-focused" : ""}`}
        onClick={() => pressCorner("eye")}
      >
        <Eye images={[]} colours={["#1a9fff"]} />
        {focused && corner === "eye" && <span className="btn-tip">{t("steamMenu")}</span>}
      </div>
      <div className="set-title">
        <i />
        <Here place="settings" />
        <h1>{lab ? "Controller Lab" : w("settingsOf")}</h1>
        {!lab && (
          <b className="set-here" key={side}>
            {w(PANE_NAMES[side])}
          </b>
        )}
      </div>
      {lab ? (
        <Lab onClose={() => setLab(false)} />
      ) : (
        <>
          <Focusable
            className="pad"
            aria-label={w("title")}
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
          >
            <nav className={`side${here && zone === "side" ? " is-active" : ""}`} ref={list} aria-label={w("toMenu")}>
              <div className="side-lines" style={{ "--at": side } as CSSProperties}>
                <div className="side-pill" />
                {PANE_NAMES.map((one, i) => (
                  <div
                    key={one}
                    data-line=""
                    role="tab"
                    aria-label={w(one)}
                    aria-selected={i === side}
                    className={`side-item${i === side ? " is-here" : ""}${here && zone === "side" && i === side ? " is-focused" : ""}`}
                    onClick={() => {
                      setCorner(null);
                      setSide(i);
                      setZone("side");
                    }}
                  >
                    {icon(<path d={ICONS[one]} />)}
                    <span>{w(one)}</span>
                  </div>
                ))}
              </div>
            </nav>
            <PaneView
              key={name}
              big={framed && here && zone === "art"}
              onBig={
                framed
                  ? (open) => {
                      setCorner(null);
                      setZone(open ? "art" : "rows");
                    }
                  : undefined
              }
              name={name}
              shared={shared}
              rows={rows}
              hand={hand}
              at={here && zone === "rows" ? row : null}
              onPick={(at) => {
                setCorner(null);
                setRow(at);
                setZone("rows");
              }}
            />
          </Focusable>
          <div className="set-keys">
            <span role="button" onClick={asking ? keep : press}>
              {a && <i>{a}</i>}
              {asking ? w("keep") : zone === "side" && !corner ? w("enter") : t("select")}
            </span>
            <span role="button" onClick={asking ? undo : leave}>
              {b && <i>{b}</i>}
              {asking ? w("undo") : t("back")}
            </span>
          </div>
        </>
      )}
      {asking > 0 && (
        <div className="keep" role="status">
          {w("keepStream")} <b>{asking}</b>
        </div>
      )}
      {settings.calm && <style>{".aster-home :is(.side-pill, .set-pill) { transition: none; }"}</style>}
    </div>
  );
}

export const AuroraSettings = () => (
  <Fallback original={<p style={{ padding: "8em 3em" }}>Aster: see the log in Decky.</p>}>
    <Screen />
  </Fallback>
);
