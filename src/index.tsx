import { AuroraSettings } from "./AuroraPage";
import { openUpdate, SETTINGS } from "./Corner";
import { updateNow, useUpdate } from "./notice";
import { exportLog, showLog } from "./panes";
import { version } from "./version";
import { w } from "./words";
import { noteRunning } from "./playtime";
import { mainDocument, onGameInFront, onGamesChange, runningGames, runningShortcuts } from "./steam";
import { every, setCovered } from "./front";
import { closeHall } from "./cinema";
import { closeSounds } from "./sounds";
import { styleSteamMenus } from "./theme";
import { definePlugin, routerHook, toaster } from "@decky/api";
import { foundUpdate, lookForUpdate, watchUpdate } from "./update";
import { ButtonItem, PanelSection, PanelSectionRow, ToggleField, staticClasses } from "@decky/ui";
import { Downloads } from "./DownloadPage";
import { Fallback, Home } from "./Home";
import { note } from "./log";
import type { ComponentType, ReactNode } from "react";
import { Now } from "./Now";
import { replaceSteamsVideo } from "./intro";
import { Launch } from "./Launch";
import { powerChanged, readFrom } from "./quality";
import { watchSleep } from "./screen";
import { change, currentSettings, useSettings, saveOnLeave } from "./settings";
import { Gauges } from "./gauges";
import { InputWatch } from "./InputWatch";
import { Skins } from "./Skins";
import { batteryOf } from "./status";

const ROUTE = "/library/home";
/** Where "Library" in Steam's menu leads. */
const LIBRARY = "/library";
const DOWNLOADS = "/library/downloads";
const LAUNCH = "AsterLaunch";
const SKINS = "AsterSkins", GAUGES = "AsterGauges", WATCH = "AsterInput";

/** The way out when Aster's own pages fail: turn it off, update it, or see what went wrong. Everything else is in Aster's settings. */
function Settings() {
  const { enabled } = useSettings(), found = useUpdate();
  return (
    <PanelSection>
      <PanelSectionRow>
        <ToggleField label="Aster" checked={enabled} onChange={(enabled) => change({ enabled })} />
      </PanelSectionRow>
      <PanelSectionRow>
        {found.at === "newer"
          ? <ButtonItem layout="below" description={w("updateNote")} onClick={updateNow}>{w("update")} v{found.release.version}</ButtonItem>
          : <ButtonItem layout="below" description={`v${version}${found.at === "unknown" ? "" : ` · ${w(found.at)}`}`} disabled={found.at === "checking"} onClick={() => void lookForUpdate(true)}>{w("updateCheck")}</ButtonItem>}
      </PanelSectionRow>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={showLog}>{w("log")}</ButtonItem>
        <ButtonItem layout="below" description={w("exportNote")} onClick={exportLog}>{w("exportLog")}</ButtonItem>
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

/** Steam does not always say that it is in front again when a game ends. */
const gamesChanged = () => {
  countGames();
  if (!runningGames().length) setCovered(false);
};

/** Behind a game nothing of ours may play, load or keep a sound device open. */
const cover = (front: boolean) => {
  countGames();
  setCovered(front, () => runningGames().length > 0);
  if (!front) return;
  closeSounds();
  closeHall();
};

const TOLD = "aster-linux-update-told";
/** One word about each new version; the button stays in Aster's tab. */
const tellUpdate = () => {
  const found = foundUpdate();
  if (found.at !== "newer" || localStorage.getItem(TOLD) === found.release.version) return;
  try { localStorage.setItem(TOLD, found.release.version); } catch { /* said again next time */ }
  toaster.toast({ title: `Aster v${found.release.version}`, body: w("updateToast"), onClick: openUpdate });
};

export default definePlugin(() => {
  const undo: (() => void)[] = [];
  // Each part alone: one that a Steam update broke is left out, and what did start is always taken back.
  const begin = (part: string, start: () => (() => void) | null) => {
    try {
      const end = start();
      if (end) undo.push(end);
    } catch (error) {
      note(`${part} left out`, error);
    }
  };
  const patch = (path: string, page: (original: ReactNode) => ReactNode) => begin(path, () => {
    const put = routerHook.addPatch(path, (route) => ({ ...route, children: page(route.children as ReactNode) }));
    return () => routerHook.removePatch(path, put);
  });
  // Decky Loader draws these with nothing around them: an error in one would take all of Steam's interface with it.
  const add = (name: string, Part: ComponentType) => begin(name, () => {
    routerHook.addGlobalComponent(name, () => <Fallback original={null}><Part /></Fallback>);
    return () => routerHook.removeGlobalComponent(name);
  });
  patch(ROUTE, (original) => <Home original={original} />);
  patch(LIBRARY, (original) => <Home original={original} library />);
  patch(DOWNLOADS, (original) => <Downloads original={original} />);
  readFrom(() => currentSettings().mode, () => batteryOf((globalThis as any).SystemPowerStore), () => currentSettings().lowPower);
  begin("battery", () => {
    // After Steam's own store has taken the news in.
    const told = (globalThis as any).SteamClient?.System?.RegisterForBatteryStateChanges?.(() => setTimeout(powerChanged));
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
  begin("updates", () => { void lookForUpdate(); return every(1800_000, () => void lookForUpdate()); });
  begin("sleep", watchSleep);
  begin("menus", styleSteamMenus);
  begin("games", () => { countGames(); undo.push(countGames); return onGamesChange(gamesChanged); });
  begin("intro", () => replaceSteamsVideo(currentSettings().enabled && currentSettings().intro, mainDocument));
  undo.push(closeSounds, closeHall);
  begin("front", () => onGameInFront(cover));
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: <><Now /><Settings /></>,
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
