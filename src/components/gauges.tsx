// Small ring and bar meters.
//
// Uses: ../core/settings.ts, ../steam/steam.ts, ../theme/look.ts
// Used by: ../index.tsx

import { useEffect, useRef, useState } from "react";
import { steamVars } from "../theme/look";
import { isSteamMenuOpen } from "../steam/steam";
import { useSettings } from "../core/settings";

const LOOK = `left: 50% !important; top: 8px !important; width: 268px; margin-left: -134px; border-radius: 99px !important; overflow: hidden;
  background: linear-gradient(165deg, rgb(var(--aster-m-panel) / .94), rgb(var(--aster-m-base) / .97)) !important; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .14), 0 10px 30px rgb(0 0 0 / .45) !important;`;

export function barsIn(sheets: Iterable<CSSStyleSheet>): string {
  const found: string[] = [];
  for (const sheet of sheets) {
    let rules: Iterable<CSSRule> = [];
    try {
      rules = sheet.cssRules;
    } catch {}
    for (const { selectorText, style } of rules as Iterable<CSSStyleRule>)
      if (style?.zIndex === "7000" && style.position === "absolute" && style.top === "8px" && style.left === "8px")
        found.push(selectorText);
  }
  return found.join(", ");
}

export function Gauges() {
  const settings = useSettings(),
    on = settings.enabled && settings.menus,
    root = useRef<HTMLDivElement>(null);
  const [bars, setBars] = useState(""),
    [light, setLight] = useState(0),
    [shown, setShown] = useState(false);
  useEffect(() => {
    if (on) setBars(barsIn(Array.from(root.current!.ownerDocument.styleSheets)));
  }, [on]);
  useEffect(() => {
    if (!on) return;
    let last: number | undefined, timer: ReturnType<typeof setTimeout>;
    const told = (globalThis as any).SteamClient?.System?.Display?.RegisterForBrightnessChanges?.(
      ({ flBrightness: now }: { flBrightness: number }) => {
        const first = last === undefined,
          same = now === last;
        last = now;
        if (typeof now !== "number" || first || same || isSteamMenuOpen()) return;
        if (bars && root.current!.ownerDocument.querySelectorAll(bars).length > 1) return;
        setLight(Math.max(0, Math.min(1, now)));
        setShown(true);
        clearTimeout(timer);
        timer = setTimeout(() => setShown(false), 1000);
      },
    );
    return () => {
      clearTimeout(timer);
      setShown(false);
      told?.unregister?.();
    };
  }, [on, bars]);
  return (
    <div ref={root} className={`aster-gauge${shown ? " is-shown" : ""}`} aria-hidden="true">
      {on && (
        <style>{`:root { ${steamVars("aster-m", settings)} }
        ${bars ? `:is(${bars}) { ${LOOK} } :is(${bars}) * { --left-track-color: var(--aster-m-accent) !important; }` : ""}
        .aster-gauge { ${LOOK} position: fixed; z-index: 7000; display: flex; align-items: center; gap: 14px; height: 40px; padding: 0 20px; box-sizing: border-box; pointer-events: none; transform: translateY(-160%); transition: transform .22s cubic-bezier(0, .73, .48, 1); }
        .aster-gauge.is-shown { transform: none; }
        .aster-gauge svg { flex: none; width: 20px; height: 20px; }
        .aster-gauge > div { flex: 1; height: 6px; border-radius: 99px; background: rgb(244 244 241 / .2); overflow: hidden; }
        .aster-gauge > div > i { display: block; height: 100%; border-radius: 99px; background: var(--aster-m-accent); transform-origin: 0 50%; transition: transform .12s; }`}</style>
      )}
      {on && (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
          </svg>
          <div>
            <i style={{ transform: `scaleX(${light})` }} />
          </div>
        </>
      )}
    </div>
  );
}
