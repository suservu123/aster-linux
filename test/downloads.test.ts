import { test } from "node:test";
import assert from "node:assert/strict";
import { stopDownload, downloadsOf } from "../src/steam/downloads.ts";

const steps = (done: number, total: number) => [{}, {}, { bytes_in_progress: done, bytes_total: total }];
const item = (appid: number, more = {}) => ({
  appid,
  paused: false,
  completed: false,
  queue_index: 1,
  overall_percent_complete: 10,
  update_type_info: [{ progress: steps(1, 10) }],
  ...more,
});

test("the running download comes first, then paused and waiting ones; finished ones are left out", () => {
  const overview = {
    update_appid: 5,
    overall_percent_complete: 42,
    progress: steps(42, 100),
    update_network_bytes_per_second: 9,
    overall_estimated_time_remaining_sec: -1,
  };
  const found = downloadsOf(overview, [
    item(5, { queue_index: 0 }),
    item(8, { queue_index: 2 }),
    item(7, { paused: true }),
    item(6, { completed: true }),
  ]);
  assert.deepEqual(
    found.map(({ id, status }) => [id, status]),
    [
      [5, "running"],
      [7, "paused"],
      [8, "queued"],
    ],
  );
  assert.deepEqual(found[0], { id: 5, status: "running", percent: 42, done: 42, total: 100, speed: 9, seconds: 0 });
  assert.deepEqual([found[1].done, found[1].total], [1, 10]);
});

test("nothing is shown for shaders, and pausing everything pauses what waits", () => {
  assert.deepEqual(downloadsOf({ update_appid: 5, update_is_shader: true }, []), []);
  assert.deepEqual(downloadsOf(null, []), []);
  assert.equal(downloadsOf({ update_appid: 0, paused: true }, [item(3)])[0].status, "paused");
});

test("stopping an update never uninstalls the game", () => {
  const calls: unknown[] = [];
  (globalThis as any).SteamClient = {
    Downloads: { RemoveFromDownloadList: (...a: unknown[]) => calls.push(["list", ...a]) },
    Installs: { OpenUninstallWizard: (...a: unknown[]) => calls.push(["uninstall", ...a]) },
  };
  const load = downloadsOf({ update_appid: 7 }, [])[0];
  stopDownload(load, true);
  stopDownload(load, false);
  delete (globalThis as any).SteamClient;
  assert.deepEqual(calls, [
    ["list", 7, "0"],
    ["uninstall", [7], "0", true],
  ]);
});
