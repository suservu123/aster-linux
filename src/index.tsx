import { AuroraSettings } from "./AuroraPage";
import { openSettings, openUpdate, SETTINGS } from "./Corner";
import { updateNow, useUpdate } from "./notice";
import { exportLog, showLog } from "./panes";
import { w } from "./words";
import { noteRunning } from "./playtime";
import { mainDocument, onGameInFront, onGamesChange, runningGames, runningShortcuts } from "./steam";
import { every, setCovered } from "./front";
import { closeHall } from "./cinema";
import { closeSounds, sound as play } from "./sounds";
import { styleSteamMenus } from "./theme";
import { definePlugin, routerHook, toaster } from "@decky/api";
import { foundUpdate, lookForUpdate, watchUpdate } from "./update";
import { ButtonItem, DropdownItem, Navigation, PanelSection, PanelSectionRow, SliderField, ToggleField, staticClasses } from "@decky/ui";
import { Downloads } from "./DownloadPage";
import { Fallback, Home } from "./Home";
import { note } from "./log";
import type { ComponentType, ReactNode } from "react";
import { Now } from "./Now";
import { replaceSteamsVideo, replayIntro } from "./intro";
import { Launch } from "./Launch";
import { MODES, readFrom } from "./quality";
import { watchSleep } from "./screen";
import { AUDIOS, change, currentSettings, EYES, useSettings, saveOnLeave } from "./settings";
import { Gauges } from "./gauges";
import { InputWatch } from "./InputWatch";
import { INPUTS } from "./input";
import { Skins } from "./Skins";
import { batteryOf } from "./status";
import { t } from "./i18n";
import { youtubeLimit } from "./trailer";

const ROUTE = "/library/home";
/** Where "Library" in Steam's menu leads. */
const LIBRARY = "/library";
const DOWNLOADS = "/library/downloads";
const LAUNCH = "AsterLaunch";
const SKINS = "AsterSkins", GAUGES = "AsterGauges", WATCH = "AsterInput";
const SCREENS = ["downloads", "settings", "media", "friends", "store"] as const;

function Choice<T extends Parameters<typeof t>[0]>({ label, note, names, at, disabled, onPick }: { label: Parameters<typeof t>[0]; note: Parameters<typeof t>[0]; names: readonly T[]; at: T; disabled: boolean; onPick: (name: T) => void }) {
  return <DropdownItem label={t(label)} description={t(note)} disabled={disabled} rgOptions={names.map((name) => ({ data: name, label: t(name) }))} selectedOption={at} onChange={({ data }) => onPick(data)} />;
}

function Settings() {
  const settings = useSettings();
  const found = useUpdate();
  return (
    <PanelSection>
      {found.at === "newer" && <PanelSectionRow>
        <ButtonItem layout="below" onClick={updateNow}>{w("update")} v{found.release.version}</ButtonItem>
      </PanelSectionRow>}
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={() => { Navigation.CloseSideMenus(); openSettings(); }}>{w("title")} Aster</ButtonItem>
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("useHome")} checked={settings.enabled} onChange={(enabled) => change({ enabled })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <DropdownItem label={w("input")} description={w("inputNote")} disabled={!settings.enabled} selectedOption={settings.input} onChange={({ data }) => change({ input: data })}
          rgOptions={INPUTS.map((data, i) => ({ data, label: w((["auto", "inputPad", "inputTouch", "inputMouse", "inputStream"] as const)[i]) }))} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("intro")} description={t("introNote")} disabled={!settings.enabled} checked={settings.intro} onChange={(intro) => change({ intro })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ButtonItem layout="below" disabled={!settings.enabled || !settings.intro} onClick={replayIntro}>{t("introShow")}</ButtonItem>
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("trailers")} description={t("trailersNote")} disabled={!settings.enabled}
          checked={settings.trailers} onChange={(trailers) => change({ trailers })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("youtube")} description={[t("youtubeNote"), youtubeLimit && t(youtubeLimit)].filter(Boolean).join(" ")} disabled={!settings.enabled || !settings.trailers}
          checked={settings.youtube} onChange={(youtube) => change({ youtube })} />
        <ToggleField label={t("sharpen")} description={t("sharpenNote")} disabled={!settings.enabled || !settings.trailers}
          checked={settings.sharpen} onChange={(sharpen) => change({ sharpen })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("sound")} disabled={!settings.enabled || !settings.trailers}
          checked={settings.sound} onChange={(sound) => change({ sound })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <SliderField label={t("volume")} min={0} max={100} step={5} showValue disabled={!settings.enabled || !settings.trailers || !settings.sound}
          value={settings.volume} onChange={(volume) => change({ volume })} />
<Choice label="audio" note="audioNote" names={AUDIOS} at={settings.audio} disabled={!settings.enabled || !settings.trailers || !settings.sound} onPick={(audio) => change({ audio })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <SliderField label={t("clicks")} description={t("clicksNote")} min={0} max={100} step={5} showValue disabled={!settings.enabled}
          value={settings.clicks} onChange={(clicks) => { change({ clicks }); play("move"); }} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("launch")} disabled={!settings.enabled}
          checked={settings.launch} onChange={(launch) => change({ launch })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("menus")} disabled={!settings.enabled}
          checked={settings.menus} onChange={(menus) => change({ menus })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <Choice label="mode" note="modeNote" names={MODES} at={settings.mode} disabled={!settings.enabled} onPick={(mode) => change({ mode })} />
        <ToggleField label={t("calm")} description={t("calmNote")} disabled={!settings.enabled} checked={settings.calm} onChange={(calm) => change({ calm })} />
        <Choice label="eye" note="eyeNote" names={EYES} at={settings.eye} disabled={!settings.enabled} onPick={(eye) => change({ eye })} />
      </PanelSectionRow>
      <PanelSectionRow>
        {SCREENS.map((one) => (
          <ToggleField key={one} label={`${t("look")}: ${t(one)}`} description={one === "downloads" ? t("downloadsNote") : undefined} disabled={!settings.enabled} checked={settings[one]} onChange={(on) => change({ [one]: on })} />
        ))}
      </PanelSectionRow>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={showLog}>{t("log")}</ButtonItem>
        <ButtonItem layout="below" onClick={exportLog}>{t("exportLog")}</ButtonItem>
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
  readFrom(() => currentSettings().mode, () => batteryOf((globalThis as any).SystemPowerStore));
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
