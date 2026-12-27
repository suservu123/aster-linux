/** "45 min", "12.5 h", "340 h", in the given language. */
export function playedTime(minutes: number, locale: string): string {
  const [unit, value] = minutes < 60 ? ["minute", minutes] : ["hour", minutes / 60];
  return new Intl.NumberFormat(locale, {
    style: "unit", unit: unit as string, unitDisplay: "short", maximumFractionDigits: (value as number) < 100 ? 1 : 0,
  }).format(value as number);
}

/** "78.7 GB" */
export const diskSize = (bytes: number, locale: string) =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1024 ** 3)} GB`;
export const speedOf = (bytes: number, locale: string) =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1e6)} MB/s`;

/** "today", "yesterday", "3 days ago", "2 months ago"; counts calendar days. */
export function lastPlayed(seconds: number, now: Date, locale: string): string {
  const then = new Date(seconds * 1000);
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.max(0, Math.round((midnight(now) - midnight(then)) / 86_400_000));
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (days < 30) return format.format(-days, "day");
  if (days < 365) return format.format(-Math.floor(days / 30), "month");
  return format.format(-Math.floor(days / 365), "year");
}
