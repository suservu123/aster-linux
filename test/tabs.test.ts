import { test } from "node:test";
import assert from "node:assert/strict";
import { columnsOf } from "../src/core/unit.ts";
import {
  jumpSection,
  sectionOf,
  turnPage,
  cardOf,
  findGames,
  sortGames,
  COLUMNS,
  libraryTabs,
  stepGrid,
} from "../src/library/tabs.ts";

test("games are sorted into the Library's tabs, and empty tabs are left out", () => {
  const game = (id: number, name: string, installed: boolean, lastPlayed = 0, shortcut = false) =>
    ({ id, name, installed, lastPlayed, shortcut }) as any;
  const tabs = libraryTabs(
    sortGames(
      [game(1, "B", true, 5), game(2, "A", true, 9), game(3, "C", false), game(4, "D", true, 1, true)],
      "recent",
    ),
    new Set(),
  );
  assert.deepEqual(
    tabs.map((tab) => [tab.id, tab.games.map((one) => one.id)]),
    [
      ["installed", [2, 1, 4]],
      ["downloadable", [3]],
      ["steam", [2, 1, 3]],
      ["local", [4]],
    ],
  );
});

test("the Library is sorted by last played, by hours or by name, never played games last", () => {
  const game = (id: number, name: string, lastPlayed: number, minutes: number) =>
    ({ id, name, lastPlayed, minutes, installed: true }) as any;
  const games = [game(1, "C", 5, 10), game(2, "A", 0, 0), game(3, "B", 9, 2), game(4, "D", 0, 0)];
  const order = (sort: any) => libraryTabs(sortGames(games, sort), new Set())[0].games.map((one) => one.id);
  assert.deepEqual(
    [order("recent"), order("mostPlayed"), order("name")],
    [
      [3, 1, 2, 4],
      [1, 3, 2, 4],
      [2, 3, 1, 4],
    ],
  );
});

test("the grid stops at its edges, and up from the first row leaves for the tabs", () => {
  const length = COLUMNS + 3;
  assert.equal(stepGrid(2, length, 0, -1), null);
  assert.equal(stepGrid(COLUMNS - 1, length, 1, 0), COLUMNS - 1);
  assert.equal(stepGrid(COLUMNS - 1, length, 0, 1), length - 1);
  assert.equal(stepGrid(length - 1, length, 0, 1), length - 1);
  assert.equal(stepGrid(COLUMNS + 1, length, 0, -1), 1);
});

test("games are found by any of their words, without accents, the closest first", () => {
  const all = ["Dark Souls III", "Pokémon", "The Dark Pictures", "Đấu Trường"].map((name, id) => ({
    id,
    name,
  })) as any[];
  const names = (query: string) => findGames(all, query).map((game) => game.name);
  assert.deepEqual(names("dark"), ["Dark Souls III", "The Dark Pictures"]);
  assert.deepEqual(names("souls dark"), ["Dark Souls III"]);
  assert.deepEqual([...names("pokemon"), ...names("dau truong")], ["Pokémon", "Đấu Trường"]);
  assert.deepEqual(names("zelda"), []);
});

test("the Library is sorted by what games take on the disk, those of no known size last by name", () => {
  const games = [
    ["D", true, 5],
    ["C", true, 0],
    ["B", true, 9],
    ["A", false, 99],
    ["E", true, 5],
    ["F", true, undefined],
  ].map(([name, installed, bytes], id) => ({ id, name, installed, bytes })) as any[];
  assert.deepEqual(
    sortGames(games, "size").map((game) => game.name),
    ["B", "D", "E", "A", "C", "F"],
  );
});

test("a page of the Library keeps the column and stops at both ends", () => {
  const go = (at: number, way: number, rows = 2, length = 27) => turnPage(at, length, way, rows, 8);
  assert.deepEqual([go(3, 1), go(19, -1), go(11, 1), go(23, 1), go(3, -1), go(26, 1)], [19, 3, 26, 26, 3, 26]);
  assert.deepEqual([go(2, 1, 2, 5), go(0, 1, 1, 1)], [2, 0]);
});

test("a game is found by its initials, after those with what was typed in their name", () => {
  const all = [
    "Red Dead Redemption 2",
    "The Last of Us Part II",
    "Assassin's Creed: Mirage",
    "The Last of Us Part I",
    "Tlou Fan Game",
    "Đấu Trường Chân Lý",
  ].map((name, id) => ({ id, name })) as any[];
  const ids = (query: string) => findGames(all, query).map((game) => game.id);
  assert.deepEqual(ids("tlou"), [4, 1, 3]);
  assert.deepEqual([ids("RDR2"), ids("acm"), ids("dtc")], [[0], [2], [5]]);
  assert.deepEqual(
    [ids("rd"), ids("tlou part"), ids("lou")],
    [[], [], [4]],
    "too short, two words, not from the first one",
  );
});

test("a place in the Library follows its game", () => {
  const games = [{ id: 7 }, { id: 8 }, { id: 9 }] as any[];
  assert.equal(cardOf(games, { at: 0, id: 9 }), 2, "it moved");
  assert.equal(cardOf(games, { at: 5, id: 1 }), 2, "it is gone");
  assert.equal(cardOf(games, undefined), 0);
  assert.equal(cardOf([], { at: 3, id: 1 }), 0);
});

test("the Library's row follows the window, and stepping follows the row", () => {
  assert.deepEqual(
    [
      [120, 75],
      [120, 67.5],
      [71, 44],
      [55.6, 77.8],
      [43, 94],
      [161, 67.5],
    ].map(([w, h]) => columnsOf(w, h)),
    [8, 8, 6, 4, 3, 11],
  );
  assert.equal(stepGrid(1, 10, 0, 1, 4), 5);
  assert.equal(stepGrid(3, 10, 1, 0, 4), 3);
  assert.equal(stepGrid(9, 10, 0, -1, 4), 5);
});

test("L2 and R2 go from one section to the next", () => {
  const filed = ["A", "A", "B", "B", "C"];
  assert.equal(jumpSection(filed, 0, 1), 2);
  assert.equal(jumpSection(filed, 4, 1), 4);
  assert.equal(jumpSection(filed, 3, -1), 2);
  assert.equal(jumpSection(filed, 2, -1), 0);
  assert.equal(jumpSection(filed, 0, -1), 0);
  const game = { name: "Đảo", minutes: 700, lastPlayed: 0, installed: true, bytes: 0 } as any;
  assert.deepEqual(
    (["name", "mostPlayed", "size", "recent"] as const).map((sort) => sectionOf(game, sort)),
    ["D", "10", "0", ""],
  );
  assert.equal(sectionOf({ ...game, name: "7 Days" }, "name"), "#");
});
