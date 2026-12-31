import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseIgn,
  parseIgnFacts,
  parseSongs,
  parseYouTube,
  persist,
  pickArticle,
  pickFile,
  pickIgnGame,
  stillsOf,
} from "../src/steam/storeInfo.ts";

const page = (index: number, title: string, description?: string) => ({
  index,
  title,
  description,
  extract: `${title} is a game.`,
});
const body = (...pages: object[]) => ({ query: { pages: Object.fromEntries(pages.map((p, i) => [i, p])) } });

test("only the article about this very game describes it", () => {
  const zelda = body(
    page(1, "The Legend of Zelda: Ocarina of Time (2026 video game)", "2026 video game remake"),
    page(3, "The Legend of Zelda", "Video game series"),
    page(2, "The Legend of Zelda: Tears of the Kingdom", "2023 video game"),
  );
  assert.equal(pickArticle(zelda, "The Legend of Zelda - Tears of the Kingdom [v1.2].nsp")?.kind, "2023 video game");
  assert.equal(pickArticle(zelda, "The Legend of Zelda"), null);
  assert.equal(
    pickArticle(
      body(page(1, "Bloodborne PSX", "2022 video game"), page(2, "Bloodborne", "2015 video game")),
      "Bloodborne",
    )?.kind,
    "2015 video game",
  );
  assert.equal(pickArticle({}, "Bloodborne"), null);
});

test("pictures come from YouTube trailers alone", () => {
  assert.equal(
    stillsOf([
      { title: "a", thumb: "", youtube: "abcdefghijk" },
      { title: "b", thumb: "", dash: "x" },
    ]).length,
    3,
  );
});

test("another game of the series is left out when the whole name is found", () => {
  const video = (id: string, title: string) =>
    `"videoRenderer":{"videoId":"${id}","title":{"runs":[{"text":"${title}"}]},"lengthText":{"simpleText":"2:30"}}`;
  const page = [
    video("aaaaaaaaaaa", "The Legend of Zelda: Tears of the Kingdom Trailer"),
    video("bbbbbbbbbbb", "The Legend of Zelda: Breath of the Wild Trailer"),
    video("ccccccccccc", "The Legend of Zelda - Breath of the Wild trailer"),
  ].join("");
  assert.deepEqual(
    parseYouTube(page, "The Legend of Zelda: Breath of the Wild").map((one) => one.youtube),
    ["bbbbbbbbbbb"],
  );
});

test("a search that fails while the network comes up is tried again, and a lasting failure is told", async () => {
  let tries = 0;
  assert.equal(
    await persist(async () => {
      if (++tries < 3) throw new Error("offline");
      return "found";
    }, [1, 1, 1]),
    "found",
  );
  assert.equal(tries, 3);
  tries = 0;
  await assert.rejects(
    persist(async () => {
      tries++;
      throw new Error("offline");
    }, [1, 1]),
  );
  assert.equal(tries, 3);
});

test("a game's main theme comes first, without covers, trailers and hours of music", () => {
  const video = (id: string, title: string, length: string) =>
    `"videoRenderer":{"videoId":"${id}","title":{"runs":[{"text":"${title}"}]},"lengthText":{"simpleText":"${length}"}}`;
  const page = [
    ["aaaaaaaaaaa", "Elden Ring OST - Limgrave", "4:00"],
    ["bbbbbbbbbbb", "Elden Ring - Trailer Music", "2:00"],
    ["ccccccccccc", "Elden Ring - Main Theme OST", "5:54"],
    ["ddddddddddd", "Elden Ring Full Soundtrack", "2:01:21"],
    ["eeeeeeeeeee", "Hades Main Theme", "3:00"],
    ["fffffffffff", "Elden Ring Main Theme Piano Cover", "3:00"],
  ]
    .map(([a, b, c]) => video(a, b, c))
    .join();
  assert.deepEqual(parseSongs(page, "ELDEN RING"), ["ccccccccccc", "aaaaaaaaaaa"]);
});

test("IGN's trailers are of this very game, and played in a size that fits", () => {
  const game = (slug: string, name: string, alt: string[] | null = null) => ({
    node: { slug, metadata: { names: { name, short: null, alt } } },
  });
  const found = {
    data: {
      searchObjectsByName: {
        edges: [game("bloodborne-2", "Bloodborne 2"), game("bloodborne", "Bloodborne", ["Project Beast"])],
      },
    },
  };
  assert.equal(pickIgnGame(found, "Bloodborne™ [v1.0].pkg"), "bloodborne");
  assert.equal(pickIgnGame(found, "Blood"), null);
  assert.equal(pickIgnGame({ errors: [] }, "Bloodborne"), null);
  const files = [1080, 234, 720].map((height) => ({ url: `https://assets14.ign.com/v/${height}.mp4`, height }));
  const video = (title: string, slug = "bloodborne", assets: object[] = files) => ({
    content: { title, feedImage: null, primaryObject: { slug } },
    assets,
  });
  const feed = (...feedItems: object[]) => ({ data: { objectSelectByTypeAndSlug: { contentFeed: { feedItems } } } });
  const kept = parseIgn(
    feed(
      video("Bloodborne Story Trailer - IGN First"),
      video("PlayStation Plus: Bloodborne Trailer"),
      video("Bloodborne Accolades Trailer"),
      video("Bloodborne - Co-Op Gameplay Video"),
      video("Bloodborne Trailer", "nioh"),
      video("Bloodborne Reveal Trailer", "bloodborne", [{ url: "https://evil.example/ign.com/a.mp4", height: 720 }]),
      {},
    ),
    "bloodborne",
    "Bloodborne",
  );
  assert.deepEqual(
    kept.map(({ title }) => title),
    ["Bloodborne Story Trailer - IGN First"],
  );
  assert.deepEqual(
    kept[0].files!.map(({ height }) => height),
    [1080, 720],
  );
  assert.match(pickFile(kept[0].files!, 800), /720/);
  assert.match(pickFile(kept[0].files!, 2160), /1080/);
  assert.match(pickFile(kept[0].files!, 480), /720/);
  assert.deepEqual(parseIgn({}, "bloodborne", "Bloodborne"), []);
});

test("a game's genres, makers and year come from IGN, under Steam's numbers", () => {
  const body = {
    data: {
      objectSelectByTypeAndSlug: {
        metadata: { descriptions: { short: "Face your fears\tas you search\n" } },
        genres: [
          { name: "Third-Person", slug: "third-person" },
          { name: "RPG", slug: "rpg" },
          { name: "Open-World", slug: "open-world" },
        ],
        producers: [{ name: "FromSoftware" }],
        publishers: [{ name: "FromSoftware" }],
        objectRegions: [{ releases: [{ date: "2016-01-02" }, { date: null }] }, { releases: [{ date: "2015-03-24" }] }],
      },
    },
  };
  assert.deepEqual(parseIgnFacts(body), {
    genres: [
      { id: "3", name: "RPG" },
      { id: "world", name: "Open-World" },
      { id: "view", name: "Third-Person" },
    ],
    facts: ["FromSoftware", "2015"],
    about: "Face your fears as you search",
  });
  assert.equal(parseIgnFacts(body, true).genres[0].name, "Nhập vai");
  assert.deepEqual(parseIgnFacts({ data: { objectSelectByTypeAndSlug: null } }), { genres: [], facts: [], about: "" });
});
