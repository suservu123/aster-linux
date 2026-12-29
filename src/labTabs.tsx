// What each task of Controller Lab shows around the pad.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Key } from "./buttons";
import { buttonsVerdict, circleVerdict, driftVerdict, hasMotion, judged, STEPS, STILL, TRACES, triggerVerdict, WAYS, wayOf, type BeatLog, type Ended, type Reading, type Step, type Verdict } from "./lab";
import { useChanges, useEvery, useFrame, type Hub } from "./labStage";
import { l, type LabWord } from "./labWords";
import type { Quat } from "./pad3d";
import { FaceArt, padNames } from "./panes";
import { chargeColour, padsOf } from "./pads";
import type { PadKind } from "./padPlans";
import { w, type Word } from "./words";

const steam = globalThis as any;
const COMMON: Key[] = ["a", "b", "x", "y", "up", "down", "left", "right", "l1", "r1", "l2", "r2", "l3", "r3", "view", "menu"];
export const wantedOf = (kind: PadKind): Key[] => [...COMMON, ...(kind === "deck" ? (["l4", "r4", "l5", "r5"] as Key[]) : [])];
const SIGNS: Partial<Record<PadKind, Partial<Record<Key, string>>>> = {
  dualsense: { a: "✕", b: "○", x: "□", y: "△", view: "Create", menu: "Options" }, dualshock: { a: "✕", b: "○", x: "□", y: "△", view: "Share", menu: "Options" }, xbox: { l1: "LB", r1: "RB", l2: "LT", r2: "RT", l3: "LS", r3: "RS" }, switch: { a: "B", b: "A", x: "Y", y: "X", view: "−", menu: "+", l1: "L", r1: "R", l2: "ZL", r2: "ZR" },
};
const PLAIN: Partial<Record<Key, string>> = { up: "↑", down: "↓", left: "←", right: "→", view: "View", menu: "Menu", steam: "Steam", quick: "…", pad: "Touchpad", lpad: "Pad L", rpad: "Pad R" };
export const signOf = (kind: PadKind, key: Key) => SIGNS[kind]?.[key] ?? PLAIN[key] ?? key.toUpperCase();
const sgn = (v: number, digits = 2) => { const text = Math.abs(v).toFixed(digits); return (v < 0 && +text ? "−" : "+") + text; };
const percent = (v: number) => `${Math.round(v * 100)}%`;

/** Text that follows the signals without React. */
function Live({ hub, of, className }: { hub: Hub; of: (reading: Reading) => string; className?: string }) {
  const at = useRef<HTMLSpanElement>(null);
  useFrame(hub, () => { const text = of(hub.reading); if (at.current && at.current.textContent !== text) at.current.textContent = text; });
  return <span ref={at} className={className} />;
}

function Fact({ name, children, wide }: { name: string; children: ReactNode; wide?: boolean }) { return <div className={`lab-fact${wide ? " is-wide" : ""}`}><small>{name}</small><b>{children}</b></div>; }
function Badge({ of }: { of: Verdict }) { return <span className={`lab-badge is-${of}`}>{l(of)}</span>; }

export interface Tool { hub: Hub; kind: PadKind; raw: any }

export function Overview({ hub, kind, raw }: Tool) {
  const pad = padsOf(steam.ControllerStore).find(({ index }) => index === raw?.nControllerIndex), dead = [raw?.nLStickDeadzone, raw?.nRStickDeadzone].filter((v) => Number.isFinite(v));
  return (
    <div className="lab-card at-right">
      <h2>{raw ? raw.strName || padNames()[kind] : w("noPad")}</h2>
      <p className={raw ? "lab-on" : "lab-dim"}>{raw ? <><i />{w("connected")}</> : w("noPadNote")}</p>
      <div className="lab-facts">
        <Fact name={l("link")}>{!raw ? "–" : kind === "deck" ? w("builtIn") : raw.bBluetooth ? w("bluetooth") : raw.bWireless ? w("wireless") : w("usb")}</Fact>
        <Fact name={l("battery")}>{pad?.percent != null ? <span style={{ color: chargeColour(pad.percent) }}>{pad.percent}%</span> : l("unknown")}</Fact>
        <Fact name={l("live")} wide><Live hub={hub} of={({ keys, left, right, l2, r2 }) => [...keys].map((key) => signOf(kind, key)).concat(Math.hypot(...left) > 0.15 ? "L" : [], Math.hypot(...right) > 0.15 ? "R" : [], l2 > 0.02 && !keys.has("l2") ? "L2" : [], r2 > 0.02 && !keys.has("r2") ? "R2" : []).join("  ") || l("waiting")} /></Fact>
        <Fact name={l("source")}><Live hub={hub} of={() => (hub.reading === STILL ? "–" : l(hub.whole ? "steamState" : "messages"))} /></Fact>
        <Fact name={l("dead")}>{dead.length ? dead.join(" / ") : l("unknown")}</Fact>
      </div>
      <p className="lab-dim">{l("steamNote")}</p>
    </div>
  );
}

