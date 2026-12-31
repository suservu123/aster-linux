// Wi-Fi list.
//
// Uses: ../components/corner/network.tsx, ../core/i18n.ts, ../steam/status.ts, ../steam/steam.ts, ../theme/icons.tsx
// Used by: ../home/controls/actions.ts, ../home/hooks/usePanels.ts, ../home/view/TopBar.tsx, ./settings/System.tsx

import { ConfirmModal, showModal, TextField } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { bars, CABLE } from "../components/corner/network";
import { icon } from "../theme/icons";
import { t } from "../core/i18n";
import { cableOf, wifiOf, type Wifi } from "../steam/status";
import { openNetworkSettings } from "../steam/steam";

const store = () => (globalThis as any).SystemNetworkStore;
export const canManageWifi = () => !!store()?.networkManagementAvailable;

function Password({
  name,
  failed,
  onSubmit,
  closeModal,
}: {
  name: string;
  failed: boolean;
  onSubmit: (password: string) => void;
  closeModal?: () => void;
}) {
  const [password, setPassword] = useState("");
  return (
    <ConfirmModal
      strTitle={name}
      strDescription={t(failed ? "wrongPassword" : "password")}
      strOKButtonText={t("connect")}
      bOKDisabled={!password}
      closeModal={closeModal}
      onOK={() => {
        closeModal?.();
        onSubmit(password);
      }}
    >
      <TextField bIsPassword focusOnMount value={password} onChange={(event) => setPassword(event.target.value)} />
    </ConfirmModal>
  );
}

export interface WifiRow {
  key: string;
  label: string;
  note?: string;
  cable?: boolean;
  network?: Wifi;
  run?: () => void;
}

export function useWifi(open: boolean): WifiRow[] {
  const read = () => ({ cable: cableOf(store()), on: !!store()?.isWifiEnabled, networks: wifiOf(store()) });
  const [now, setNow] = useState(read);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    const look = () =>
      setNow((old) => {
        const next = read();
        return JSON.stringify(old) === JSON.stringify(next) ? old : next;
      });
    look();
    store().StartScanningForNetworks();
    const timer = setInterval(look, 700);
    return () => {
      clearInterval(timer);
      store().StopScanningForNetworks();
    };
  }, [open]);
  const connect = async (network: Wifi, password: string) => {
    setBusy(network.name);
    const done = await store()
      .Connect({ deviceId: network.device, deviceWapId: network.id, credentials: { username: "", password } })
      .catch(() => false);
    setBusy(null);
    if (!done) ask(network, true);
  };
  const ask = (network: Wifi, failed = false) => {
    if (network.locked)
      showModal(
        <Password name={network.name} failed={failed} onSubmit={(password) => void connect(network, password)} />,
      );
    else if (failed)
      showModal(<ConfirmModal strTitle={network.name} strDescription={t("notConnected")} bAlertDialog />);
  };
  const { cable } = now;
  const speed = cable?.speed ? ` · ${cable.speed >= 1000 ? `${cable.speed / 1000} Gbps` : `${cable.speed} Mbps`}` : "";
  return [
    ...(cable
      ? [
          {
            key: "cable",
            label: "Ethernet",
            cable: true,
            run: openNetworkSettings,
            note:
              t(
                ({ connected: "online", busy: "connecting", idle: "disconnected", unplugged: "noCable" } as const)[
                  cable.state
                ],
              ) + speed,
          },
        ]
      : []),
    { key: "power", label: "Wi-Fi", note: t(now.on ? "on" : "off"), run: () => store().SetWifiEnabled(!now.on) },
    ...(now.on ? now.networks : []).map((network): WifiRow => ({
      key: `wifi ${network.name}`,
      label: network.name,
      network,
      note:
        network.state === "connected"
          ? t("online")
          : network.state === "busy" || busy === network.name
            ? t("connecting")
            : undefined,
      run:
        network.state || busy
          ? undefined
          : () => {
              const saved = savedPassword(network);
              if (network.locked && !saved) ask(network);
              else void connect(network, saved);
            },
    })),
    { key: "settings", label: t("networkSettings"), run: openNetworkSettings },
  ];
}

const savedPassword = ({ device, id }: Wifi): string =>
  store().presentAccessPoints.find((point: any) => point.deviceId === device && point.deviceWapId === id)
    ?.wirelessAPInfo?.password ?? "";

export function WifiPanel({ rows, at, onPick }: { rows: WifiRow[]; at: number; onPick: (at: number) => void }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [at]);
  return (
    <div className="options wifi" role="menu" ref={list}>
      {rows.map(({ key, label, note, cable, network }, i) => (
        <div key={key} role="menuitem" className={`option${i === at ? " is-focused" : ""}`} onClick={() => onPick(i)}>
          {cable && icon(CABLE)}
          {network && bars(network.level)}
          <span className="wifi-name">{label}</span>
          {note && <span className="wifi-note">{note}</span>}
          {network?.locked && !note && (
            <svg
              className="wifi-lock"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-label={t("password")}
            >
              <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.4" />
              <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
