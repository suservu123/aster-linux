// Battery icon.
//
// Uses: ./places.tsx, ../../core/front.ts, ../../core/i18n.ts, ../../core/settings.ts, ../../core/words.ts,
//   ../../steam/status.ts, ../../video/quality.ts
// Used by: ../Corner.tsx

import { w } from "../../core/words";
import { useEffect, useState } from "react";
import { every } from "../../core/front";
import { t } from "../../core/i18n";
import { useSettings } from "../../core/settings";
import { lowPower } from "../../video/quality";
import { needOf, type Battery } from "../../steam/status";
import { togglePercent } from "./places";

export const NEEDS = ["", " is-saving", " is-low", " is-low"],
  REMIND_MS = 60_000,
  START_MS = 5000;

export function BatteryIcon({ percent, charging, focused }: Battery & { focused: boolean }) {
  const { percent: shown, calm } = useSettings(),
    need = needOf({ percent, charging }),
    [dim, setDim] = useState(false);
  useEffect(() => {
    if (need < 3 || calm) return;
    const rest = every(1000, () => setDim((old) => !old));
    return () => {
      rest();
      setDim(false);
    };
  }, [need, calm]);
  const tip = t(shown ? "hidePercent" : "showPercent"),
    saving = lowPower();
  return (
    <span
      role="button"
      aria-label={`${percent}%, ${saving ? `${w("lowPower")}, ` : ""}${tip}`}
      onClick={togglePercent}
      className={`corner-battery corner-button${focused ? " is-focused" : ""}${charging ? " is-charging" : NEEDS[need]}${dim ? " is-dim" : ""}`}
    >
      <svg viewBox="0 0 34 18" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="28"
          height="16"
          rx="5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          opacity=".6"
        />
        <path d="M31.5 6.5v5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />
        <rect
          className="corner-level"
          x="3.8"
          y="3.8"
          width={Math.max(2, (22.4 * percent) / 100)}
          height="10.4"
          rx="2.6"
        />
        {charging && <path className="corner-bolt" d="M16.5 2.5l-5.5 7.5h3.6l-1.1 5.5 5.5-7.5h-3.6z" />}
      </svg>
      <span className={`corner-percent${shown ? "" : " is-hidden"}`}>{percent}%</span>
      {focused && <span className="btn-tip">{tip}</span>}
    </span>
  );
}