function Ways({ hub }: { hub: Hub }) {
  const now = wayOf(hub.reading.keys);
  return <div className="lab-ways">{WAYS.map((way, i) => <i key={way} style={{ "--turn": `${i * 45}deg` } as CSSProperties} className={`${hub.buttons.ways.has(way) ? "is-seen" : ""}${now === way ? " is-now" : ""}`} />)}<b>{hub.buttons.ways.size}/8</b></div>;
}
function Keys({ hub, kind, only }: { hub: Hub; kind: PadKind; only?: Key[] }) {
  return <div className="lab-keys">{(only ?? wantedOf(kind)).map((key) => <span key={key} className={`${hub.buttons.seen.has(key) ? "is-seen" : ""}${hub.reading.keys.has(key) ? " is-now" : ""}`}>{signOf(kind, key)}</span>)}</div>;
}
export function Buttons({ hub, kind }: Tool) {
  useChanges(hub);
  const left = wantedOf(kind).filter((key) => !hub.buttons.seen.has(key)).length;
  return (
    <>
      <div className="lab-card at-left"><h3>{left ? l("left", { n: left }) : l("all")}</h3><Keys hub={hub} kind={kind} /></div>
      <div className="lab-card at-right"><h4>{l("dpad")}</h4><Ways hub={hub} /><Fact name={l("together")}>{hub.buttons.most}</Fact></div>
      <div className="lab-card lab-history at-foot"><h4>{l("history")}</h4>{hub.buttons.history.length ? hub.buttons.history.slice(0, 14).map((one) => <p key={`${one.at}${one.key}${one.down}`} className={one.down ? "is-down" : ""}><b>{signOf(kind, one.key)}</b>{one.long === undefined ? l("down") : `${Math.round(one.long)} ms`}</p>) : <p className="is-none">{l("noHistory")}</p>}</div>
    </>
  );
}

