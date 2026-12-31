import assert from "node:assert/strict";
import test from "node:test";
import { transfersOf } from "../src/steam/transfers.ts";

const items = [
  { appid: 1, queue_index: 0, launch_on_completion: true, update_type_info: [] },
  { appid: 3, queue_index: 2, update_type_info: [] },
  { appid: 2, queue_index: 1, update_type_info: [], update_error: "Disk write error" },
  { appid: 4, queue_index: -1, deferred_time: 99, update_type_info: [] },
  { appid: 5, queue_index: -1, completed: true, completed_time: 10 },
  { appid: 6, queue_index: -1, completed: true, completed_time: 20 },
];
const overview = {
  update_appid: 1,
  update_state: "Downloading",
  overall_percent_complete: 40,
  update_network_bytes_per_second: 5,
  update_disc_bytes_per_second: 7,
  progress: [{}, {}, { bytes_in_progress: 4, bytes_total: 10 }],
};

test("the page gets what runs, what waits in Steam's order, and what is done, the latest first", () => {
  const { active, waiting, finished } = transfersOf(overview, items);
  assert.deepEqual(
    [active?.id, active?.phases, active?.disk, active?.launches],
    [1, ["Downloading", "Installing"], 7, true],
  );
  assert.deepEqual(
    waiting.map(({ id, scheduled, error }) => [id, scheduled, error]),
    [
      [2, false, "Disk write error"],
      [3, false, ""],
      [4, true, ""],
    ],
  );
  assert.deepEqual(
    finished.map(({ id }) => id),
    [6, 5],
  );
});

test("only what Steam says is shown", () => {
  assert.deepEqual(transfersOf({ ...overview, paused: true }, items).active?.phases, []);
  assert.deepEqual(transfersOf({ ...overview, update_state: "SomethingNew" }, items).active?.phases, []);
  assert.equal(transfersOf({ ...overview, update_is_shader: true }, items).active?.kind, "shader");
  assert.deepEqual(transfersOf(null, []), { active: undefined, waiting: [], finished: [] });
});

test("an error is known by Steam's number, even with no text beside it", () => {
  const failing = (more: object) =>
    transfersOf({ paused: false }, [
      { appid: 9, queue_index: -1, update_type_info: [], update_error: "", ...more },
    ]).waiting.map(({ error, status }) => [error, status]);
  assert.deepEqual(failing({ update_result: 12 }), [["#12", "paused"]]);
  assert.deepEqual(failing({ update_result: 2, paused: true }), [["", "paused"]], "the player paused it");
  (globalThis as any).LocalizationManager = {
    LocalizeString: (token: string) => (token.endsWith("_6") ? "No internet connection" : undefined),
  };
  assert.deepEqual(failing({ update_result: 6 }), [["No internet connection", "paused"]]);
  delete (globalThis as any).LocalizationManager;
});

test("with everything fetched, only the drive's work is named", () => {
  const fetched = {
    ...overview,
    update_state: "Verifying",
    progress: [{}, {}, { bytes_in_progress: 10, bytes_total: 10 }],
  };
  assert.deepEqual(transfersOf(fetched, items).active?.phases, ["Verifying"]);
});
