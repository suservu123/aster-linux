// Works out what kind of device and screen this is.
//
// Used by: ./prefs.ts, ./screen.ts, ../pages/settings/Misc.tsx, ../pages/settings/System.tsx,
//   ../video/player/playIn.ts, ../video/quality.ts

export type Known = boolean | null;
export interface Screen {
  external: Known;
  inches: number | null;
}

const TV_INCHES = 39,
  SLEPT_MS = 4000,
  LOST = 0.2,
  ENOUGH = 48;

export function screenOf(state: any): Screen {
  const on = ((state?.displays ?? []) as any[]).filter((one) => one?.is_enabled ?? true),
    one = on.find((each) => each.is_primary) ?? (on.length === 1 ? on[0] : undefined);
  if (!one) return { external: null, inches: null };
  const inches = Math.hypot(one.width_mm || 0, one.height_mm || 0) / 25.4;
  return {
    external: typeof one.is_internal === "boolean" ? !one.is_internal : null,
    inches: inches > 3 ? Math.round(inches * 10) / 10 : null,
  };
}

export const SCREENS = ["auto", "handheld", "tv"] as const;
export type ScreenKind = (typeof SCREENS)[number];
export const isTv = (chosen: ScreenKind, { external, inches }: Screen) =>
  chosen === "tv" || (chosen === "auto" && external === true && (inches ?? 0) >= TV_INCHES);

export const hasSlept = (before: { wall: number; page: number }, now: typeof before) =>
  now.wall - before.wall - (now.page - before.page) > SLEPT_MS;

export const isTooHeavy = (dropped: number, total: number) => total >= ENOUGH && dropped / total > LOST;
export const smallerThan = (lines: number) => (lines > 1080 ? 1080 : lines > 720 ? 720 : 480);

const has = (value: unknown): Known => (typeof value === "boolean" ? value : null);
export function partsOf(steam: any) {
  const network = steam?.SystemNetworkStore,
    points: any[] | undefined = network?.accessPoints && [...network.accessPoints];
  return {
    battery: has(steam?.SystemPowerStore?.batteryState?.bHasBattery),
    wifi: has(network?.hasWirelessDevice) ?? (points?.some((one) => one?.type === 2) || null),
    ethernet: points ? points.some((one) => one?.type === 1) || null : null,
  };
}
