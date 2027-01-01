import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { lastPlayed, playedTime } from "../src/core/format.ts";
import { onLaunch, shaderProgress, play, readDetails, readShelf } from "../src/steam/steam.ts";
import { cleanName, parseStore, parseYouTube, pickStoreId } from "../src/steam/storeInfo.ts";

const steam = globalThis as any;
afterEach(() => {
  delete steam.collectionStore;
  delete steam.appDetailsStore;
  delete steam.appStore;
  delete steam.SteamClient;
  delete steam.SteamUIStore;
});

const app = (appid: number, extra = {}) => ({
  appid,
  display_name: `Game ${appid}`,
  app_type: 1,
  installed: true,
  ...extra,
});

test("the shelf keeps recent games in order and leaves out tools, hidden and never-touched ones", () => {
  steam.collectionStore = {
    allRecentAppsCollection: {
      allApps: [
        app(1),
        app(2, { app_type: 4 }),
        app(3, { visible_in_game_list: false }),
        app(4),
        app(5, { installed: false }),
        app(6, { installed: false, rt_last_time_played: 9 }),
        app(7, { app_type: 1073741824 }),
      ],
    },
    BIsHidden: (id: number) => id === 4,
  };
  assert.deepEqual(
    readShelf().map((g) => g.id),
    [1, 6, 7],
  );
  assert.deepEqual(readShelf()[2].covers, []);
});

test("a Steam client without the stores gives an empty shelf, so Steam's Home stays", () => {
  assert.deepEqual(readShelf(), []);
});

test("custom art comes first and the CDN last", async () => {
  steam.appStore = { GetCustomHeroImageURLs: () => ["custom"] };
  steam.appDetailsStore = {
    RequestAppDetails: async () => ({ achievements: { nAchieved: 3, nTotal: 10 } }),
    GetHeroImage: () => ({ strHeroURL: "steam" }),
  };
  steam.collectionStore = { allRecentAppsCollection: { allApps: [app(1)] } };
  const details = await readDetails(readShelf()[0]);
  assert.deepEqual(details.heroes.slice(0, 2), ["custom", "steam"]);
  assert.match(details.heroes[2], /\/1\/library_hero\.jpg$/);
  assert.deepEqual(details.achievements, { done: 3, total: 10 });
});

test("played time", () => {
  assert.equal(playedTime(45, "en"), "45 min");
  assert.equal(playedTime(750, "en"), "12.5 hr");
  assert.equal(playedTime(20_430, "en"), "341 hr");
});

test("last played counts calendar days", () => {
  const now = new Date(2026, 11, 27, 1, 0);
  const at = (...d: [number, number, number, number]) => new Date(...d).getTime() / 1000;
  assert.equal(lastPlayed(at(2026, 11, 27, 0), now, "en"), "today");
  assert.equal(lastPlayed(at(2026, 11, 26, 23), now, "en"), "yesterday");
  assert.equal(lastPlayed(at(2026, 9, 20, 12), now, "en"), "2 months ago");
  assert.equal(lastPlayed(at(2024, 11, 1, 12), now, "en"), "2 years ago");
});

test("only launches start the effect, and a question or error from Steam ends it", () => {
  const on: Record<string, (...args: any[]) => void> = {};
  let handles = 0;
  const register = (name: string) => (callback: () => void) => {
    on[name] = callback;
    handles++;
    return { unregister: () => handles-- };
  };
  steam.SteamClient = {
    Apps: {
      RegisterForGameActionStart: register("start"),
      RegisterForGameActionUserRequest: register("ask"),
      RegisterForGameActionShowError: register("error"),
      RegisterForGameActionEnd: register("end"),
    },
  };
  const seen: string[] = [];
  const stop = onLaunch(
    (id) => seen.push(id),
    () => seen.push("stop"),
    () => seen.push("end"),
  );
  on.start(1, "620", "InstallApp");
  on.start(2, "620", "LaunchApp");
  on.ask(2, "620", "LaunchApp", "CreatingProcess");
  assert.deepEqual(seen, ["620"], "Steam asks this at every launch and answers it itself");
  on.ask(2, "620", "LaunchApp", "ShowEula");
  on.error();
  on.end();
  assert.deepEqual(seen, ["620", "stop", "stop", "end"]);
  stop();
  assert.equal(handles, 0);
});

