// Everything read from Steam's own UI stores. They are internal and change between client
// versions, so each call is optional and artwork always ends in a public CDN address.

import { countedMinutes } from "./playtime.ts";

const steam = globalThis as any;
const SHORTCUT = 1073741824;
const SHELF_SIZE = 20;

export interface Game {
  id: number;
  name: string;
  installed: boolean;
  shortcut: boolean;
  minutes: number;
  lastPlayed: number;
  score: number;
  userScore: number;
  bytes: number;
  covers: string[];
  /** Steam's own object for the app. */
  app: any;
}

const cdn = (id: number, file: string) => `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}/${file}`;

export function toGame(app: any): Game {
  const store = steam.appStore;
  const shortcut = app.app_type === SHORTCUT;
  return {
    id: app.appid,
    name: app.display_name,
    installed: !!app.installed,
    shortcut,
    minutes: app.minutes_playtime_forever || (shortcut ? countedMinutes(app.appid) : 0),
    lastPlayed: app.rt_last_time_played || 0,
    score: app.metacritic_score || 0,
    userScore: app.review_percentage || 0,
    bytes: Number(app.size_on_disk) || 0,
    covers: [
      ...(store?.GetCustomVerticalCapsuleURLs?.(app) ?? []),
      ...(shortcut ? [] : [
        ...(store?.GetCachedVerticalCapsuleURL?.(app) ?? []),
        store?.GetVerticalCapsuleURLForApp?.(app),
        cdn(app.appid, "library_600x900.jpg"),
      ]),
    ].filter(Boolean),
    app,
  };
}

export function gameById(id: number): Game | null {
  const app = steam.appStore?.GetAppOverviewByAppID?.(id);
  return app ? toGame(app) : null;
}

const isShown = (app: any) => (app.app_type === 1 || app.app_type === SHORTCUT) && app.visible_in_game_list !== false && !steam.collectionStore?.BIsHidden?.(app.appid);

export function readLibrary(): { games: Game[]; favorites: Set<number> } {
  const collections = steam.collectionStore;
  const apps: any[] = steam.appStore?.allApps ?? collections?.allGamesCollection?.allApps ?? [];
  const favorites: any[] = collections?.GetCollection?.("favorite")?.allApps ?? [];
  return { games: [...apps].filter(isShown).map(toGame), favorites: new Set(favorites.map((app) => app.appid)) };
}

/** Recent games first, without tools, soundtracks or anything the user hid. */
export function readShelf(): Game[] {
  const collections = steam.collectionStore;
  const apps: any[] = collections?.allRecentAppsCollection?.allApps ?? collections?.allGamesCollection?.allApps ?? [];
  const shown: Game[] = [];
  for (const app of apps) {
    if (!isShown(app)) continue;
    if (!app.installed && !app.rt_last_time_played) continue;
    shown.push(toGame(app));
    if (shown.length === SHELF_SIZE) break;
  }
  return shown;
}

export interface Details {
  heroes: string[];
  logos: string[];
  achievements?: { done: number; total: number };
}

export async function readDetails({ app, id, shortcut }: Game): Promise<Details> {
  const store = steam.appDetailsStore;
  // Steam answers from its cache; a game it knows nothing about would never answer.
  const details = await Promise.race([
    Promise.resolve(store?.RequestAppDetails?.(id)).catch(() => null),
    new Promise<null>((resolve) => setTimeout(resolve, 3000, null)),
  ]);
  const { nAchieved, nTotal } = details?.achievements ?? {};
  return {
    heroes: [
      ...(steam.appStore?.GetCustomHeroImageURLs?.(app) ?? []),
      ...(shortcut ? [] : [store?.GetHeroImage?.(app)?.strHeroURL, cdn(id, "library_hero.jpg")]),
    ].filter(Boolean),
    logos: [
      ...(steam.appStore?.GetCustomLogoImageURLs?.(app) ?? []),
      ...(shortcut ? [] : [
        ...(store?.GetLogoImagesForAppId?.(id, app.local_cache_version, app.rt_store_asset_mtime)?.rgLogoImages ?? []),
        cdn(id, "logo.png"),
      ]),
    ].filter(Boolean),
    achievements: nTotal > 0 ? { done: nAchieved ?? 0, total: nTotal } : undefined,
  };
}

