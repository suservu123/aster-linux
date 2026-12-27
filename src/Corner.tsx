// The top right corner in Aster's style: the eye, date, time, network and battery.
import { useEffect, useState, type ReactNode } from "react";
import { locale, t } from "./i18n";
import { icon } from "./icons";
import { batteryOf, networkOf, type Battery, type Network } from "./status";

const steam = globalThis as any;
const read = () => ({
  minute: Math.floor(Date.now() / 60_000),
  network: networkOf(steam.SystemNetworkStore, navigator.onLine),
  battery: batteryOf(steam.SystemPowerStore),
});

const WAVES = ["M12 19h.01", "M9 15.7a4.5 4.5 0 0 1 6 0", "M6 12.4a9 9 0 0 1 12 0", "M3 9.1a13.5 13.5 0 0 1 18 0"];
function NetworkIcon({ network }: { network: Network }) {
  const label = network.kind === "wifi" ? `Wi-Fi ${network.level}/4` : t(network.kind);
  const shape = {
    wifi: () => <>{WAVES.map((wave, i) => <path key={wave} d={wave} opacity={network.kind === "wifi" && i < network.level ? 1 : 0.28} strokeWidth={i ? 2 : 3} />)}</>,
    wired: () => <><rect x="9" y="3.5" width="6" height="5" rx="1.2" /><rect x="3.5" y="15.5" width="6" height="5" rx="1.2" /><rect x="14.5" y="15.5" width="6" height="5" rx="1.2" /><path d="M12 8.5V12M6.5 15.5V12h11v3.5" /></>,
    online: () => <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17c-5-5-5-12 0-17" /></>,
    offline: () => <>{WAVES.map((wave) => <path key={wave} d={wave} opacity="0.28" />)}<path d="M4 4l16 16" /></>,
  }[network.kind]();
  return <span className={`corner-net is-${network.kind}`} role="img" aria-label={label}>{icon(shape)}</span>;
}

const BatteryIcon = ({ percent, charging }: Battery) => (
  <span className={`corner-battery${charging ? " is-charging" : percent <= 15 ? " is-low" : ""}`}>
    <svg viewBox="0 0 34 18" aria-hidden="true">
      <rect x="1" y="1" width="28" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" opacity=".6" />
      <path d="M31.5 6.5v5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />
      <rect className="corner-level" x="3.8" y="3.8" width={Math.max(2, 22.4 * percent / 100)} height="10.4" rx="2.6" />
      {charging && <path className="corner-bolt" d="M16.5 2.5l-5.5 7.5h3.6l-1.1 5.5 5.5-7.5h-3.6z" />}
    </svg>
    {percent}%
  </span>
);

export function Corner({ children }: { children?: ReactNode }) {
  const [now, setNow] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setNow((old) => {
      const next = read();
      return JSON.stringify(old) === JSON.stringify(next) ? old : next;
    }), 1000);
    return () => clearInterval(timer);
  }, []);
  const date = new Date(now.minute * 60_000);
  return (
    <div className="corner">
      {children}
      <span className="corner-date">{date.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}</span>
      <span className="corner-time">{date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}</span>
      <NetworkIcon network={now.network} />
      {now.battery && <BatteryIcon {...now.battery} />}
    </div>
  );
}
