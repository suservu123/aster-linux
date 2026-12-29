import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("every CSS variable is prefixed, since Steam registers names like --r with a type of its own", () => {
  const source = ["style.ts", "Home.tsx", "Launch.tsx", "GamePage.tsx", "theme.ts"].map((file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8")).join("\n");
  const names = [...source.matchAll(/(?:var\(|[\s{;"'])(--[\w-]+)(?=\s*[:)])/g)].map((match) => match[1]);
  assert.ok(names.length > 10);
  assert.deepEqual(names.filter((name) => !name.startsWith("--aster-") && !/^--(gamepadui-header-(background-)?opacity|left-track-color|indent-level)$/.test(name)), []);
});
