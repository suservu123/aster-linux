// Network icon.
//
// Uses: ../../core/i18n.ts, ../../steam/status.ts, ../../theme/icons.tsx
// Used by: ../Corner.tsx, ../../pages/Wifi.tsx

import { t } from "../../core/i18n";
import { icon } from "../../theme/icons";
import { type Network } from "../../steam/status";

const WAVES = ["M12 19h.01", "M9 15.7a4.5 4.5 0 0 1 6 0", "M6 12.4a9 9 0 0 1 12 0", "M3 9.1a13.5 13.5 0 0 1 18 0"];

export const bars = (level: number) =>
  icon(
    <>
      {WAVES.map((wave, i) => (
        <path key={wave} d={wave} opacity={i < level ? 1 : 0.28} strokeWidth={i ? 2 : 3} />
      ))}
    </>,
  );

export const CABLE = (
  <>
    <rect x="9" y="3.5" width="6" height="5" rx="1.2" />
    <rect x="3.5" y="15.5" width="6" height="5" rx="1.2" />
    <rect x="14.5" y="15.5" width="6" height="5" rx="1.2" />
    <path d="M12 8.5V12M6.5 15.5V12h11v3.5" />
  </>
);

export function NetworkIcon({
  network,
  focused,
  onPress,
}: {
  network: Network;
  focused: boolean;
  onPress: () => void;
}) {
  const label = network.kind === "wifi" ? `Wi-Fi ${network.level}/4` : t(network.kind);
  const shape =
    network.kind === "wifi"
      ? null
      : {
          wired: () => CABLE,
          online: () => (
            <>
              <circle cx="12" cy="12" r="8.5" />
              <path d="M3.5 12h17M12 3.5c5 5 5 12 0 17c-5-5-5-12 0-17" />
            </>
          ),
          offline: () => (
            <>
              {WAVES.map((wave) => (
                <path key={wave} d={wave} opacity="0.28" />
              ))}
              <path d="M4 4l16 16" />
            </>
          ),
        }[network.kind]();
  return (
    <span
      className={`corner-net corner-button is-${network.kind}${focused ? " is-focused" : ""}`}
      role="button"
      aria-label={label}
      onClick={onPress}
    >
      {network.kind === "wifi" ? bars(network.level) : icon(shape)}
      {focused && <span className="btn-tip">{t("networkTip")}</span>}
    </span>
  );
}
