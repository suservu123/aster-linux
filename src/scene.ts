import { readDetails, type Details, type Game } from "./steam";

export interface Scene { game: Game; details: Details; hero?: string; logo?: string }

const loads = (src: string) => new Promise<boolean>((resolve) => {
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
/** The scene last put on the Home, if it is this game's: a launch then has nothing to load. */
export const readyScene = (game: Game) => (latest?.game.id === game.id ? latest : undefined);

export async function loadScene(game: Game): Promise<Scene> {
  const details = await readDetails(game);
  const [hero, logo] = await Promise.all([firstThatLoads(details.heroes), firstThatLoads(details.logos)]);
  return (latest = { game, details, hero, logo });
}
