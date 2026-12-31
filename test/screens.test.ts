import assert from "node:assert/strict";
import { test } from "node:test";
import { fullHeightMenu, skinCss } from "../src/core/screens.ts";
import { defaults } from "../src/core/prefs.ts";

test("Settings is coloured without knowing any of Steam's class names", () => {
  const css = skinCss(defaults as any);
  for (const mark of [
    '.PageListColumn [role="tab"]',
    ".DialogContentTransition",
    "--indent-level",
    '[aria-checked="true"]',
    ".SliderTrack",
    ".DialogButton",
  ])
    assert.ok(css.includes(mark), mark);
  assert.equal(css.split("{").length, css.split("}").length);
});

test("the quick menu's box is found among Steam's rules, and a sheet that cannot be read is passed over", () => {
  const top = "var(--basicui-header-height)";
  const closed = {
    get cssRules(): any[] {
      throw new Error("SecurityError");
    },
  };
  const page = { selectorText: ".page", style: { top, position: "absolute", left: "0px", right: "0px", width: "" } };
  const menu = { selectorText: ".menu", style: { top, position: "absolute", left: "", right: "0px", width: "854px" } };
  assert.match(fullHeightMenu([closed, { cssRules: [{}, page, menu] }]), /^\.menu \{ top: 0/);
  assert.equal(fullHeightMenu([{ cssRules: [page] }]), "");
});
