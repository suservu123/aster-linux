//
// Uses: ./animation/intro.ts, ./animation/launch/Launch.tsx, ./animation/mascots/PanelCrab.tsx,
//   ./components/corner/places.tsx, ./components/gauges.tsx, ./components/notice.tsx, ./controller/Skins.tsx,
//   ./core/front.ts, ./core/log.ts, ./core/screen.ts, ./core/settings.ts, ./core/update.ts, ./core/version.ts,
//   ./core/words.ts, ./home/Home.tsx, ./home/Now.tsx, ./input/InputWatch.tsx, ./pages/AuroraPage.tsx,
//   ./pages/DownloadPage.tsx, ./pages/settings/Misc.tsx, ./steam/playtime.ts, ./steam/status.ts, ./steam/steam.ts,
//   ./theme/theme.ts, ./video/cinema.ts, ./video/quality.ts, ./video/sounds.ts

// MAIN FILE. Start reading here. Decky calls definePlugin() below when the plugin loads.
// What it does: puts Aster in place of Steam's Home, Library and Downloads, and adds the settings page.
// First priority: never break Steam. Each part starts on its own with begin(); if one fails the others still run,
// and Home falls back to Steam's own screen. Everything started here is undone when the plugin unloads.
// Order: screens, then the settings page, then global helpers and background watchers.
// Next file to read: home/Home.tsx. Project map: ../DESIGN-SYSTEM.md.
//
import { AuroraSettings } from "./pages/AuroraPage";
import { openUpdate, SETTINGS } from "./components/corner/places";
import { PanelCrab, type PanelAct } from "./animation/mascots/PanelCrab";
import { updateNow, useUpdate } from "./components/notice";
import { exportLog, showLog } from "./pages/settings/Misc";
import { version } from "./core/version";
import { w } from "./core/words";
import { noteRunning } from "./steam/playtime";
import { mainDocument, onGameInFront, onGamesChange, runningGames, runningShortcuts } from "./steam/steam";
import { every, setCovered } from "./core/front";
import { closeHall } from "./video/cinema";
import { closeSounds } from "./video/sounds";
import { styleSteamMenus } from "./theme/theme";
import { definePlugin, routerHook, toaster } from "@decky/api";
import { foundUpdate, lookForUpdate, watchUpdate } from "./core/update";
import { ButtonItem, PanelSection, PanelSectionRow, ToggleField, staticClasses } from "@decky/ui";
import { Downloads } from "./pages/DownloadPage";
import { Fallback, Home } from "./home/Home";
import { note } from "./core/log";
import { useState, type ComponentType, type ReactNode } from "react";
import { Now } from "./home/Now";
import { replaceSteamsVideo } from "./animation/intro";
import { Launch } from "./animation/launch/Launch";
import { powerChanged, readFrom } from "./video/quality";
import { watchSleep } from "./core/screen";
import { change, currentSettings, useSettings, saveOnLeave } from "./core/settings";
import { Gauges } from "./components/gauges";
import { InputWatch } from "./input/InputWatch";
import { Skins } from "./controller/Skins";
import { batteryOf } from "./steam/status";

const ROUTE = "/library/home";
const LIBRARY = "/library";
const DOWNLOADS = "/library/downloads";
const LAUNCH = "AsterLaunch";
const SKINS = "AsterSkins",
  GAUGES = "AsterGauges",
  WATCH = "AsterInput";

function Settings() {
  const { enabled, duo } = useSettings(),
    found = useUpdate();
  const [act, setAct] = useState<PanelAct>("idle");
  // The option the controller or the mouse is on, for the crab above to act out.
  const on = (next: PanelAct) => ({ onFocusCapture: () => setAct(next), onMouseEnter: () => setAct(next) });
  return (
    <PanelSection>
      {duo && <PanelCrab act={act} />}
      <PanelSectionRow>
        <div {...on(enabled ? "on" : "off")}>
          <ToggleField
            label="Aster"
            checked={enabled}
            onChange={(enabled) => {
              change({ enabled });
              setAct(enabled ? "on" : "off");
            }}
          />
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <div {...on("update")}>
          {found.at === "newer" ? (
            <ButtonItem layout="below" description={w("updateNote")} onClick={updateNow}>
              {w("update")} v{found.release.version}
            </ButtonItem>
          ) : (
            <ButtonItem
              layout="below"
              description={`v${version}${found.at === "unknown" ? "" : ` · ${w(found.at)}`}`}
              disabled={found.at === "checking"}
              onClick={() => void lookForUpdate(true)}
            >
              {w("updateCheck")}
            </ButtonItem>
          )}
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <div {...on("log")}>
          <ButtonItem layout="below" onClick={showLog}>
            {w("log")}
          </ButtonItem>
        </div>
        <div {...on("export")}>
          <ButtonItem layout="below" description={w("exportNote")} onClick={exportLog}>
            {w("exportLog")}
          </ButtonItem>
        </div>
      </PanelSectionRow>
    </PanelSection>
  );
}

