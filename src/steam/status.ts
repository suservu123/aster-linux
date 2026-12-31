// Reads network and battery state.
//
// Used by: ../animation/eye/timing.ts, ../components/Corner.tsx, ../components/corner/battery.tsx,
//   ../components/corner/network.tsx, ../components/corner/pads.tsx, ../components/corner/places.tsx, ../index.tsx,
//   ../pages/Wifi.tsx, ../pages/settings/System.tsx

export type Network = { kind: "wifi"; level: number } | { kind: "wired" | "online" | "offline" };
export interface Battery {
  percent: number;
  charging: boolean;
}

const WIRED = 1,
  WIRELESS = 2,
  CONNECTED = 5;
const BUSY = [4, 6];

export function networkOf(store: any, online: boolean): Network {
  const points: any[] = (store?.accessPoints ?? []).filter((point: any) => point?.state === CONNECTED);
  if (points.some((point) => point.type === WIRED)) return { kind: "wired" };
  const wifi = points.find((point) => point.type === WIRELESS);
  if (wifi) return { kind: "wifi", level: Math.max(1, Math.min(4, wifi.wirelessAPInfo?.estrength ?? 4)) };
  return { kind: online ? "online" : "offline" };
}

export function batteryOf(store: any): Battery | null {
  const { bHasBattery, flLevel, flBatteryLevel, eACState, eBatteryState } = store?.batteryState ?? {};
  const level = flLevel ?? flBatteryLevel ?? store?.m_flBatteryLevel;
  return bHasBattery && Number.isFinite(level)
    ? { percent: eBatteryState === 3 ? 100 : Math.min(Math.round(level * 100), 99), charging: eACState >= 2 }
    : null;
}

export const needOf = (battery: Battery | null): 0 | 1 | 2 | 3 =>
  !battery || battery.charging || battery.percent >= 20 ? 0 : battery.percent >= 10 ? 1 : battery.percent > 5 ? 2 : 3;

export interface Cable {
  state: "connected" | "busy" | "idle" | "unplugged";
  speed: number;
}

export function cableOf(store: any): Cable | null {
  const sockets = ((store?.accessPoints ?? []) as any[])
    .filter((point) => point?.type === WIRED)
    .map((point): Cable => {
      const wired = point.m_DeviceInfo?.wired;
      const state =
        point.state === CONNECTED
          ? "connected"
          : wired?.is_cable_present === false || !point.state
            ? "unplugged"
            : BUSY.includes(point.state)
              ? "busy"
              : "idle";
      return { state, speed: state === "connected" ? wired?.speed_mbit || 0 : 0 };
    });
  const order = ["connected", "busy", "idle", "unplugged"];
  return sockets.sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state))[0] ?? null;
}

export interface Wifi {
  name: string;
  level: number;
  locked: boolean;
  state: "connected" | "busy" | null;
  device: number;
  id: number;
}

export function wifiOf(store: any): Wifi[] {
  const found = new Map<string, Wifi>();
  const all = ((store?.presentAccessPoints ?? []) as any[])
    .filter((point) => point.type === WIRELESS && point.wirelessAPInfo?.ssid)
    .map((point): Wifi => ({
      name: point.wirelessAPInfo.ssid,
      level: Math.max(1, Math.min(4, point.wirelessAPInfo.estrength ?? 1)),
      locked: !!point.showAsLocked,
      state: point.isConnected ? "connected" : point.isConnectable ? null : "busy",
      device: point.deviceId,
      id: point.deviceWapId,
    }));
  const rank = ({ state, level }: Wifi) => (state === "connected" ? 10 : state ? 5 : 0) + level;
  for (const one of all.sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name)))
    if (!found.has(one.name)) found.set(one.name, one);
  return [...found.values()];
}
