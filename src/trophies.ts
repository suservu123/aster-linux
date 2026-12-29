import { note } from "./log.ts";
// A game's achievements as Steam keeps them: what is still locked, nearest first, and what is done, latest first.
export interface Trophy { id: string; name: string; note: string; image: string; hidden: boolean; when: number; /** The share of all players who have it, 0 to 100. */ common: number; /** How far a counted one is, 0 to 1; null when it is not counted. */ part: number | null }
export interface Trophies { locked: Trophy[]; done: Trophy[] }

export function trophiesOf(answer: any): Trophies | null {
  const all: any[] | undefined = answer?.data?.rgAchievements;
  if (!all?.length) return null;
  const trophy = (one: any): Trophy => ({
    id: one.strID, name: one.strName, note: one.strDescription ?? "", image: one.strImage ?? "", hidden: !one.bAchieved && !!one.bHidden, when: one.rtUnlocked ?? 0, common: one.flAchieved ?? 0,
    part: !one.bAchieved && one.flMaxProgress > 1 ? Math.max(0, Math.min(1, (one.flCurrentProgress ?? 0) / one.flMaxProgress)) : null,
  });
  return {
    locked: all.filter((one) => !one.bAchieved).map(trophy).sort((a, b) => (b.part ?? 0) - (a.part ?? 0) || b.common - a.common),
    done: all.filter((one) => one.bAchieved).map(trophy).sort((a, b) => b.when - a.when),
  };
}

export interface Tally { done: number; total: number }

/** Steam's summary of a game often lacks its achievements until its own page was opened; its progress cache may know them. */
export function tallyOf(summary: any, cached: any): Tally | undefined {
  if (summary?.nTotal > 0) return { done: summary.nAchieved ?? 0, total: summary.nTotal };
  return cached?.total > 0 ? { done: cached.unlocked ?? 0, total: cached.total } : undefined;
}

/** Null when Steam does not say within a few seconds. */
export async function loadTrophies(id: number): Promise<Trophies | null> {
  const answer: any = await Promise.race([
    Promise.resolve((globalThis as any).SteamClient?.Apps?.GetMyAchievementsForApp?.(String(id))).catch((error) => ({ message: String(error) })),
    new Promise((resolve) => setTimeout(resolve, 4000, { message: "no answer" })),
  ]);
  const found = trophiesOf(answer);
  if (!found) note(`achievements of ${id}: result ${answer?.result}, ${answer?.data?.rgAchievements?.length ?? "no"} listed ${answer?.message ?? ""}`);
  return found;
}
