import assert from "node:assert/strict";
import { test } from "node:test";
import { cloudState, facesOf, needsUpdate } from "../src/steam/live.ts";

test("what Steam says about one game", () => {
  assert.deepEqual(
    [18, 19, 20, 11, 6].map((display_status) => needsUpdate({ display_status })),
    [true, true, true, false, false],
  );
  assert.deepEqual([0, 1, 3, 6, 5, 8].map(cloudState), [null, null, "saved", "saving", "unsynced", "trouble"]);
  const friends = (n: number) => Array.from({ length: n }, (_, i) => ({ persona: { m_strPlayerName: `f${i}` } }));
  assert.deepEqual([facesOf(friends(5)).faces.length, facesOf(friends(5)).more], [5, 0]);
  assert.deepEqual([facesOf(friends(9)).faces.length, facesOf(friends(9)).more], [5, 5]);
});
