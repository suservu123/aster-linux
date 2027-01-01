// The top right corner: controllers, network, battery, clock and shortcut icons.
//
// Uses: ../animation/NapCrab.tsx, ../animation/eye/signals.ts, ./corner/battery.tsx, ./corner/network.tsx,
//   ./corner/pads.tsx, ./corner/places.tsx, ./corner/steamStores.ts, ./notice.tsx, ../core/front.ts, ../core/i18n.ts,
//   ../core/settings.ts, ../core/words.ts, ../input/pads.ts, ../steam/status.ts
// Used by: ../home/view/TopBar.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx

import { CrabFigure } from "../animation/NapCrab";
import { steam } from "./corner/steamStores";
import { useUpdate } from "./notice";
import { w } from "../core/words";
import { Navigation } from "@decky/ui";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { every } from "../core/front";
import { activePad, feel } from "../animation/eye/signals";
import { locale, t } from "../core/i18n";

import { padsOf } from "../input/pads";
import { useSettings } from "../core/settings";
import { batteryOf, needOf, networkOf } from "../steam/status";
import { type CornerButton, type Going, cornerPlaces, toggleMute, openUpdate } from "./corner/places";
import { START_MS, REMIND_MS, BatteryIcon } from "./corner/battery";
import { Pads } from "./corner/pads";
import { NetworkIcon } from "./corner/network";

const read = () => ({
  minute: Math.floor(Date.now() / 60_000),
  network: networkOf(steam.SystemNetworkStore, navigator.onLine),
  battery: batteryOf(steam.SystemPowerStore),
  pads: padsOf(steam.ControllerStore),
  active: activePad,
});

let told: string | null = null;
const REST_MS = 500;

export function Corner({
  at,
  onNetwork,
  place,
  onPlace,
}: {
  at: CornerButton | null;
  onNetwork: () => void;
  place?: Going;
  onPlace: (place: Going) => void;
}) {
  const [now, setNow] = useState(read);
  useEffect(() => {
    return every(1000, () =>
      setNow((old) => {
        const next = read();
        return JSON.stringify(old) === JSON.stringify(next) ? old : next;
      }),
    );
  }, []);
  const need = needOf(now.battery),
    trouble = now.network.kind === "offline" ? "offline" : need ? `worry${need}` : null;
  useEffect(() => {
    const tell = () => feel(trouble === "offline" ? trouble : trouble ? "worry" : "cheer");
    const first =
      trouble !== told &&
      setTimeout(
        () => {
          told = trouble;
          tell();
        },
        told === null ? START_MS : 0,
      );
    const again = need === 3 && every(REMIND_MS, tell);
    return () => {
      clearTimeout(first || undefined);
      again && again();
    };
  }, [trouble]);
  const root = useRef<HTMLDivElement>(null),
    rest = useRef<ReturnType<typeof setTimeout>>(undefined),
    [over, setOver] = useState<string | null>(null);
  const restOn = (one: string | null) => {
    clearTimeout(rest.current);
    if (one) rest.current = setTimeout(() => setOver(one), REST_MS);
    else setOver(null);
  };
  useEffect(() => {
    const doc = root.current!.ownerDocument,
      stop = new AbortController(),
      away = () => restOn(null);
    for (const name of ["pointerdown", "keydown", "vgp_onbuttondown", "vgp_ondirection"])
      doc.addEventListener(name, away, { signal: stop.signal, capture: true, passive: true });
    return () => {
      stop.abort();
      clearTimeout(rest.current);
    };
  }, []);
  const hover = (one: string) => ({
    onPointerMove: (event: PointerEvent) => {
      if (event.pointerType === "mouse" && (event.movementX || event.movementY) && over !== one) restOn(one);
    },
    onPointerLeave: () => restOn(null),
  });
  const date = new Date(now.minute * 60_000),
    found = useUpdate();
  const { muted, duo } = useSettings();
  const nameOf = (one: "update" | "sound" | Going) =>
    one === "sound"
      ? w(muted ? "unmute" : "mute")
      : one === "update"
        ? `${w("update")} ${found.at === "newer" ? found.release.version : ""}`
        : t(one);
  return (
    <div className="corner" ref={root}>
      <Pads pads={now.pads} active={now.active} />
      <NetworkIcon network={now.network} focused={at === "wifi"} onPress={onNetwork} />
      {now.battery && <BatteryIcon {...now.battery} focused={at === "battery"} />}
      <span className="corner-date">
        {date.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}
      </span>
      <span className="corner-time">{date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}</span>
      <div className="corner-places">
        {cornerPlaces(place).map(([one, icon]) => (
          <span
            key={one}
            role="button"
            aria-label={nameOf(one)}
            data-seat={one}
            {...hover(one)}
            className={`corner-button corner-place${one === "update" ? " is-new" : one === "sound" && muted ? " is-muted" : ""}${at === one ? " is-focused" : ""}`}
            onClick={() => (one === "sound" ? toggleMute() : one === "update" ? openUpdate() : onPlace(one))}
          >
            {icon}
            {one === "update" && duo && (
              <span className="update-crab" aria-hidden>
                <CrabFigure />
              </span>
            )}
            {(over ?? at) === one && <span className="btn-tip">{nameOf(one)}</span>}
          </span>
        ))}
        <span
          role="button"
          aria-label={w("quick")}
          className="corner-button corner-place corner-quick"
          {...hover("quick")}
          onClick={() => Navigation.OpenQuickAccessMenu()}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
          {over === "quick" && <span className="btn-tip">{w("quick")}</span>}
        </span>
      </div>
    </div>
  );
}
