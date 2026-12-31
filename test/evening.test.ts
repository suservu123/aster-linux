import assert from "node:assert/strict";
import { test } from "node:test";
import { countedMinutes, noteRunning, sessionMinutes } from "../src/steam/playtime.ts";
import { pickTonight, REEL, reelOf, STOP_AT } from "../src/home/tonight.ts";
import { trophiesOf } from "../src/steam/trophies.ts";

const none = new Set<number>();
const DAY = 86_400,
  NOW = 1000 * DAY;
const game = (id: number, days: number | null, installed = true) =>
  ({ id, installed, lastPlayed: days === null ? 0 : NOW - days * DAY }) as any;

test("tonight: a game left for long, seldom one to download, and not the same again", () => {
  const games = [game(1, 1), game(2, 300), game(3, 200), game(4, 900, false)];
  assert.deepEqual(
    [0, 0.5, 0.8, 0.999].map((chance) => pickTonight(games, NOW, new Set(), none, () => chance)!.id),
    [2, 2, 3, 4],
  );
  assert.equal(pickTonight(games, NOW, new Set([2, 4]), none, () => 0)!.id, 3);
  assert.equal(pickTonight(games, NOW, new Set([2, 3, 4]), none, () => 0)!.id, 1);
  assert.ok(pickTonight(games, NOW, new Set([1, 2, 3, 4]), none, () => 0));
  assert.equal(pickTonight([], NOW, new Set(), none), null);
});

test("tonight: what the Home does not show comes first, even if played lately", () => {
  const games = [game(1, 900), game(2, 3), game(3, 200)];
  for (const chance of [0, 0.999])
    assert.equal(pickTonight(games, NOW, new Set(), new Set([1, 2]), () => chance)!.id, 3);
  assert.equal(pickTonight(games, NOW, new Set([3]), new Set([1, 3]), () => 0)!.id, 2);
  assert.ok(pickTonight(games, NOW, new Set(), new Set([1, 2, 3]), () => 0));
});

test("the reel stops on the chosen game, and a library of one still turns", () => {
  const games = [game(1, 1), game(2, 300), game(3, 200)];
  const reel = reelOf(games, games[1]);
  assert.equal(reel.length, REEL);
  assert.deepEqual(
    reel.flatMap(({ id }, i) => (id === 2 ? [i] : [])),
    [STOP_AT],
  );
  assert.equal(reelOf([games[0]], games[0]).length, REEL);
});

test("play time comes from when games start and end, and is kept only for those added by hand", () => {
  const min = 60_000;
  noteRunning([7, 8], [7], min);
  assert.equal(sessionMinutes(7, 4 * min), 3);
  noteRunning([7, 8], [7], 6 * min);
  noteRunning([8], [], 11 * min);
  assert.deepEqual([countedMinutes(7), countedMinutes(8)], [10, 0]);
  assert.deepEqual([sessionMinutes(7, 12 * min), sessionMinutes(8, 12 * min)], [0, 11]);
  noteRunning([], [], 20 * min);
  assert.equal(countedMinutes(7), 10);
});

test("achievements: the nearest first, hidden ones unnamed, the latest done first", () => {
  assert.equal(trophiesOf({ result: 2 }), null);
  const { locked, done } = trophiesOf({
    result: 1,
    data: {
      rgAchievements: [
        { strID: "rare", flAchieved: 2 },
        { strID: "common", flAchieved: 80, bHidden: true },
        { strID: "half", flAchieved: 1, flCurrentProgress: 5, flMaxProgress: 10 },
        { strID: "old", bAchieved: true, bHidden: true, rtUnlocked: 1 },
        { strID: "new", bAchieved: true, rtUnlocked: 2 },
      ],
    },
  })!;
  assert.deepEqual(
    locked.map(({ id, hidden, part }) => [id, hidden, part]),
    [
      ["half", false, 0.5],
      ["common", true, null],
      ["rare", false, null],
    ],
  );
  assert.deepEqual(
    done.map(({ id, hidden }) => [id, hidden]),
    [
      ["new", false],
      ["old", false],
    ],
  );
});
