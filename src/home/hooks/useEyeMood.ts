// What the eye shows for the chosen button, screenshot or panel. Drawing: ../../animation/Eye.tsx.
//
// Uses: ../../animation/eye/signals.ts, ./useHomeState.ts, ../memory.ts, ../../pages/GamePage.tsx
// Used by: ../Home.tsx

import { useEffect, useRef } from "react";

import { feel, rest } from "../../animation/eye/signals";

import { actionsFor } from "../../pages/GamePage";

import type { HomeState } from "../hooks/useHomeState.ts";
import { clamp } from "../memory.ts";

export function useEyeMood(h: HomeState, actions: ReturnType<typeof actionsFor>) {
  const { button, corner, media, room, shot, zone } = h;
  const mood = corner
    ? undefined
    : zone === "trophies"
      ? room && !room.locked.length
        ? "smile"
        : "trophy"
      : zone === "options"
        ? "settings"
        : zone === "media" && media[shot]
          ? media[shot].dash || media[shot].youtube
            ? "video"
            : "picture"
          : zone === "actions"
            ? actions[clamp(button, actions.length)]?.mood
            : undefined;
  const cameFrom = useRef(zone);
  useEffect(() => {
    const opened =
      zone === "actions" && !["actions", "options", "media", "viewer", "trophies"].includes(cameFrom.current);
    cameFrom.current = zone;
    if (!mood) return void rest();
    const timer = setTimeout(() => feel(mood), opened ? 1300 : 300);
    return () => clearTimeout(timer);
  }, [mood, button, shot, zone]);
}
