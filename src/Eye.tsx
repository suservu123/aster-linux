// The Steam Deck's mark as an eye: its dot looks where the stick, the mouse or the selection goes, then back at the player. The mark is Valve's.
import { currentSettings, useSettings } from "./settings";
import { isSeen, watchSeen } from "./front";
import { lowPower } from "./quality";
import { batteryOf } from "./status";
import { sleepTrailers } from "./trailer";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { colourLoop } from "./colours";
import type { Download } from "./downloads";
import { FORM_MS } from "./pads";
import { HidingCrab, NapCrab, type Caught } from "./NapCrab";
import { playDuet } from "./duo";
import { DUETS, pose } from "./duoActs";
import { SHAPES } from "./shapes";
import { MOODS, PEOPLE, RANK, soften, stillAt, type Mood, type MoodName } from "./moods";

type Thrown = (eye: DOMRect | null) => void;
type Live = { duet: (name: MoodName) => number; leave: () => void; look: (x: number, y: number) => void; feel: (mood: MoodName) => void; refuse: () => void; rest: () => void; stand: (name: MoodName | null) => void; kick: (thrown: Thrown) => void };
/** The one that feels: with a large one on the screen, that. */
let eyeNow: Live | null = null;
const eyes: Live[] = [];
const person = () => PEOPLE[currentSettings().person] ?? PEOPLE.playful;
/** Turns the eye; -1 to 1 each way, down and right positive. It then looks at the player again. */
export const lookAt = (x: number, y: number) => eyeNow?.look(x, y);
/** What just happened moves the eye. */
export const feel = (mood: MoodName) => void (currentSettings().eye === "full" && eyeNow?.feel(mood));
/** Acts a genre out with the crab, and says how long that takes; 0 when it cannot be now. */
export const duet = (mood: MoodName) => (currentSettings().duo && DUETS.includes(mood) && eyeNow?.duet(mood)) || 0;
/** Whatever it acts out is broken off. */
export const leaveDuet = () => eyeNow?.leave();
/** There is nothing further that way: it shakes its head, and is annoyed when pushed on. */
export const refuse = () => void (currentSettings().eye === "full" && eyeNow?.refuse());
/** What the eye is here whenever it does nothing else: itself without a name. */
/** What it is here: a sign of the place, unless the player wants a plain eye. */
export const stand = (name: MoodName | null) => eyeNow?.stand(currentSettings().eye === "full" || name === "search" ? name : null);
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
/** Asleep at least this long before it is a still picture. */
const STILL_MS = 12_000;
/** On the battery it falls asleep this many times sooner. */
const TIRED = 3, SPENT = 6;
const onBattery = () => batteryOf((globalThis as any).SystemPowerStore)?.charging === false;
const ASLEEP_MS = 150_000;

/** Where the crab is, and what the eye makes of it. The crab's own part is `aster-nap-*` in `style.ts`. */
const PLAY: [ms: number, x: number, y: number, mood?: MoodName][] = [
  [650, 0, 0.6], [1050, -0.9, 0], [1350, 0.9, 0], [1700, 0, -1], [7850, 0.7, -0.4], [8350, 0, 0], [8600, 0, 0, "startle"], [10_400, 0.9, 0.6], [11_400, 1, 0.4],
];
/** How long the crab hides, and how much of that is getting up. */
const HIDE_MS = 4200, CAUGHT_MS = 900;
/** The eye nods for `CRAB_MS`, and the crab takes `LAND_MS` to fall on it. */
const CRAB_MS = 2200, LAND_MS = 600, PLAY_DROWSY_MS = 13_000, PLAY_ASLEEP_MS = 16_400;

/** From here on a download is almost there, and the eye dances. */
const NEAR = 90;
const NOTES = ["M8 18a3 2.400 0 1 1-1-2V5l9-2v3L9 8", "M7 18a2.600 2.200 0 1 1-1-1.800V6l12-3v12.500a2.600 2.200 0 1 1-1-1.800V7L7 9.500"];

