// How much the interface may ask of the machine.

import { smallerThan } from "./machine.ts";

export const MODES = ["auto", "quality", "balanced", "saver"] as const;
export type Mode = (typeof MODES)[number];
export type Level = 0 | 1 | 2;

export const LEVELS = [
  /** Battery saver. */ { sharpen: false, fine: false, ahead: 0, height: 720, glass: false },
  /** Balanced. */ { sharpen: true, fine: false, ahead: 1, height: 1080, glass: true },
  /** Quality. */ { sharpen: true, fine: true, ahead: 2, height: Infinity, glass: true },
] as const;

const WORSE_AFTER = 3, BETTER_AFTER_MS = 90_000, LATE = 0.2, LOW_BATTERY = 20, FULL_AGAIN = 25, STAY_MS = 60_000, MOVE_MS = 350;

/** Goes down after several poor moves in a row, and up again only once, after a long good stretch: it must not swing. */
export class Governor {
  level: Level = 2;
  private poor = 0;
  private since = 0;
  private falls = 0;
  calm() { this.poor = 0; }
  /** `late`: the share of frames of one move that came late. */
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

/** Saves below 20%, and not on and off with a loose plug or a figure that wavers. */
export class Reserve {
  low = false;
  private since = -Infinity;
  judge(battery: { percent: number; charging: boolean } | null, now: number): boolean {
    const low = !!battery && !battery.charging && battery.percent < (this.low ? FULL_AGAIN : LOW_BATTERY);
    if (low !== this.low && (low || now - this.since > STAY_MS)) [this.low, this.since] = [low, now];
    return this.low;
  }
}

export const levelOf = (mode: Mode, felt: Level, low = false): Level => low || mode === "saver" ? 0 : mode === "balanced" ? 1 : mode === "quality" ? 2 : felt;

/** The share of frames that took more than half as long again as the screen's own pace. */
export function lateShare(times: number[]): number {
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  if (gaps.length < 8) return 0;
  const pace = [...gaps].sort((a, b) => a - b)[gaps.length >> 2];
  return gaps.filter((gap) => gap > pace * 1.5).length / gaps.length;
}

const governor = new Governor(), reserve = new Reserve();
let chosen: () => Mode = () => "auto";
let battery: () => { percent: number; charging: boolean } | null = () => null;
let allowed: () => boolean = () => true;
/** Told from outside, so that this file can be tested alone. */
export function readFrom(mode: typeof chosen, power: typeof battery, saves: typeof allowed) {
  chosen = mode;
  battery = power;
  allowed = saves;
}
/** Low power: only on a machine with a battery, unplugged and nearly empty. */
export const lowPower = (): boolean => reserve.judge(battery(), performance.now()) && allowed();
export const levelNow = (): Level => levelOf(chosen(), governor.level, lowPower());

/** Told by Steam as soon as its own battery reading changes. */
const watchers = new Set<() => void>();
export function watchPower(told: () => void): () => void {
  watchers.add(told);
  return () => void watchers.delete(told);
}
export const powerChanged = () => watchers.forEach((told) => told());

/** The largest video this machine showed without losing pictures. */
let roof = Infinity;
export const videoLines = () => Math.min(LEVELS[levelNow()].height, roof);
export function tooHeavy(lines: number) { roof = Math.min(roof, smallerThan(lines)); }
/** After sleep another chip or screen may be in use: what was felt before counts no more. */
export function judgeAnew() { roof = Infinity; governor.calm(); }

/** Watches one move of the interface: it draws at that time anyway, so this keeps nothing awake. */
let feeling = false;
export function feelPace(win: Window, told: () => void) {
  if (feeling || chosen() !== "auto") return;
  feeling = true;
  const times: number[] = [], before = governor.level;
  const tick = (now: number) => {
    times.push(now);
    if (now - times[0] < MOVE_MS) return void win.requestAnimationFrame(tick);
    feeling = false;
    if (governor.judge(lateShare(times), now) !== before) told();
  };
  win.requestAnimationFrame(tick);
}
