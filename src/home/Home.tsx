// MAIN SCREEN. Connects the parts of the Home; each part is in its own file.
// First priority: the player can always move and go back. If Aster crashes, Fallback shows Steam's Home.
// Flow: hooks/ (what is selected) -> controls/ (what a press does) -> view/ (draws it).
//
// Uses: ../animation/Waking.tsx, ../animation/eye/signals.ts, ../animation/launch/Launch.tsx,
//   ../components/GameSigns.tsx, ../core/i18n.ts, ../core/settings.ts, ./Fallback.tsx, ./controls/actions.ts,
//   ./controls/buttons.ts, ./controls/dpad.ts, ./controls/list.ts, ./controls/paging.ts, ./hooks/useControlEffects.ts,
//   ./hooks/useEyeMood.ts, ./hooks/useHomeState.ts, ./hooks/useShelf.ts, ./memory.ts, ./view/Backdrop.tsx,
//   ./view/LibraryArea.tsx, ./view/Overlays.tsx, ./view/Shelf.tsx, ./view/TopBar.tsx, ../input/hand.tsx,
//   ../pages/GamePage.tsx, ../steam/live.ts, ../steam/steamMenu.tsx, ../theme/font.ts, ../theme/style.ts
// Used by: ../index.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx, ../pages/settings/Animation.tsx,
//   ../pages/settings/System.tsx

import { Focusable } from "@decky/ui";
import { type ReactNode, useEffect, useState } from "react";

import { fontCss } from "../theme/font";
import { cheer } from "../animation/eye/signals";

import { t, locale } from "../core/i18n";
import { openGameMenu } from "../steam/steamMenu";
import { needsUpdate } from "../steam/live";
import { updateNow } from "../pages/GamePage";

import { isLaunching } from "../animation/launch/Launch";
import { useSettings } from "../core/settings";

import { skipWaking, Waking } from "../animation/Waking";
import { HandKeys, useHand, dropPill } from "../input/hand";

import { barsCss, css } from "../theme/style";

import { useShelf } from "./hooks/useShelf";

import { useHomeState, type HomeProps, type HomeState } from "./hooks/useHomeState.ts";
import { useEyeMood } from "./hooks/useEyeMood.ts";
import { useControlEffects } from "./hooks/useControlEffects.ts";
import { makeActions } from "./controls/actions.ts";
import { useCloud } from "../components/GameSigns";
import { buildActions } from "./controls/list.ts";
import { makeButtons } from "./controls/buttons.ts";
import { makeDpad } from "./controls/dpad.ts";
import { makePaging } from "./controls/paging.ts";
import { Backdrop } from "./view/Backdrop.tsx";
import { TopBar } from "./view/TopBar.tsx";
import { Shelf } from "./view/Shelf.tsx";
import { LibraryArea } from "./view/LibraryArea.tsx";
import { Overlays } from "./view/Overlays.tsx";
import { Fallback } from "./Fallback.tsx";
export { Fallback };
export { openHomeAt } from "./memory.ts";

