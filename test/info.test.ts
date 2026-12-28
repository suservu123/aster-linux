import { test } from "node:test";
import assert from "node:assert/strict";
import { played } from "../src/playtime.ts";
import { parseYouTube, persist, pickArticle, stillsOf } from "../src/storeInfo.ts";

const page = (index: number, title: string, description?: string) => ({ index, title, description, extract: `${title} is a game.` });
const body = (...pages: object[]) => ({ query: { pages: Object.fromEntries(pages.map((p, i) => [i, p])) } });

test("only the article about this very game describes it", () => {
  const zelda = body(page(1, "The Legend of Zelda: Ocarina of Time (2026 video game)", "2026 video game remake"), page(3, "The Legend of Zelda", "Video game series"), page(2, "The Legend of Zelda: Tears of the Kingdom", "2023 video game"));
  assert.equal(pickArticle(zelda, "The Legend of Zelda - Tears of the Kingdom [v1.2].nsp")?.kind, "2023 video game");
  assert.equal(pickArticle(zelda, "The Legend of Zelda"), null);
  assert.equal(pickArticle(body(page(1, "Bloodborne PSX", "2022 video game"), page(2, "Bloodborne", "2015 video game")), "Bloodborne")?.kind, "2015 video game");
  assert.equal(pickArticle({}, "Bloodborne"), null);
});

test("pictures come from YouTube trailers alone", () => {
  assert.equal(stillsOf([{ title: "a", thumb: "", youtube: "abcdefghijk" }, { title: "b", thumb: "", dash: "x" }]).length, 3);
});

test("time asleep is not counted as played", () => {
  assert.equal(played(30_000), 30);
  assert.equal(played(3_600_000), 0);
  assert.equal(played(-5), 0);
});

test("another game of the series is left out when the whole name is found", () => {
  const video = (id: string, title: string) => `"videoRenderer":{"videoId":"${id}","title":{"runs":[{"text":"${title}"}]},"lengthText":{"simpleText":"2:30"}}`;
  const page = [video("aaaaaaaaaaa", "The Legend of Zelda: Tears of the Kingdom Trailer"), video("bbbbbbbbbbb", "The Legend of Zelda: Breath of the Wild Trailer"),
    video("ccccccccccc", "The Legend of Zelda - Breath of the Wild trailer")].join("");
  assert.deepEqual(parseYouTube(page, "The Legend of Zelda: Breath of the Wild").map((one) => one.youtube), ["bbbbbbbbbbb"]);
});

test("a search that fails while the network comes up is tried again, and a lasting failure is told", async () => {
  let tries = 0;
  assert.equal(await persist(async () => { if (++tries < 3) throw new Error("offline"); return "found"; }, [1, 1, 1]), "found");
  assert.equal(tries, 3);
  tries = 0;
  await assert.rejects(persist(async () => { tries++; throw new Error("offline"); }, [1, 1]));
  assert.equal(tries, 3);
});
