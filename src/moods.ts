import { FLY_MS, FORM_MS, KICK_MS } from "./pads.ts";
import { EXTRAS, SHAPES, GENRES, type Genre } from "./shapes.ts";

// How the eye shows what it feels: the lid is an upper lid on top, a cheek pushed up by a smile below, and the pupil widens with interest.

/** The lid with its inner edge half shut and shut; .eye-lid path in the CSS starts open, on the right. */
export const HALF = 'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C52.8 82.5 55 68 55 50S52.8 17.5 50 17.5Z")';
export const SHUT = 'path("M50 0C77.6 0 100 22.4 100 50S77.6 100 50 100V82.5C32 82.5 17.5 68 17.5 50S32 17.5 50 17.5Z")';
const BELOW = "rotate(90deg)";

/** What each part goes through, by selector inside the eye. A frame without a value is the part as it was. */
export interface Mood { ms: number; easing?: string; parts: Record<string, Keyframe[]>; /** The eye is something else meanwhile, and must turn back before anything new. */ act?: boolean;
  /** It stays that way for as long as the player stays there. */ stay?: boolean }

/** Into a pose by the share `into` of the time, and out of it from `out` on. */
const hold = (pose: Keyframe, into = 0.18, out = 0.76): Keyframe[] => [{ easing: "ease-out" }, { ...pose, offset: into }, { ...pose, offset: out, easing: "ease-in-out" }, {}];
/** The pupil's gap in the lid closes, or the lid could not cover it. */
const covered = { "mask .eye-dot": hold({ r: "0px" }, 0.08, 0.92) };
const face = ":scope > .eye-face";
const moves = (property: string, ...steps: [number, string][]): Keyframe[] => steps.map(([offset, value]) => ({ offset, [property]: value }));

const FLOW = "cubic-bezier(.65, 0, .3, 1)";
type Step = [number, string];
/** From where it is, through the steps, and back. */
const path = (steps: Step[], more: Keyframe = {}): Keyframe[] => [{ easing: "ease-in-out", ...more }, ...moves("transform", ...steps).map((frame) => ({ easing: "ease-in-out", ...frame, ...more })), { ...more }];

/** An act's last pose, by share of its time: it is still from there until it turns back. */
export const stillAt = (ms: number) => 1 - 420 / ms;

/** The lid flows into a shape, plays its part with the dot, and flows back into a lid. */
function act(ms: number, shape: keyof typeof SHAPES, { dot = [], tool = [], around = "50px 50px", whole = [], extra, seen = [], pupil }: {
  dot?: Step[]; tool?: Step[]; around?: string; whole?: Step[]; extra?: keyof typeof EXTRAS; seen?: [number, number][]; pupil?: Keyframe[];
}): Mood {
  const into = 420 / ms, out = stillAt(ms);
  return { ms, act: true, parts: {
    ".eye-lid": [{ opacity: 0 }, { opacity: 0 }],
    ".eye-morph": [{ d: SHAPES.lid, opacity: 1, easing: FLOW }, { offset: into, d: SHAPES[shape], opacity: 1 }, { offset: out, d: SHAPES[shape], opacity: 1, easing: FLOW }, { d: SHAPES.lid, opacity: 1 }] as Keyframe[],
    ".eye-dot": path(dot),
    ".eye-tool": path(tool, { transformOrigin: around }),
    [face]: path(whole),
    ...(pupil && { ".eye-pupil": pupil }),
    ...(extra && { ".eye-extra": [{ d: EXTRAS[extra], opacity: 0 }, ...seen.map(([offset, opacity]) => ({ offset, opacity, d: EXTRAS[extra] })), { d: EXTRAS[extra], opacity: 0 }] as Keyframe[] }),
  } };
}

/** The act of a genre's own sign. The dot's steps are counted from its place in there: across, down, and its size. */
function sign(name: Genre, ms: number, dot: [offset: number, x?: number, y?: number, wide?: number, high?: number][], more: Omit<Parameters<typeof act>[2], "dot">): Mood {
  const [x, y, r] = GENRES[name].dot;
  return act(ms, name, { ...more, dot: dot.map(([offset, dx = 0, dy = 0, wide = 1, high = wide]): Step => [offset, `translate(${x + dx - 50}px, ${y + dy - 50}px) scale(${(wide * r / 25).toFixed(3)}, ${(high * r / 25).toFixed(3)})`]) });
}

const KICKED = FORM_MS + KICK_MS, HIT = KICKED + FLY_MS, KICK_ALL = HIT + 700;
const at = (ms: number) => ms / KICK_ALL;

