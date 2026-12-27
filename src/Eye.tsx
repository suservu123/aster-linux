// The Steam Deck's mark as an eye: its dot looks where the stick, the mouse or the selection goes. The mark is Valve's.
import { useEffect, useRef, useState } from "react";
import { colourLoop } from "./colours";
import type { Download } from "./downloads";

let eyeNow: { look: (x: number, y: number) => void; cheer: () => void; sulk: () => void } | null = null;
/** Turns the eye; -1 to 1 each way, down and right positive. It then settles on what is selected. */
export const lookAt = (x: number, y: number) => eyeNow?.look(x, y);
/** Something was chosen: the lid spins once around the eye, which hops. */
export const cheer = () => eyeNow?.cheer();
/** Something was left or cancelled: the eye looks down under a heavy lid, and sighs. */
export const sulk = () => (eyeNow ? eyeNow.sulk() : void (sulkSoon = true));
/** Leaving the full-screen picture brings the eye back with it. */
let sulkSoon = false;

const DEAD = 0.18;
const REACH = 14;
/** The lid with its inner edge drawn shut, half shut and open; .eye-lid path in the CSS starts open. */
const HALF = 'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z")';
const SHUT = 'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C32 82.5 17.5 68 17.5 50S32 17.5 50 17.5Z")';

/** From here on a download is almost there, and the eye dances. */
const NEAR = 90;
const NOTES = ["M8 18a3 2.400 0 1 1-1-2V5l9-2v3L9 8", "M7 18a2.600 2.200 0 1 1-1-1.800V6l12-3v12.500a2.600 2.200 0 1 1-1-1.800V7L7 9.500"];