/** Where the stick is, the way it came, how far it reached, and what Steam holds back in the middle. */
function Plot({ hub, side, dead = 0 }: { hub: Hub; side: 0 | 1; dead?: number }) {
  const at = useRef<HTMLCanvasElement>(null);
  useFrame(hub, () => {
    const canvas = at.current, g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const size = canvas.width, r = size * 0.455, log = hub.sticks[side], [x, y] = side ? hub.reading.right : hub.reading.left, accent = getComputedStyle(canvas).color, dot = (a: number) => size / 2 + a * r;
    g.clearRect(0, 0, size, size);
    const ring = (far: number, style: string, wide: number, fill?: string) => { g.beginPath(); g.arc(size / 2, size / 2, r * far, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = style; g.lineWidth = wide; g.stroke(); };
    ring(1, "rgb(214 226 250 / .6)", 3, "rgb(6 14 30 / .66)"); ring(0.5, "rgb(214 226 250 / .14)", 2);
    g.fillStyle = "rgb(214 226 250 / .14)"; g.fillRect(size / 2 - r, size / 2 - 1, r * 2, 2); g.fillRect(size / 2 - 1, size / 2 - r, 2, r * 2);
    if (dead) ring(dead, "rgb(255 207 106 / .75)", 2.5, "rgb(255 207 106 / .16)");
    g.fillStyle = g.strokeStyle = accent;
    log.reach.forEach((far, i) => { if (!far) return; const a = ((i + 0.5) / log.reach.length) * 2 * Math.PI; g.beginPath(); g.arc(dot(Math.cos(a) * far), dot(Math.sin(a) * far), 4.5, 0, 7); g.fill(); });
    const long = log.trail.length / 2, count = Math.min(log.steps, long);
    g.lineCap = "round";
    for (let i = 1; i < count; i++) {
      const a = ((log.steps - count + i - 1) % long) * 2, b = ((log.steps - count + i) % long) * 2, new_ = i / count;
      g.globalAlpha = new_ ** 1.8 * 0.85; g.lineWidth = 2 + new_ * 7; g.beginPath(); g.moveTo(dot(log.trail[a]), dot(log.trail[a + 1])); g.lineTo(dot(log.trail[b]), dot(log.trail[b + 1])); g.stroke();
    }
    g.globalAlpha = 0.28; g.beginPath(); g.arc(dot(x), dot(y), size * 0.052, 0, 7); g.fill();
    g.globalAlpha = 1; g.beginPath(); g.arc(dot(x), dot(y), size * 0.028, 0, 7); g.fillStyle = "#fff"; g.fill();
  });
  return <canvas ref={at} className="lab-plot" width={640} height={640} />;
}
function Numbers({ hub, side }: { hub: Hub; side: 0 | 1 }) {
  const log = () => hub.sticks[side], live = (of: () => string) => <Live hub={hub} of={of} />;
  return (
    <div className={`lab-numbers ${side ? "at-right" : "at-left"}`}>
      <h3>{l(side ? "rightStick" : "leftStick")}</h3>
      <Fact name="X  Y"><Live hub={hub} of={(r) => { const [x, y] = side ? r.right : r.left; return `${sgn(x)}  ${sgn(-y)}`; }} /></Fact>
      <Fact name={l("rest")}>{live(() => { const { drift } = log(); return drift ? `${sgn(drift.x)}  ${sgn(-drift.y)}` : "–"; })}</Fact>
      <Fact name={l("circle")}>{live(() => { const { error, seen } = log().circle; return error === null || seen < 0.9 ? "–" : percent(error); })}</Fact>
      <Fact name={l("edge")}>{live(() => percent(log().circle.seen))}</Fact>
      <Fact name={l("range")} wide>{live(() => `X ${sgn(log().min[0])} … ${sgn(log().max[0])}\nY ${sgn(-log().max[1])} … ${sgn(-log().min[1])}`)}</Fact>
    </div>
  );
}
export function Analog({ hub, raw }: Tool) {
  // shortcut: Steam counts its dead zone up to 32767, as it counts the sticks; to be checked on a real pad.
  const dead = [raw?.nLStickDeadzone, raw?.nRStickDeadzone].map((v) => (v > 0 && v < 32767 ? v / 32767 : 0));
  return (
    <>
      <Numbers hub={hub} side={0} /><Plot hub={hub} side={0} dead={dead[0]} /><Plot hub={hub} side={1} dead={dead[1]} /><Numbers hub={hub} side={1} />
      <p className="lab-dim at-foot">{dead[0] > 0 && <span className="lab-dead"><i />{l("deadShown")} {percent(dead[0])}</span>}{l("stickNote")} {l("raw")}: <b>{l("rawNo")}</b></p>
    </>
  );
}

const TONES = ["#38e8ff", "#8fb4ff", "#ffcf6a", "#ff9d6c", "#63e6af", "#d8a2ff"];
/** Some signals over the last seconds. It rests once they have all gone quiet. */
function Chart({ hub, kind, of, low = 0, title, peaks }: { hub: Hub; kind: PadKind; of: number[]; low?: -1 | 0; title: string; peaks?: boolean }) {
  const at = useRef<HTMLCanvasElement>(null), still = useRef({ of: STILL, for: 0 });
  useEvery(33, () => {
    const canvas = at.current, g = canvas?.getContext("2d"), { reading, trace } = hub;
    if (!canvas || !g) return;
    const same = reading === still.current.of || (["left", "right"] as const).every((k) => reading[k].every((v, i) => Math.abs(v - still.current.of[k][i]) < 0.004)) && reading.l2 === still.current.of.l2 && reading.r2 === still.current.of.r2;
    still.current = same ? { ...still.current, for: still.current.for + 1 } : { of: reading, for: 0 };
    if (still.current.for > trace.long && trace.at) return;
    trace.add(reading);
    const { clientWidth, clientHeight } = canvas, sharp = Math.min(2, canvas.ownerDocument.defaultView!.devicePixelRatio || 1), W = Math.round(clientWidth * sharp), H = Math.round(clientHeight * sharp), em = H * 0.06, pad = em * 1.4;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    g.clearRect(0, 0, W, H);
    const y = (v: number) => H - pad - ((v - low) / (1 - low)) * (H - pad * 2.4), x = (ago: number) => W - pad - (ago / (trace.long - 1)) * (W - pad * 2);
    g.fillStyle = "rgb(214 226 250 / .15)";
    for (const v of low ? [-1, 0, 1] : [0, 0.5, 1]) g.fillRect(pad, y(v), W - pad * 2, sharp);
    g.lineJoin = "round"; g.lineWidth = Math.max(2, H * 0.013);
    for (const one of of) {
      g.strokeStyle = g.fillStyle = TONES[one];
      g.beginPath();
      let top = 0, when = 0, count = 0;
      for (let ago = 0; ago < trace.long; ago++) { const v = trace.value(one, ago); if (v === null) break; g.lineTo(x(ago), y(v)); count = ago; if (v > top) { top = v; when = ago; } }
      g.stroke();
      if (!low && count) { g.lineTo(x(count), y(0)); g.lineTo(x(0), y(0)); g.globalAlpha = 0.13; g.fill(); g.globalAlpha = 1; }
      if (peaks && top > 0.03) { g.beginPath(); g.arc(x(when), y(top), H * 0.026, 0, 7); g.fill(); g.font = `600 ${Math.round(H * 0.085)}px ${getComputedStyle(canvas).fontFamily}`; g.textAlign = when > trace.long * 0.9 ? "left" : when < trace.long * 0.1 ? "right" : "center"; g.fillText(percent(top), x(when), y(top) - H * 0.045); }
    }
  });
  return <figure className="lab-chart"><figcaption><b>{title}</b>{of.map((one) => <span key={one} style={{ color: TONES[one] }}><i />{one > 3 ? signOf(kind, one > 4 ? "r2" : "l2") : TRACES[one]}</span>)}<em>{l("lastSeconds")}</em></figcaption><canvas ref={at} /></figure>;
}

export function Triggers({ hub, kind }: Tool) {
  return <><Pull hub={hub} side={0} name={signOf(kind, "l2")} /><Pull hub={hub} side={1} name={signOf(kind, "r2")} /><div className="lab-card at-foot"><Chart hub={hub} kind={kind} of={[4, 5]} title={l("triggers")} peaks /></div></>;
}
function Pull({ hub, side, name }: { hub: Hub; side: 0 | 1; name: string }) {
  const bar = useRef<HTMLDivElement>(null), value = (r: Reading) => (side ? r.r2 : r.l2), log = () => hub.triggers[side];
  useFrame(hub, () => { bar.current?.style.setProperty("--pull", String(value(hub.reading))); bar.current?.style.setProperty("--most", String(log().max)); });
  return (
    <div className={`lab-card lab-pull ${side ? "at-right" : "at-left"}`} ref={bar}>
      <h3>{name}</h3><div className="lab-tube"><i /><u /></div><p className="lab-big"><Live hub={hub} of={(r) => percent(value(r))} /></p>
      <dl><dt>{l("most")}</dt><dd><Live hub={hub} of={() => percent(log().max)} /></dd><dt>{l("back")}</dt><dd><Live hub={hub} of={() => l(log().released ? "yes" : "notYet")} /></dd><dt>{l("steps")}</dt><dd><Live hub={hub} of={() => String(log().levels.size)} /></dd></dl>
    </div>
  );
}

function Axis({ hub, name, of, top, unit }: { hub: Hub; name: string; of: (r: Reading) => number; top: number; unit: string }) {
  const at = useRef<HTMLDivElement>(null);
  useFrame(hub, () => at.current?.style.setProperty("--far", String(Math.max(-1, Math.min(1, of(hub.reading) / top)))));
  return <div className="lab-axis" ref={at}><span>{name}</span><div><i /></div><b><Live hub={hub} of={(r) => sgn(of(r), unit === "g" ? 2 : 0) + unit} /></b></div>;
}
export function Motion({ hub }: Tool) {
  const [there, setThere] = useState(() => hasMotion(hub.reading));
  useEvery(400, () => setThere(hasMotion(hub.reading)));
  if (!there) return <div className="lab-card at-foot"><h3>{l("noMotion")}</h3><p className="lab-dim">{l("noMotionNote")}</p></div>;
  return (
    <>
      <div className="lab-card at-left"><h3>{l("gyro")}</h3>{(["pitch", "yaw", "roll"] as const).map((name, i) => <Axis key={name} hub={hub} name={l(name)} of={(r) => r.gyro[i]} top={360} unit="°/s" />)}</div>
      <div className="lab-card at-right"><h3>{l("accel")}</h3>{["X", "Y", "Z"].map((name, i) => <Axis key={name} hub={hub} name={name} of={(r) => r.gravity[i]} top={1.5} unit="g" />)}</div>
    </>
  );
}

export function Vibration({ how, buzz, strength }: { how: "pad" | "steam" | null; buzz: [number, number] | null; strength: number }) {
  if (!how) return <div className="lab-card at-foot"><h3>{l("noRumble")}</h3><p className="lab-dim">{l("noRumbleNote")}</p></div>;
  return (
    <>
      {([0, 1] as const).map((side) => <div key={side} className={`lab-card lab-motor ${side ? "at-right" : "at-left"}${buzz?.[side] ? " is-on" : ""}`}><h3>{l(side ? "rightMotor" : "leftMotor")}</h3><p className="lab-big">{buzz?.[side] ? `${strength}%` : l("quiet")}</p><div className="lab-meter"><i style={{ transform: `scaleX(${buzz?.[side] ? strength / 100 : 0})` }} /></div></div>)}
      <p className="lab-dim at-foot">{l(how === "pad" ? "viaPad" : "viaSteam")}. {l("limit")}</p>
    </>
  );
}

/** How long Steam let pass before each update. */
function Gaps({ hub }: { hub: Hub }) {
  const at = useRef<HTMLCanvasElement>(null), drawn = useRef(-1);
  useEvery(100, () => {
    const canvas = at.current, g = canvas?.getContext("2d"), { gaps, last } = hub.beat;
    if (!canvas || !g || last === drawn.current) return;
    drawn.current = last;
    const sharp = Math.min(2, canvas.ownerDocument.defaultView!.devicePixelRatio || 1), W = (canvas.width = canvas.clientWidth * sharp), H = (canvas.height = canvas.clientHeight * sharp), shown = gaps.slice(-120), top = Math.max(20, ...shown);
    g.fillStyle = getComputedStyle(canvas).color;
    shown.forEach((gap, i) => { const h = Math.max(2, (gap / top) * H); g.fillRect((i / 120) * W, H - h, W / 120 - 2, h); });
  });
  return <canvas ref={at} className="lab-gaps" />;
}
export function Advanced({ hub, kind, light, touch }: Tool & { light: string | null | undefined; touch: boolean }) {
  const area = useRef<HTMLDivElement>(null);
  const beat = (of: (found: NonNullable<BeatLog["found"]>) => string) => <Live hub={hub} of={() => { const { found } = hub.beat; return found ? of(found) : "–"; }} />;
  useFrame(hub, () => area.current?.querySelectorAll<HTMLElement>("i").forEach((dot, i) => { const at = hub.reading.touch[i]; dot.style.opacity = at ? "1" : "0"; if (at) { dot.style.left = `${50 + at[0] * 50}%`; dot.style.top = `${50 - at[1] * 50}%`; } }));
  return (
    <>
      <div className="lab-card at-left"><Chart hub={hub} kind={kind} of={[0, 1, 2, 3, 4, 5]} low={-1} title={l("signals")} /></div>
      <div className="lab-card at-foot">
        <div className="lab-facts"><Fact name={l("rate")}>{beat(({ rate }) => `${rate.toFixed(0)} / s`)}</Fact><Fact name={l("between")}>{beat(({ middle }) => `${middle.toFixed(1)} ms`)}</Fact><Fact name={l("slowest")}>{beat(({ slowest }) => `${slowest.toFixed(1)} ms`)}</Fact></div>
        <div className="lab-gap"><small>{l("gaps")}</small><Gaps hub={hub} /></div>
        <p className="lab-dim">{l("rateNote")}</p>
      </div>
      <div className="lab-card at-right">
        <h4>{l("touchpad")}{!touch && <Badge of="unsupported" />}</h4>{touch && <div className="lab-touch" ref={area}><i /><i /></div>}
        <h4>{l("light")}{light === undefined && <Badge of="unsupported" />}</h4>{light !== undefined && <><div className="lab-light" style={{ background: light ?? "transparent" }} /><p className="lab-dim">{l("lightNote")}</p></>}
        <h4>{l("adaptive")}<Badge of="unsupported" /></h4><h4>{l("raw")}<Badge of="unsupported" /></h4><p className="lab-dim">{l("needsBackend")}</p>
      </div>
    </>
  );
}

// ── The guided diagnostic ──
export interface Finding { name: string; verdict: Verdict; detail: string }
export interface Report { of: string; early: boolean; findings: Finding[] }
export interface Run { step: number; since: number; ended: Ended; /** The rest of the buttons is asked about. */ asked: boolean; /** Answers to what only the player can tell. */ said: Partial<Record<Step | "sure", boolean>>; pose: Quat; pressed: boolean }
const SAY: Record<Step, [LabWord, LabWord, Word]> = {
  rest: ["dRest", "dRestNote", "sleepy"], left: ["dLeft", "dTurn", "curious"], right: ["dRight", "dTurn", "curious"], buttons: ["dButtons", "dButtonsNote", "focused"], ways: ["dWays", "dWaysNote", "curious"],
  triggers: ["dTriggers", "dTriggersNote", "focused"], feelLeft: ["dFeel", "dFeelNote", "surprised"], feelRight: ["dFeel", "dFeelNote", "surprised"], motion: ["dMotion", "dMotionNote", "confused"],
};

export function findings(hub: Hub, { ended, said }: Run, kind: PadKind, how: "pad" | "steam" | null, off: boolean, /** Unplugged half way: what was not reached is unknown, not missing. */ gone: boolean): Finding[] {
  const { sticks, triggers, buttons } = hub, wanted = wantedOf(kind), missing = wanted.filter((key) => !buttons.seen.has(key)), side = ["Left", "Right"] as const;
  const felt = (step: "feelLeft" | "feelRight"): Finding => ({ name: l(step === "feelLeft" ? "leftMotor" : "rightMotor"), verdict: !how && !gone ? "unsupported" : judged(ended, step, () => (said[step] ? "passed" : off ? "warning" : "failed")), detail: ended[step] !== "done" ? "" : !said[step] && off ? l("steamOff") : how ? l(how === "pad" ? "viaPad" : "viaSteam") : "" });
  return [
    ...sticks.map((one, i): Finding => ({ name: l(`rest${side[i]}`), verdict: judged(ended, "rest", () => (one.drift ? driftVerdict(one) : "warning")), detail: ended.rest !== "done" ? "" : one.drift ? `X ${sgn(one.drift.x)}  Y ${sgn(-one.drift.y)}` : l("noSteady") })),
    ...sticks.map((one, i): Finding => { const { error, seen } = one.circle, step = i ? "right" : "left"; return { name: l(`circle${side[i]}`), verdict: judged(ended, step, () => circleVerdict(one)), detail: !ended[step] ? "" : `${l("edge")} ${percent(seen)}${error !== null && seen >= 0.9 ? ` · ${l("circle")} ${percent(error)}` : ""}` }; }),
    { name: l("buttons"), verdict: judged(ended, "buttons", () => buttonsVerdict(buttons, wanted, said.sure)), detail: !ended.buttons ? "" : missing.length && missing.length < 6 && said.sure ? missing.map((key) => signOf(kind, key)).join(" ") : `${wanted.length - missing.length}/${wanted.length}` },
    { name: l("dpad"), verdict: judged(ended, "ways", () => (buttons.ways.size === 8 ? "passed" : "warning")), detail: ended.ways ? `${buttons.ways.size}/8` : "" },
    ...triggers.map((one, i): Finding => ({ name: signOf(kind, i ? "r2" : "l2"), verdict: judged(ended, "triggers", () => triggerVerdict(one)), detail: ended.triggers ? `${l("most")} ${percent(one.max)}` : "" })),
    felt("feelLeft"), felt("feelRight"),
    { name: l("motion"), verdict: !ended.motion && !gone && !hasMotion(hub.reading) ? "unsupported" : judged(ended, "motion", () => "passed"), detail: "" },
    { name: l("adaptive"), verdict: "unsupported", detail: l("needsBackend") },
  ];
}

const KINDS: Verdict[] = ["passed", "warning", "failed", "skipped", "untested", "unsupported"];
const ROUND = 2 * Math.PI * 44;
/** A ring cut into shares; each share has its own tone. */
function Ring({ shares, children }: { shares: { size: number; tone: string; now?: boolean }[]; children: ReactNode }) {
  const all = shares.reduce((sum, { size }) => sum + size, 0) || 1, gap = shares.length > 1 ? 2.4 : 0;
  let from = 0;
  return (
    <div className="lab-ring"><svg viewBox="0 0 100 100" aria-hidden="true">{shares.map(({ size, tone, now }, i) => {
      const long = (size / all) * ROUND, at = from;
      from += long;
      return <circle key={i} cx="50" cy="50" r="44" className={`is-${tone}${now ? " is-now" : ""}`} strokeDasharray={`${Math.max(0.5, long - gap)} ${ROUND}`} strokeDashoffset={-at} />;
    })}</svg><div>{children}</div></div>
  );
}

export function Diagnostics({ hub, kind, run, report, dead }: { hub: Hub; kind: PadKind; run: Run | null; report: Report | null; dead: number }) {
  useChanges(hub);
  const bar = useRef<HTMLElement>(null), step = run && STEPS[run.step];
  const names = { a: signOf(kind, "a"), b: signOf(kind, "b"), side: l(step === "feelRight" ? "rightMotor" : "leftMotor").toLowerCase() };
  const share = () => {
    if (!run) return 0;
    const [one, two] = hub.sticks, [p, q] = hub.triggers, all = wantedOf(kind);
    return { rest: (performance.now() - run.since) / 3000, left: Math.abs(one.turns) / 3, right: Math.abs(two.turns) / 3, buttons: all.filter((key) => hub.buttons.seen.has(key)).length / all.length, ways: hub.buttons.ways.size / 8, triggers: (p.max + q.max + +p.released + +q.released) / 4, feelLeft: 0, feelRight: 0, motion: 0 }[STEPS[run.step]];
  };
  useEvery(60, () => { if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, share())})`; });
  if (!run && report) {
    const count = (one: Verdict) => report.findings.filter(({ verdict }) => verdict === one).length;
    return (
      <>
        <div className="lab-sum at-left"><Ring shares={KINDS.map((tone) => ({ tone, size: count(tone) })).filter(({ size }) => size)}><b>{count("passed")}/{report.findings.length}</b><small>{l("passedOf")}</small></Ring><ul>{KINDS.map((one) => <li key={one} className={`is-${one}`}><b>{count(one)}</b>{l(one)}</li>)}</ul></div>
        <div className="lab-card at-right"><h3>{l("report")}<small>{report.of}</small></h3>{report.early && <p className="lab-dim">{l("early")}</p>}
          <div className="lab-report">{report.findings.map(({ name, verdict, detail }) => <div key={name} className="lab-line"><span>{name}<small>{detail}</small></span><Badge of={verdict} /></div>)}</div></div>
      </>
    );
  }
  const [title, note, face] = step ? SAY[step] : (["hello", "helloNote", "happy"] as const), asked = step === "buttons" && run!.asked;
  return (
    <div className="lab-card lab-guide at-right">
      <Ring shares={STEPS.map((one, i) => ({ size: 1, tone: run?.ended[one] === "done" ? "passed" : run?.ended[one] === "skipped" ? "skipped" : "todo", now: run?.step === i }))}><FaceArt name={asked ? "confused" : face} /></Ring>
      <p className="lab-step">{step ? l("step", { n: run!.step + 1, m: STEPS.length }) : l("diagnostics")}</p>
      <h2>{l(asked ? "dSure" : title, names)}</h2><p className="lab-dim">{l(asked ? "dSureNote" : note, names)}</p>
      {step === "buttons" && <Keys hub={hub} kind={kind} only={wantedOf(kind).filter((key) => !hub.buttons.seen.has(key))} />}
      {step === "ways" && <Ways hub={hub} />}
      {(step === "left" || step === "right") && <Plot hub={hub} side={step === "left" ? 0 : 1} dead={dead} />}
      {step && <div className="lab-progress"><i ref={bar} /></div>}
    </div>
  );
}
