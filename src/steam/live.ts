// What Steam says about one game right now: an update waiting, its cloud saves, friends playing it.
//
// Used by: ../components/GameSigns.tsx, ../home/Home.tsx, ../home/controls/list.ts, ../pages/GamePage.tsx

// Steam's EDisplayStatus: update paused, queued, required.
export const needsUpdate = (app: any): boolean => [18, 19, 20].includes(app?.display_status);

export type Face = { name: string; picture: string };
export type CloudState = "saved" | "saving" | "unsynced" | "trouble";

/** From Steam's EAppCloudStatus; nothing where the game has no cloud saves. */
export const cloudState = (status: unknown): CloudState | null =>
  status === 3
    ? "saved"
    : [4, 6, 7].includes(status as number)
      ? "saving"
      : status === 5
        ? "unsynced"
        : [8, 9, 10].includes(status as number)
          ? "trouble"
          : null;

/** Five at most; past that the fifth is greyed and counts everyone it stands for. */
export function facesOf(friends: any[]): { faces: Face[]; more: number } {
  const faces = friends.slice(0, 5).map((friend) => ({
    name: String(friend?.display_name || friend?.persona?.m_strPlayerName || ""),
    picture: String(friend?.persona?.avatar_url_medium ?? ""),
  }));
  return { faces, more: friends.length > 5 ? friends.length - 4 : 0 };
}
