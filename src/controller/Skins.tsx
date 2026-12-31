// Recolours a controller picture.
//
// Uses: ../animation/Eye.tsx, ../core/front.ts, ../core/log.ts, ../core/screen.ts, ../core/screens.ts,
//   ../core/settings.ts, ../steam/steam.ts, ../theme/look.ts, ../theme/style.ts
// Used by: ../index.tsx

import { useEffect, useRef, useState } from "react";
import { every } from "../core/front";
import { Eye } from "../animation/Eye";
import { lookCss } from "../theme/look";
import { note } from "../core/log";
import { useTv } from "../core/screen";
import { isPrivate, screenAt, skinCss, type Screen } from "../core/screens";
import { useSettings } from "../core/settings";
import { mainWindow } from "../steam/steam";
import { css } from "../theme/style";

const STYLE = "aster-screens";

function useScreen(): Screen | null {
  const [screen, setScreen] = useState(() => screenAt(mainWindow()?.m_history?.location?.pathname));
  useEffect(() => {
    let history: any, stop: (() => void) | undefined;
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
  const settings = useSettings(),
    at = useScreen();
  const screen = settings.enabled && at && settings[at] ? at : null;
  const root = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false),
    [hidden, setHidden] = useState(false);
  useEffect(() => {
    const doc = root.current?.ownerDocument;
    if (!screen || !doc) return;
    const sheet = doc.createElement("style");
    sheet.id = STYLE;
    try {
      sheet.textContent = skinCss(settings);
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
  return (
    <>
      <style>{lookCss(settings, useTv(settings.screen))}</style>
      <div
        ref={root}
        className={screen ? `aster-home is-visitor${loading ? " is-waiting" : ""}` : undefined}
        style={screen ? undefined : { display: "none" }}
        aria-hidden="true"
      >
        {screen && <style>{css}</style>}
        {screen === "store" && !hidden && settings.eye !== "quiet" && (
          <div className="eye-button">
            <Eye images={[]} colours={[]} />
          </div>
        )}
      </div>
    </>
  );
}
