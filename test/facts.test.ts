import assert from "node:assert/strict";
import { test } from "node:test";

test("what was learned of a game outlasts a restart, for that name and language alone, and the oldest makes room", async () => {
  const disk = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => disk.get(key) ?? null,
      setItem: (key: string, value: string) => void disk.set(key, value),
    },
  });
  const restart = (n: number) =>
    import(`../src/steam/facts.ts?${n}`) as Promise<typeof import("../src/steam/facts.ts")>;
  const facts = { about: "a", facts: [], features: [], genres: [{ id: "1", name: "Action" }], ign: true };
  const one = await restart(1);
  for (let id = 1; id <= 301; id++) one.remember({ id, name: `g${id}` }, "en", facts);
  const two = await restart(2);
  assert.deepEqual(two.recall({ id: 301, name: "g301" }, "en")?.genres, facts.genres);
  assert.equal(two.recall({ id: 301, name: "other" }, "en"), undefined);
  assert.equal(two.recall({ id: 301, name: "g301" }, "vi"), undefined);
  assert.equal(two.recall({ id: 1, name: "g1" }, "en"), undefined);
  disk.set("aster-game-facts", "{broken");
  assert.equal((await restart(3)).recall({ id: 301, name: "g301" }, "en"), undefined);
});
