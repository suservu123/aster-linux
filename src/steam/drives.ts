// Drive sizes and what is stored on them.
//
// Used by: ../pages/settings/System.tsx

export interface Stored {
  id: number;
  name: string;
  bytes: number;
}
export interface Drive {
  index: number;
  name: string;
  path: string;
  card: boolean;
  standard: boolean;
  total: number;
  free: number;
  games: number;
  other: number;
  apps: Stored[];
}

const count = (one: any, name: string) => Math.max(0, Number(one?.[`n${name}`] ?? one?.[`str${name}`]) || 0);

export const drivesOf = (folders: unknown): Drive[] =>
  (Array.isArray(folders) ? folders : [])
    .filter((one) => one?.bIsMounted !== false)
    .map((one): Drive => {
      const total = count(one, "Capacity"),
        free = Math.min(total, count(one, "FreeSpace"));
      const apps = ((one.vecApps ?? []) as any[])
        .map((app): Stored => ({ id: app.nAppID, name: app.strAppName ?? "", bytes: count(app, "UsedSize") }))
        .filter(({ bytes }) => bytes > 0)
        .sort((a, b) => b.bytes - a.bytes);
      const games = Math.min(total - free, apps.reduce((sum, { bytes }) => sum + bytes, 0) || count(one, "UsedSize"));
      return {
        index: one.nFolderIndex ?? 0,
        name: one.strUserLabel || one.strDriveName || one.strFolderPath || "",
        path: one.strFolderPath ?? "",
        card: one.bIsFixed === false || /mmcblk/.test(`${one.strDriveName}${one.strFolderPath}`),
        standard: !!one.bIsDefaultFolder,
        total,
        free,
        games,
        other: total - free - games,
        apps,
      };
    });

export const readDrives = async (): Promise<Drive[]> =>
  drivesOf(await (globalThis as any).SteamClient?.InstallFolder?.GetInstallFolders?.());