function AsterHome(props: HomeProps) {
  const h: HomeState = useHomeState(props, () => back());
  const a = makeActions(h);
  const cloud = useCloud(h.page && h.game?.installed && !h.game.shortcut ? h.game.id : undefined);
  const [asked, setAsked] = useState<string>();
  // Leaving the page, or choosing another game, takes the question back.
  useEffect(() => setAsked(undefined), [h.page, h.game?.id]);
  const actions = buildActions(h, a, cloud, { on: asked, set: setAsked });
  useEyeMood(h, actions);
  const view = { ...h, actions };
  const paging = makePaging(view, a);
  const c = { ...makeButtons(view, a), ...makeDpad(view, a, paging.jump), ...paging };
  const { press, back, onDirection, onButton } = c;
  useControlEffects(view, a, c);
  const {
    adding,
    browsing,
    corner,
    live,
    lively,
    page,
    playable,
    root,
    search,
    seen,
    setCorner,
    setFocused,
    setWaking,
    setWifi,
    typing,
    verdictOfSearch,
    waking,
    wifi,
    zone,
  } = h;
  const { look, openTonight, resort, start } = a;
  const byHand = useHand(root, {
    ways:
      adding !== null
        ? "xy"
        : wifi !== null || zone === "library" || zone === "tabs"
          ? "y"
          : zone === "shelf"
            ? "x"
            : "xy",
    steer: waking ? skipWaking : onDirection,
    back: waking ? skipWaking : back,
    menu: (on) => {
      if (waking || isLaunching()) return false;
      const id = on?.closest("[data-id]")?.getAttribute("data-id");
      // A right click beside every game stays Back; on a game's own page the whole page is that game.
      if (on && !id && !page) return false;
      const app = id ? (window as any).appStore?.GetAppOverviewByAppID?.(Number(id)) : seen?.app;
      if (!app) return false;
      if (openGameMenu(app, root.current!)) return true;
      if (!page) return false;
      actions[actions.length - 1]?.run();
      return true;
    },
    reach: () => {
      if (!corner || wifi !== null) return false;
      setCorner(null);
      return true;
    },
    beside: (on) => {
      if (waking || adding !== null || on.closest(".options, .search-bar, .hand-keys")) return false;
      if (wifi !== null) {
        if (on.closest(".corner")) return false;
        setWifi(null);
        return true;
      }
      if (zone === "options") return back();
      if (!browsing || search === null || on.closest(".corner, .eye-button")) return false;
      if (on.closest(search.trim() ? ".lib-card, .lib-sort, .btn" : "[role=button], [role=tab], .lib-card, .lib-sort"))
        return false;
      look(null);
      return true;
    },
  });
  return (
    <div
      ref={root}
      onPointerDown={waking ? skipWaking : undefined}
      lang={locale}
      className={`aster-home${lively}${page ? " is-page" : ""}${browsing ? " is-library" : ""}${zone === "trophies" || zone === "tonight" ? " is-covered" : ""}${verdictOfSearch}`}
    >
      <style>{fontCss}</style>
      <style>{css + barsCss()}</style>
      <Backdrop h={view} a={a} c={c} />
      <TopBar h={view} a={a} c={c} />
      <Focusable
        className="pad"
        aria-label={seen?.name ?? t("library")}
        noFocusRing
        preferredFocus
        {...{ autoFocus: true, focusable: true }}
        onGamepadFocus={() => setFocused(true)}
        onGamepadBlur={() => setFocused(false)}
        onGamepadDirection={onDirection}
        onOKButton={press}
        onButtonDown={onButton}
        onOKActionDescription={page ? t("select") : t("open")}
        onCancelButton={() => {
          dropPill(root.current);
          return back();
        }}
        onCancelActionDescription={zone === "shelf" ? undefined : t("back")}
        onOptionsButton={browsing ? resort : zone === "shelf" ? openTonight : undefined}
        onOptionsActionDescription={browsing ? t("sort") : zone === "shelf" ? t("tonight") : undefined}
        onMenuButton={seen ? () => void (isLaunching() || openGameMenu(seen.app, root.current!)) : undefined}
        onMenuActionDescription={seen && t("options")}
        onSecondaryButton={
          playable && !typing && zone !== "tonight"
            ? () => {
                if (!isLaunching()) {
                  cheer();
                  if (needsUpdate(playable.app)) updateNow(playable);
                  else start(playable);
                }
              }
            : undefined
        }
        onSecondaryActionDescription={
          playable && t(live?.id === playable.id ? "resume" : needsUpdate(playable.app) ? "updateGame" : "play")
        }
        {...(waking && {
          onGamepadDirection: skipWaking,
          onOKButton: skipWaking,
          onButtonDown: skipWaking,
          onCancelButton: skipWaking,
          onOptionsButton: skipWaking,
          onSecondaryButton: skipWaking,
        })}
      >
        <Shelf h={view} a={a} c={c} />
        <LibraryArea h={view} a={a} c={c} />
        <Overlays h={view} a={a} c={c} />
      </Focusable>
      {byHand && !waking && (zone !== "shelf" || wifi !== null) && (
        <HandKeys keys={[{ label: t("back"), run: back }]} />
      )}
      {waking && <Waking key={waking} finale={waking} onDone={() => setWaking("")} />}
    </div>
  );
}

interface PageProps {
  original: ReactNode;
  library?: boolean;
}

function Switch({ original, library = false }: PageProps) {
  const { enabled, trailers, sound, youtube } = useSettings();
  const games = useShelf();
  return enabled && games.length ? (
    <AsterHome games={games} trailers={trailers} sound={sound} youtube={youtube} library={library} />
  ) : (
    original
  );
}

export const Home = ({ original, library }: PageProps) => (
  <Fallback original={original}>
    <Switch original={original} library={library} />
  </Fallback>
);
