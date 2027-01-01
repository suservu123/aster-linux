// Two scenes for a running download: building on the game page's bar, tea on the Downloads page.
//
// Uses: ../NapCrab.tsx, ../eye/timing.ts, ../motion.tsx
// Used by: ./TeaParty.tsx, ../../pages/GamePage.tsx

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { onBattery } from "../eye/timing";
import { useLowPower } from "../motion";
import { CrabFigure } from "../NapCrab";

/** These two scenes are for a charger only: on battery, or saving power, they are not there at all. */
export function usePluggedIn() {
  const low = useLowPower(),
    [battery, setBattery] = useState(onBattery);
  useEffect(() => {
    const timer = setInterval(() => setBattery(onBattery()), 5000);
    return () => clearInterval(timer);
  }, []);
  return !battery && !low;
}

/**
 * The building site on the game page's download bar: the crab and the pupil, in hard hats, lift the white lid,
 * pulled straight into a rammer, and bring it down on the front of the download.
 * It is told in three parts: they arrive one thing at a time, they work, and they take their leave.
 * `percent` is undefined once the download is gone, which is what starts the goodbye.
 */
// Which download they have already arrived for, like the tea party's.
let builtFor: number | undefined;
/** Far enough in for both to be standing there in their hats, the rammer between them. */
const AT_WORK = 3100;

export function BuildCrew({ id, percent, held }: { id?: number; percent?: number; held: boolean }) {
  const plugged = usePluggedIn(),
    last = useRef<number | undefined>(undefined),
    [, setGone] = useState(0),
    site = useRef<HTMLDivElement>(null),
    width = useRef(0);
  if (percent !== undefined) last.current = percent;
  // How long the bar was: the button shrinks to Play under their goodbye, and must not drag them along.
  useEffect(() => {
    if (percent !== undefined) width.current = site.current?.offsetWidth ?? 0;
  });
  const leaving = percent === undefined && last.current !== undefined;
  const shown = plugged && last.current !== undefined;
  useLayoutEffect(() => {
    const el = site.current;
    if (!el || id === undefined) return;
    if (builtFor === id) el.getAnimations({ subtree: true }).forEach((one) => (one.currentTime = AT_WORK));
    builtFor = id;
  }, [shown]);
  useEffect(() => {
    if (leaving) builtFor = undefined;
    if (!leaving) return;
    const timer = setTimeout(() => {
      last.current = undefined;
      setGone((n) => n + 1);
    }, 2800);
    return () => clearTimeout(timer);
  }, [leaving]);
  if (!shown || last.current === undefined) return null;
  // Gone near the end means it finished: they cheer. Gone earlier means it was stopped: they only fade.
  const finished = leaving && last.current >= 90;
  return (
    <div
      ref={site}
      className={`load-crew${held && !leaving ? " is-held" : ""}${leaving ? (finished ? " is-done" : " is-quit") : ""}`}
      aria-hidden
    >
      {/* On the very front from the first percent, even if that puts the crab left of the button. */}
      <div className="crew-front" style={{ left: finished ? `${width.current}px` : `${last.current}%` }}>
        <span className="crew-flash" />
        <span className="crew-dust">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="crew-crab">
          <CrabFigure />
          <svg className="crew-hat" viewBox="0 0 40 20">
            <path d="M6 16a14 14 0 0 1 28 0z" />
            <path d="M2 15h36v4H2zM17 1h6v8h-6z" />
          </svg>
        </span>
        <span className="crew-eye">
          <i className="crew-ball" />
          <svg className="crew-hat" viewBox="0 0 40 20">
            <path d="M6 16a14 14 0 0 1 28 0z" />
            <path d="M2 15h36v4H2zM17 1h6v8h-6z" />
          </svg>
        </span>
        <svg className="crew-beam" viewBox="0 0 100 40">
          <path className="crew-bar" d="M4 20Q50 20 96 20" />
          <path className="crew-head" d="M36 22h28v11H36z" />
        </svg>
      </div>
    </div>
  );
}
