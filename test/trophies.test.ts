import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTrophies, tallyOf } from "../src/steam/trophies.ts";

test("a game's achievements are found when Steam's summary lacks them", async () => {
  assert.deepEqual(tallyOf({ nAchieved: 9, nTotal: 35 }, undefined), { done: 9, total: 35 });
  assert.deepEqual(tallyOf({ nAchieved: 0, nTotal: 0 }, { unlocked: 9, total: 35 }), { done: 9, total: 35 });
  assert.equal(tallyOf(undefined, { total: 0 }), undefined);
  (globalThis as any).SteamClient = {
    Apps: {
      GetMyAchievementsForApp: async (id: string) =>
        id === "1"
          ? {
              result: 1,
              data: {
                rgAchievements: [{ strID: "a", bAchieved: true }, { strID: "b" }, { strID: "c", bHidden: true }],
              },
            }
          : { result: 2, message: "failed" },
    },
  };
  const all = await loadTrophies(1);
  assert.deepEqual([all?.done.length, all?.locked.length], [1, 2]);
  assert.equal(await loadTrophies(2), null);
});
