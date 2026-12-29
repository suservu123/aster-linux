// What Controller Lab makes of a pad's signals. Nothing here draws, and nothing here is guessed: what never came is "none".
import { heldOf, type Held, type Key } from "./buttons.ts";

export type Verdict = "passed" | "warning" | "failed" | "skipped" | "unsupported" | "untested";
export type Three = [x: number, y: number, z: number];
export interface Reading extends Held {
  /** Degrees each second; none where Steam sends only zeros. */ gyro: Three; /** The way down, in g. */ gravity: Three; quat: [number, number, number, number];
  /** Fingers on the touch surfaces, -1 to 1. */ touch: [number, number][]; packet: number;
}
const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);

export function readingOf(state: any): Reading {
  const soft = ["W", "X", "Y", "Z"].map((k) => num(state[`flSoftwareQuat${k}`])), hard = ["W", "X", "Y", "Z"].map((k) => num(state[`flHardwareQuat${k}`]));
  const three = (name: string, ends: string[]) => ends.map((end) => num(state[name + end])) as Three, some = (v: number[]) => v.some((one) => one !== 0);
  const turn = ["Pitch", "Yaw", "Roll"], gyro = three("flSoftwareGyroDegreesPerSecond", turn), trusted = three("flTrustedGravityVector", ["X", "Y", "Z"]);
  return {
    ...heldOf(state), packet: num(state.unPacketNum),
    gyro: some(gyro) ? gyro : three("flHardwareGyroDegreesPerSecond", turn), gravity: some(trusted) ? trusted : three("flGravityVector", ["X", "Y", "Z"]),
    quat: (some(soft) ? soft : hard) as Reading["quat"],
    touch: ["Left", "Center", "Right"].map((side) => [num(state[`s${side}PadX`]) / 32767, num(state[`s${side}PadY`]) / 32767] as [number, number]).filter(some),
  };
}
export const STILL: Reading = { index: -1, keys: new Set(), left: [0, 0], right: [0, 0], l2: 0, r2: 0, gyro: [0, 0, 0], gravity: [0, 0, 0], quat: [0, 0, 0, 0], touch: [], packet: 0 };
export const hasMotion = ({ gyro, gravity, quat }: Reading) => [...gyro, ...gravity, ...quat].some((v) => v !== 0);

const SECTORS = 48, TRAIL = 240;
/** One stick: where it rests, how far it goes each way, and the way it went. */
export class StickLog {
  /** The last places, as a ring: x, y, x, y. */ trail = new Float32Array(TRAIL * 2); steps = 0;
  /** Where it stood while nobody touched it. */ rest: [number, number][];
  constructor(rest: [number, number][] = []) { this.rest = rest; }
  min: [number, number] = [0, 0]; max: [number, number] = [0, 0];
  reach = new Float32Array(SECTORS); turns = 0; /** The smallest way out of the middle that was seen: Steam's dead zone hides what is less. */ first = Infinity;
  private angle: number | null = null; private wasZero = false;

  add([x, y]: readonly [number, number]) {
    this.trail.set([x, y], (this.steps++ % TRAIL) * 2);
    this.min = [Math.min(this.min[0], x), Math.min(this.min[1], y)];
    this.max = [Math.max(this.max[0], x), Math.max(this.max[1], y)];
    const far = Math.hypot(x, y);
    if (this.wasZero && far > 0) this.first = Math.min(this.first, far);
    this.wasZero = far === 0;
    if (far < 0.5) { this.angle = null; return; }
    const angle = Math.atan2(y, x), sector = Math.floor(((angle / (2 * Math.PI) + 1) % 1) * SECTORS) % SECTORS;
    this.reach[sector] = Math.max(this.reach[sector], far);
    if (this.angle !== null) { let d = angle - this.angle; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; this.turns += d / (2 * Math.PI); }
    this.angle = angle;
  }
  /** Called at a steady beat while nobody touches the stick. */
  still(at: readonly [number, number]) { this.rest.push([...at]); if (this.rest.length > 600) this.rest.shift(); }
  get drift() {
    if (this.rest.length < 20) return null;
    const mean = (k: 0 | 1) => this.rest.reduce((sum, one) => sum + one[k], 0) / this.rest.length, x = mean(0), y = mean(1);
    return { x, y, far: Math.hypot(x, y), shake: Math.max(...this.rest.map((one) => Math.hypot(one[0] - x, one[1] - y))) };
  }
  /** The mean distance from a perfect circle, once the whole edge was seen. */
  get circle() {
    const seen = [...this.reach].filter((r) => r > 0);
    return { seen: seen.length / SECTORS, error: seen.length ? seen.reduce((sum, r) => sum + Math.abs(r - 1), 0) / seen.length : null, least: seen.length ? Math.min(...seen) : 0 };
  }
}

export class TriggerLog {
  max = 0; /** Went down again after it was pressed. */ released = false; levels = new Set<number>();
  add(value: number) { this.max = Math.max(this.max, value); this.levels.add(Math.round(value * 100)); if (this.max > 0.5 && value <= 0.02) this.released = true; }
}

