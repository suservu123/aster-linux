import { test } from "node:test";
import assert from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { localeOf, storeLanguage, textFor, text, setLanguage, LANGUAGES, NAMES } from "../src/core/lang.ts";

const dir = new URL("../src/lang/", import.meta.url);
const read = (file: string) => JSON.parse(readFileSync(new URL(file, dir), "utf8"));
const holes = (line: string) => (line.match(/\{\w+\}/g) ?? []).sort().join();

test("Steam's language wins over the browser's, and a code that is none is skipped", () => {
  assert.equal(localeOf("vi", "en-US"), "vi");
  assert.equal(localeOf(undefined, "vi-VN"), "vi-VN");
  assert.equal(localeOf("!!", "fr-FR"), "fr-FR");
  assert.equal(localeOf(undefined, undefined), "en");
});

test("a language without a file reads English", () => {
  assert.deepEqual(textFor("screens", "th-TH"), read("en.json").screens);
  assert.equal(textFor("screens", "vi").played, "Đã chơi");
});

test("every language file keeps the keys and the {holes} of English", () => {
  const en = read("en.json");
  for (const file of readdirSync(dir)) {
    for (const [part, lines] of Object.entries<Record<string, string>>(read(file))) {
      for (const [key, line] of Object.entries(lines)) {
        if (part === "phases") continue; // English shows Steam's own step name
        assert.ok(key in en[part], `${file} ${part}.${key} is not in en.json`);
        assert.equal(holes(line), holes(en[part][key]), `${file} ${part}.${key}`);
      }
    }
  }
});

test("each language with a file is used, by its full code or its base", () => {
  for (const file of readdirSync(dir)) {
    const code = file.replace(".json", "");
    assert.deepEqual(textFor("words", code), { ...read("en.json").words, ...read(file).words }, code);
  }
  assert.equal(textFor("screens", "fr-CA").played, read("fr.json").screens.played);
  assert.equal(storeLanguage("zh-CN"), "schinese");
  assert.equal(storeLanguage("es-419"), "latam");
  assert.equal(storeLanguage("th"), "english");
});

test("choosing a language refills the text already handed out, and Automatic follows again", () => {
  const screens = text("screens"),
    first = screens.played;
  setLanguage("ja");
  assert.equal(screens.played, read("ja.json").screens.played);
  setLanguage("");
  assert.equal(screens.played, first);
  assert.equal(NAMES.length, LANGUAGES.length - 1);
});
