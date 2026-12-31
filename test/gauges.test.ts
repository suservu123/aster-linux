import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { stripTypeScriptTypes } from "node:module";

const text = readFileSync(new URL("../src/components/gauges.tsx", import.meta.url), "utf8"),
  from = text.indexOf("function barsIn");
const barsIn = new Function(
  `${stripTypeScriptTypes(text.slice(from, text.indexOf("\n}\n", from) + 2))}; return barsIn;`,
)();
const rule = (selectorText: string, more = {}) => ({
  selectorText,
  style: { zIndex: "7000", position: "absolute", top: "8px", left: "8px", ...more },
});

test("Steam's bars are known by where they lie, and a sheet that may not be read is passed over", () => {
  const closed = {
    get cssRules() {
      throw new Error("SecurityError");
    },
  };
  assert.equal(
    barsIn([
      closed,
      { cssRules: [{}, rule(".a", { top: "0px" }), rule(".b"), rule(".c", { zIndex: "1" }), rule(".d")] },
    ]),
    ".b, .d",
  );
  assert.equal(barsIn([]), "");
});
