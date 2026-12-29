// The controller on its stage: one canvas for the whole Lab, with a camera that glides from task to task.
import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import type { Key } from "./buttons";
import { BeatLog, ButtonLog, hasMotion, STILL, StickLog, TraceLog, TriggerLog, turnBy, type Reading } from "./lab";
import { isCalm } from "./motion";
import { inverse, multiply, openPad, type Pad3D, type PadMesh, type Quat, type View } from "./pad3d";
import { PadStage } from "./PadStage";
import type { PadKind } from "./padPlans";

type Part = "left" | "right" | "buttons" | "triggers";
const EVERYTHING: readonly Part[] = ["left", "right", "buttons", "triggers"];
/** All that is known of one controller while the Lab is open. */
export class Hub {
  reading: Reading = STILL; whole = false; recording = false; /** What the running test may write down. */ hears = EVERYTHING;
  /** After a test: nothing steers until all buttons were let go. */ hush = 0;
  sticks = [new StickLog(), new StickLog()] as const; triggers = [new TriggerLog(), new TriggerLog()] as const; buttons = new ButtonLog(); beat = new BeatLog(); trace = new TraceLog();
  pose: Quat = [1, 0, 0, 0]; level: Quat = [1, 0, 0, 0]; private poseAt = 0;
  pad: Pad3D | null = null; /** Called after each picture of the pad. */ placed = new Set<() => void>();
  /** Called once a frame, and only after a signal. */ frames = new Set<() => void>(); /** Called when a button came or went. */ changes = new Set<() => void>();
  /** The rest was measured on its own, and stays unless all is asked to go. */
  clear(rest = false) {
    this.sticks = [new StickLog(rest ? this.sticks[0].rest : []), new StickLog(rest ? this.sticks[1].rest : [])];
    this.triggers = [new TriggerLog(), new TriggerLog()];
    this.buttons = new ButtonLog(this.reading.keys);
    this.trace = new TraceLog();
    this.tell();
  }
  /** Another controller: nothing of the one before stays. */
  swap() { this.reading = STILL; this.beat = new BeatLog(); this.pose = this.level = [1, 0, 0, 0]; this.clear(); }
  tell() { this.changes.forEach((one) => one()); this.frames.forEach((one) => one()); }
  take(reading: Reading, whole: boolean) {
    const now = performance.now();
    this.whole = whole;
    this.reading = reading;
    if (!reading.keys.size) this.hush = 0;
    if (whole) this.beat.add(now);
    if (hasMotion(reading)) {
      const [pitch, yaw, roll] = reading.gyro;
      // shortcut: x right, y away, z out of the face, as Steam's notes have it; to be checked on real sensors.
      this.pose = reading.quat.some((v) => v) ? reading.quat : turnBy(this.pose, [pitch, roll, yaw], Math.min(0.1, (now - this.poseAt) / 1000));
      this.poseAt = now;
    }
    if (!this.recording) return;
    const { hears } = this;
    if (hears.includes("left")) this.sticks[0].add(reading.left);
    if (hears.includes("right")) this.sticks[1].add(reading.right);
    if (hears.includes("triggers")) { this.triggers[0].add(reading.l2); this.triggers[1].add(reading.r2); }
    if (hears.includes("buttons") && this.buttons.add(reading.keys, now)) this.changes.forEach((one) => one());
  }
  hearAll() { this.hears = EVERYTHING; }
  get turned(): Quat { return multiply(inverse(this.level), this.pose); }
}
const useOn = (set: Set<() => void>, act: () => void) => {
  const now = useRef(act);
  now.current = act;
  useEffect(() => { const one = () => now.current(); set.add(one); one(); return () => void set.delete(one); }, [set]);
};
export const useFrame = (hub: Hub, draw: () => void) => useOn(hub.frames, draw);
export const useChanges = (hub: Hub) => { const [, again] = useReducer((n: number) => n + 1, 0); useEffect(() => { hub.changes.add(again); return () => void hub.changes.delete(again); }, [hub]); };
export const useEvery = (ms: number, act: () => void) => { const now = useRef(act); now.current = act; useEffect(() => { const timer = setInterval(() => now.current(), ms); return () => clearInterval(timer); }, [ms]); };

const MESHES: PadKind[] = ["dualsense", "dualshock", "xbox", "switch"];
/** In a window as high as wide the pad stands above, and what is measured below. */
const tall = (win: Window) => win.innerWidth / win.innerHeight < 1.25;

