// How the rest of the app talks to the eye: ask it to feel, look or play an act.
//
// Uses: ../duoActs.ts, ../moods.ts, ../../core/settings.ts
// Used by: ../Crab.tsx, ../Eye.tsx, ./listen.ts, ./live.ts, ./mood.ts, ./sleep.ts, ./useEyeLife.ts,
//   ../../components/Corner.tsx, ../../components/corner/pads.tsx, ../../controller/ControllerLab.tsx,
//   ../../home/Home.tsx, ../../home/TonightReel.tsx, ../../home/controls/actions.ts, ../../home/controls/buttons.ts,
//   ../../home/controls/dpad.ts, ../../home/controls/paging.ts, ../../home/hooks/useEyeMood.ts,
//   ../../home/hooks/useEyeStory.ts, ../../home/hooks/useHomeState.ts, ../../pages/AuroraPage.tsx,
//   ../../pages/DownloadPage.tsx, ../../pages/GamePage.tsx, ../../pages/settings/Companion.tsx,
//   ../../pages/settings/Misc.tsx

import { currentSettings } from "../../core/settings.ts";
import { DUETS } from "../duoActs.ts";
import { PEOPLE, type MoodName } from "../moods.ts";

type Thrown = (eye: DOMRect | null) => void;

// Each mounted eye registers one "Live" object here; other files call feel(), lookAt()... on the newest one.
export type Live = {
  duet: (name: MoodName) => number;
  leave: () => void;
  look: (x: number, y: number) => void;
  feel: (mood: MoodName) => void;
  refuse: () => void;
  rest: () => void;
  stand: (name: MoodName | null) => void;
  kick: (thrown: Thrown) => void;
};

export let eyeNow: Live | null = null;

export const eyes: Live[] = [];

export const person = () => PEOPLE[currentSettings().person] ?? PEOPLE.playful;

export const lookAt = (x: number, y: number) => eyeNow?.look(x, y);

export const feel = (mood: MoodName) => void (currentSettings().eye === "full" && eyeNow?.feel(mood));

export const duet = (mood: MoodName) => (currentSettings().duo && DUETS.includes(mood) && eyeNow?.duet(mood)) || 0;

export const leaveDuet = () => eyeNow?.leave();

export const refuse = () => void (currentSettings().eye === "full" && eyeNow?.refuse());

export const stand = (name: MoodName | null) => eyeNow?.stand(name);

export const rest = () => eyeNow?.rest();

export const kick = (thrown: Thrown) => (eyeNow ? eyeNow.kick(thrown) : thrown(null));

export let activePad = -1;

export const cheer = () => feel("cheer");

export const sulk = () => (eyeNow ? feel("sulk") : void (sulkSoon = true));

export let sulkSoon = false;

export let greeted = false;

export function setEyeNow(value: Live | null) {
  eyeNow = value;
}
export function setActivePad(value: number) {
  activePad = value;
}
export function setSulkSoon(value: boolean) {
  sulkSoon = value;
}
export function markGreeted() {
  greeted = true;
}
