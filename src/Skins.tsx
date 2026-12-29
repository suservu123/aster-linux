// Always mounted: puts Aster's look on Steam's own screens and takes it off again.
import * as DFL from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { every } from "./front";
import { Eye } from "./Eye";
import { lookCss } from "./look";
import { note } from "./log";
import { useTv } from "./screen";
import { isPrivate, screenAt, skinCss, type Names, type Screen } from "./screens";
import { useSettings } from "./settings";
import { mainWindow } from "./steam";
import { css } from "./style";

const STYLE = "aster-screens";
const { findClassModule, gamepadDialogClasses, gamepadSliderClasses } = DFL as any;
let names: Names | undefined;
const namesOf = (): Names => (names ??= { ...findClassModule?.((one: any) => one.PagedSettingsDialog_PageListItem), ...gamepadDialogClasses, SliderTrack: gamepadSliderClasses?.SliderTrack });

/** Where the player is among Steam's screens. */
function useScreen(): Screen | null {
  const [screen, setScreen] = useState(() => screenAt(mainWindow()?.m_history?.location?.pathname));
  useEffect(() => {
    let history: any, stop: (() => void) | undefined;
    // Steam makes its router anew when the interface restarts.
    const follow = () => {
      const now = mainWindow()?.m_history;
      if (now === history) return;
      stop?.();
      history = now;
      const tell = () => setScreen(screenAt(now?.location?.pathname));
      stop = now?.listen?.(tell);
      tell();
    };
    follow();
    const rest = every(3000, follow);
    return () => {
      rest();
      stop?.();
    };
  }, []);
  return screen;
}

export function Skins() {
  const settings = useSettings(), at = useScreen();
  const screen = settings.enabled && at && settings[at] ? at : null;
  const root = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false), [hidden, setHidden] = useState(false);
  useEffect(() => {
    const doc = root.current?.ownerDocument;
    if (!screen || !doc) return;
    const sheet = doc.createElement("style");
    sheet.id = STYLE;
    try {
      sheet.textContent = skinCss(namesOf(), settings);
    } catch (error) {
      note(`${screen} keeps Steam's look`, error);
    }
    doc.head.append(sheet);
    doc.body.dataset.asterScreen = screen;
    return () => {
      sheet.remove();
      delete doc.body.dataset.asterScreen;
    };
  }, [screen, settings]);
  // The Store's page tells whether it is still coming.
  useEffect(() => {
    if (screen !== "store") return;
    const look = () => {
      const browser = mainWindow()?.m_StoreBrowser;
      setLoading(!!browser?.m_bLoading);
      setHidden(isPrivate(browser?.m_URL));
    };
    look();
    const rest = every(250, look);
    return () => {
      rest();
      setLoading(false);
      setHidden(false);
    };
  }, [screen]);
  return (<>
    {/* Applies to every screen of ours, so it is here, where it is always. */}
    <style>{lookCss(settings, useTv(settings.screen))}</style>
    <div ref={root} className={screen ? `aster-home is-visitor${loading ? " is-waiting" : ""}` : undefined} style={screen ? undefined : { display: "none" }} aria-hidden="true">
      {screen && <style>{css}</style>}
      {screen === "store" && !hidden && settings.eye !== "quiet" && <div className="eye-button"><Eye images={[]} colours={[]} /></div>}
    </div>
  </>);
}
