import { AuroraSettings } from "./AuroraPage";
import { openSettings, SETTINGS } from "./Corner";
import { showLog } from "./panes";
import { w } from "./words";
import { noteRunning } from "./playtime";
import { mainDocument, onGameInFront, onGamesChange, runningGames, runningShortcuts } from "./steam";
import { setCovered } from "./front";
import { closeHall } from "./cinema";
import { closeSounds, sound as play } from "./sounds";
import { styleSteamMenus } from "./theme";
import { definePlugin, routerHook } from "@decky/api";
import { ButtonItem, DropdownItem, Navigation, PanelSection, PanelSectionRow, SliderField, ToggleField, staticClasses } from "@decky/ui";
import { Downloads } from "./DownloadPage";
import { Home } from "./Home";
import { Now } from "./Now";
import { replaceSteamsVideo, replayIntro } from "./intro";
import { Launch } from "./Launch";
import { MODES, readFrom } from "./quality";
import { watchSleep } from "./screen";
import { AUDIOS, change, currentSettings, EYES, useSettings, save } from "./settings";
import { Skins } from "./Skins";
import { batteryOf } from "./status";
import { t } from "./i18n";
import { youtubeLimit } from "./trailer";

const ROUTE = "/library/home";
/** Where "Library" in Steam's menu leads. */
const LIBRARY = "/library";
const DOWNLOADS = "/library/downloads";
const LAUNCH = "AsterLaunch";
const SKINS = "AsterSkins";
const SCREENS = ["downloads", "settings", "media", "friends", "store"] as const;

function Choice<T extends Parameters<typeof t>[0]>({ label, note, names, at, disabled, onPick }: { label: Parameters<typeof t>[0]; note: Parameters<typeof t>[0]; names: readonly T[]; at: T; disabled: boolean; onPick: (name: T) => void }) {
  return <DropdownItem label={t(label)} description={t(note)} disabled={disabled} rgOptions={names.map((name) => ({ data: name, label: t(name) }))} selectedOption={at} onChange={({ data }) => onPick(data)} />;
}

function Settings() {
  const settings = useSettings();
  return (
    <PanelSection>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={() => { Navigation.CloseSideMenus(); openSettings(); }}>{w("title")} Aster</ButtonItem>
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("useHome")} checked={settings.enabled} onChange={(enabled) => change({ enabled })} />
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

export default definePlugin(() => {
  const patch = routerHook.addPatch(ROUTE, (route) => ({ ...route, children: <Home original={route.children as React.ReactNode} /> }));
  const books = routerHook.addPatch(LIBRARY, (route) => ({ ...route, children: <Home original={route.children as React.ReactNode} library /> }));
  const loads = routerHook.addPatch(DOWNLOADS, (route) => ({ ...route, children: <Downloads original={route.children as React.ReactNode} /> }));
  readFrom(() => currentSettings().mode, () => batteryOf((globalThis as any).SystemPowerStore));
  routerHook.addRoute(SETTINGS, AuroraSettings, { exact: true });
  routerHook.addGlobalComponent(LAUNCH, Launch);
  routerHook.addGlobalComponent(SKINS, Skins);
  countGames();
  const stop = [watchSleep(), styleSteamMenus(), onGamesChange(gamesChanged), countGames, replaceSteamsVideo(currentSettings().enabled && currentSettings().intro, mainDocument), closeSounds, closeHall, onGameInFront(cover) ?? (() => {})];
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: <><Now /><Settings /></>,
    icon: <Icon />,
    onDismount: () => {
      routerHook.removePatch(ROUTE, patch);
      routerHook.removePatch(LIBRARY, books);
      routerHook.removePatch(DOWNLOADS, loads);
      routerHook.removeRoute(SETTINGS);
      save();
      routerHook.removeGlobalComponent(LAUNCH);
      routerHook.removeGlobalComponent(SKINS);
      stop.forEach((end) => end());
    },
  };
});
