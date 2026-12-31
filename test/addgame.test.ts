import assert from "node:assert/strict";
import { test } from "node:test";
import { baseOf, gameName, panelStep, programsOf, seatsFor } from "../src/library/tabs.ts";

const app = (strAppName: string, strCmdline: string) => ({
  strAppName,
  strCmdline,
  strExePath: strCmdline,
  strArguments: "",
});

test("Steam's list of programs is sorted, each once, and what is not a list is empty", () => {
  assert.deepEqual(
    programsOf([app("Zed", "z"), app("Ares", "a"), app("Ares", "a"), app("", "x"), app("Bad", ""), null]).map(
      (one) => one.strAppName,
    ),
    ["Ares", "Zed"],
  );
  for (const bad of [undefined, null, 2, {}]) assert.deepEqual(programsOf(bad), []);
});

test("the page beside the eye leaves the corner and the rest keep their order, home first", () => {
  const places = ["home", "library", "search", "downloads", "settings"].map((one) => [one, 0] as const);
  const names = (here?: string) =>
    seatsFor(places, here)
      .map(([one]) => one)
      .join();
  assert.equal(names("home"), "library,search,downloads,settings");
  assert.equal(names("library"), "home,search,downloads,settings");
  assert.equal(names("settings"), "home,library,search,downloads");
  assert.equal(names(), "home,library,search,downloads,settings");
});

test("the panel's list leads to Cancel, or to Accept once a game is chosen, and back", () => {
  assert.deepEqual(
    [
      panelStep(0, 0, 1, 3, false),
      panelStep(2, 0, 1, 3, false),
      panelStep(2, 0, 1, 3, true),
      panelStep(0, 1, 0, 3, true),
    ],
    [1, 3, 4, 4],
  );
  assert.deepEqual(
    [
      panelStep(3, 1, 0, 3, false),
      panelStep(4, -1, 0, 3, true),
      panelStep(3, -1, 0, 3, true),
      panelStep(4, 1, 0, 3, true),
    ],
    [4, 3, 3, 4],
  );
  assert.deepEqual(
    [
      panelStep(4, 0, -1, 3, true),
      panelStep(0, 0, -1, 3, true),
      panelStep(4, 0, 1, 3, true),
      panelStep(0, 0, -1, 0, false),
    ],
    [2, 0, 4, 0],
  );
});

test("a file gives its game a name without the ending", () => {
  assert.deepEqual(
    ["Hades II.exe", "My.Game.AppImage", "game.x86_64", "game.aarch64", "game.arm64", ".sh", "native"].map(gameName),
    ["Hades II", "My.Game", "game", "game", "game", ".sh", "native"],
  );
  assert.deepEqual(["/a/b/", "/a/c.exe"].map(baseOf), ["b", "c.exe"]);
});
