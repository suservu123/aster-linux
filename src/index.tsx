import { countPlaytime, watchSessions } from "./playtime";
import { mainDocument, runningGames, runningShortcuts } from "./steam";
import { closeHall } from "./cinema";
import { closeSounds, sound as play } from "./sounds";
import { styleSteamMenus } from "./theme";
import { definePlugin, routerHook } from "@decky/api";
import { ButtonItem, ConfirmModal, PanelSection, PanelSectionRow, showModal, SliderField, ToggleField, staticClasses } from "@decky/ui";
import { Home } from "./Home";
import { Now } from "./Now";
import { replaceSteamsVideo, replayIntro } from "./intro";
import { Launch } from "./Launch";
import { lines } from "./log";
import { change, currentSettings, useSettings } from "./settings";
import { t } from "./i18n";
import { youtubeLimit } from "./trailer";

const ROUTE = "/library/home";
const LAUNCH = "AsterLaunch";

function Settings() {
  const settings = useSettings();
  return (
    <PanelSection>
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
        <ToggleField label={t("cinema")} description={t("cinemaNote")} disabled={!settings.enabled || !settings.trailers || !settings.sound}
          checked={settings.cinema} onChange={(cinema) => change({ cinema })} />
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
        <ButtonItem layout="below" onClick={showLog}>{t("log")}</ButtonItem>
      </PanelSectionRow>
    </PanelSection>
  );
}

/** Short enough to fit one photo of the screen. */
const showLog = () => void showModal(
  <ConfirmModal bAlertDialog strTitle="Aster log" strOKButtonText="OK"
    strDescription={<div style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: 13, lineHeight: 1.4 }}>{lines.slice(0, 24).join("\n") || t("logEmpty")}</div>} />);

const Icon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M12 1.5l2.4 8.1 8.1 2.4-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4z" />
  </svg>
);

export default definePlugin(() => {
  const patch = routerHook.addPatch(ROUTE, (route) => ({ ...route, children: <Home original={route.children as React.ReactNode} /> }));
  routerHook.addGlobalComponent(LAUNCH, Launch);
  const stop = [styleSteamMenus(), countPlaytime(runningShortcuts), watchSessions(runningGames), replaceSteamsVideo(currentSettings().enabled && currentSettings().intro, mainDocument), closeSounds, closeHall];
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: <><Now /><Settings /></>,
    icon: <Icon />,
    onDismount: () => {
      routerHook.removePatch(ROUTE, patch);
      routerHook.removeGlobalComponent(LAUNCH);
      stop.forEach((end) => end());
    },
  };
});
