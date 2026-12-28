// The Steam Deck's mark as an eye: its dot looks where the stick, the mouse or the selection goes, then back at the player. The mark is Valve's.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { colourLoop } from "./colours";
import type { Download } from "./downloads";
import { FORM_MS } from "./pads";
import { SHAPES } from "./shapes";
import { MOODS, stillAt, type Mood, type MoodName } from "./moods";

type Thrown = (eye: DOMRect | null) => void;
let eyeNow: { look: (x: number, y: number) => void; feel: (mood: MoodName) => void; refuse: () => void; rest: () => void; stand: (name: MoodName | null) => void; kick: (thrown: Thrown) => void } | null = null;
/** Turns the eye; -1 to 1 each way, down and right positive. It then looks at the player again. */
export const lookAt = (x: number, y: number) => eyeNow?.look(x, y);
/** What just happened moves the eye. */
export const feel = (mood: MoodName) => eyeNow?.feel(mood);
/** There is nothing further that way: it shakes its head, and is annoyed when pushed on. */
export const refuse = () => eyeNow?.refuse();
/** What the eye is here whenever it does nothing else: itself without a name. */
export const stand = (name: MoodName | null) => eyeNow?.stand(name);
/** The player went elsewhere, and there is nothing to say of that. */
export const rest = () => eyeNow?.rest();
/** A pad was connected: the lid becomes one for the pupil to kick. `thrown` gets the eye's place once the pad is there, or null when the eye is busy with something that must not be cut short. */
export const kick = (thrown: Thrown) => (eyeNow ? eyeNow.kick(thrown) : thrown(null));
/** The controller last used. */
export let activePad = -1;
/** Something was chosen: the lid spins once around the eye, which hops. */
export const cheer = () => feel("cheer");
/** Something was left or cancelled. */
export const sulk = () => (eyeNow ? feel("sulk") : void (sulkSoon = true));
/** Leaving the full-screen picture brings the eye back with it. */
let sulkSoon = false;
/** It says hello once, not at every return from a picture. */
let greeted = false;

const DEAD = 0.18;
const REACH = 14;
/** These never cut anything short. */
const SMALL = new Set<MoodName>(["refuse", "glare", "greet"]);
/** All that a feeling may change, for one to flow into the next. */
const MOVING = [
  [".eye-lid", "transform", "opacity"], [".eye-lid path", "d"], [".eye-tool", "transform", "transformOrigin"], [".eye-morph", "d", "opacity"], [".eye-extra", "opacity"],
  [".eye-dot", "transform"], [".eye-pupil", "r"], ["mask .eye-dot", "r"], [":scope > .eye-face", "transform"],
];
const FLOW = "cubic-bezier(.5, 0, .2, 1)";
const BLEND_MS = 460;
const SETTLE_MS = 220;
const REST_MS = 4000;
const RELAX_MS = 420;
const DROWSY_MS = 90_000;
const ASLEEP_MS = 150_000;

/** From here on a download is almost there, and the eye dances. */
const NEAR = 90;
const NOTES = ["M8 18a3 2.400 0 1 1-1-2V5l9-2v3L9 8", "M7 18a2.600 2.200 0 1 1-1-1.800V6l12-3v12.500a2.600 2.200 0 1 1-1-1.800V7L7 9.500"];

