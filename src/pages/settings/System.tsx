// Performance, network and storage settings.
//
// Uses: ../../components/notice.tsx, ../../core/format.ts, ../../core/i18n.ts, ../../core/machine.ts,
//   ../../core/screen.ts, ../../core/words.ts, ../../home/Home.tsx, ../Wifi.tsx, ../rows.tsx, ./shared.tsx,
//   ../../steam/drives.ts, ../../steam/status.ts, ../../steam/steam.ts, ../../video/quality.ts,
//   ../../video/upscale.ts
// Used by: ../panes.tsx

import { Navigation } from "@decky/ui";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cableOf, networkOf } from "../../steam/status";
import { readDrives, type Drive } from "../../steam/drives";
import { diskSize } from "../../core/format";
import { openHomeAt } from "../../home/Home";
import { locale } from "../../core/i18n";
import { partsOf } from "../../core/machine";
import { levelNow, MODES } from "../../video/quality";
import { machineText } from "../../core/screen";
import type { Row } from "../rows";
import { showText } from "../../components/notice";
import { gameById, openNetworkSettings } from "../../steam/steam";
import { refreshRate } from "../../video/upscale";
import { canManageWifi, useWifi } from "../Wifi";
import { w } from "../../core/words";
import { type Pane, useRows, Facts, useTick, steam } from "./shared";

const PINS = [70, 95, 120, 145, 170, 195];

export function Performance(): Pane {
  const { choice, toggle } = useRows(),
    host = useRef<HTMLDivElement>(null);
  const [hz, setHz] = useState(0);
  const measure = () => {
    setHz(0);
    void refreshRate(host.current!.ownerDocument.defaultView!).then((found) => setHz(Math.round(found)));
  };
  useEffect(measure, []);
  const heap = (globalThis.performance as any).memory?.usedJSHeapSize,
    level = levelNow();
  return {
    art: (
      <div className="chip-view" ref={host}>
        <svg className={`chip is-level-${level}`} viewBox="0 0 265 265" aria-hidden="true">
          <defs>
            <linearGradient id="chip-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a5b80" />
              <stop offset=".5" stopColor="#1a2540" />
              <stop offset="1" stopColor="#0a1122" />
            </linearGradient>
          </defs>
          {PINS.flatMap((n, i) => [
            `M${n} 52V${18 - (i % 2) * 14}`,
            `M${n} 213V${247 + (i % 2) * 14}`,
            `M52 ${n}H${18 - (i % 2) * 14}`,
            `M213 ${n}H${247 + (i % 2) * 14}`,
          ]).map((d, i) => (
            <path key={d} className="chip-pin" d={d} style={{ animationDelay: `${(i % 7) * 0.35}s` }} />
          ))}
          <rect x="48" y="48" width="169" height="169" rx="20" fill="#0c1426" stroke="#5d7099" strokeOpacity=".6" />
          <rect
            x="70"
            y="70"
            width="125"
            height="125"
            rx="13"
            fill="url(#chip-top)"
            stroke="#fff"
            strokeOpacity=".28"
          />
          <circle cx="132.500" cy="132.500" r="22" className="chip-core" />
          <path fill="#f5f7ff" d="M132.500 88.500a44 44 0 0 1 0 88V161a28.500 28.500 0 0 0 0-57z" />
        </svg>
        <div className="view-side">
          <h2>{w(level === 2 ? "quality2" : level ? "balanced" : "saver")}</h2>
          <p>{w("level")}</p>
          <Facts
            of={[
              [w("refresh"), hz ? `${hz} Hz` : "…"],
              ...(heap ? [[w("memory"), `${Math.round(heap / 1e6)} MB`] as [string, string]] : []),
            ]}
          />
        </div>
      </div>
    ),
    rows: [
      choice("mode", "mode", MODES, ["auto", "quality2", "balanced", "saver"], "modeNote"),
      ...(partsOf(globalThis).battery ? [toggle("lowPower", "lowPower", "lowPowerNote")] : []),
      { kind: "press", id: "measure", label: w("measure"), note: w("noChip"), run: measure },
      {
        kind: "press",
        id: "machine",
        label: w("machine"),
        note: w("machineNote"),
        run: () => void machineText(host.current!.ownerDocument.defaultView!).then(showText),
      },
    ],
  };
}