/** While something downloads, the pupil is the game's picture and the lid runs around it as the progress. */
export function Eye({ load, images, colours, tinted }: {
  load?: Download; images: string[];
  /** The game's own: the lid shows them when it cheers, and keeps them while `tinted` or loading. */
  colours: string[]; tinted: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const near = load?.status === "running" && load.percent >= NEAR;
  useEffect(() => setAttempt(0), [load?.id]);
  const coloured = tinted || !!load;
  const flow = useRef<Animation[]>([]);
  useEffect(() => {
    const loop = colourLoop(colours);
    // Each stop is a third of the way ahead of the last, so the colours travel along the lid.
    flow.current = loop.length ? [...root.current!.querySelectorAll("stop")].map((stop, i) =>
      stop.animate(loop.map((stopColor) => ({ stopColor })), { duration: 6000, delay: -2000 * (2 - i), iterations: Infinity })) : [];
    return () => flow.current.forEach((one) => one.cancel());
  }, [colours.join()]);
  // Nothing is repainted while the lid is white.
  useEffect(() => flow.current.forEach((one) => (coloured ? one.play() : one.pause())), [coloured, colours.join()]);
  const before = useRef(load);
  useEffect(() => {
    if (!load && before.current && before.current.percent > 98) cheer();
    before.current = load;
  }, [load]);
  useEffect(() => {
    const eye = root.current!, doc = eye.ownerDocument, win = doc.defaultView!;
    const dots = eye.querySelectorAll<SVGElement>(".eye-dot");
    let last = performance.now(), cheered = 0, calm = 0, shown = "", settling: ReturnType<typeof setTimeout>;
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
    const settle = () => {
      const chosen = eye.closest(".aster-home")?.querySelector(".is-focused")?.getBoundingClientRect();
      if (chosen) lookToward(chosen.x + chosen.width / 2, chosen.y + chosen.height / 2);
    };
    const glance = (x: number, y: number) => {
      look(x, y);
      settling = setTimeout(settle, 450);
    };
    let mood: Animation[] = [];
    const feel = (duration: number, easing: string, parts: Record<string, Keyframe[]>) => {
      last = cheered = performance.now();
      calm = duration + 200;
      eye.classList.remove("is-blinking");
      mood.forEach((part) => part.cancel());
      mood = Object.entries(parts).flatMap(([name, frames]) => [...eye.querySelectorAll(name)].map((part) => part.animate(frames, { duration, easing })));
    };
    // The gap in the lid belongs to the dot: both stay in the middle while the lid turns.
    const celebrate = () => feel(1000, "cubic-bezier(.3, .1, .2, 1)", {
      ".lid-colour": [{ offset: 0.15, opacity: 1 }, { offset: 0.75, opacity: 1 }],
      ".eye-dot": [{ offset: 0.12, transform: "none" }, { offset: 0.88, transform: "none" }],
      ".eye-lid": [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
      ":scope > .eye-face": [
        { transform: "none" }, { offset: 0.2, transform: "translateY(7px) scale(1.14, .8)" }, { offset: 0.48, transform: "translateY(-9px) scale(.98, 1.12)" },
        { offset: 0.72, transform: "translateY(3px) scale(1.07, .92)" }, { transform: "none" },
      ],
    });
    // The lid turns the other way, to the top, and hangs lower on the outside; the eye blinks once, as people do.
    const mourn = () => feel(1050, "linear", {
      ".eye-dot": [{ easing: "ease-out" }, { offset: 0.18, transform: "translate(-4px, 10px)" }, { offset: 0.5, transform: "translate(-3px, 8px)" }, { offset: 0.74, transform: "translate(-3px, 10px)", easing: "ease-in-out" }, {}],
      "mask .eye-dot": [{ offset: 0.08, r: "0px" }, { offset: 0.92, r: "0px" }],
      ".eye-lid": [{ transform: "rotate(0)", easing: "ease-out" }, { offset: 0.18, transform: "rotate(-104deg)" }, { offset: 0.74, transform: "rotate(-110deg)", easing: "ease-in-out" }, { transform: "rotate(0)" }],
      ".eye-lid path": [{ easing: "ease-out" }, { offset: 0.18, d: HALF }, { offset: 0.38, d: HALF }, { offset: 0.48, d: SHUT }, { offset: 0.6, d: HALF }, { offset: 0.74, d: HALF, easing: "ease-in-out" }, {}] as Keyframe[],
      ":scope > .eye-face": [
        { transform: "none", easing: "ease-out" }, { offset: 0.24, transform: "translateY(6px) scale(1.05, .93)" },
        { offset: 0.74, transform: "translateY(5px) scale(1.03, .95)", easing: "ease-in-out" }, { transform: "none" },
      ],
    });
    eyeNow = { look: glance, cheer: celebrate, sulk: mourn };
    if (sulkSoon) mourn();
    sulkSoon = false;
    const onMouse = (event: PointerEvent) => lookToward(event.clientX, event.clientY);
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest(".aster-home :is(.shelf-slot, .btn, .shot, .option)")) celebrate();
    };
    doc.addEventListener("pointermove", onMouse);
    doc.addEventListener("click", onClick, true);

    let moved = false;
    const sticks = (globalThis as any).SteamClient?.Input?.RegisterForControllerStateChanges?.((changes: any[]) => {
      for (const { sLeftStickX = 0, sLeftStickY = 0, sRightStickX = 0, sRightStickY = 0 } of changes) {
        const [x, y] = [[sRightStickX, sRightStickY], [sLeftStickX, sLeftStickY]].map(([a, b]) => [a / 32767, -b / 32767]).find(([a, b]) => Math.hypot(a, b) > DEAD) ?? [0, 0];
        // Let go, it turns to what is selected; a stick at rest does not hold it there.
        if (x || y) look(x, y);
        else if (moved) settle();
        moved = !!(x || y);
      }
    });

    let timer: ReturnType<typeof setTimeout>;
    const idle = () => {
      if (performance.now() - cheered > calm) eye.classList.add("is-blinking");
      setTimeout(() => eye.classList.remove("is-blinking"), 150);
      if (performance.now() - last > 3500) look((Math.random() - 0.5) * 1.6, Math.random() - 0.5);
      timer = setTimeout(idle, 2500 + Math.random() * 3500);
    };
    timer = setTimeout(idle, 1500);
    return () => {
      eyeNow = null;
      clearTimeout(settling);
      doc.removeEventListener("pointermove", onMouse);
      doc.removeEventListener("click", onClick, true);
      sticks?.unregister?.();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div ref={root} className={`eye${load ? " is-loading" : ""}${load?.status === "paused" ? " is-paused" : ""}${near ? " is-near" : ""}${coloured && colours.length ? " is-coloured" : ""}`} aria-hidden="true">
      <svg className="eye-face" viewBox="0 0 100 100">
        <linearGradient id="aster-lid" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="50" y2="100">{[0, 0.5, 1].map((offset) => <stop key={offset} offset={offset} stopColor="#fff" />)}</linearGradient>
        <mask id="aster-eye"><rect width="100" height="100" fill="#fff" /><circle className="eye-dot" cx="50" cy="50" r="32.5" fill="#000" /></mask>
        <g className="eye-mark">
          <circle className="eye-dot" cx="50" cy="50" r="25" fill="#7d95f4" />
          <g className="eye-lid"><path fill="#fff" mask="url(#aster-eye)" /><path className="lid-colour" fill="url(#aster-lid)" mask="url(#aster-eye)" /></g>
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
      {near && [0, 1, 2, 3].map((i) => <svg key={i} className={`eye-note note-${i}`} viewBox="0 0 24 24"><path d={NOTES[i % 2]} /></svg>)}
    </div>
  );
}