/** While something downloads, the pupil is the game's picture and the lid runs around it as the progress. */
export function Eye({ load: loading, images, colours: given }: {
  load?: Download; images: string[];
  /** The game's own: the first is in the pupil, the others run along the white lid. */
  colours: string[];
}) {
  const { loads, eyeColour, lidColour } = useSettings();
  const load = loads ? loading : undefined, colours = eyeColour ? [eyeColour, ...given.slice(1)] : given;
  const root = useRef<HTMLDivElement>(null);
  const mark = `aster${useId().replace(/\W/g, "")}`, url = (part: string) => `url(#${mark}${part})`;
  const [attempt, setAttempt] = useState(0);
  const [asleep, setAsleep] = useState(false);
  const [crab, setCrab] = useState<"here" | "wakes" | Caught | null>(null);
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
    if (!root.current || !isSeen(root.current.ownerDocument)) return;
    pace(1);
    turning.current.forEach((one) => one.playState === "paused" && one.play());
    resting.current = setTimeout(slower, REST_MS, 0.9);
  });
  useEffect(() => {
    const loop = lidColour ? [] : colourLoop(colours), stops = [...root.current!.querySelectorAll(".lid-stop")];
    const shown = stops.map((stop) => getComputedStyle(stop).stopColor);
    flow.current.forEach((one) => one.cancel());
    // Each stop is a third of the way ahead of the last, so the colours travel along the lid; the game before fades into this one.
    const loops = loop.length ? stops.map((stop, i) => stop.animate(loop.map((stopColor) => ({ stopColor })), { duration: 6000, delay: -2000 * (2 - i), iterations: Infinity })) : [];
    flow.current = [...loops, ...stops.map((stop, i) => stop.animate([{ stopColor: shown[i] }, {}], { duration: 700, easing: "ease-in-out" }))];
    turning.current = loops;
    if (!isSeen(root.current!.ownerDocument)) return loops.forEach((one) => one.pause());
    stir.current();
  }, [colours.join(), lidColour]);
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
      // The lid is drawn along a little, and a little later.
      eye.style.setProperty("--aster-lead", `translate(${(x / far) * 3}px, ${(y / far) * 3}px)`);
    };
    const lookToward = (x: number, y: number) => {
      const box = eye.getBoundingClientRect(), near = win.innerWidth * 0.12;
      look((x - box.x - box.width / 2) / near, (y - box.y - box.height / 2) / near);
    };
    /** The stick is held: it keeps looking there. */
    let leaning = false;
    const settle = () => { if (!leaning) look(0, 0); };
    const glance = (x: number, y: number, ms = 450) => {
      if (leaning) return;
      clearTimeout(dizzying);
      look(x, y);
      settling = setTimeout(settle, ms);
    };
    /** Until then nothing the player does cuts in: the pad is on its way. */
    let firmUntil = 0, kicking: ReturnType<typeof setTimeout>[] = [];
    let current: MoodName | null = null;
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
      if (now < firmUntil || !isSeen(doc)) return;
      // An act for two is not broken off for a small thing.
      if (duo && (RANK[name] ?? 1) < 2) return;
      leave();
      // The lid is what the crab hides behind; only bad news may change it now.
      if (now < hidingUntil && !settled && (RANK[name] ?? 1) < 3) return;
      if (held && (name === held || SMALL.has(name))) {
        // Still the same thing: it only stirs, and shakes when there is nothing further.
        clearTimeout(relaxing);
        const stir = name === held ? [{ transform: "none" }, { offset: 0.4, transform: "scale(1.14)" }, { transform: "none" }] : MOODS.refuse.parts[":scope > .eye-face"];
        run({ ":scope > .eye-face": stir }, { duration: 420, easing: "ease-in-out" });
        return;
      }
      if (now < busyUntil && !held && (SMALL.has(name) || (RANK[name] ?? 1) < (RANK[current!] ?? 1))) return;
      const { ms, easing, parts: drawn, act, stay }: Mood = MOODS[name];
      const share = currentSettings().mood / 100, whole = drawn[":scope > .eye-face"];
      const duration = act ? ms : ms / person().pace;
      const parts = whole && share !== 1 ? { ...drawn, ":scope > .eye-face": whole.map((frame) => (typeof frame.transform === "string" ? { ...frame, transform: soften(frame.transform, share) } : frame)) } : drawn;
      if (!settled && now < busyUntil && !!act !== acting) {
        // Between a pose of the eye and a shape it passes through the plain eye, where lid and shape are alike.
        toEye(SETTLE_MS);
        relaxing = setTimeout(() => feelNow(name, true), SETTLE_MS);
        return;
      }
      const blend = now < busyUntil ? leavingNow(act ? "act" : "eye") : null;
      clearTimeout(relaxing);
      clearTimeout(holding);
      current = name;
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
      setTimeout(() => eye.classList.remove("is-blinking"), 110);
    };
    const doze = (depth: number) => {
      if (depth === sleep) return;
      sleep = depth;
      eye.classList.toggle("is-drowsy", depth > 0);
      eye.classList.toggle("is-asleep", depth > 1);
      setAsleep(depth > 1);
      eye.classList.remove("is-still");
      sleepTrailers(depth > 1);
    };
    let company: ReturnType<typeof setTimeout>[] = [], playingNow = false, seen = false, hidingUntil = 0;
    /** Only where there is room beside the eye, and never at the cost of a low battery. */
    const crabMayCome = () => !lowPower() && currentSettings().eye === "full" && !eye.classList.contains("is-loading") && !!eye.closest(".aster-home:not(.is-library, .is-covered, .is-visitor, .is-downloads, .is-settings, .is-calm)");
    let duo: { stop: () => void } | null = null, entering: ReturnType<typeof setTimeout> | undefined;
    const leave = () => {
      clearTimeout(entering);
      duo?.stop();
    };
    const mayPlay = () => crabMayCome() && currentSettings().duo && isSeen(doc) && !eye.closest(".eye-button.is-focused");
    const invite = () => {
      playingNow = seen = true;
      setCrab("here");
      company = PLAY.map(([ms, x, y, mood]) => setTimeout(() => { look(x, y); if (mood) feelNow(mood); }, ms));
      company.push(setTimeout(() => { doze(0); blink(); }, LAND_MS), setTimeout(() => doze(1), PLAY_DROWSY_MS), setTimeout(() => { playingNow = false; doze(2); }, PLAY_ASLEEP_MS));
    };
    /** Seen by the player, the crab hides behind the eye and peeps out before it is gone; true when it was there. */
    const partCompany = () => {
      if (!seen) return false;
      const lid = eye.querySelector(".eye-lid")!, [from, turn, held] = [".nap-way", ".nap-fall", ".eye-lid"].map((part) => { const it = eye.querySelector(part); return it ? getComputedStyle(it).transform : "none"; });
      const asleep = sleep > 1, late = asleep ? 0 : CAUGHT_MS, lasts = HIDE_MS - late;
      company.forEach(clearTimeout);
      playingNow = seen = false;
      setCrab(asleep ? "wakes" : { from, turn });
      // It sat on the lid, which now has to glide back by itself.
      if (!sleep && performance.now() > busyUntil) lid.animate([{ transform: held }, {}], { duration: 340, delay: 180, fill: "backwards", easing: "ease-out" });
      hidingUntil = performance.now() + lasts;
      company = [setTimeout(() => setCrab(null), lasts), ...([[550, 1, 0.3], [2500, 0.7, -0.7], [3700, 0, 0]] as const).map(([ms, x, y]) => setTimeout(() => look(x, y), Math.max(0, ms - late)))];
      return true;
    };
    /** The player is here: caught sleeping, it starts. */
    const wake = () => {
      touched = performance.now();
      const hides = partCompany();
      stir.current();
      if (!sleep) return;
      const deep = sleep > 1;
      doze(0);
      if (deep && !hides) feelNow("startle");
      else blink();
    };
    const recent = (times: number[], ms: number) => times.filter((time) => performance.now() - time < ms);
    const mine: Live = eyeNow = {
      leave,
      duet: (name) => {
        const now = performance.now(), wait = now < busyUntil ? SETTLE_MS : 0;
        if (held || sleep || playingNow || now < firmUntil || !mayPlay()) return 0;
        const ms = pose(name, 0).T * 1000 + wait;
        leave();
        if (wait) toEye(SETTLE_MS);
        clearTimeout(relaxing);
        clearTimeout(holding);
        busyUntil = now + ms;
        entering = setTimeout(() => {
          duo = playDuet(eye, name, mayPlay, () => { duo = null; busyUntil = performance.now(); });
        }, wait);
        return ms;
      },
      kick: (thrown) => {
        const now = performance.now();
        if (now < firmUntil || held === "field" || eye.classList.contains("is-loading") || !isSeen(doc)) return thrown(null);
        leave();
        touched = now;
        partCompany();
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
    eyes.push(mine);
    if (sulkSoon) feelNow("sulk");
    const hello = greeted || sulkSoon ? undefined : setTimeout(() => feelNow("greet"), 1100);
    greeted = true;
    sulkSoon = false;
    // Back from a game, it is glad to see the player.
    const onVisibility = () => {
      const seen = isSeen(doc);
      // Whatever it was in the middle of waits too; the stylesheet stops its own animations.
      for (const move of eye.getAnimations({ subtree: true })) if (!("animationName" in move)) seen ? move.playState === "paused" && move.play() : move.pause();
      if (!seen) return;
      wake();
      setTimeout(() => feelNow("greet"), 700);
    };
    const unwatch = watchSeen(doc, onVisibility);
    const onMouse = (event: PointerEvent) => {
      if (!currentSettings().mouse) return;
      wake();
      lookToward(event.clientX, event.clientY);
      settling = setTimeout(settle, 1200);
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest(".aster-home :is(.shelf-slot, .lib-card, .btn, .shot, .option)")) feel("cheer");
    };
    doc.addEventListener("pointermove", onMouse);
    doc.addEventListener("click", onClick, true);
    // A press wakes it too, also by touch or with the mouse not followed.
    doc.addEventListener("pointerdown", wake, true);

    let moved = false;
    // Behind a game every push of a stick would call this.
    const hearSticks = () => (globalThis as any).SteamClient?.Input?.RegisterForControllerStateChanges?.((changes: any[]) => {
      for (const { unControllerIndex, sLeftStickX = 0, sLeftStickY = 0, sRightStickX = 0, sRightStickY = 0 } of changes) {
        activePad = unControllerIndex ?? activePad;
        const [x, y] = [[sRightStickX, sRightStickY], [sLeftStickX, sLeftStickY]].map(([a, b]) => [a / 32767, -b / 32767]).find(([a, b]) => Math.hypot(a, b) > DEAD) ?? [0, 0];
        if ((x || y) && currentSettings().sticks) {
          wake();
          leaning = true;
          look(x, y);
        } else if (moved) {
          // Let go, it finds what is chosen now, and only then the player.
          leaning = false;
          const chosen = doc.querySelector(".aster-home .is-focused")?.getBoundingClientRect();
          if (chosen?.width) lookToward(chosen.x + chosen.width / 2, chosen.y + chosen.height / 2);
          settling = setTimeout(settle, chosen?.width ? 650 : 0);
        }
        moved = !!(x || y);
      }
    });

    let sticks: ReturnType<typeof hearSticks>;
    let timer: ReturnType<typeof setTimeout>;
    let noddingUntil = 0;
    const idle = () => {
      const now = performance.now(), quiet = (now - touched) * (lowPower() ? SPENT : onBattery() ? TIRED : 1);
      if (held && held !== "field" && quiet > DROWSY_MS) toEye(BLEND_MS);
      if (now > busyUntil && !playingNow) {
        if (quiet > DROWSY_MS && !sleep && crabMayCome()) {
          doze(1);
          noddingUntil = now + CRAB_MS;
          setTimeout(() => { if (sleep === 1 && !seen && crabMayCome()) invite(); }, CRAB_MS);
        } else if (now > noddingUntil) doze(seen || quiet > ASLEEP_MS ? 2 : quiet > DROWSY_MS ? 1 : 0);
      }
      // With the last trailer over all stays as it is, a picture: only then may the screen go down to its lowest refresh rate.
      if (sleep > 1 && quiet > ASLEEP_MS + STILL_MS) eye.classList.toggle("is-still", !doc.querySelector(".film.is-shown, .youtube.is-shown"));
      const { blinks, idle: lively } = currentSettings(), { wait, far: wide, often } = person();
      if (blinks) blink();
      // Now and then twice, as people do.
      if (blinks && Math.random() < 0.2) setTimeout(blink, 320);
      // An eye never stands quite still: mostly it trembles, sometimes it looks away.
      if (lively && !sleep && !playingNow && now > busyUntil && now - last > 1500) {
        const far = now - last > 6000 && Math.random() < often ? wide : 0.14;
        glance((Math.random() - 0.5) * 1.6 * far, (Math.random() - 0.5) * far, 700);
      }
      timer = setTimeout(idle, ((2000 + Math.random() * 3500) * wait * 100) / (blinks || 100));
    };
    const live = () => {
      clearTimeout(timer);
      sticks?.unregister?.();
      sticks = undefined;
      if (!isSeen(doc)) return;
      sticks = hearSticks();
      timer = setTimeout(idle, 1500);
    };
    live();
    const unwatchLive = watchSeen(doc, live);
    return () => {
      eyes.splice(eyes.indexOf(mine), 1);
      eyeNow = eyes[eyes.length - 1] ?? null;
      sleepTrailers(false);
      leave();
      company.forEach(clearTimeout);
      clearTimeout(settling);
      clearTimeout(dizzying);
      clearTimeout(hello);
      clearTimeout(relaxing);
      clearTimeout(holding);
      kicking.forEach(clearTimeout);
      unwatch();
      unwatchLive();
      doc.removeEventListener("pointermove", onMouse);
      doc.removeEventListener("pointerdown", wake, true);
      doc.removeEventListener("click", onClick, true);
      sticks?.unregister?.();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div ref={root} className={`eye${load ? " is-loading" : ""}${load?.status === "paused" ? " is-paused" : ""}${near ? " is-near" : ""}`} aria-hidden="true" style={{ "--aster-iris": colours[0] } as CSSProperties}>
      <svg className="eye-face" viewBox="0 0 100 100">
        <linearGradient id={`${mark}lid`} gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="50" y2="100">{[0, 0.5, 1].map((offset) => <stop key={offset} className="lid-stop" offset={offset} stopColor={lidColour || "#fff"} />)}</linearGradient>
        <radialGradient id={`${mark}iris`} cx=".42" cy=".36" r=".72"><stop className="iris-light" offset="0" /><stop className="iris" offset=".55" /><stop className="iris-dark" offset="1" /></radialGradient>
        <mask id={`${mark}eye`}><rect width="100" height="100" fill="#fff" /><circle className="eye-dot" cx="50" cy="50" r="32.5" fill="#000" /></mask>
        <clipPath id={`${mark}ball`}><circle className="eye-dot" cx="50" cy="50" r="25.6" /></clipPath>
        <g className="eye-mark">
          <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill={url("iris")} />
          <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          <g className="eye-lid"><path fill={url("lid")} mask={url("eye")} /></g>
          <g className="eye-blink" clipPath={url("ball")}><path fill={url("lid")} d="M0 -60H100V74Q50 100 0 74Z" /></g>
          <g className="eye-tool"><path className="eye-morph" fill={url("lid")} style={{ d: SHAPES.lid } as CSSProperties} /></g>
          <path className="eye-extra" />
          <g className="eye-over">
            <circle className="eye-dot eye-pupil" cx="50" cy="50" r="25" fill={url("iris")} />
            <circle className="eye-dot" cx="43.5" cy="42" r="5" fill="#fff" opacity=".92" />
          </g>
          <path className="eye-sign eye-tick" pathLength="1" d="M38 51l8.5 8.5L62.5 42" />
          <path className="eye-sign eye-cross" pathLength="1" d="M40 40l20 20M60 40L40 60" />
        </g>
        {load && (
          <g className="eye-load">
            <clipPath id={`${mark}pupil`}><circle cx="50" cy="50" r="33" /></clipPath>
            {/* Seen when the game has no picture: still an eye. */}
            <circle cx="50" cy="50" r="33" fill={url("iris")} /><circle cx="41" cy="39" r="6.5" fill="#fff" opacity=".92" />
            {images[attempt] && <image key={images[attempt]} href={images[attempt]} x="17" y="17" width="66" height="66" preserveAspectRatio="xMidYMid slice" clipPath={url("pupil")} onError={() => setAttempt(attempt + 1)} />}
            <g className="eye-pause"><circle cx="50" cy="50" r="33" /><path d="M41 37v26M59 37v26" /></g>
            <circle className="eye-track" cx="50" cy="50" r="44" />
            <circle className="eye-ring" cx="50" cy="50" r="44" pathLength="100" style={{ stroke: url("lid"), strokeDasharray: `${load.percent} 100` }} />
          </g>
        )}
      </svg>
      {asleep && !load && [0, 1, 2].map((i) => <svg key={i} className={`eye-note eye-snore note-${i}`} viewBox="0 0 24 24"><path d="M7 7h10L7 17h10" /></svg>)}
      {near && [0, 1, 2, 3].map((i) => <svg key={i} className={`eye-note note-${i}`} viewBox="0 0 24 24"><path d={NOTES[i % 2]} /></svg>)}
      {crab && !load && (crab === "here" ? <NapCrab /> : <HidingCrab caught={crab === "wakes" ? undefined : crab} />)}
    </div>
  );
}