const HISTORY = 40, WAYS = ["up", "up+right", "right", "down+right", "down", "down+left", "left", "up+left"] as const;
export type Way = (typeof WAYS)[number];
export { WAYS };
export function wayOf(keys: ReadonlySet<Key>): Way | null {
  const y = keys.has("up") ? "up" : keys.has("down") ? "down" : "", x = keys.has("left") ? "left" : keys.has("right") ? "right" : "";
  return ([y, x].filter(Boolean).join("+") || null) as Way | null;
}
export class ButtonLog {
  seen = new Set<Key>(); ways = new Set<Way>(); most = 0; history: { key: Key; down: boolean; at: number; /** How long it was down. */ long?: number }[] = [];
  private since = new Map<Key, number>(); /** Held since before the test, or only pressed to leave it: no answer to it. */ private ignored: Set<Key>; private first = new Set<Key>();
  constructor(held: Iterable<Key> = []) { this.ignored = new Set(held); }
  add(all: ReadonlySet<Key>, at: number): boolean {
    for (const key of this.ignored) if (!all.has(key)) this.ignored.delete(key);
    const keys = this.ignored.size ? new Set([...all].filter((key) => !this.ignored.has(key))) : all;
    const came = [...keys].filter((key) => !this.since.has(key)), went = [...this.since.keys()].filter((key) => !keys.has(key));
    for (const key of came) { this.since.set(key, at); if (!this.seen.has(key)) this.first.add(key); this.seen.add(key); this.history.unshift({ key, down: true, at }); }
    for (const key of went) { this.history.unshift({ key, down: false, at, long: at - this.since.get(key)! }); this.since.delete(key); this.first.delete(key); }
    this.history.length = Math.min(this.history.length, HISTORY);
    this.most = Math.max(this.most, keys.size);
    const way = wayOf(keys);
    if (way) this.ways.add(way);
    return came.length + went.length > 0;
  }
  /** The press that is still going on was meant for us, not for the test. */
  drop(key: Key) {
    if (!this.since.delete(key)) return;
    this.history.splice(this.history.findIndex((one) => one.key === key), 1);
    if (this.first.delete(key)) this.seen.delete(key);
    this.ignored.add(key);
  }
}

/** The time between two reports from Steam. Not the pad's own polling rate: that never reaches this page. */
export class BeatLog {
  gaps: number[] = []; last = 0;
  add(at: number) { if (this.last && at - this.last < 250) { this.gaps.push(at - this.last); if (this.gaps.length > 500) this.gaps.shift(); } this.last = at; }
  get found() {
    if (this.gaps.length < 20) return null;
    const line = [...this.gaps].sort((a, b) => a - b), middle = line[line.length >> 1];
    return { middle, rate: (1000 * line.length) / line.reduce((a, b) => a + b, 0), slowest: line[Math.floor(line.length * 0.99)] };
  }
}

/** The last seconds of six signals, for the graphs. */
export const TRACES = ["LX", "LY", "RX", "RY", "L2", "R2"] as const;
export class TraceLog {
  readonly long = 180; at = 0; /** One row for each beat. */ rows = new Float32Array(180 * 6);
  add({ left, right, l2, r2 }: Reading) { this.rows.set([left[0], -left[1], right[0], -right[1], l2, r2], (this.at++ % this.long) * 6); }
  /** `ago` 0 is the newest. */
  value(trace: number, ago: number) { return ago >= Math.min(this.at, this.long) ? null : this.rows[((this.at - 1 - ago) % this.long) * 6 + trace]; }
}

/** Turns the gyro into a pose, levelled by gravity; from FluxArc's PadAttitude (MIT or Apache-2.0). Only for pads whose pose Steam does not send. */
export function turnBy([w, x, y, z]: Reading["quat"], gyro: Three, seconds: number): Reading["quat"] {
  const [a, b, c] = gyro.map((v) => (v * Math.PI) / 180), rate = Math.hypot(a, b, c);
  if (rate * seconds < 1e-7) return [w, x, y, z];
  const s = Math.sin((rate * seconds) / 2) / rate, e = Math.cos((rate * seconds) / 2), [f, g, h] = [a * s, b * s, c * s];
  const q = [w * e - x * f - y * g - z * h, w * f + x * e + y * h - z * g, w * g - x * h + y * e + z * f, w * h + x * g - y * f + z * e], long = Math.hypot(...q);
  return q.map((v) => v / long) as Reading["quat"];
}

// ── Verdicts ── Sticks never "fail": Steam may have treated the numbers, so a fault of the hardware cannot be told from here.
export const driftVerdict = (stick: StickLog): Verdict => { const { drift } = stick; return !drift ? "untested" : drift.far > 0.08 || drift.shake > 0.05 ? "warning" : "passed"; };
export const circleVerdict = (stick: StickLog): Verdict => { const { seen, error, least } = stick.circle; return seen < 0.9 ? "untested" : error! > 0.12 || least < 0.8 ? "warning" : "passed"; };
export const triggerVerdict = (one: TriggerLog): Verdict => (one.max < 0.05 ? "untested" : one.max >= 0.98 && one.released ? "passed" : "warning");
export const buttonsVerdict = (log: ButtonLog, wanted: readonly Key[], /** The player says the rest was pressed too. */ sure = false): Verdict =>
  wanted.every((key) => log.seen.has(key)) ? "passed" : sure ? "failed" : "untested";

// ── The guided diagnostic ── Each step hears only its own signals, and is judged only when it was carried out.
export const STEPS = ["rest", "left", "right", "buttons", "ways", "triggers", "feelLeft", "feelRight", "motion"] as const;
export type Step = (typeof STEPS)[number];
export type Ended = Partial<Record<Step, "done" | "skipped">>;
/** What a step may write down. Everything else, such as holding B to skip, belongs to the page. */
export const HEARS: Record<Step, readonly ("left" | "right" | "buttons" | "triggers")[]> = { rest: [], left: ["left"], right: ["right"], buttons: ["buttons"], ways: ["buttons"], triggers: ["triggers"], feelLeft: [], feelRight: [], motion: [] };
/** The verdict of a step that was done; else only that it was not. */
export const judged = (ended: Ended, step: Step, verdict: () => Verdict): Verdict => (ended[step] === "done" ? verdict() : ended[step] === "skipped" ? "skipped" : "untested");
