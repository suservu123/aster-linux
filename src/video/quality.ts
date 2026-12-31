// Lowers video quality when frames are dropped.
//
// Uses: ../core/machine.ts
// Used by: ../animation/eye/napCrab.ts, ../animation/eye/sleep.ts, ../animation/motion.tsx,
//   ../components/corner/battery.tsx, ../core/prefs.ts, ../core/screen.ts, ../index.tsx, ../pages/settings/System.tsx,
//   ./player/file.ts, ./player/playIn.ts, ./player/youtube.ts

import { smallerThan } from "../core/machine.ts";

export const MODES = ["auto", "quality", "balanced", "saver"] as const;
export type Mode = (typeof MODES)[number];
export type Level = 0 | 1 | 2;

export const LEVELS = [
  { sharpen: false, fine: false, ahead: 0, height: 720, glass: false },
  { sharpen: true, fine: false, ahead: 1, height: 1080, glass: true },
  { sharpen: true, fine: true, ahead: 2, height: Infinity, glass: true },
] as const;

const WORSE_AFTER = 3,
  BETTER_AFTER_MS = 90_000,
  LATE = 0.2,
  LOW_BATTERY = 20,
  FULL_AGAIN = 25,
  STAY_MS = 60_000,
  MOVE_MS = 350;

export class Governor {
  level: Level = 2;
  private poor = 0;
  private since = 0;
  private falls = 0;
  calm() {
    this.poor = 0;
  }
  judge(late: number, now: number): Level {
    if (late > LATE) {
      this.since = now;
      if (++this.poor >= WORSE_AFTER && this.level) {
        this.level--;
        this.falls++;
        this.poor = 0;
      }
      return this.level;
    }
    this.poor = 0;
    if (this.level < 2 && this.falls < 2 && now - this.since > BETTER_AFTER_MS) {
      this.level++;
      this.since = now;
    }
    return this.level;
  }
}

export class Reserve {
  low = false;
  private since = -Infinity;
  judge(battery: { percent: number; charging: boolean } | null, now: number): boolean {
    const low = !!battery && !battery.charging && battery.percent < (this.low ? FULL_AGAIN : LOW_BATTERY);
    if (low !== this.low && (low || now - this.since > STAY_MS)) [this.low, this.since] = [low, now];
    return this.low;
  }
}

export const levelOf = (mode: Mode, felt: Level, low = false): Level =>
  low || mode === "saver" ? 0 : mode === "balanced" ? 1 : mode === "quality" ? 2 : felt;

export function lateShare(times: number[]): number {
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  if (gaps.length < 8) return 0;
  const pace = [...gaps].sort((a, b) => a - b)[gaps.length >> 2];
  return gaps.filter((gap) => gap > pace * 1.5).length / gaps.length;
}

const governor = new Governor(),
  reserve = new Reserve();
let chosen: () => Mode = () => "auto";
let battery: () => { percent: number; charging: boolean } | null = () => null;
let allowed: () => boolean = () => true;
export function readFrom(mode: typeof chosen, power: typeof battery, saves: typeof allowed) {
  chosen = mode;
  battery = power;
  allowed = saves;
}
export const lowPower = (): boolean => reserve.judge(battery(), performance.now()) && allowed();
export const levelNow = (): Level => levelOf(chosen(), governor.level, lowPower());

const watchers = new Set<() => void>();
export function watchPower(told: () => void): () => void {
  watchers.add(told);
  return () => void watchers.delete(told);
}
export const powerChanged = () => watchers.forEach((told) => told());

let roof = Infinity;
export const videoLines = () => Math.min(LEVELS[levelNow()].height, roof);
export function tooHeavy(lines: number) {
  roof = Math.min(roof, smallerThan(lines));
}
export function judgeAnew() {
  roof = Infinity;
  governor.calm();
}

let feeling = false;
export function feelPace(win: Window, told: () => void) {
  if (feeling || chosen() !== "auto") return;
  feeling = true;
  const times: number[] = [],
    before = governor.level;
  const tick = (now: number) => {
    times.push(now);
    if (now - times[0] < MOVE_MS) return void win.requestAnimationFrame(tick);
    feeling = false;
    if (governor.judge(lateShare(times), now) !== before) told();
  };
  win.requestAnimationFrame(tick);
}
