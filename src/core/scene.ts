// Loads a background picture before showing it.
//
// Uses: ../steam/steam.ts
// Used by: ../animation/launch/Launch.tsx, ../home/hooks/useScenes.ts, ../home/parts/hero.tsx,
//   ../pages/settings/shared.tsx

import { readDetails, type Details, type Game } from "../steam/steam.ts";

export interface Scene {
  game: Game;
  details: Details;
  hero?: string;
  logo?: string;
}

const loads = (src: string) =>
  new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = src;
  });
async function firstThatLoads(sources: string[]): Promise<string | undefined> {
  for (const src of sources) if (await loads(src)) return src;
  return undefined;
}

let latest: Scene | undefined;
export const readyScene = (game: Game) => (latest?.game.id === game.id ? latest : undefined);

export async function loadScene(game: Game): Promise<Scene> {
  const details = await readDetails(game);
  const [hero, logo] = await Promise.all([firstThatLoads(details.heroes), firstThatLoads(details.logos)]);
  return (latest = { game, details, hero, logo });
}
