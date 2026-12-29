import { test } from "node:test";
import assert from "node:assert/strict";
import { columnsOf } from "../src/unit.ts";
import { cardOf, findGames, sortGames, COLUMNS, libraryTabs, stepGrid } from "../src/tabs.ts";

test("games are sorted into the Library's tabs, and empty tabs are left out", () => {
  const game = (id: number, name: string, installed: boolean, lastPlayed = 0, shortcut = false) => ({ id, name, installed, lastPlayed, shortcut }) as any;
  const tabs = libraryTabs(sortGames([game(1, "B", true, 5), game(2, "A", true, 9), game(3, "C", false), game(4, "D", true, 1, true)], "recent"), new Set());
  assert.deepEqual(tabs.map((tab) => [tab.id, tab.games.map((one) => one.id)]), [["installed", [2, 1, 4]], ["downloadable", [3]], ["steam", [2, 1, 3]], ["local", [4]]]);
});

test("the Library is sorted by last played, by hours or by name, never played games last", () => {
  const game = (id: number, name: string, lastPlayed: number, minutes: number) => ({ id, name, lastPlayed, minutes, installed: true }) as any;
  const games = [game(1, "C", 5, 10), game(2, "A", 0, 0), game(3, "B", 9, 2), game(4, "D", 0, 0)];
  const order = (sort: any) => libraryTabs(sortGames(games, sort), new Set())[0].games.map((one) => one.id);
  assert.deepEqual([order("recent"), order("mostPlayed"), order("name")], [[3, 1, 2, 4], [1, 3, 2, 4], [2, 3, 1, 4]]);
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
  const all = ["Dark Souls III", "Pokémon", "The Dark Pictures", "Đấu Trường"].map((name, id) => ({ id, name })) as any[];
  const names = (query: string) => findGames(all, query).map((game) => game.name);
  assert.deepEqual(names("dark"), ["Dark Souls III", "The Dark Pictures"]);
  assert.deepEqual(names("souls dark"), ["Dark Souls III"]);
  assert.deepEqual([...names("pokemon"), ...names("dau truong")], ["Pokémon", "Đấu Trường"]);
  assert.deepEqual(names("zelda"), []);
});

test("a place in the Library follows its game", () => {
  const games = [{ id: 7 }, { id: 8 }, { id: 9 }] as any[];
  assert.equal(cardOf(games, { at: 0, id: 9 }), 2, "it moved");
  assert.equal(cardOf(games, { at: 5, id: 1 }), 2, "it is gone");
  assert.equal(cardOf(games, undefined), 0);
  assert.equal(cardOf([], { at: 3, id: 1 }), 0);
});

test("the Library's row follows the window, and stepping follows the row", () => {
  // In units: Steam Deck, 1080p, 640x400, 500x700, a phone held upright, 21:9.
  assert.deepEqual([[120, 75], [120, 67.5], [71, 44], [55.6, 77.8], [43, 94], [161, 67.5]].map(([w, h]) => columnsOf(w, h)), [8, 8, 6, 4, 3, 11]);
  assert.equal(stepGrid(1, 10, 0, 1, 4), 5);
  assert.equal(stepGrid(3, 10, 1, 0, 4), 3);
  assert.equal(stepGrid(9, 10, 0, -1, 4), 5);
});