/** While something downloads, the pupil is the game's picture and the lid runs around it as the progress. */
export function Eye({ load, images, colours }: {
  load?: Download; images: string[];
  /** The game's own: the first is in the pupil, the others run along the white lid. */
  colours: string[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [asleep, setAsleep] = useState(false);
  const near = load?.status === "running" && load.percent >= NEAR;
  useEffect(() => setAttempt(0), [load?.id]);
  const flow = useRef<Animation[]>([]);
  /** The lid's colours move at the screen's own rate while something happens, then come to rest: moving for good, they would keep the graphics chip awake. */
  const turning = useRef<Animation[]>([]), resting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stir = useRef(() => {
    const pace = (rate: number) => turning.current.forEach((one) => one.updatePlaybackRate(rate));
    const slower = (rate: number) => {
      if (rate < 0.1) return turning.current.forEach((one) => one.pause());
      pace(rate);
      resting.current = setTimeout(slower, 120, rate - 0.1);
    };
    clearTimeout(resting.current);
    pace(1);
    turning.current.forEach((one) => one.playState === "paused" && one.play());
    resting.current = setTimeout(slower, REST_MS, 0.9);
  });
  useEffect(() => {
    const loop = colourLoop(colours), stops = [...root.current!.querySelectorAll("#aster-lid stop")];
    const shown = stops.map((stop) => getComputedStyle(stop).stopColor);
    flow.current.forEach((one) => one.cancel());
    // Each stop is a third of the way ahead of the last, so the colours travel along the lid; the game before fades into this one.
    const loops = loop.length ? stops.map((stop, i) => stop.animate(loop.map((stopColor) => ({ stopColor })), { duration: 6000, delay: -2000 * (2 - i), iterations: Infinity })) : [];
    flow.current = [...loops, ...stops.map((stop, i) => stop.animate([{ stopColor: shown[i] }, {}], { duration: 700, easing: "ease-in-out" }))];
    turning.current = loops;
    stir.current();
  }, [colours.join()]);
  useEffect(() => () => {
    clearTimeout(resting.current);
    flow.current.forEach((one) => one.cancel());
  }, []);
  const before = useRef(load);
  useEffect(() => {
    if (!load && before.current && before.current.percent > 98) cheer();
    before.current = load;
  }, [load]);
  useEffect(() => {
    const eye = root.current!, doc = eye.ownerDocument, win = doc.defaultView!;
    const dots = eye.querySelectorAll<SVGElement>(".eye-dot");
    let last = performance.now(), touched = last, busyUntil = 0, shown = "", settling: ReturnType<typeof setTimeout>, dizzying: ReturnType<typeof setTimeout> | undefined;
    let sleep = 0, steps: number[] = [], pushes: number[] = [];
    const look = (x: number, y: number) => {
      last = performance.now();
      clearTimeout(settling);
      const far = Math.max(1, Math.hypot(x, y));
      const to = `translate(${Math.round((x / far) * REACH)}px, ${Math.round((y / far) * REACH)}px)`;
      if (to === shown) return;
      shown = to;
      dots.forEach((dot) => { dot.style.transform = to; });
    };
    const lookToward = (x: number, y: number) => {
      const box = eye.getBoundingClientRect(), near = win.innerWidth * 0.12;
      look((x - box.x - box.width / 2) / near, (y - box.y - box.height / 2) / near);
    };
    const settle = () => look(0, 0);
    const glance = (x: number, y: number, ms = 450) => {
      clearTimeout(dizzying);
      look(x, y);
      settling = setTimeout(settle, ms);
    };
    /** Until then nothing the player does cuts in: the pad is on its way. */
    let firmUntil = 0, kicking: ReturnType<typeof setTimeout>[] = [];
    let playing: Animation[] = [], acting = false, held: MoodName | null = null, base: MoodName | null = null;
    let relaxing: ReturnType<typeof setTimeout> | undefined, holding: ReturnType<typeof setTimeout> | undefined;
    const run = (parts: Record<string, Keyframe[]>, options: KeyframeAnimationOptions) =>
      Object.entries(parts).flatMap(([selector, frames]) => [...eye.querySelectorAll(selector)].map((part) => part.animate(frames, options)));
    /** Whatever the eye is in the middle of, as frames that lead from there into what comes next. */
    const leavingNow = (next: "act" | "eye", duration = BLEND_MS): (() => Animation[]) => {
      // Lid and shape change places while they look alike: early on the way into a shape, late on the way back.
      const swap = next === "act" ? 0.35 : 0.8;
      const all = MOVING.flatMap(([selector, ...properties]) => [...eye.querySelectorAll(selector)].map((part) => {
        const now = getComputedStyle(part), from = Object.fromEntries(properties.map((property) => [property, now[property as "transform"]]));
        const frames: Keyframe[] = [{ ...from, easing: FLOW }];
        // The one that comes is fully there before the other goes, or both would look faded.
        if (selector === (next === "eye" ? ".eye-lid" : ".eye-morph")) frames.push({ offset: swap - 0.2, opacity: now.opacity }, { offset: swap, opacity: 1 });
        else if (selector === ".eye-lid" || selector === ".eye-morph") frames.push({ offset: swap, opacity: now.opacity });
        return { part, frames: [...frames, {}] };
      }));
      // From shape to shape the dot stays in sight, in front of whatever the lid is just then.
      const over: Record<string, Keyframe[]> = acting && next === "act" ? { ".eye-over": [{ opacity: 0 }, { offset: 0.2, opacity: 1 }, { offset: 0.7, opacity: 1 }, { opacity: 0 }] } : {};
      return () => [...all.map(({ part, frames }) => part.animate(frames, { duration })), ...run(over, { duration })];
    };
    /** Back to an eye, from anything. */
    const toEye = (duration: number) => {
      clearTimeout(relaxing);
      clearTimeout(holding);
      const blend = leavingNow("eye", duration);
      playing.forEach((part) => part.cancel());
      playing = blend();
      acting = false;
      held = null;
      eye.classList.remove("is-held", "is-field");
      busyUntil = performance.now() + duration;
    };
    /** Nothing more to say: back to how it stands here. */
    const relax = () => {
      if (performance.now() < firmUntil) return;
      if (base) feelNow(base);
      else if (acting) toEye(BLEND_MS);
    };
    const feelNow = (name: MoodName, settled = false) => {
      const now = performance.now();
      if (now < firmUntil) return;
      if (held && (name === held || SMALL.has(name))) {
        // Still the same thing: it only stirs, and shakes when there is nothing further.
        clearTimeout(relaxing);
        const stir = name === held ? [{ transform: "none" }, { offset: 0.4, transform: "scale(1.14)" }, { transform: "none" }] : MOODS.refuse.parts[":scope > .eye-face"];
        run({ ":scope > .eye-face": stir }, { duration: 420, easing: "ease-in-out" });
        return;
      }
      if (SMALL.has(name) && now < busyUntil) return;
      const { ms: duration, easing, parts, act, stay }: Mood = MOODS[name];
      if (!settled && now < busyUntil && !!act !== acting) {
        // Between a pose of the eye and a shape it passes through the plain eye, where lid and shape are alike.
        toEye(SETTLE_MS);
        relaxing = setTimeout(() => feelNow(name, true), SETTLE_MS);
        return;
      }
      const blend = now < busyUntil ? leavingNow(act ? "act" : "eye") : null;
      clearTimeout(relaxing);
      clearTimeout(holding);
      last = now;
      stir.current();
      busyUntil = stay ? Infinity : now + duration + 200;
      eye.classList.remove("is-blinking", "is-held", "is-field");
      playing.forEach((part) => part.cancel());
      playing = run(parts, { duration, easing });
      if (stay) {
        const poses = playing;
        holding = setTimeout(() => {
          poses.forEach((part) => { part.pause(); part.currentTime = duration * stillAt(duration); });
          eye.classList.add("is-held");
          eye.classList.toggle("is-field", name === "field");
        }, duration * stillAt(duration));
      }
      // Later animations win, so this leads from the old into the new while that already moves.
      if (blend) playing = [...playing, ...blend()];
      acting = !!act;
      held = stay ? name : null;
      if (!stay) holding = setTimeout(() => {
        acting = false;
        if (base) feelNow(base);
      }, duration);
    };
    const blink = () => {
      if (performance.now() < busyUntil || sleep) return;
      eye.classList.add("is-blinking");
      setTimeout(() => eye.classList.remove("is-blinking"), 150);
    };
    const doze = (depth: number) => {
      if (depth === sleep) return;
      sleep = depth;
      eye.classList.toggle("is-drowsy", depth > 0);
      eye.classList.toggle("is-asleep", depth > 1);
      setAsleep(depth > 1);
    };
    /** The player is here: caught sleeping, it starts. */
    const wake = () => {
      touched = performance.now();
      stir.current();
      if (!sleep) return;
      const deep = sleep > 1;
      doze(0);
      if (deep) feelNow("startle");
      else blink();
    };
    const recent = (times: number[], ms: number) => times.filter((time) => performance.now() - time < ms);
    eyeNow = {
      kick: (thrown) => {
        const now = performance.now();
        if (now < firmUntil || held === "field" || eye.classList.contains("is-loading") || doc.visibilityState !== "visible") return thrown(null);
        touched = now;
        doze(0);
        clearTimeout(dizzying);
        const wait = now < busyUntil ? SETTLE_MS : 0;
        if (wait) toEye(wait);
        firmUntil = now + wait + MOODS.kick.ms;
        kicking = [setTimeout(() => {
          firmUntil = 0;
          feelNow("kick", true);
          firmUntil = performance.now() + MOODS.kick.ms - 30;
          kicking.push(setTimeout(() => thrown(eye.getBoundingClientRect()), FORM_MS));
        }, wait)];
      },
      rest: () => { if (held && held !== base) relax(); },
      stand: (name) => {
        const was = base;
        base = name;
        // Something it does just now ends first, and leads there by itself.
        if (held ? held === was : name === "field" || performance.now() > busyUntil) relax();
      },
      look: (x, y) => {
        wake();
        glance(x, y);
        // The player goes elsewhere: unless something new comes at once, it is an eye again.
        clearTimeout(relaxing);
        if (!base || held !== base) relaxing = setTimeout(relax, RELAX_MS);
        steps = [...recent(steps, 2500), performance.now()];
        // People blink as their eyes jump.
        if (Math.random() < 0.15) blink();
        if (steps.length > 13) dizzying = setTimeout(() => { steps = []; feelNow("dizzy"); }, 350);
      },
      feel: (name) => {
        wake();
        clearTimeout(dizzying);
        feelNow(name);
      },
      refuse: () => {
        pushes = [...recent(pushes, 2500), performance.now()];
        if (pushes.length < 4) return feelNow("refuse");
        pushes = [];
        feelNow("glare");
      },
    };
    if (sulkSoon) feelNow("sulk");
    const hello = greeted || sulkSoon ? undefined : setTimeout(() => feelNow("greet"), 1100);
    greeted = true;
    sulkSoon = false;
    // Back from a game, it is glad to see the player.
    const onVisibility = () => {
      if (doc.visibilityState !== "visible") return;
      wake();
      setTimeout(() => feelNow("greet"), 700);
    };
    doc.addEventListener("visibilitychange", onVisibility);
    const onMouse = (event: PointerEvent) => {
      wake();
      lookToward(event.clientX, event.clientY);
      settling = setTimeout(settle, 1200);
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest(".aster-home :is(.shelf-slot, .lib-card, .btn, .shot, .option)")) feel("cheer");
    };
    doc.addEventListener("pointermove", onMouse);
    doc.addEventListener("click", onClick, true);

    let moved = false;
    const sticks = (globalThis as any).SteamClient?.Input?.RegisterForControllerStateChanges?.((changes: any[]) => {
      for (const { unControllerIndex, sLeftStickX = 0, sLeftStickY = 0, sRightStickX = 0, sRightStickY = 0 } of changes) {
        activePad = unControllerIndex ?? activePad;
        const [x, y] = [[sRightStickX, sRightStickY], [sLeftStickX, sLeftStickY]].map(([a, b]) => [a / 32767, -b / 32767]).find(([a, b]) => Math.hypot(a, b) > DEAD) ?? [0, 0];
        // Once only when let go: a stick at rest does not hold it there.
        if (x || y) {
          wake();
          look(x, y);
        }
        else if (moved) settle();
        moved = !!(x || y);
      }
    });

    let timer: ReturnType<typeof setTimeout>;
    const idle = () => {
      const now = performance.now(), quiet = now - touched;
      if (held && held !== "field" && quiet > DROWSY_MS) toEye(BLEND_MS);
      if (now > busyUntil) doze(quiet > ASLEEP_MS ? 2 : quiet > DROWSY_MS ? 1 : 0);
      blink();
      // Now and then twice, as people do.
      if (Math.random() < 0.2) setTimeout(blink, 320);
      // An eye never stands quite still: mostly it trembles, sometimes it looks away.
      if (!sleep && now > busyUntil && now - last > 1500) {
        const far = now - last > 6000 && Math.random() < 0.6 ? 1 : 0.14;
        glance((Math.random() - 0.5) * 1.6 * far, (Math.random() - 0.5) * far, 700);
      }
      timer = setTimeout(idle, 2000 + Math.random() * 3500);
    };
    timer = setTimeout(idle, 1500);
    return () => {
      eyeNow = null;
      clearTimeout(settling);
      clearTimeout(dizzying);
      clearTimeout(hello);
      clearTimeout(relaxing);
      clearTimeout(holding);
      kicking.forEach(clearTimeout);
      doc.removeEventListener("visibilitychange", onVisibility);
      doc.removeEventListener("pointermove", onMouse);
      doc.removeEventListener("click", onClick, true);
      sticks?.unregister?.();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div ref={root} className={`eye${load ? " is-loading" : ""}${load?.status === "paused" ? " is-paused" : ""}${near ? " is-near" : ""}`} aria-hidden="true" style={{ "--aster-iris": colours[0] } as CSSProperties}>
      <svg className="eye-face" viewBox="0 0 100 100">
        <linearGradient id="aster-lid" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="50" y2="100">{[0, 0.5, 1].map((offset) => <stop key={offset} offset={offset} stopColor="#fff" />)}</linearGradient>
        <radialGradient id="aster-iris" cx=".42" cy=".36" r=".72"><stop className="iris-light" offset="0" /><stop className="iris" offset=".55" /><stop className="iris-dark" offset="1" /></radialGradient>
        <mask id="aster-eye"><rect width="100" height="100" fill="#fff" /><circle className="eye-dot" cx="50" cy="50" r="32.5" fill="#000" /></mask>
        <g className="eye-mark">
          <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill="url(#aster-iris)" />
          <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          <g className="eye-lid"><path fill="url(#aster-lid)" mask="url(#aster-eye)" /></g>
          <g className="eye-tool"><path className="eye-morph" fill="url(#aster-lid)" style={{ d: SHAPES.lid } as CSSProperties} /></g>
          <path className="eye-extra" />
          <g className="eye-over">
            <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill="url(#aster-iris)" />
            <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          </g>
          <path className="eye-sign eye-tick" pathLength="1" d="M38 51l8.5 8.5L62.5 42" />
          <path className="eye-sign eye-cross" pathLength="1" d="M40 40l20 20M60 40L40 60" />
        </g>
        {load && (
          <g className="eye-load">
            <clipPath id="aster-pupil"><circle cx="50" cy="50" r="33" /></clipPath>
            <circle cx="50" cy="50" r="33" fill="#7d95f4" />
            {images[attempt] && <image key={images[attempt]} href={images[attempt]} x="17" y="17" width="66" height="66" preserveAspectRatio="xMidYMid slice" clipPath="url(#aster-pupil)" onError={() => setAttempt(attempt + 1)} />}
            <g className="eye-pause"><circle cx="50" cy="50" r="33" /><path d="M41 37v26M59 37v26" /></g>
            <circle className="eye-track" cx="50" cy="50" r="44" />
            <circle className="eye-ring" cx="50" cy="50" r="44" pathLength="100" style={{ strokeDasharray: `${load.percent} 100` }} />
          </g>
        )}
      </svg>
      {asleep && !load && [0, 1, 2].map((i) => <svg key={i} className={`eye-note eye-snore note-${i}`} viewBox="0 0 24 24"><path d="M7 7h10L7 17h10" /></svg>)}
      {near && [0, 1, 2, 3].map((i) => <svg key={i} className={`eye-note note-${i}`} viewBox="0 0 24 24"><path d={NOTES[i % 2]} /></svg>)}
    </div>
  );
}