export function Stage({ hub, kind, index, view, turns, away, children }: { hub: Hub; kind: PadKind; index?: number; view: View; turns: boolean; away: boolean; children?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), flat = useRef<HTMLDivElement>(null), [plain, setPlain] = useState(!MESHES.includes(kind)), [, sized] = useReducer((n: number) => n + 1, 0);
  const [round, again] = useReducer((n: number) => n + 1, 0);
  // One context, from the Lab's first moment to its last; built anew where the driver took it and gave it back.
  useEffect(() => {
    const at = canvas.current!, accent = (getComputedStyle(at).color.match(/[\d.]+/g) ?? [56, 232, 255]).slice(0, 3).map((v) => +v / 255) as [number, number, number];
    hub.pad = openPad(at, accent, () => hub.placed.forEach((one) => one()));
    const sight = new ResizeObserver(() => { hub.pad?.resize(); sized(); });
    sight.observe(at);
    const lost = (event: Event) => { event.preventDefault(); hub.pad = null; setPlain(true); }, back = () => { setPlain(!MESHES.includes(kind)); again(); };
    at.addEventListener("webglcontextlost", lost);
    at.addEventListener("webglcontextrestored", back);
    return () => {
      at.removeEventListener("webglcontextlost", lost);
      at.removeEventListener("webglcontextrestored", back);
      sight.disconnect(); hub.pad?.close(); hub.pad = null;
    };
  }, [round]);
  useEffect(() => {
    let gone = false;
    const { pad } = hub, none = () => { if (gone) return; pad?.load(null); setPlain(true); };
    if (!pad || !MESHES.includes(kind)) none();
    // Beside the bundle and read only here, so that Home carries none of it.
    else fetch(new URL(`pad-${kind}.json`, import.meta.url)).then((answer) => answer.json()).then((mesh: PadMesh) => {
      if (gone || !hub.pad) return;
      setPlain(false);
      hub.pad.load(mesh);
      canvas.current!.classList.add("is-there");
    }).catch(none);
    return () => { gone = true; };
  }, [kind, round]);
  const win = canvas.current?.ownerDocument.defaultView, high = !!win && tall(win), { x, y, size, pitch, yaw } = high ? { ...view, x: 0, y: 0.52, size: Math.min(0.56, view.size) } : view;
  useEffect(() => {
    const page = canvas.current!.ownerDocument.defaultView!;
    hub.pad?.go({ x, y, size, pitch, yaw, floor: view.floor ?? 1 }, isCalm(page));
    hub.pad?.draw(hub.reading, turns ? hub.turned : undefined);
  }, [x, y, size, pitch, yaw, view.floor, turns, round]);
  useFrame(hub, () => hub.pad?.draw(hub.reading, turns ? hub.turned : undefined));
  return (
    <div className={`lab-stage${away ? " is-gone" : ""}`}>
      <canvas ref={canvas} />
      {plain && <div ref={flat} className="lab-flat" style={{ transform: `translate(${x * 50}%, ${-y * 50}%) scale(${size})` }}><PadStage kind={kind} index={index} away={away} /></div>}
      {!plain && children}
    </div>
  );
}

/** Puts `at` over a point of the pad after each picture. */
function useSpot(hub: Hub, point: () => readonly number[] | undefined) {
  const at = useRef<HTMLElement>(null);
  useOn(hub.placed, () => {
    const place = point(), one = at.current;
    if (!one) return;
    one.style.visibility = place && hub.pad ? "" : "hidden";
    if (place && hub.pad) { const [x, y] = hub.pad.spot(place); one.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
  });
  return at;
}
const AROUND: Partial<Record<Key, [number, number]>> = { up: [0, 0.1], down: [0, -0.1], left: [-0.1, 0], right: [0.1, 0] };
function Mark({ hub, name }: { hub: Hub; name: Key }) {
  const at = useSpot(hub, () => {
    const own = hub.pad?.has(name), cross = AROUND[name] && hub.pad?.has("cross"), [x, y, z] = own ?? cross ?? [NaN, 0, 0], [dx, dy] = own ? [0, 0] : AROUND[name] ?? [0, 0];
    return Number.isFinite(x) ? [x + dx + 0.05, y + dy + 0.05, z + 0.03] : undefined;
  });
  return <span ref={at} className="lab-mark"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.500l3.500 3.500L15 6.500" /></svg></span>;
}
/** A tick on each button that has answered. */
export function Marks({ hub, wanted }: { hub: Hub; wanted: Key[] }) { useChanges(hub); return <>{wanted.filter((key) => hub.buttons.seen.has(key) && !hub.reading.keys.has(key)).map((key) => <Mark key={key} hub={hub} name={key} />)}</>; }

/** Rings that run out from the grip whose motor turns; the page itself keeps still. */
export function Waves({ hub, side, force }: { hub: Hub; side: -1 | 1; force: number }) {
  const at = useSpot(hub, () => [side * 0.72, -0.34, 0.12]);
  return <span ref={at} className="lab-waves" style={{ opacity: 0.45 + force * 0.55 }}><i /><i /><i /></span>;
}

const AXES = [["X", "#ff7a86", [1.24, 0, 0]], ["Y", "#63e6af", [0, 1.02, 0]], ["Z", "#6fb1ff", [0, 0, 1.15]]] as const;
/** The pad's own axes, which turn with it. */
export function Axes({ hub }: { hub: Hub }) {
  const at = useRef<SVGSVGElement>(null);
  useOn(hub.placed, () => {
    if (!hub.pad || !at.current) return;
    const [ox, oy] = hub.pad.spot([0, 0, 0.1]);
    AXES.forEach(([, , end], i) => {
      const [x, y] = hub.pad!.spot(end), one = at.current!.children[i], [line, dot, text] = one.children, long = Math.hypot(x - ox, y - oy) || 1;
      for (const [name, value] of Object.entries({ x1: ox, y1: oy, x2: x, y2: y })) line.setAttribute(name, value.toFixed(1));
      dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1));
      text.setAttribute("x", (x + ((x - ox) / long) * 22).toFixed(1)); text.setAttribute("y", (y + ((y - oy) / long) * 22).toFixed(1));
    });
  });
  return <svg ref={at} className="lab-axes" aria-hidden="true">{AXES.map(([name, colour]) => <g key={name} stroke={colour} fill={colour}><line /><circle r="6" /><text>{name}</text></g>)}</svg>;
}
