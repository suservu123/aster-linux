import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

test("every CSS variable is prefixed, since Steam registers names like --r with a type of its own", () => {
  const styled = ["theme/style.ts", "theme/theme.ts", "home/Home.tsx", "animation/launch/Launch.tsx", "pages/GamePage.tsx"];
  const root = new URL("../src/", import.meta.url);
  const parts = readdirSync(new URL("theme/css/", root)).map((file) => `theme/css/${file}`);
  const source = [...styled, ...parts].map((file) => readFileSync(new URL(file, root), "utf8")).join("\n");
  const names = [...source.matchAll(/(?:var\(|[\s{;"'])(--[\w-]+)(?=\s*[:)])/g)].map((match) => match[1]);
  assert.ok(names.length > 10);
  assert.deepEqual(
    names.filter(
      (name) =>
        !name.startsWith("--aster-") &&
        !/^--(gamepadui-header-(background-)?opacity|left-track-color|indent-level)$/.test(name),
    ),
    [],
  );
});
