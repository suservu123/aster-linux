// Two small signs about the chosen game: friends who are playing it, and where its cloud saves stand (with a way to sync again).
//
// Uses: ../core/i18n.ts, ../steam/live.ts
// Used by: ../home/Home.tsx, ../home/view/TopBar.tsx, ../pages/GamePage.tsx

import { useEffect, useState } from "react";
import { t } from "../core/i18n";
import { cloudState, facesOf, type CloudState } from "../steam/live";

const FRIENDS_MS = 5000;

export function Friends({ id }: { id: number }) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    const read = () => setList([...((window as any).friendStore?.GetFriendsInGame?.(id) ?? [])]);
    read();
    const timer = setInterval(read, FRIENDS_MS);
    return () => clearInterval(timer);
  }, [id]);
  const { faces, more } = facesOf(list);
  if (!faces.length) return null;
  return (
    <div className="friends-here" aria-label={faces.map((face) => face.name).join(", ")}>
      {faces.map((face, i) => (
        <span key={i} className={more && i === 4 ? "is-more" : undefined}>
          <img src={face.picture} alt="" />
          {more > 0 && i === 4 && <b>+{more}</b>}
        </span>
      ))}
    </div>
  );
}

const MARKS: Record<CloudState, string> = {
  saved: "M8.5 13.5l2.5 2.5 4.5-4.5",
  saving: "M12 17v-6m0 0l-2.5 2.5M12 11l2.5 2.5",
  unsynced: "M9.5 11l5 5m0-5l-5 5",
  trouble: "M12 10.5v3.5m0 2.6v.2",
};
const WORDS = { saved: "cloudSaved", saving: "cloudSaving", unsynced: "cloudFailed", trouble: "cloudTrouble" } as const;

/** Where this game's cloud saves stand, kept up to date by Steam. */
export function useCloud(id?: number) {
  const [seen, setSeen] = useState<{ id?: number; state: CloudState | null }>({ state: null });
  useEffect(() => {
    if (id === undefined) return;
    const watch = (window as any).SteamClient?.Apps?.RegisterForAppDetails?.(id, (details: any) =>
      setSeen({ id, state: details?.bCloudEnabledForApp === false ? null : cloudState(details?.eCloudStatus) }),
    );
    return () => watch?.unregister?.();
  }, [id]);
  return seen.id === id ? seen.state : null;
}

/** The cloud button of the game page: the shape says how it stands, and pressing a red or yellow one syncs again. */
export function cloudAction(id: number, state: CloudState) {
  const stuck = state === "unsynced" || state === "trouble";
  return {
    label: stuck ? `${t(WORDS[state])} · ${t("cloudRetry")}` : t(WORDS[state]),
    sign: state,
    icon: (
      <svg key={state} viewBox="0 0 24 24" aria-hidden>
        <path d="M7 19a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 10.5z" />
        <path d={MARKS[state]} />
      </svg>
    ),
    // Never picks a side of a conflict: Steam asks that itself, as one side's saves are lost.
    run: () => void (stuck && (window as any).SteamClient?.Cloud?.RetryAppSync?.(id)),
  };
}
