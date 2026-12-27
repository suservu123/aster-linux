// The network and battery as Steam's own stores know them.

export type Network = { kind: "wifi"; level: number } | { kind: "wired" | "online" | "offline" };
export interface Battery { percent: number; charging: boolean }

const WIRED = 1, WIRELESS = 2, CONNECTED = 5;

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
  const { bHasBattery, flLevel, flBatteryLevel, eACState } = store?.batteryState ?? {};
  const level = flLevel ?? flBatteryLevel ?? store?.m_flBatteryLevel;
  // 1 is running on the battery; 2 and 3 are a charger, the last a slow one.
  return bHasBattery && Number.isFinite(level) ? { percent: Math.round(level * 100), charging: eACState >= 2 } : null;
}
