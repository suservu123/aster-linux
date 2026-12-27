import { countPlaytime } from "./playtime";
import { runningShortcuts } from "./steam";
import { styleSteamMenus } from "./theme";
import { definePlugin, routerHook } from "@decky/api";
import { PanelSection, PanelSectionRow, ToggleField, staticClasses } from "@decky/ui";
import { Home } from "./Home";
import { Launch } from "./Launch";
import { change, useSettings } from "./settings";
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
        <ToggleField label={t("launch")} disabled={!settings.enabled}
          checked={settings.launch} onChange={(launch) => change({ launch })} />
      </PanelSectionRow>
      <PanelSectionRow>
        <ToggleField label={t("menus")} disabled={!settings.enabled}
          checked={settings.menus} onChange={(menus) => change({ menus })} />
      </PanelSectionRow>
    </PanelSection>
  );
}

const Icon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M12 1.5l2.4 8.1 8.1 2.4-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4z" />
  </svg>
);

export default definePlugin(() => {
  const patch = routerHook.addPatch(ROUTE, (route) => ({ ...route, children: <Home original={route.children as React.ReactNode} /> }));
  routerHook.addGlobalComponent(LAUNCH, Launch);
  const stop = [styleSteamMenus(), countPlaytime(runningShortcuts)];
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: <Settings />,
    icon: <Icon />,
    onDismount: () => {
      routerHook.removePatch(ROUTE, patch);
      routerHook.removeGlobalComponent(LAUNCH);
      stop.forEach((end) => end());
    },
  };
});
