// The network and battery as Steam's own stores know them.

export type Network = { kind: "wifi"; level: number } | { kind: "wired" | "online" | "offline" };
export interface Battery { percent: number; charging: boolean }

const WIRED = 1, WIRELESS = 2, CONNECTED = 5;
const BUSY = [4, 6]; // connecting, trying again

/** The cable wins over Wi-Fi, as it does for the traffic. Where Steam does not manage the network, only on or off is known. */
export function networkOf(store: any, online: boolean): Network {
  const points: any[] = (store?.accessPoints ?? []).filter((point: any) => point?.state === CONNECTED);
  if (points.some((point) => point.type === WIRED)) return { kind: "wired" };
  const wifi = points.find((point) => point.type === WIRELESS);
  if (wifi) return { kind: "wifi", level: Math.max(1, Math.min(4, wifi.wirelessAPInfo?.estrength ?? 4)) };
  return { kind: online ? "online" : "offline" };
}

/** Null on a computer without one. */
export function batteryOf(store: any): Battery | null {
  const { bHasBattery, flLevel, flBatteryLevel, eACState, eBatteryState } = store?.batteryState ?? {};
  const level = flLevel ?? flBatteryLevel ?? store?.m_flBatteryLevel;
  // As Steam shows it: 100% only once the battery itself says it is full (state 3).
  // 1 is running on the battery; 2 and 3 are a charger, the last a slow one.
  return bHasBattery && Number.isFinite(level) ? { percent: eBatteryState === 3 ? 100 : Math.min(Math.round(level * 100), 99), charging: eACState >= 2 } : null;
}

/** How badly it needs a charger: 1 below 20%, 2 below 10%, 3 for the last 5%. */
export const needOf = (battery: Battery | null): 0 | 1 | 2 | 3 =>
  !battery || battery.charging || battery.percent >= 20 ? 0 : battery.percent >= 10 ? 1 : battery.percent > 5 ? 2 : 3;

export interface Cable { state: "connected" | "busy" | "idle" | "unplugged"; /** In Mbit/s; 0 when unknown. */ speed: number }

/** Null without a network socket. With several, the one in use counts. */
export function cableOf(store: any): Cable | null {
  const sockets = ((store?.accessPoints ?? []) as any[]).filter((point) => point?.type === WIRED).map((point): Cable => {
    const wired = point.m_DeviceInfo?.wired;
    const state = point.state === CONNECTED ? "connected" : wired?.is_cable_present === false || !point.state ? "unplugged" : BUSY.includes(point.state) ? "busy" : "idle";
    return { state, speed: state === "connected" ? wired?.speed_mbit || 0 : 0 };
  });
  const order = ["connected", "busy", "idle", "unplugged"];
  return sockets.sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state))[0] ?? null;
}

export interface Wifi { name: string; level: number; locked: boolean; state: "connected" | "busy" | null; device: number; id: number }

/** The networks in reach: the connected one first, then the strongest; one entry per name, however many routers carry it. */
export function wifiOf(store: any): Wifi[] {
  const found = new Map<string, Wifi>();
  const all = ((store?.presentAccessPoints ?? []) as any[]).filter((point) => point.type === WIRELESS && point.wirelessAPInfo?.ssid).map((point): Wifi => ({
    name: point.wirelessAPInfo.ssid, level: Math.max(1, Math.min(4, point.wirelessAPInfo.estrength ?? 1)), locked: !!point.showAsLocked,
    state: point.isConnected ? "connected" : point.isConnectable ? null : "busy", device: point.deviceId, id: point.deviceWapId,
  }));
  const rank = ({ state, level }: Wifi) => (state === "connected" ? 10 : state ? 5 : 0) + level;
  for (const one of all.sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name))) if (!found.has(one.name)) found.set(one.name, one);
  return [...found.values()];
}
