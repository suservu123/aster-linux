import assert from "node:assert/strict";
import { test } from "node:test";
import { DUETS, pose } from "../src/animation/duoActs.ts";
import { OWN, type Pose } from "../src/animation/acts/stage.ts";
import { actsOf, MOODS } from "../src/animation/moods.ts";
import { GENRES, SHAPES } from "../src/theme/shapes.ts";

const frames = (name: string) => Array.from({ length: Math.ceil(pose(name, 0).T * 60) }, (_, i) => pose(name, i / 60));

test("every genre the eye shows has an act for two", () => {
  const ids = ["1", "2", "3", "9", "18", "23", "25", "28", "29", ...Object.keys(GENRES)];
  const missing = ids.flatMap((id) => actsOf([{ id }])).filter((mood) => !DUETS.includes(mood));
  assert.deepEqual([...new Set(missing)], []);
  assert.deepEqual(
    DUETS.filter((name) => !(name in MOODS)),
    [],
  );
});

test("an act begins and ends as the plain eye alone, and is short", () => {
  for (const name of DUETS) {
    const all = frames(name),
      long = all[0].T;
    assert.ok(long > 2 && long < 4.3, `${name} takes ${long} s`);
    for (const [where, a] of [
      ["first", all[0]],
      ["last", pose(name, long - 0.001)],
    ] as [string, Pose][]) {
      const said = `${name}, ${where} picture`;
      assert.ok(a.m < 0.02 && a.near < 0.03, `${said}: ${a.m} ${a.near}`);
      assert.ok(
        Math.abs(a.ex) < 1 && Math.abs(a.ey) < 1 && Math.abs(a.er) < 1 && Math.abs(a.es - 1) < 0.02 && a.eo === 1,
        `${said}: ${a.ex} ${a.ey} ${a.er} ${a.es}`,
      );
      assert.ok(
        Math.abs(a.ball[0]) < 0.5 && Math.abs(a.ball[1]) < 0.5 && Math.abs(a.ball[2] - 1) < 0.02,
        `${said}: pupil ${a.ball}`,
      );
      assert.ok(72 + (a.cx - 38 * a.cs) * 0.864 > 201 || a.cs < 0.01, `${said}: the crab is at ${a.cx}`);
    }
  }
});

test("nothing drawn is broken, and every outline can turn into the lid", () => {
  for (const name of DUETS)
    for (const a of frames(name)) {
      const drawn = JSON.stringify(a);
      assert.ok(
        !/NaN|undefined|Infinity|:null/.test(drawn),
        `${name} at ${a.u}: ${/.{30}(NaN|undefined|Infinity|:null).{10}/.exec(drawn)?.[0]}`,
      );
      const points = OWN[a.shape] ?? (SHAPES as Record<string, string>)[a.shape]?.match(/-?\d+(\.\d+)?/g);
      assert.equal(points?.length, 192, `${name}: ${a.shape}`);
    }
});
