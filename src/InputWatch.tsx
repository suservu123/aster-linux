// Always there: tells the pages what the player steers with, and closes Steam's side menus for who has no B button.
import { useEffect, useRef, useState } from "react";
import { Navigation } from "@decky/ui";
import { every } from "./front";
import { useHandShown } from "./hand";
import { followInput, setPads } from "./input";
import { steamVars } from "./look";
import { padsOf } from "./pads";
import { useSettings } from "./settings";
import { isMainMenuOpen, isSteamMenuOpen } from "./steam";
import { w } from "./words";

export function InputWatch() {
  const settings = useSettings(), shown = useHandShown(), root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<"" | "left" | "right">("");
  useEffect(() => {
    if (!settings.enabled) return;
    const unfollow = followInput(root.current!.ownerDocument);
    const look = () => {
      setPads(padsOf((globalThis as any).ControllerStore).length);
      setOpen(isMainMenuOpen() ? "left" : isSteamMenuOpen() ? "right" : "");
    };
    look();
    const rest = every(300, look);
    return () => { unfollow(); rest(); setOpen(""); };
  }, [settings.enabled]);
  return (
    <div ref={root}>
      {open && shown && <>
        <style>{`:root { ${steamVars("aster-m", settings)} }
          .aster-shut { position: fixed; z-index: 7001; top: max(52px, env(safe-area-inset-top, 0px)); min-width: 48px; height: 48px; padding: 0 18px; display: flex; align-items: center; gap: 10px; border-radius: 99px; font: 500 15px "Google Sans Variable", "Motiva Sans", sans-serif; color: #f4f4f1; cursor: pointer;
            background: linear-gradient(165deg, rgb(var(--aster-m-panel) / .94), rgb(var(--aster-m-base) / .97)); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .16), 0 10px 30px rgb(0 0 0 / .45); }
          .aster-shut.is-left { left: 256px; } .aster-shut.is-right { right: min(364px, calc(100vw - 64px)); }
          .aster-shut svg { width: 18px; height: 18px; } @media (max-width: 480px) { .aster-shut span { display: none; } .aster-shut { padding: 0; justify-content: center; } }`}</style>
        <div role="button" aria-label={w("closeMenu")} className={`aster-shut is-${open}`} onClick={() => { Navigation.CloseSideMenus(); setOpen(""); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg><span>{w("closeMenu")}</span>
        </div>
      </>}
    </div>
  );
}