export function Network(): Pane {
  useTick(1000);
  const wifi = useWifi(canManageWifi()),
    now = networkOf(steam.SystemNetworkStore, navigator.onLine),
    cable = cableOf(steam.SystemNetworkStore);
  const online = now.kind !== "offline",
    name = wifi.find(({ network }) => network?.state === "connected")?.label;
  const speed =
    now.kind === "wired" && cable?.speed
      ? cable.speed >= 1000
        ? `${cable.speed / 1000} Gbps`
        : `${cable.speed} Mbps`
      : null;
  const node = (label: string, children: ReactNode) => (
    <div className="net-node">
      <span>
        <svg viewBox="0 0 64 64">{children}</svg>
      </span>
      <b>{label}</b>
    </div>
  );
  return {
    art: (
      <div className={`net-view${online ? " is-online" : ""} is-${now.kind}`}>
        <div className="net-line">
          {node(
            w("device"),
            <>
              <rect x="5" y="17" width="54" height="30" rx="9" />
              <rect x="18" y="22" width="28" height="20" rx="2" />
              <circle cx="11.500" cy="28" r="2" />
              <circle cx="52.500" cy="28" r="2" />
            </>,
          )}
          <i className="net-way" />
          {node(
            w("router"),
            <>
              <rect x="8" y="34" width="48" height="16" rx="6" />
              <path d="M18 34V14M46 34V14M17 42h.1M25 42h.1M33 42h14" />
            </>,
          )}
          <i className="net-way is-far" />
          {node(
            w("internet"),
            <>
              <circle cx="32" cy="32" r="22" />
              <path d="M10 32h44M32 10c13 13 13 31 0 44c-13-13-13-31 0-44" />
            </>,
          )}
        </div>
        <Facts
          of={[
            [
              now.kind === "wired" ? w("cable") : w("wifi"),
              online ? (name && now.kind === "wifi" ? name : w("online")) : w("noNetwork"),
            ],
            ...(now.kind === "wifi" ? [[w("signal"), `${now.level}/4`] as [string, string]] : []),
            ...(speed ? [[w("speed"), speed] as [string, string]] : []),
          ]}
        />
      </div>
    ),
    rows: canManageWifi()
      ? wifi.map((row): Row => ({
          kind: "press",
          id: row.key,
          label: row.label,
          value: row.note,
          run: () => row.run?.(),
        }))
      : [{ kind: "press", id: "settings", label: w("steamNetwork"), note: w("inSteam"), run: openNetworkSettings }],
  };
}

export function Storage(): Pane {
  const [drives, setDrives] = useState<Drive[] | null>(null),
    [at, setAt] = useState(0);
  useEffect(() => {
    let current = true;
    readDrives()
      .catch(() => [])
      .then((found) => {
        if (!current) return;
        setDrives(found);
        setAt(
          Math.max(
            0,
            found.findIndex(({ standard }) => standard),
          ),
        );
      });
    return () => {
      current = false;
    };
  }, []);
  const drive = drives?.[at],
    part = (bytes: number) => ({ flexGrow: drive?.total ? bytes / drive.total : 0 }),
    size = (bytes: number) => diskSize(bytes, locale);
  const tight = !!drive && drive.total > 0 && drive.free / drive.total < 0.1;
  return {
    art: (
      <div className="disk-view">
        <svg className="disk" viewBox="0 0 300 190" aria-hidden="true">
          <defs>
            <linearGradient id="dk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5b6d96" />
              <stop offset=".5" stopColor="#1d2946" />
              <stop offset="1" stopColor="#0a1122" />
            </linearGradient>
          </defs>
          {drive?.card ? (
            <>
              <path
                d="M92 14H176L212 50V168a10 10 0 0 1-10 10H92a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z"
                fill="url(#dk)"
                stroke="#fff"
                strokeOpacity=".35"
              />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={96 + i * 17} y="26" width="9" height="26" rx="2" fill="#e9c46a" />
              ))}
            </>
          ) : (
            <>
              <rect x="14" y="44" width="272" height="102" rx="12" fill="url(#dk)" stroke="#fff" strokeOpacity=".3" />
              <rect x="40" y="62" width="62" height="66" rx="5" fill="#0b1326" stroke="#8ea2cf" strokeOpacity=".5" />
              <rect x="116" y="62" width="62" height="66" rx="5" fill="#0b1326" stroke="#8ea2cf" strokeOpacity=".5" />
              <rect
                x="192"
                y="74"
                width="40"
                height="42"
                rx="4"
                fill="#0b1326"
                stroke="var(--aster-accent)"
                strokeOpacity=".8"
              />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <rect key={i} x="264" y={54 + i * 11} width="20" height="6" rx="1.500" fill="#e9c46a" />
              ))}
            </>
          )}
        </svg>
        <div className="view-side">
          {drive ? (
            <>
              <h2>
                {size(drive.free)}{" "}
                <small>
                  {w("free")} {size(drive.total)}
                </small>
              </h2>
              <p className={tight ? "is-tight" : ""}>
                {w(drive.card ? "card" : "inside")}
                {tight && ` · ${w("wantsRoom")}`}
              </p>
              <div className="disk-bar">
                <i className="is-games" style={part(drive.games)} />
                <i className="is-other" style={part(drive.other)} />
                <i className="is-free" style={part(drive.free)} />
              </div>
              <ul className="disk-key">
                <li className="is-games">
                  {w("games")} <b>{size(drive.games)}</b>
                </li>
                <li className="is-other">
                  {w("other")} <b>{size(drive.other)}</b>
                </li>
                <li className="is-free">
                  {w("room")} <b>{size(drive.free)}</b>
                </li>
              </ul>
            </>
          ) : (
            <h2>{drives ? w("noDrives") : "…"}</h2>
          )}
        </div>
      </div>
    ),
    rows: [
      ...(drives && drives.length > 1
        ? [
            {
              kind: "choice",
              id: "drive",
              label: w("drive"),
              names: drives.map(({ name }) => name),
              at,
              set: setAt,
            } as Row,
          ]
        : []),
      {
        kind: "press",
        id: "manage",
        label: w("manage"),
        note: w("inSteam"),
        run: () => Navigation.Navigate("/settings/storage"),
      },
      ...(drive?.apps ?? []).slice(0, 12).map((app): Row => ({
        kind: "press",
        id: `app${app.id}`,
        label: gameById(app.id)?.name || app.name,
        value: size(app.bytes),
        off: !gameById(app.id),
        run: () => openHomeAt("page", app.id),
      })),
    ],
  };
}