export const MOODS = {
  /** A pad was connected: the lid becomes one, the pupil runs up and kicks it away, looks after it, and grows a new lid. The pad itself then flies in the corner. */
  kick: { ms: KICK_ALL, act: true, parts: {
    ".eye-lid": [{ opacity: 0, transform: "scale(.45) rotate(-220deg)" }, { offset: at(KICKED + 40), opacity: 0, transform: "scale(.45) rotate(-220deg)", easing: "cubic-bezier(.2, .8, .3, 1.15)" }, { offset: at(KICKED + 160), opacity: 1 }, { offset: at(KICKED + 620), opacity: 1, transform: "none" }, { opacity: 1, transform: "none" }],
    ".eye-morph": [{ d: SHAPES.lid, opacity: 1, easing: FLOW }, { offset: at(FORM_MS), d: SHAPES.pad, opacity: 1 }, { offset: at(FORM_MS + 110), d: SHAPES.pad, opacity: 1 }, { offset: at(FORM_MS + 170), d: SHAPES.pad, opacity: 0 }, { d: SHAPES.pad, opacity: 0 }] as Keyframe[],
    ".eye-dot": path([[at(FORM_MS), "translate(-20px, 0px) scale(.74)"], [at(KICKED - 130), "translate(-36px, 3px) scale(.64, .82)"]]).slice(0, -1).concat([
      { offset: at(KICKED), transform: "translate(-5px, -2px) scale(.86, .68)", easing: "ease-out" }, { offset: at(KICKED + 150), transform: "translate(4px, -4px) scale(.8)", easing: "ease-in-out" },
      { offset: at(KICKED + 420), transform: "translate(11px, 0px)" }, { offset: at(HIT + 180), transform: "translate(12px, -2px)", easing: "ease-in-out" }, { offset: at(HIT + 480), transform: "none" }, { transform: "none" }]),
    [face]: moves("transform", [0, "none"], [at(HIT), "none"], [at(HIT + 130), "translateY(-9%) scale(.98, 1.06)"], [at(HIT + 300), "translateY(3%) scale(1.04, .95)"], [at(HIT + 450), "none"], [1, "none"]),
  } } as Mood,
  /** Chosen: the lid spins once and the eye hops. The gap in the lid belongs to the dot, so both stay in the middle. */
  cheer: { ms: 1000, easing: "cubic-bezier(.3, .1, .2, 1)", parts: {
    ".eye-dot": [{ offset: 0.12, transform: "none" }, { offset: 0.88, transform: "none" }],
    ".eye-lid": [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
    [face]: moves("transform", [0, "none"], [0.2, "translateY(12%) scale(1.14, .8)"], [0.48, "translateY(-14%) scale(.98, 1.1)"], [0.72, "translateY(5%) scale(1.07, .92)"], [1, "none"]),
  } },
  /** Left or cancelled: it looks down under a heavy lid that hangs lower on the outside, blinks once and sighs. */
  sulk: { ms: 1050, parts: {
    ...covered,
    ".eye-dot": [{ easing: "ease-out" }, { offset: 0.18, transform: "translate(-4px, 10px)" }, { offset: 0.5, transform: "translate(-3px, 8px)" }, { offset: 0.74, transform: "translate(-3px, 10px)", easing: "ease-in-out" }, {}],
    ".eye-lid": [{ easing: "ease-out" }, { offset: 0.18, transform: "rotate(-104deg)" }, { offset: 0.74, transform: "rotate(-110deg)", easing: "ease-in-out" }, {}],
    ".eye-lid path": [{ easing: "ease-out" }, { offset: 0.18, d: HALF }, { offset: 0.38, d: HALF }, { offset: 0.48, d: SHUT }, { offset: 0.6, d: HALF }, { offset: 0.74, d: HALF, easing: "ease-in-out" }, {}],
    [face]: hold({ transform: "translateY(8%) scale(1.04, .94)" }, 0.24, 0.74),
  } },
  /** Loved: the lid becomes a beating heart. */
  smile: act(2300, "heart", {
    dot: [[0.18, "translate(0px, 9px) scale(.52)"], [0.8, "translate(0px, 9px) scale(.52)"]],
    tool: [[0.22, "scale(.94)"], [0.32, "scale(1.14)"], [0.44, "scale(.96)"], [0.54, "scale(1.14)"], [0.68, "scale(1)"], [0.82, "scale(1)"]],
    whole: [[0.4, "rotate(-6deg)"], [0.6, "rotate(6deg)"]],
    extra: "hearts", seen: [[0.24, 0], [0.38, 1], [0.66, 1], [0.8, 0]],
  }),
  /** Hello: a smile, and a wink in the middle of it. */
  greet: { ms: 1600, parts: {
    ...covered,
    ".eye-dot": hold({ transform: "translate(0px, -5px)" }),
    ".eye-lid": hold({ transform: BELOW }),
    ".eye-lid path": [{ easing: "ease-out" }, { offset: 0.18, d: HALF }, { offset: 0.36, d: HALF }, { offset: 0.44, d: SHUT }, { offset: 0.56, d: SHUT }, { offset: 0.64, d: HALF }, { offset: 0.76, d: HALF, easing: "ease-in-out" }, {}],
    [face]: hold({ transform: "rotate(10deg) translateY(-4%)" }, 0.3, 0.7),
  } },
  /** Something interesting: it takes a magnifying glass and searches. */
  /** Heavy: the lid sinks twice, and the head with it. */
  sleepy: { ms: 3200, parts: {
    ...covered,
    ".eye-dot": hold({ transform: "translate(0px, 8px)" }, 0.3, 0.8),
    ".eye-lid": hold({ transform: "rotate(-94deg)" }, 0.3, 0.8),
    ".eye-lid path": [{ easing: "ease-in-out" }, { offset: 0.3, d: HALF }, { offset: 0.46, d: SHUT }, { offset: 0.56, d: HALF }, { offset: 0.7, d: SHUT }, { offset: 0.8, d: HALF, easing: "ease-in-out" }, {}],
    [face]: moves("transform", [0, "none"], [0.3, "translateY(4%)"], [0.46, "translateY(11%) rotate(5deg)"], [0.56, "translateY(4%)"], [0.7, "translateY(13%) rotate(6deg)"], [0.8, "translateY(4%)"], [1, "none"]),
  } },
  /** Wide awake after that: shut, then open with a stretch. */
  wake: { ms: 1500, parts: {
    ...covered,
    ".eye-dot": [{ transform: "translate(0px, 8px)" }, { offset: 0.35, transform: "translate(0px, 6px)", easing: "ease-out" }, { offset: 0.6, transform: "translate(0px, -5px)" }, {}],
    ".eye-lid": [{ transform: "rotate(-94deg)" }, { offset: 0.35, transform: "rotate(-94deg)", easing: "cubic-bezier(.3, 1.4, .5, 1)" }, { offset: 0.7, transform: "none" }, {}],
    ".eye-lid path": [{ d: SHUT }, { offset: 0.3, d: SHUT, easing: "ease-out" }, { offset: 0.5, d: HALF }, {}],
    [face]: moves("transform", [0, "translateY(6%) scale(1.04, .94)"], [0.35, "translateY(6%) scale(1.04, .94)"], [0.6, "translateY(-8%) scale(.97, 1.09)"], [0.8, "translateY(2%) scale(1.02, .98)"], [1, "none"]),
  } },
  /** Hard at work: a level lid, a small pupil, and nothing else moves. */
  intent: { ms: 2400, parts: {
    ...covered, ".eye-pupil": hold({ r: "19px" }), ".eye-lid": hold({ transform: "rotate(-90deg)" }), ".eye-lid path": hold({ d: HALF }), [face]: hold({ transform: "scale(1.07)" }),
  } },
  /** Something great: two leaps and two spins. */
  party: { ms: 1900, easing: "ease-in-out", parts: {
    ".eye-dot": [{ offset: 0.08, transform: "none" }, { offset: 0.92, transform: "none" }],
    ".eye-pupil": hold({ r: "28px" }, 0.2, 0.8),
    ".eye-lid": [{ transform: "rotate(0)" }, { transform: "rotate(720deg)" }],
    [face]: moves("transform", [0, "none"], [0.1, "translateY(12%) scale(1.14, .82)"], [0.26, "translateY(-22%) scale(.96, 1.1)"], [0.44, "translateY(8%) scale(1.12, .86)"], [0.62, "translateY(-22%) scale(.96, 1.1)"], [0.8, "translateY(6%) scale(1.08, .92)"], [1, "none"]),
  } },
  /** Nearly there: it cannot stand still. */
  almost: { ms: 1800, parts: {
    ".eye-pupil": hold({ r: "28px" }), ".eye-dot": hold({ transform: "translate(5px, 0px)" }),
    [face]: moves("transform", [0, "none"], ...[0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((offset, i): [number, string] => [offset, i % 2 ? "translateY(3%) scale(1.04, .96)" : "translateY(-9%) scale(.98, 1.05)"]), [1, "none"]),
  } },
  curious: act(2900, "lens", {
    dot: [[0.15, "translate(-6px, -6px) scale(.8)"], [0.4, "translate(-10px, -8px) scale(1.06)"], [0.62, "translate(-2px, -5px) scale(1.06)"], [0.85, "translate(-6px, -6px) scale(.8)"]],
    whole: [[0.15, "translate(0%, 0%) rotate(0deg)"], [0.36, "translate(-8%, 6%) rotate(-16deg)"], [0.58, "translate(10%, 4%) rotate(12deg)"], [0.76, "translate(2%, -4%) rotate(0deg)"]],
  }),
  /** Startled: it is an exclamation mark. */
  startle: act(1300, "mark", {
    dot: [[0.3, "translate(0px, 32px) scale(.52)"], [0.7, "translate(0px, 32px) scale(.52)"]],
    whole: [[0.26, "translateY(-16%) scale(1.12)"], [0.4, "translateY(4%) scale(1.04, .96)"], [0.52, "translateY(0%) scale(1)"], [0.7, "translateY(0%) scale(1)"]],
  }),
  /** Nothing further that way: a small shake of the head. */
  refuse: { ms: 460, parts: { [face]: moves("transform", [0, "none"], [0.2, "translateX(-7%) rotate(-5deg)"], [0.45, "translateX(6%) rotate(4deg)"], [0.7, "translateX(-3%) rotate(-2deg)"], [1, "none"]) } },
  /** Still pushing: a flat lid comes down over a hard stare. */
  glare: { ms: 1700, parts: {
    ...covered,
    ".eye-pupil": hold({ r: "20px" }),
    ".eye-dot": hold({ transform: "translate(0px, 5px)" }),
    ".eye-lid": hold({ transform: "rotate(-76deg)" }, 0.12),
    ".eye-lid path": hold({ d: HALF }, 0.12),
    [face]: moves("transform", [0, "none"], [0.12, "scale(1.08)"], [0.3, "translateX(-3%) scale(1.08)"], [0.36, "translateX(3%) scale(1.08)"], [0.42, "translateX(-3%) scale(1.08)"], [0.48, "scale(1.08)"], [0.76, "scale(1.08)"], [1, "none"]),
  } },
  /** Too much ran past: the pupil goes round and the head sways. */
  dizzy: { ms: 1900, parts: {
    ".eye-dot": Array.from({ length: 17 }, (_, i) => ({ offset: i / 16, transform: `translate(${(Math.sin(i * Math.PI / 4) * 12 * (1 - i / 16)).toFixed(1)}px, ${(-Math.cos(i * Math.PI / 4) * 12 * (1 - i / 16)).toFixed(1)}px)` })),
    [face]: moves("transform", [0, "none"], [0.2, "rotate(12deg)"], [0.45, "rotate(-10deg)"], [0.7, "rotate(6deg)"], [1, "none"]),
  } },
  /** The battery runs low: the dot is what is left of it. */
  worry: act(3000, "battery", {
    dot: [[0.15, "translate(-10px, 0px) scale(.76)"], [0.34, "translate(-18px, 0px) scale(.6)"], [0.5, "translate(-22px, 0px) scale(.46)"], [0.6, "translate(-22px, 0px) scale(.52)"], [0.7, "translate(-24px, 0px) scale(.3)"], [0.85, "translate(-24px, 0px) scale(.36)"]],
    whole: [[0.5, "rotate(0deg)"], [0.56, "rotate(-5deg)"], [0.62, "rotate(5deg)"], [0.68, "rotate(-4deg)"], [0.76, "rotate(0deg)"]],
  }),
  /** The network is gone: its waves flicker and fade over the dot. */
  offline: act(3000, "wave", {
    dot: [[0.15, "translate(0px, 30px) scale(.5)"], [0.5, "translate(0px, 30px) scale(.5)"], [0.6, "translate(-6px, 30px) scale(.5)"], [0.7, "translate(6px, 30px) scale(.5)"], [0.8, "translate(0px, 30px) scale(.5)"]],
    tool: [[0.3, "scale(1)"], [0.42, "scale(.9)"], [0.5, "scale(1)"], [0.62, "scale(.86)"], [0.8, "scale(.92)"]],
    extra: "smallWave", seen: [[0.14, 0], [0.22, 1], [0.36, 1], [0.42, 0.15], [0.48, 1], [0.54, 0.1], [0.84, 0.1]],
  }),
  // What the players say of a game, and what a button is for.
  /** Yes: it nods, the pupil with it, and smiles with the lower lid. */
  nod: { ms: 1500, parts: {
    ...covered,
    ".eye-lid": hold({ transform: BELOW }, 0.14, 0.82),
    ".eye-lid path": hold({ d: HALF }, 0.14, 0.82),
    ".eye-dot": path([[0.14, "translateY(-7px)"], [0.26, "translateY(4px)"], [0.4, "translateY(-9px)"], [0.54, "translateY(4px)"], [0.68, "translateY(-6px)"], [0.82, "translateY(-5px)"]]),
    [face]: path([[0.12, "translateY(-8%)"], [0.26, "translateY(15%) scale(1.03, .94)"], [0.4, "translateY(-8%)"], [0.54, "translateY(13%) scale(1.03, .95)"], [0.68, "translateY(-3%)"], [0.82, "translateY(0%)"]]),
  } },
  /** So-so: under half a lid it weighs one side, then the other. */
  soso: { ms: 2100, parts: {
    ...covered,
    ".eye-lid": hold({ transform: "rotate(-90deg)" }, 0.14, 0.84),
    ".eye-lid path": hold({ d: HALF }, 0.14, 0.84),
    ".eye-dot": path([[0.16, "translate(-11px, 6px)"], [0.38, "translate(-11px, 6px)"], [0.5, "translate(11px, 6px)"], [0.72, "translate(11px, 6px)"], [0.84, "translate(0px, 6px)"]]),
    [face]: path([[0.18, "rotate(-17deg)"], [0.36, "rotate(-14deg)"], [0.52, "rotate(17deg)"], [0.7, "rotate(14deg)"], [0.86, "rotate(0deg)"]]),
  } },
  /** No: it shakes its head with the eye almost shut. */
  no: { ms: 1700, parts: {
    ...covered,
    ".eye-lid": hold({ transform: "rotate(-106deg)" }, 0.12, 0.82),
    ".eye-lid path": hold({ d: HALF }, 0.12, 0.82),
    ".eye-dot": path([[0.14, "translate(-8px, 8px)"], [0.28, "translate(8px, 8px)"], [0.42, "translate(-8px, 8px)"], [0.56, "translate(8px, 8px)"], [0.7, "translate(-4px, 9px)"], [0.82, "translate(0px, 9px)"]]),
    [face]: path([[0.14, "translateX(-13%) rotate(-7deg)"], [0.28, "translateX(13%) rotate(7deg)"], [0.42, "translateX(-12%) rotate(-6deg)"], [0.56, "translateX(11%) rotate(5deg)"], [0.7, "translateX(-5%) rotate(-2deg)"], [0.82, "translateX(0%) rotate(0deg)"]]),
  } },
  /** The achievements: a cup, held up. */
  trophy: { stay: true, ...act(2500, "cup", {
    around: "50px 90px",
    dot: [[0.17, "translate(0px, -30px) scale(.72)"], [0.83, "translate(0px, -30px) scale(.72)"]],
    whole: [[0.17, "translateY(4%) rotate(0deg)"], [0.32, "translateY(-15%) rotate(-7deg)"], [0.46, "translateY(-12%) rotate(7deg)"], [0.58, "translateY(-14%) rotate(-3deg)"], [0.74, "translateY(0%) rotate(0deg)"]],
    extra: "sparks", seen: [[0.26, 0], [0.34, 1], [0.46, 0.3], [0.56, 1], [0.76, 0]],
  }) },
  /** The options: a gear that clicks round. */
  settings: { stay: true, ...act(2200, "gear", {
    dot: [[0.19, "scale(.7)"], [0.81, "scale(.7)"]],
    tool: [[0.19, "rotate(0deg)"], [0.32, "rotate(98deg)"], [0.38, "rotate(90deg)"], [0.52, "rotate(188deg)"], [0.58, "rotate(180deg)"], [0.8, "rotate(360deg)"], [0.99, "rotate(360deg)"]],
  }) },
  /** In the Library: a magnifier, to look for a game with. */
  search: { stay: true, ...act(1700, "lens", {
    dot: [[0.25, "translate(-6px, -6px) scale(.8)"], [0.75, "translate(-6px, -6px) scale(.8)"]],
    whole: [[0.25, "translate(0%, 0%)"], [0.42, "translate(9%, -5%) rotate(-10deg)"], [0.58, "translate(-5%, 4%) rotate(6deg)"], [0.74, "translate(0%, 0%) rotate(0deg)"]],
  }) },
  /** Searching: the lid is drawn out into the field to type in, and only the dot is left of the eye. */
  field: { stay: true, ...act(1100, "field", {}) },
  /** A video: the lid closes round the dot as a play sign, pressed twice. */
  video: { stay: true, ...act(2000, "play", {
    dot: [[0.21, "translate(-8px, 0px) scale(.78)"], [0.79, "translate(-8px, 0px) scale(.78)"]],
    whole: [[0.21, "scale(1)"], [0.3, "scale(.88)"], [0.42, "scale(1.1)"], [0.52, "scale(.94)"], [0.62, "scale(1.05)"], [0.74, "scale(1)"], [0.79, "scale(1)"]],
  }) },
  /** A picture: the dot rises over its hills. */
  picture: { stay: true, ...act(2200, "frame", {
    dot: [[0.19, "translate(8px, 4px) scale(.6)"], [0.6, "translate(14px, -7px) scale(.7)"], [0.81, "translate(14px, -7px) scale(.7)"]],
    whole: [[0.3, "rotate(-6deg)"], [0.48, "rotate(4deg)"], [0.62, "rotate(-2deg)"], [0.74, "rotate(0deg)"], [0.81, "rotate(0deg)"]],
  }) },

  // What the games are about.
  /** The dot takes the sword: a cut, a thrust, and it stands ready. */
  action: act(3300, "sword", {
    around: "58px 60px",
    dot: [[0.13, "translate(-14px, 12px) scale(.86)"], [0.24, "translate(-20px, 14px) scale(.86)"], [0.32, "translate(2px, 14px) scale(.9, .82)"], [0.44, "translate(-20px, 12px) scale(.86)"], [0.52, "translate(6px, 12px) scale(.94, .8)"], [0.64, "translate(-14px, 12px) scale(.86)"], [0.87, "translate(-14px, 12px) scale(.86)"]],
    tool: [[0.13, "translate(0px, 0px) rotate(14deg)"], [0.24, "translate(-6px, 2px) rotate(-38deg)"], [0.32, "translate(6px, 0px) rotate(112deg)"], [0.44, "translate(-18px, 0px) rotate(82deg)"], [0.52, "translate(20px, 0px) rotate(88deg)"], [0.64, "translate(0px, 0px) rotate(24deg)"], [0.76, "translate(0px, -2px) rotate(20deg)"], [0.87, "translate(0px, 0px) rotate(24deg)"]],
    extra: "slash", seen: [[0.26, 0], [0.31, 0.95], [0.42, 0]],
  }),
  /** A pointed hat, a nod, and magic all around. */
  rpg: act(3200, "hat", {
    around: "50px 50px",
    dot: [[0.13, "translate(0px, 24px) scale(.96)"], [0.34, "translate(-3px, 27px) scale(1, .9)"], [0.46, "translate(2px, 19px) scale(.96)"], [0.7, "translate(0px, 24px) scale(.96)"], [0.87, "translate(0px, 24px) scale(.96)"]],
    tool: [[0.13, "translateY(-6px) rotate(0deg)"], [0.2, "translateY(3px) rotate(-3deg)"], [0.34, "translateY(5px) rotate(-10deg)"], [0.46, "translateY(-9px) rotate(9deg)"], [0.7, "translateY(0px) rotate(-3deg)"], [0.87, "translateY(0px) rotate(0deg)"]],
    extra: "sparks", seen: [[0.36, 0], [0.46, 1], [0.54, 0.3], [0.62, 1], [0.7, 0.4], [0.78, 1], [0.87, 0]],
  }),
  /** A compass: the needle swings about before it finds the way. */
  adventure: act(3200, "needle", {
    dot: [[0.13, "scale(.56)"], [0.87, "scale(.56)"]],
    tool: [[0.13, "rotate(0deg)"], [0.36, "rotate(250deg)"], [0.5, "rotate(170deg)"], [0.62, "rotate(228deg)"], [0.72, "rotate(196deg)"], [0.8, "rotate(208deg)"], [0.87, "rotate(205deg)"], [0.96, "rotate(360deg)"]],
    extra: "ring", seen: [[0.1, 0], [0.18, 1], [0.84, 1], [0.92, 0]],
  }),
  /** A pawn: the dot is its head, and it takes its two steps. */
  strategy: act(3100, "pawn", {
    dot: [[0.14, "translate(0px, -26px) scale(.84)"], [0.86, "translate(0px, -26px) scale(.84)"]],
    whole: [[0.14, "translate(0%, 0%) scale(.9)"], [0.24, "translate(-14%, 0%) scale(.9)"], [0.33, "translate(-3%, -18%) scale(.88, .94)"], [0.4, "translate(6%, 0%) scale(.94, .84)"], [0.5, "translate(6%, 0%) scale(.9)"], [0.59, "translate(16%, -18%) scale(.88, .94)"], [0.66, "translate(26%, 0%) scale(.94, .84)"], [0.74, "translate(26%, 0%) scale(.9)"], [0.86, "translate(0%, 0%) scale(.9)"]],
  }),
  /** A wheel: it spins on the spot, is off, and comes back round. */
  racing: act(3100, "wheel", {
    dot: [[0.14, "scale(.62)"], [0.86, "scale(.62)"]],
    tool: [[0.14, "rotate(0deg)"], [0.36, "rotate(720deg)"], [0.56, "rotate(1260deg)"], [0.86, "rotate(1080deg)"]],
    whole: [[0.14, "translateX(0%) skewX(0deg)"], [0.24, "translateX(-10%) skewX(4deg)"], [0.36, "translateX(-12%) skewX(6deg)"], [0.52, "translateX(26%) skewX(-10deg)"], [0.6, "translateX(24%) skewX(0deg)"], [0.86, "translateX(0%) skewX(0deg)"]],
    extra: "speed", seen: [[0.36, 0], [0.44, 0.95], [0.54, 0.95], [0.62, 0]],
  }),
  /** The dot is the ball. */
  sports: act(3000, "bat", {
    dot: [[0.14, "translateY(-24px) scale(.72)"], [0.25, "translateY(22px) scale(.86, .56)"], [0.38, "translateY(-34px) scale(.7, .74)"], [0.5, "translateY(22px) scale(.86, .56)"], [0.62, "translateY(-26px) scale(.7, .74)"], [0.73, "translateY(22px) scale(.82, .6)"], [0.84, "translateY(-6px) scale(.8)"]],
    tool: [[0.2, "translateY(0px)"], [0.25, "translateY(6px)"], [0.31, "translateY(-3px)"], [0.45, "translateY(0px)"], [0.5, "translateY(6px)"], [0.56, "translateY(-3px)"], [0.69, "translateY(0px)"], [0.73, "translateY(5px)"], [0.8, "translateY(0px)"]],
  }),
  /** A gear that turns around it. */
  simulation: act(3200, "gear", {
    dot: [[0.13, "scale(.7)"], [0.87, "scale(.7)"]],
    tool: [[0.13, "rotate(0deg)"], [0.3, "rotate(90deg)"], [0.38, "rotate(82deg)"], [0.55, "rotate(180deg)"], [0.63, "rotate(172deg)"], [0.87, "rotate(360deg)"]],
  }),
  /** An idea: the dot is a bulb, which flickers and lights up. */
  indie: act(3100, "bulb", {
    dot: [[0.14, "translate(0px, -12px) scale(1.16)"], [0.42, "translate(0px, -12px) scale(1.16)"], [0.5, "translate(0px, -13px) scale(1.3)"], [0.6, "translate(0px, -12px) scale(1.2)"], [0.86, "translate(0px, -12px) scale(1.2)"]],
    whole: [[0.42, "translateY(0%) rotate(0deg)"], [0.5, "translateY(-7%) rotate(-4deg)"], [0.6, "translateY(0%) rotate(3deg)"], [0.7, "translateY(0%) rotate(0deg)"]],
    extra: "rays", seen: [[0.26, 0], [0.28, 0.8], [0.32, 0], [0.42, 0], [0.48, 1], [0.8, 1], [0.87, 0]],
  }),
  /** Takes aim, and three shots. */
  shooter: sign("shooter", 3100, [[0.13], [0.3, -4, 3], [0.46, 4, -3], [0.55], [0.58, 0, 0, 1.25], [0.62], [0.66, 0, 0, 1.25], [0.7], [0.74, 0, 0, 1.25], [0.8], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.3, "translate(-14%, 9%)"], [0.46, "translate(12%, -8%)"], [0.55, "translate(0%, 0%) scale(1)"], [0.58, "translate(0%, 0%) scale(1.14)"], [0.62, "translate(0%, 0%) scale(1)"], [0.66, "translate(0%, 0%) scale(1.14)"], [0.7, "translate(0%, 0%) scale(1)"], [0.74, "translate(0%, 0%) scale(1.14)"], [0.8, "translate(0%, 0%) scale(1)"]],
  }),
  /** Two jabs and a straight. */
  fighting: sign("fighting", 3000, [[0.13], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.22, "translate(-16%, 6%) rotate(40deg)"], [0.27, "translate(12%, 0%) rotate(66deg)"], [0.36, "translate(-14%, 6%) rotate(40deg)"], [0.41, "translate(12%, -4%) rotate(66deg)"], [0.58, "translate(-22%, 12%) rotate(24deg)"], [0.64, "translate(18%, -6%) rotate(74deg)"], [0.72, "translate(14%, -4%) rotate(66deg)"], [0.84, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** Up the steps, a jump for each, and down again. */
  platformer: sign("platformer", 3300, [[0.13], [0.18, 0, 3, 1.1, 0.8], [0.26, 16, -40], [0.34, 32, -22], [0.38, 32, -19, 1.1, 0.8], [0.46, 48, -62], [0.54, 64, -44], [0.58, 64, -41, 1.1, 0.8], [0.66, 40, -70], [0.76], [0.79, 0, 3, 1.1, 0.8], [0.87]], {}),
  /** Floats about, shivers, and: boo. */
  horror: sign("horror", 3400, [[0.13], [0.4, -6, 0], [0.5, 6, 0], [0.6, 0, 0, 0.5], [0.66, 0, 2, 1.5], [0.78, 0, 0, 1.3], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.28, "translate(-7%, -7%) rotate(-5deg)"], [0.42, "translate(7%, 3%) rotate(5deg)"], [0.52, "translate(0%, 4%) scale(.9)"], [0.55, "translate(-2%, 4%) scale(.9)"], [0.58, "translate(2%, 4%) scale(.9)"], [0.66, "translate(0%, -6%) scale(1.2)"], [0.78, "translate(0%, -2%) scale(1.08)"], [0.87, "translate(0%, 0%) scale(1)"]],
  }),
  /** Looks out of the tent into the wind, and goes back in. */
  survival: sign("survival", 3300, [[0.13], [0.26, -9, 0], [0.4, 9, 0], [0.5], [0.58, 0, 4, 0.3], [0.7, 0, 4, 0.3], [0.78, 0, -2, 1.1], [0.87]], {
    around: "50px 94px", tool: [[0.13, "skewX(0deg)"], [0.24, "skewX(5deg)"], [0.32, "skewX(-3deg)"], [0.44, "skewX(6deg)"], [0.56, "skewX(-4deg)"], [0.68, "skewX(5deg)"], [0.8, "skewX(0deg)"]],
  }),
  /** Behind the mask: a look each way, and gone. */
  stealth: sign("stealth", 3300, [[0.13], [0.22, -20, 0], [0.34, -20, 0], [0.4, 18, 0], [0.52, 18, 0], [0.6, 0, 0, 1, 0.3], [0.87, 0, 0]], {
    whole: [[0.13, "translateX(0%)"], [0.52, "translateX(0%)"], [0.6, "translate(0%, 14%) scale(1, .8)"], [0.68, "translate(-10%, 14%) scale(1, .8)"], [0.76, "translate(0%, 0%) scale(1, 1)"]],
  }),
  /** Goes over the ground, and there it is. */
  mystery: sign("mystery", 3400, [[0.13], [0.56], [0.64, 0, 0, 1.35], [0.8, 0, 0, 1.35], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.26, "translate(-12%, 8%) rotate(-8deg)"], [0.4, "translate(4%, 14%) rotate(4deg)"], [0.54, "translate(12%, -4%) rotate(8deg)"], [0.64, "translate(4%, 0%) scale(1.1)"], [0.8, "translate(4%, 0%) scale(1.1)"], [0.87, "translate(0%, 0%) scale(1)"]],
    extra: "sparks", seen: [[0.6, 0], [0.66, 1], [0.8, 0]],
  }),
  /** Turned this way and that until it fits. */
  puzzle: sign("puzzle", 3200, [[0.13], [0.6], [0.64, 0, 0, 1.2], [0.87]], {
    whole: [[0.13, "rotate(0deg)"], [0.24, "translate(8%, -10%) rotate(90deg)"], [0.34, "translate(8%, -10%) rotate(90deg)"], [0.46, "translate(8%, -10%) rotate(-14deg)"], [0.56, "translate(8%, -10%) rotate(0deg)"], [0.62, "translate(0%, 0%) rotate(0deg) scale(.92)"], [0.7, "translate(0%, 0%) rotate(0deg) scale(1)"]],
    extra: "rays", seen: [[0.6, 0], [0.64, 1], [0.76, 0]],
  }),
  /** Sways to four beats. */
  music: sign("music", 3200, [[0.13], [0.22, 0, 3, 1.12, 0.86], [0.31], [0.4, 0, 3, 1.12, 0.86], [0.49], [0.58, 0, 3, 1.12, 0.86], [0.67], [0.76, 0, 3, 1.12, 0.86], [0.87]], {
    whole: [[0.13, "rotate(0deg)"], [0.22, "rotate(-13deg)"], [0.31, "translateY(-8%) rotate(0deg)"], [0.4, "rotate(13deg)"], [0.49, "translateY(-8%) rotate(0deg)"], [0.58, "rotate(-13deg)"], [0.67, "translateY(-8%) rotate(0deg)"], [0.76, "rotate(13deg)"], [0.87, "rotate(0deg)"]],
    extra: "sparks", seen: [[0.2, 0], [0.31, 1], [0.4, 0], [0.49, 1], [0.58, 0], [0.67, 1], [0.78, 0]],
  }),
  /** Dealt, turned over, and turned back. */
  cards: sign("cards", 3100, [[0.13], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.24, "translate(-6%, -6%) rotate(-12deg)"], [0.36, "translate(0%, -8%) scaleX(.04)"], [0.46, "translate(0%, -8%) scaleX(1)"], [0.56, "translate(0%, -8%) scaleX(.04)"], [0.66, "translate(0%, 0%) scaleX(1)"], [0.74, "translate(5%, 2%) rotate(9deg)"], [0.87, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** A throw of the die. */
  board: sign("board", 3000, [[0.13], [0.62], [0.68, 0, 0, 1.3], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.26, "translate(-12%, -20%) rotate(-110deg)"], [0.38, "translate(-4%, 6%) rotate(-200deg)"], [0.48, "translate(8%, -9%) rotate(-290deg)"], [0.58, "translate(3%, 3%) rotate(-350deg)"], [0.64, "translate(0%, 0%) rotate(-360deg)"], [0.86, "translate(0%, 0%) rotate(-360deg)"], [0.8601, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** Up on a string, and it bobs under the ceiling. */
  balloon: sign("balloon", 3400, [[0.13], [0.36, 0, -3], [0.5, 3, -2], [0.64, -3, -3], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.36, "translate(-4%, -20%) rotate(-7deg)"], [0.42, "translate(-2%, -16%) rotate(-3deg)"], [0.54, "translate(5%, -20%) rotate(8deg)"], [0.68, "translate(-3%, -15%) rotate(-5deg)"], [0.87, "translate(0%, 0%) rotate(0deg)"]],
    extra: "sparks", seen: [[0.3, 0], [0.38, 1], [0.48, 0.2], [0.56, 1], [0.7, 0]],
  }),
  /** Falls, lies there, and starts over. */
  roguelike: sign("roguelike", 3400, [[0.13], [0.24, 0, 0, 1.15], [0.36, 0, 4, 0.1], [0.56, 0, 4, 0.1], [0.64, 0, 0, 1.3], [0.74], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.24, "translate(0%, -6%) rotate(-5deg)"], [0.38, "translate(14%, 14%) rotate(74deg)"], [0.56, "translate(14%, 14%) rotate(74deg)"], [0.66, "translate(0%, -10%) rotate(-8deg)"], [0.76, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** A bonfire: low, then it is lit. */
  soulslike: sign("soulslike", 3400, [[0.13], [0.26, 0, 3, 0.6], [0.36, 0, 3, 0.6], [0.44, 0, 0, 1.25], [0.6, 0, 0, 1.05], [0.72, 0, 0, 1.18], [0.87]], {
    around: "50px 98px", tool: [[0.13, "scale(1, 1)"], [0.26, "scale(.8, .55)"], [0.36, "scale(.8, .55)"], [0.44, "scale(1.08, 1.2) skewX(-4deg)"], [0.52, "scale(1, 1.02) skewX(5deg)"], [0.6, "scale(1.03, 1.12) skewX(-5deg)"], [0.68, "scale(.98, 1.02) skewX(4deg)"], [0.76, "scale(1.02, 1.1) skewX(-3deg)"], [0.87, "scale(1, 1) skewX(0deg)"]],
    extra: "sparks", seen: [[0.38, 0], [0.46, 1], [0.56, 0.3], [0.64, 1], [0.8, 0]],
  }),
  /** The sun comes up, and goes the long way over the land. */
  world: sign("world", 3450, [[0.13, -16, 62, 0.7], [0.36], [0.52, 32, -20], [0.7, 74, 0], [0.87, 74, 0]], {}),
  /** Ten, nine, … and lift-off. */
  scifi: sign("scifi", 3400, [[0.13], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.2, "translate(-1.5%, 2%)"], [0.23, "translate(1.5%, 3%)"], [0.26, "translate(-1.5%, 3%)"], [0.29, "translate(1.5%, 4%)"], [0.32, "translate(-1.5%, 4%)"], [0.36, "translate(0%, 5%) scale(1.04, .94)"], [0.5, "translate(0%, -26%) scale(.96, 1.05)"], [0.64, "translate(6%, -20%) rotate(10deg)"], [0.76, "translate(-2%, -4%) rotate(-3deg)"], [0.87, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** A dive, a climb, and it levels out. */
  flight: sign("flight", 3300, [[0.13], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.28, "translate(-10%, 12%) rotate(26deg)"], [0.42, "translate(8%, 10%) rotate(6deg)"], [0.58, "translate(12%, -16%) rotate(-20deg)"], [0.74, "translate(-3%, -4%) rotate(6deg)"], [0.87, "translate(0%, 0%) rotate(0deg)"]],
    extra: "speed", seen: [[0.3, 0], [0.4, 0.8], [0.56, 0.8], [0.68, 0]],
  }),
  /** Two heartbeats, and it is lost. */
  romance: sign("romance", 3200, [[0.13], [0.5], [0.6, 0, -2, 1.2], [0.76, 0, -2, 1.2], [0.87]], {
    whole: [[0.13, "scale(1)"], [0.22, "scale(1.12)"], [0.28, "scale(.98)"], [0.34, "scale(1.12)"], [0.42, "scale(1)"], [0.54, "scale(1.06) rotate(-9deg)"], [0.7, "scale(1.06) rotate(9deg)"], [0.87, "scale(1) rotate(0deg)"]],
    extra: "hearts", seen: [[0.3, 0], [0.42, 1], [0.72, 1], [0.84, 0]],
  }),
  /** Reads two lines, on both pages. */
  story: sign("story", 3450, [[0.13], [0.26, 14, 4], [0.3, 34, 4], [0.44, 50, 0], [0.5, 0, 16], [0.62, 14, 20], [0.66, 34, 20], [0.8, 50, 16], [0.87, 50, 16]], {}),
  /** The seed is pressed in, and up it comes. */
  farming: sign("farming", 3400, [[0.13], [0.24, 0, 4, 1.15, 0.7], [0.36], [0.87]], {
    around: "50px 90px", tool: [[0.13, "scale(1)"], [0.22, "scale(.15)"], [0.32, "scale(.15)"], [0.5, "scale(.7, .8) rotate(-6deg)"], [0.64, "scale(1.08) rotate(5deg)"], [0.74, "scale(1) rotate(-3deg)"], [0.87, "scale(1) rotate(0deg)"]],
  }),
  /** Goes up floor by floor. */
  city: sign("city", 3300, [[0.13], [0.24, 0, 8, 0.9], [0.8], [0.87]], {
    around: "50px 98px", tool: [[0.13, "scaleY(1)"], [0.24, "scaleY(.3)"], [0.34, "scaleY(.3)"], [0.4, "scaleY(.56)"], [0.48, "scaleY(.54)"], [0.54, "scaleY(.82)"], [0.62, "scaleY(.8)"], [0.68, "scaleY(1.08)"], [0.76, "scaleY(1)"]],
  }),
  /** Keeps watch, and stands up to two blows. */
  tower: sign("tower", 3300, [[0.13], [0.24, -13, 0], [0.34, 13, 0], [0.42, 0, 0], [0.46, 0, 0, 1.1, 0.4], [0.54], [0.6, 0, 0, 1.1, 0.4], [0.7, 0, 0, 1.15], [0.87]], {
    around: "50px 98px", tool: [[0.13, "rotate(0deg)"], [0.42, "rotate(0deg)"], [0.46, "rotate(-8deg)"], [0.54, "rotate(0deg)"], [0.6, "rotate(9deg)"], [0.66, "rotate(-3deg)"], [0.72, "rotate(0deg)"]],
  }),
  /** Swims, bites, and leaps. */
  fishing: sign("fishing", 3300, [[0.13], [0.87]], {
    whole: [[0.13, "translate(0%, 0%) rotate(0deg)"], [0.22, "translate(-6%, 2%) rotate(6deg)"], [0.31, "translate(-10%, 0%) rotate(-6deg)"], [0.4, "translate(-4%, 3%) rotate(6deg)"], [0.5, "translate(-10%, 8%) rotate(18deg)"], [0.62, "translate(0%, -24%) rotate(38deg)"], [0.74, "translate(6%, 4%) rotate(-14deg)"], [0.87, "translate(0%, 0%) rotate(0deg)"]],
  }),
  /** Down on one knee, and up into the air. */
  hero: sign("hero", 3200, [[0.13], [0.3, 0, 4, 1, 0.7], [0.44, 0, -2, 1.15], [0.87]], {
    whole: [[0.13, "translate(0%, 0%)"], [0.3, "translate(0%, 10%) scale(1.08, .84)"], [0.44, "translate(6%, -20%) rotate(14deg) scale(1.06)"], [0.68, "translate(8%, -17%) rotate(9deg) scale(1.06)"], [0.8, "translate(0%, 0%) rotate(0deg) scale(1)"]],
    extra: "rays", seen: [[0.4, 0], [0.48, 1], [0.64, 1], [0.74, 0]],
  }),
  /** The sand runs down; then it is the other's turn. */
  turns: sign("turns", 3400, [[0.13], [0.2], [0.3, 0, 28, 0.5], [0.4, 0, 56], [0.54, 0, 56], [0.66, 0, 28, 0.5], [0.76, 0, 0], [0.87]], {
    whole: [[0.13, "rotate(0deg)"], [0.42, "rotate(0deg)"], [0.54, "rotate(180deg)"], [0.87, "rotate(180deg)"]],
  }),
  /** Left, right, left: as fast as the stick goes. */
  arcade: sign("arcade", 3000, [[0.13], [0.22, -18, 5], [0.32, 18, 5], [0.42, -18, 5], [0.5, 18, 5], [0.58], [0.64, 0, 8], [0.7], [0.76, 0, 8], [0.87]], {
    around: "50px 98px", tool: [[0.13, "skewX(0deg)"], [0.22, "skewX(12deg)"], [0.32, "skewX(-12deg)"], [0.42, "skewX(12deg)"], [0.5, "skewX(-12deg)"], [0.58, "skewX(0deg) scaleY(1)"], [0.64, "skewX(0deg) scaleY(.94)"], [0.7, "skewX(0deg) scaleY(1)"], [0.76, "skewX(0deg) scaleY(.94)"], [0.87, "skewX(0deg) scaleY(1)"]],
  }),
  /** Something is tossed in the pan. */
  cooking: sign("cooking", 3200, [[0.13], [0.28, 0, 5, 1.1, 0.8], [0.4, 0, -80, 0.8], [0.52, 0, 0], [0.56, 0, 5, 1.1, 0.8], [0.68, 0, -84, 0.8], [0.8], [0.87]], {
    around: "50px 98px", tool: [[0.13, "scale(1, 1)"], [0.28, "scale(1.05, .88)"], [0.36, "scale(.97, 1.05)"], [0.48, "scale(1, 1)"], [0.56, "scale(1.05, .88)"], [0.64, "scale(.97, 1.05)"], [0.76, "scale(1, 1)"]],
  }),
  /** Its head to one side, its head to the other, and a blink. */
  pet: sign("pet", 3300, [[0.13], [0.26, -4, 2], [0.4, -4, 2], [0.5, 4, 2], [0.62, 4, 2], [0.7, 0, 0, 1.1, 0.12], [0.76], [0.87]], {
    whole: [[0.13, "rotate(0deg)"], [0.26, "rotate(-17deg)"], [0.4, "rotate(-17deg)"], [0.5, "rotate(17deg)"], [0.62, "rotate(17deg)"], [0.72, "rotate(0deg)"]],
  }),
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

/** The acts for a game, the most telling first: nearly everything is an action or an adventure as well. By Steam's numbers, or by an article's words. */
const ACTS: [MoodName, string[], RegExp][] = [
  ["horror", ["horror"], /horror/i], ["soulslike", ["soulslike"], /souls-?like/i], ["roguelike", ["roguelike"], /rogue-?li[kt]e/i], ["stealth", ["stealth"], /stealth/i], ["survival", ["survival"], /survival/i],
  ["fighting", ["fighting"], /fighting|beat 'em up|boxing|wrestling/i], ["shooter", ["shooter"], /shooter|shoot 'em up/i], ["platformer", ["platformer"], /platform(er| game)|metroidvania/i],
  ["music", ["music"], /rhythm|music video game/i], ["tower", ["tower"], /tower defen[cs]e/i], ["city", ["city"], /city-?building/i], ["farming", ["farming"], /farm/i], ["fishing", ["fishing"], /fishing/i],
  ["flight", ["flight"], /flight/i], ["cooking", ["cooking"], /cooking/i], ["pet", ["pet"], /virtual pet/i], ["cards", ["cards"], /card game|deck-?building/i], ["board", ["board"], /board game|chess/i],
  ["puzzle", ["puzzle"], /puzzle/i], ["mystery", ["mystery"], /mystery|detective/i], ["romance", ["romance"], /dating sim|romance/i], ["story", ["story"], /visual novel/i], ["balloon", ["balloon", "4"], /party video game/i],
  ["arcade", ["arcade"], /arcade|pinball/i], ["hero", ["hero"], /superhero/i], ["scifi", ["scifi"], /science fiction/i], ["turns", ["turns"], /turn-based/i], ["world", ["world"], /open world/i],
  ["rpg", ["3", "29"], /role-playing|\brpg/i], ["racing", ["9"], /racing|driving/i], ["sports", ["18"], /sport|football|basketball/i], ["strategy", ["2"], /strateg|tactic/i],
  ["simulation", ["28"], /simulat/i], ["action", ["1"], /action|slash/i], ["adventure", ["25"], /adventure/i], ["indie", ["23"], /indie/i],
];
export const actsOf = (genres: { id: string }[], words = ""): MoodName[] =>
  ACTS.flatMap(([name, ids, said]) => (genres.length ? genres.some(({ id }) => ids.includes(id)) : said.test(words)) ? [name] : []);

/** What the eye makes of a score out of 100, split where Steam splits its reviews: positive, mixed, negative. None without one. */
export const verdict = (score: number): MoodName | undefined => (score <= 0 ? undefined : score >= 70 ? "nod" : score >= 40 ? "soso" : "no");

/** What must not be cut short by something smaller. */
export const RANK: Partial<Record<MoodName, number>> = { offline: 3, worry: 3, party: 2, cheer: 2, smile: 2, startle: 2 };

/** How it is by nature: how long it waits between two blinks, how far and how often it looks about, and how quick its feelings are. `eye` is how much of all that it shows. */
export const PEOPLE = {
  calm: { wait: 1.6, far: 0.6, often: 0.35, pace: 0.85, eye: "full" },
  playful: { wait: 1, far: 1, often: 0.6, pace: 1, eye: "full" },
  curious: { wait: 0.8, far: 1.5, often: 0.9, pace: 1, eye: "full" },
  energetic: { wait: 0.6, far: 1.2, often: 0.8, pace: 1.25, eye: "full" },
  minimal: { wait: 1.8, far: 0.4, often: 0.2, pace: 1, eye: "less" },
} as const;
export type Person = keyof typeof PEOPLE;

/** The same movement with less in it: 1 is as drawn, 0 is standing still. */
export const soften = (transform: string, share: number) => transform.replace(/(translate[XY]?|rotate|scale)\(([^)]*)\)/g, (_, kind: string, values: string) =>
  `${kind}(${values.split(",").map((value) => {
    const number = parseFloat(value), unit = value.trim().replace(/^[-+.\d]+/, "");
    return `${+(kind === "scale" ? 1 + (number - 1) * share : number * share).toFixed(3)}${unit}`;
  }).join(", ")})`);
