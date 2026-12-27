import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { lastPlayed, playedTime } from "../src/format.ts";
import { onLaunch, readDetails, readShelf } from "../src/steam.ts";
import { parseStore } from "../src/storeInfo.ts";

const steam = globalThis as any;
afterEach(() => { delete steam.collectionStore; delete steam.appDetailsStore; delete steam.appStore; delete steam.SteamClient; delete steam.SteamUIStore; });

const app = (appid: number, extra = {}) => ({ appid, display_name: `Game ${appid}`, app_type: 1, installed: true, ...extra });

test("the shelf keeps recent games in order and leaves out tools, hidden and never-touched ones", () => {
  steam.collectionStore = {
    allRecentAppsCollection: { allApps: [
      app(1), app(2, { app_type: 4 }), app(3, { visible_in_game_list: false }), app(4),
      app(5, { installed: false }), app(6, { installed: false, rt_last_time_played: 9 }), app(7, { app_type: 1073741824 }),
    ] },
    BIsHidden: (id: number) => id === 4,
  };
  assert.deepEqual(readShelf().map((g) => g.id), [1, 6, 7]);
  assert.deepEqual(readShelf()[2].covers, []);
});

test("a Steam client without the stores gives an empty shelf, so Steam's Home stays", () => {
  assert.deepEqual(readShelf(), []);
});

test("custom art comes first and the CDN last", async () => {
  steam.appStore = { GetCustomHeroImageURLs: () => ["custom"] };
  steam.appDetailsStore = { RequestAppDetails: async () => ({ achievements: { nAchieved: 3, nTotal: 10 } }), GetHeroImage: () => ({ strHeroURL: "steam" }) };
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
  const register = (name: string) => (callback: () => void) => { on[name] = callback; handles++; return { unregister: () => handles-- }; };
  steam.SteamClient = { Apps: { RegisterForGameActionStart: register("start"), RegisterForGameActionUserRequest: register("ask"), RegisterForGameActionShowError: register("error") } };
  const seen: string[] = [];
  const stop = onLaunch((id) => seen.push(id), () => seen.push("stop"));
  on.start(1, "620", "InstallApp");
  on.start(2, "620", "LaunchApp");
  on.ask(2, "620", "LaunchApp", "CreatingProcess");
  assert.deepEqual(seen, ["620"], "Steam asks this at every launch and answers it itself");
  on.ask(2, "620", "LaunchApp", "ShowEula");
  on.error();
  assert.deepEqual(seen, ["620", "stop", "stop"]);
  stop();
  assert.equal(handles, 0);
});

test("the store's answer becomes the game page, and only Steam's own trailers are played", () => {
  const dash = "https://video.akamai.steamstatic.com/a/dash_h264.mpd?t=1";
  const info = parseStore({ 7: { success: true, data: {
    short_description: "A &amp; B", developers: ["Valve"], publishers: ["Valve"], release_date: { date: "1 Jan, 2020" },
    genres: [{ description: "Action" }], categories: [{ description: "Co-op" }],
    movies: [{ name: "Bad", thumbnail: "t0", dash_h264: "https://evil.example.com/a.mpd" }, { name: "Good", thumbnail: "t1", dash_h264: dash }],
    screenshots: [{ path_thumbnail: "s", path_full: "f" }],
  } } }, 7)!;
  assert.deepEqual(info.facts, ["Valve", "1 Jan, 2020"]);
  assert.deepEqual(info.media, [{ title: "Good", thumb: "t1", dash }, { title: "", thumb: "s", full: "f" }]);
  assert.equal(info.trailer, dash);
  assert.equal(parseStore({ 7: { success: false } }, 7), null);
  assert.equal(parseStore({ 7: { success: true, data: [] } }, 7), null);
});
