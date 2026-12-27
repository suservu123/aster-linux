import { definePlugin, routerHook } from "@decky/api";
import { PanelSection, PanelSectionRow, ToggleField, staticClasses } from "@decky/ui";
import { Home } from "./Home";
import { change, useSettings } from "./settings";
import { t } from "./i18n";

const ROUTE = "/library/home";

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
  return {
    name: "Aster",
    titleView: <div className={staticClasses.Title}>Aster</div>,
    content: <Settings />,
    icon: <Icon />,
    onDismount: () => routerHook.removePatch(ROUTE, patch),
  };
});
