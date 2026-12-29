import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("the YouTube player obeys Steam's hidden window, which is not its parent, and tells its parent", () => {
  const html = readFileSync(new URL("../player.html", import.meta.url), "utf8");
  const played: string[] = [], told: any[] = [], later: (() => void)[] = [], every: (() => void)[] = [];
  let hear = (_: unknown) => {}, events: any;
  const calls: Record<string, unknown> = { loadVideoById: (id: string) => played.push(id), getPlayerState: () => 1 };
  const player = new Proxy(calls, { get: (all, name: string) => all[name] ?? (() => 0) });
  const world: any = {
    parent: { postMessage: (data: unknown) => told.push(data) }, location: { origin: "http://127.0.0.1:1337" }, performance,
    setTimeout: (run: () => void) => later.push(run), setInterval: (run: () => void) => every.push(run), clearInterval: () => {}, clearTimeout: () => {},
    addEventListener: (_: string, listener: typeof hear) => { hear = listener; },
    document: { createElement: () => ({}), head: { append: () => {} } },
    YT: { PlayerState: { PLAYING: 1, BUFFERING: 3, ENDED: 0 }, Player: function (_: string, options: any) { events = options.events; return player; } },
  };
  runInNewContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]).join("\n") + "\nonYouTubeIframeAPIReady();", world);
  hear({ source: "another window", origin: "https://steamloopback.host", data: { load: ["first", "second"], silent: true, volume: 0 } });
  events.onReady();
  assert.deepEqual(played, ["first"]);
  hear({ source: "another window", origin: "https://www.youtube.com", data: { load: ["stray"] } });
  events.onError({ data: 150 });
  assert.deepEqual(played, ["first", "second"]);
  assert.deepEqual(told.map(({ aster }) => aster), ["here", "error 150"]);
  // A picture on for long: out 20 seconds before the end, where YouTube lays other videos over it, and then the next.
  Object.assign(calls, { getDuration: () => 120, getCurrentTime: () => 99 });
  events.onStateChange({ data: 1 });
  later.at(-1)!();
  every.at(-1)!();
  assert.equal(told.at(-1).aster, "playing");
  calls.getCurrentTime = () => 101;
  every.find((run) => (run(), told.at(-1).aster === "ending"));
  assert.equal(told.at(-1).aster, "ending");
  later.at(-1)!();
  assert.deepEqual(played, ["first", "second", "first"]);
  // It breaks in the middle: the next one passes its first seconds unseen again.
  events.onStateChange({ data: 1 });
  later.at(-1)!();
  events.onError({ data: 150 });
  assert.equal(played.at(-1), "second");
  told.length = 0;
  events.onStateChange({ data: 1 });
  assert.deepEqual(told, [], "not shown before YouTube's own signs are gone");
  later.at(-1)!();
  assert.equal(told.at(-1).aster, "playing");
});
