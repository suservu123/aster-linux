// Achievements of a game.
//
// Uses: ../core/log.ts
// Used by: ../home/hooks/useScenes.ts, ../home/hooks/useTrophyRoom.ts, ../pages/TrophyRoom.tsx, ./steam.ts

import { note } from "../core/log.ts";
export interface Trophy {
  id: string;
  name: string;
  note: string;
  image: string;
  hidden: boolean;
  when: number;
  common: number;
  part: number | null;
}
export interface Trophies {
  locked: Trophy[];
  done: Trophy[];
}

export function trophiesOf(answer: any): Trophies | null {
  const all: any[] | undefined = answer?.data?.rgAchievements;
  if (!all?.length) return null;
  const trophy = (one: any): Trophy => ({
    id: one.strID,
    name: one.strName,
    note: one.strDescription ?? "",
    image: one.strImage ?? "",
    hidden: !one.bAchieved && !!one.bHidden,
    when: one.rtUnlocked ?? 0,
    common: one.flAchieved ?? 0,
    part:
      !one.bAchieved && one.flMaxProgress > 1
        ? Math.max(0, Math.min(1, (one.flCurrentProgress ?? 0) / one.flMaxProgress))
        : null,
  });
  return {
    locked: all
      .filter((one) => !one.bAchieved)
      .map(trophy)
      .sort((a, b) => (b.part ?? 0) - (a.part ?? 0) || b.common - a.common),
    done: all
      .filter((one) => one.bAchieved)
      .map(trophy)
      .sort((a, b) => b.when - a.when),
  };
}

export interface Tally {
  done: number;
  total: number;
}

export function tallyOf(summary: any, cached: any): Tally | undefined {
  if (summary?.nTotal > 0) return { done: summary.nAchieved ?? 0, total: summary.nTotal };
  return cached?.total > 0 ? { done: cached.unlocked ?? 0, total: cached.total } : undefined;
}

export async function loadTrophies(id: number): Promise<Trophies | null> {
  const answer: any = await Promise.race([
    Promise.resolve((globalThis as any).SteamClient?.Apps?.GetMyAchievementsForApp?.(String(id))).catch((error) => ({
      message: String(error),
    })),
    new Promise((resolve) => setTimeout(resolve, 4000, { message: "no answer" })),
  ]);
  const found = trophiesOf(answer);
  if (!found)
    note(
      `achievements of ${id}: result ${answer?.result}, ${answer?.data?.rgAchievements?.length ?? "no"} listed ${answer?.message ?? ""}`,
    );
  return found;
}