const Icon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M12 1.5l2.4 8.1 8.1 2.4-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4z" />
  </svg>
);

const countGames = () => noteRunning(runningGames(), runningShortcuts());

const gamesChanged = () => {
  countGames();
  if (!runningGames().length) setCovered(false);
};

const cover = (front: boolean) => {
  countGames();
  setCovered(front, () => runningGames().length > 0);
  if (!front) return;
  closeSounds();
  closeHall();
};

const TOLD = "aster-linux-update-told";
const tellUpdate = () => {
  const found = foundUpdate();
  if (found.at !== "newer" || localStorage.getItem(TOLD) === found.release.version) return;
  try {
    localStorage.setItem(TOLD, found.release.version);
  } catch {}
  toaster.toast({ title: `Aster v${found.release.version}`, body: w("updateToast"), onClick: openUpdate });
};

export default definePlugin(() => {
  const undo: (() => void)[] = [];
  const begin = (part: string, start: () => (() => void) | null) => {
    try {
      const end = start();
      if (end) undo.push(end);
    } catch (error) {
      note(`${part} left out`, error);
    }
  };
  const patch = (path: string, page: (original: ReactNode) => ReactNode) =>
    begin(path, () => {
      const put = routerHook.addPatch(path, (route) => ({ ...route, children: page(route.children as ReactNode) }));
      return () => routerHook.removePatch(path, put);
    });
  const add = (name: string, Part: ComponentType) =>
    begin(name, () => {
      routerHook.addGlobalComponent(name, () => (
        <Fallback original={null}>
          <Part />
        </Fallback>
      ));
      return () => routerHook.removeGlobalComponent(name);
    });
  patch(ROUTE, (original) => <Home original={original} />);
  patch(LIBRARY, (original) => <Home original={original} library />);
  patch(DOWNLOADS, (original) => <Downloads original={original} />);
  readFrom(
    () => currentSettings().mode,
    () => batteryOf((globalThis as any).SystemPowerStore),
    () => currentSettings().lowPower,
  );
  begin("battery", () => {
    const told = (globalThis as any).SteamClient?.System?.RegisterForBatteryStateChanges?.(() =>
      setTimeout(powerChanged),
    );
    return () => told?.unregister?.();
  });
  begin(SETTINGS, () => {
    routerHook.addRoute(SETTINGS, AuroraSettings, { exact: true });
    return () => routerHook.removeRoute(SETTINGS);
  });
  begin("saving", saveOnLeave);
  add(LAUNCH, Launch);
  add(SKINS, Skins);
  add(GAUGES, Gauges);
  add(WATCH, InputWatch);
  begin("updates", () => watchUpdate(tellUpdate));
  begin("updates", () => {
    void lookForUpdate();
    return every(1800_000, () => void lookForUpdate());
  });
  begin("sleep", watchSleep);
  begin("menus", styleSteamMenus);
  begin("games", () => {
    countGames();
    undo.push(countGames);
    return onGamesChange(gamesChanged);
  });
  begin("intro", () => replaceSteamsVideo(currentSettings().enabled && currentSettings().intro, mainDocument));
  undo.push(closeSounds, closeHall);
  begin("front", () => onGameInFront(cover));
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: (
      <>
        <Now />
        <Settings />
      </>
    ),
    icon: <Icon />,
    onDismount: () => {
      for (const end of undo.splice(0)) {
        try {
          end();
        } catch (error) {
          note("not cleaned up", error);
        }
      }
    },
  };
});
