import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("the YouTube player obeys Steam's hidden window, which is not its parent, and tells its parent", () => {
  const html = readFileSync(new URL("../player.html", import.meta.url), "utf8");
  const played: string[] = [], told: any[] = [];
  let hear = (_: unknown) => {}, events: any;
  const calls: Record<string, unknown> = { loadVideoById: (id: string) => played.push(id), getPlayerState: () => 1 };
  const player = new Proxy(calls, { get: (all, name: string) => all[name] ?? (() => 0) });
  const world: any = {
    parent: { postMessage: (data: unknown) => told.push(data) }, location: { origin: "http://127.0.0.1:1337" }, performance,
    setTimeout: () => 0, setInterval: () => 0, clearInterval: () => {},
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
  assert.equal(told[0].aster, "error 150");
});