test("only the shader step of a launch has a share done", () => {
  let told: any;
  steam.SteamClient = { Apps: { GetGameActionDetails: (_: number, back: (d: unknown) => void) => back(told) } };
  const ask = () => {
    let got: number | undefined = -1;
    shaderProgress(1, (percent) => (got = percent));
    return got;
  };
  told = { strTaskName: "ProcessingShaderCache", strNumDone: "30", strNumTotal: "120" };
  assert.equal(ask(), 25);
  told = { strTaskName: "ProcessingShaderCache", strNumDone: "0", strNumTotal: "0" };
  assert.equal(ask(), 0, "no total yet");
  told = { strTaskName: "WaitingGameWindow" };
  assert.equal(ask(), undefined);
});

test("the store's answer becomes the game page, and only Steam's own trailers are played", () => {
  const dash = "https://video.akamai.steamstatic.com/a/dash_h264.mpd?t=1";
  const info = parseStore(
    {
      7: {
        success: true,
        data: {
          short_description: "A &amp; B",
          developers: ["Valve"],
          publishers: ["Valve"],
          release_date: { date: "1 Jan, 2020" },
          genres: [{ description: "Action" }],
          categories: [{ description: "Co-op" }],
          movies: [
            { name: "Bad", thumbnail: "t0", dash_h264: "https://evil.example.com/a.mpd" },
            { name: "Good", thumbnail: "t1", dash_h264: dash },
          ],
          screenshots: [{ path_thumbnail: "s", path_full: "f" }],
        },
      },
    },
    7,
  )!;
  assert.deepEqual(info.facts, ["Valve", "1 Jan, 2020"]);
  assert.deepEqual(info.media, [
    { title: "Good", thumb: "t1", dash },
    { title: "", thumb: "s", full: "f" },
  ]);
  assert.deepEqual(info.trailers, [{ title: "Good", thumb: "t1", dash }]);
  assert.equal(parseStore({ 7: { success: false } }, 7), null);
  assert.equal(parseStore({ 7: { success: true, data: [] } }, 7), null);
});

test("a game started from the Home keeps Steam from turning to its own page, once", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const opened: unknown[] = [];
  const navigator = { App: (id: unknown) => opened.push(id) };
  const { App } = navigator;
  steam.SteamUIStore = { WindowStore: { GamepadUIMainWindowInstance: { Navigator: navigator } } };
  steam.SteamClient = {
    Apps: {
      RunGame: () => {
        navigator.App(7);
        navigator.App(8);
      },
    },
  };
  const game = { id: 7, app: { gameid: "7" } } as any;
  play(game, true);
  assert.deepEqual(opened, [8]);
  t.mock.timers.tick(2000);
  assert.equal(navigator.App, App);
  play(game);
  assert.deepEqual(opened, [8, 7, 8]);
  delete steam.SteamUIStore;
});

test("a game added by hand is matched by its exact name in the store", () => {
  assert.equal(cleanName("Zelda_TOTK [v1.2] (USA).nsp"), "Zelda TOTK");
  const items = [
    { type: "app", id: 1, name: "ELDEN RING NIGHTREIGN" },
    { type: "app", id: 2, name: "ELDEN RING\u2122" },
  ];
  assert.equal(pickStoreId({ items }, "Elden Ring"), 2);
  assert.equal(pickStoreId({ items }, "Elden"), null);
  assert.equal(pickStoreId({}, "x"), null);
});

test("only short YouTube videos that are a trailer of this game are taken", () => {
  const video = (id: string, title: string, length?: string) =>
    `"videoRenderer":{"videoId":"${id}","title":{"runs":[{"text":${JSON.stringify(title)}}]}${length ? `,"lengthText":{"accessibility":{},"simpleText":"${length}"}` : ""}}`;
  const page =
    video("aaaaaaaaaaa", 'Bloodborne "Hunt" Trailer', "3:00") +
    video("bbbbbbbbbbb", "Bloodborne full walkthrough", "3:00") +
    video("ccccccccccc", "Bloodborne trailer reaction", "1:02:03") +
    video("ddddddddddd", "Elden Ring Trailer", "2:00") +
    video("eeeeeeeeeee", "Bloodborne trailer live");
  assert.deepEqual(
    parseYouTube(page, "Bloodborne").map((item) => [item.youtube, item.title]),
    [["aaaaaaaaaaa", 'Bloodborne "Hunt" Trailer']],
  );
  assert.deepEqual(parseYouTube("<html>", "Bloodborne"), []);
});
