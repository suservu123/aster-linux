// List of everything the eye can express. The moods live in ./moods.
//
// Uses: ./moods/drawing.ts, ./moods/genresAction.ts, ./moods/genresCalm.ts, ./moods/reactions.ts
// Used by: ./eye/acts.ts, ./eye/mood.ts, ./eye/signals.ts, ./eye/state.ts, ./eye/timing.ts, ../core/prefs.ts,
//   ../home/hooks/useEyeStory.ts, ../pages/GamePage.tsx, ../pages/settings/Companion.tsx

import { REACTIONS } from "./moods/reactions.ts";
import { ACTION_GENRES } from "./moods/genresAction.ts";
import { CALM_GENRES } from "./moods/genresCalm.ts";

import { type Mood } from "./moods/drawing.ts";

export const MOODS = { ...REACTIONS, ...ACTION_GENRES, ...CALM_GENRES } satisfies Record<string, Mood>;

export type MoodName = keyof typeof MOODS;

const ACTS: [MoodName, string[], RegExp][] = [
  ["horror", ["horror"], /horror/i],
  ["soulslike", ["soulslike"], /souls-?like/i],
  ["roguelike", ["roguelike"], /rogue-?li[kt]e/i],
  ["stealth", ["stealth"], /stealth/i],
  ["survival", ["survival"], /survival/i],
  ["fighting", ["fighting"], /fighting|beat 'em up|boxing|wrestling/i],
  ["shooter", ["shooter"], /shooter|shoot 'em up/i],
  ["platformer", ["platformer"], /platform(er| game)|metroidvania/i],
  ["music", ["music"], /rhythm|music video game/i],
  ["tower", ["tower"], /tower defen[cs]e/i],
  ["city", ["city"], /city-?building/i],
  ["farming", ["farming"], /farm/i],
  ["fishing", ["fishing"], /fishing/i],
  ["flight", ["flight"], /flight/i],
  ["cooking", ["cooking"], /cooking/i],
  ["pet", ["pet"], /virtual pet/i],
  ["cards", ["cards"], /card game|deck-?building/i],
  ["board", ["board"], /board game|chess/i],
  ["puzzle", ["puzzle"], /puzzle/i],
  ["mystery", ["mystery"], /mystery|detective/i],
  ["romance", ["romance"], /dating sim|romance/i],
  ["story", ["story"], /visual novel/i],
  ["balloon", ["balloon", "4"], /party video game/i],
  ["arcade", ["arcade"], /arcade|pinball/i],
  ["hero", ["hero"], /superhero/i],
  ["scifi", ["scifi"], /science fiction/i],
  ["turns", ["turns"], /turn-based/i],
  ["world", ["world"], /open world/i],
  ["rpg", ["3", "29"], /role-playing|\brpg/i],
  ["racing", ["9"], /racing|driving/i],
  ["sports", ["18"], /sport|football|basketball/i],
  ["strategy", ["2"], /strateg|tactic/i],
  ["simulation", ["28"], /simulat/i],
  ["action", ["1"], /action|slash/i],
  ["adventure", ["25"], /adventure/i],
  ["indie", ["23"], /indie/i],
];

export const actsOf = (genres: { id: string }[], words = ""): MoodName[] =>
  ACTS.flatMap(([name, ids, said]) =>
    (genres.length ? genres.some(({ id }) => ids.includes(id)) : said.test(words)) ? [name] : [],
  );

export const verdict = (score: number): MoodName | undefined =>
  score <= 0 ? undefined : score >= 70 ? "nod" : score >= 40 ? "soso" : "no";

export const RANK: Partial<Record<MoodName, number>> = {
  offline: 3,
  worry: 3,
  party: 2,
  cheer: 2,
  smile: 2,
  startle: 2,
};

export const PEOPLE = {
  calm: { wait: 1.6, far: 0.6, often: 0.35, pace: 0.85, eye: "full" },
  playful: { wait: 1, far: 1, often: 0.6, pace: 1, eye: "full" },
  curious: { wait: 0.8, far: 1.5, often: 0.9, pace: 1, eye: "full" },
  energetic: { wait: 0.6, far: 1.2, often: 0.8, pace: 1.25, eye: "full" },
  minimal: { wait: 1.8, far: 0.4, often: 0.2, pace: 1, eye: "less" },
} as const;

export type Person = keyof typeof PEOPLE;

export const soften = (transform: string, share: number) =>
  transform.replace(
    /(translate[XY]?|rotate|scale)\(([^)]*)\)/g,
    (_, kind: string, values: string) =>
      `${kind}(${values
        .split(",")
        .map((value) => {
          const number = parseFloat(value),
            unit = value.trim().replace(/^[-+.\d]+/, "");
          return `${+(kind === "scale" ? 1 + (number - 1) * share : number * share).toFixed(3)}${unit}`;
        })
        .join(", ")})`,
  );