/** "0" is this very computer; without it Steam does nothing. */
export const install = ({ id }: Game) => steam.SteamClient.Installs.OpenInstallWizard([id], "0");
export const runningShortcuts = (): number[] => (steam.SteamUIStore?.RunningApps ?? []).filter((app: any) => app?.app_type === SHORTCUT).map((app: any) => app.appid);
/** The games running now, the one last started last. */
export const runningGames = (): number[] => (steam.SteamUIStore?.RunningApps ?? []).filter(Boolean).map((app: any) => app.appid);
export const isRunning = ({ id }: Game): boolean => !!steam.SteamUIStore?.RunningApps?.some((app: any) => app?.appid === id);

/** `stay`: Steam turns to its own page of a game whenever one is started; this once it is kept from doing so. */
export function play({ app, id }: Game, stay = false) {
  if (stay) stayOnPage(id);
  // 100: launched from the library's main button.
  steam.SteamClient.Apps.RunGame(gameIdOf(app), "", -1, 100);
}
const gameIdOf = (app: any) => app.GetGameID?.() ?? app.gameid;
/** Steam's main window in Game Mode. */
export const mainDocument = (): Document | undefined => mainWindow()?.BrowserWindow?.document;
const mainWindow = () => steam.SteamUIStore?.WindowStore?.GamepadUIMainWindowInstance;

function stayOnPage(id: number) {
  const navigator = mainWindow()?.Navigator;
  const open = navigator?.App;
  if (typeof open !== "function") return;
  const own = Object.prototype.hasOwnProperty.call(navigator, "App");
  const held = (app: unknown, ...rest: unknown[]) => (Number(app) === id ? undefined : open.call(navigator, app, ...rest));
  navigator.App = held;
  setTimeout(() => {
    if (navigator.App !== held) return;
    if (own) navigator.App = open;
    else delete navigator.App;
  }, 1500);
}

export const cancelLaunch = (action: number) => steam.SteamClient.Apps.CancelGameAction?.(action);
export const quit = ({ app }: Game) => steam.SteamClient.Apps.TerminateApp(gameIdOf(app), false);
/** `true`: Steam's own dialog has been answered; ours asks for a second press instead. */
export const uninstall = ({ id }: Game) => steam.SteamClient.Installs.OpenUninstallWizard([id], "0", true);
/** Steam's menu or the quick access menu is open. */
export const isSteamMenuOpen = (): boolean => !!mainWindow()?.MenuStore?.GetOpenSideMenu?.();

const STEAM_ITSELF = 769;
/** Calls back when a game's own window comes to the front; null where Steam cannot tell. */
export function onGameInFront(front: () => void): (() => void) | null {
  const events = steam.SteamClient?.System?.UI?.RegisterForFocusChangeEvents?.((event: any) => {
    const app = event?.focusedApp?.appid;
    if (app && app !== STEAM_ITSELF) front();
  });
  return events ? () => events.unregister?.() : null;
}

/** The game Steam names in a launch event. */
export function launchedGame(gameId: string): Game | undefined {
  const app = steam.appStore?.GetAppOverviewByGameID?.(gameId) ?? steam.appStore?.GetAppOverviewByAppID?.(Number(gameId));
  return app ? toGame(app) : undefined;
}

/** Steam asks these of its own interface at every launch and answers them itself, with nothing on screen. */
const SILENT = new Set(["CreatingProcess", "ProcessingShaderCache"]);

/** `interrupted`: Steam has a question or an error to show, which nothing may cover. */
export function onLaunch(started: (gameId: string, action: number) => void, interrupted: () => void, ended: () => void): () => void {
  const apps = steam.SteamClient?.Apps;
  const handles = [
    apps?.RegisterForGameActionStart?.((id: number, gameId: string, action: string) => action === "LaunchApp" && started(String(gameId), id)),
    apps?.RegisterForGameActionUserRequest?.((_id: number, _gameId: string, _action: string, request: string) => !SILENT.has(request) && interrupted()),
    apps?.RegisterForGameActionShowError?.(() => interrupted()),
    apps?.RegisterForGameActionEnd?.(() => ended()),
  ];
  return () => handles.forEach((handle) => handle?.unregister?.());
}

/** The Internet page of Steam's settings. */
export const openNetworkSettings = () => mainWindow()?.Navigator?.Settings?.("Internet");
