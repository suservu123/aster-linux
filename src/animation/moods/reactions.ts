// Eye reactions to what happens in the app (cheer, worry, search, download...).
//
// Uses: ./drawing.ts, ../../input/pads.ts, ../../theme/shapes.ts
// Used by: ../moods.ts

import { FORM_MS } from "../../input/pads.ts";
import { SHAPES } from "../../theme/shapes.ts";
import {
  KICK_ALL,
  at,
  KICKED,
  FLOW,
  path,
  HIT,
  face,
  moves,
  type Mood,
  covered,
  HALF,
  SHUT,
  hold,
  act,
  BELOW,
} from "./drawing.ts";

export const REACTIONS = {
  kick: {
    ms: KICK_ALL,
    act: true,
    parts: {
      ".eye-lid": [
        { opacity: 0, transform: "scale(.45) rotate(-220deg)" },
        {
          offset: at(KICKED + 40),
          opacity: 0,
          transform: "scale(.45) rotate(-220deg)",
          easing: "cubic-bezier(.2, .8, .3, 1.15)",
        },
        { offset: at(KICKED + 160), opacity: 1 },
        { offset: at(KICKED + 620), opacity: 1, transform: "none" },
        { opacity: 1, transform: "none" },
      ],
      ".eye-morph": [
        { d: SHAPES.lid, opacity: 1, easing: FLOW },
        { offset: at(FORM_MS), d: SHAPES.pad, opacity: 1 },
        { offset: at(FORM_MS + 110), d: SHAPES.pad, opacity: 1 },
        { offset: at(FORM_MS + 170), d: SHAPES.pad, opacity: 0 },
        { d: SHAPES.pad, opacity: 0 },
      ] as Keyframe[],
      ".eye-dot": path([
        [at(FORM_MS), "translate(-20px, 0px) scale(.74)"],
        [at(KICKED - 130), "translate(-36px, 3px) scale(.64, .82)"],
      ])
        .slice(0, -1)
        .concat([
          { offset: at(KICKED), transform: "translate(-5px, -2px) scale(.86, .68)", easing: "ease-out" },
          { offset: at(KICKED + 150), transform: "translate(4px, -4px) scale(.8)", easing: "ease-in-out" },
          { offset: at(KICKED + 420), transform: "translate(11px, 0px)" },
          { offset: at(HIT + 180), transform: "translate(12px, -2px)", easing: "ease-in-out" },
          { offset: at(HIT + 480), transform: "none" },
          { transform: "none" },
        ]),
      [face]: moves(
        "transform",
        [0, "none"],
        [at(HIT), "none"],
        [at(HIT + 130), "translateY(-9%) scale(.98, 1.06)"],
        [at(HIT + 300), "translateY(3%) scale(1.04, .95)"],
        [at(HIT + 450), "none"],
        [1, "none"],
      ),
    },
  } as Mood,
  cheer: {
    ms: 1000,
    easing: "cubic-bezier(.3, .1, .2, 1)",
    parts: {
      ".eye-dot": [
        { offset: 0.12, transform: "none" },
        { offset: 0.88, transform: "none" },
      ],
      ".eye-lid": [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
      [face]: moves(
        "transform",
        [0, "none"],
        [0.2, "translateY(12%) scale(1.14, .8)"],
        [0.48, "translateY(-14%) scale(.98, 1.1)"],
        [0.72, "translateY(5%) scale(1.07, .92)"],
        [1, "none"],
      ),
    },
  },
  sulk: {
    ms: 1050,
    parts: {
      ...covered,
      ".eye-dot": [
        { easing: "ease-out" },
        { offset: 0.18, transform: "translate(-4px, 10px)" },
        { offset: 0.5, transform: "translate(-3px, 8px)" },
        { offset: 0.74, transform: "translate(-3px, 10px)", easing: "ease-in-out" },
        {},
      ],
      ".eye-lid": [
        { easing: "ease-out" },
        { offset: 0.18, transform: "rotate(-104deg)" },
        { offset: 0.74, transform: "rotate(-110deg)", easing: "ease-in-out" },
        {},
      ],
      ".eye-lid path": [
        { easing: "ease-out" },
        { offset: 0.18, d: HALF },
        { offset: 0.38, d: HALF },
        { offset: 0.48, d: SHUT },
        { offset: 0.6, d: HALF },
        { offset: 0.74, d: HALF, easing: "ease-in-out" },
        {},
      ],
      [face]: hold({ transform: "translateY(8%) scale(1.04, .94)" }, 0.24, 0.74),
    },
  },
  smile: act(2300, "heart", {
    dot: [
      [0.18, "translate(0px, 9px) scale(.52)"],
      [0.8, "translate(0px, 9px) scale(.52)"],
    ],
    tool: [
      [0.22, "scale(.94)"],
      [0.32, "scale(1.14)"],
      [0.44, "scale(.96)"],
      [0.54, "scale(1.14)"],
      [0.68, "scale(1)"],
      [0.82, "scale(1)"],
    ],
    whole: [
      [0.4, "rotate(-6deg)"],
      [0.6, "rotate(6deg)"],
    ],
    extra: "hearts",
    seen: [
      [0.24, 0],
      [0.38, 1],
      [0.66, 1],
      [0.8, 0],
    ],
  }),
  greet: {
    ms: 1600,
    parts: {
      ...covered,
      ".eye-dot": hold({ transform: "translate(0px, -5px)" }),
      ".eye-lid": hold({ transform: BELOW }),
      ".eye-lid path": [
        { easing: "ease-out" },
        { offset: 0.18, d: HALF },
        { offset: 0.36, d: HALF },
        { offset: 0.44, d: SHUT },
        { offset: 0.56, d: SHUT },
        { offset: 0.64, d: HALF },
        { offset: 0.76, d: HALF, easing: "ease-in-out" },
        {},
      ],
      [face]: hold({ transform: "rotate(10deg) translateY(-4%)" }, 0.3, 0.7),
    },
  },
  sleepy: {
    ms: 3200,
    parts: {
      ...covered,
      ".eye-dot": hold({ transform: "translate(0px, 8px)" }, 0.3, 0.8),
      ".eye-lid": hold({ transform: "rotate(-94deg)" }, 0.3, 0.8),
      ".eye-lid path": [
        { easing: "ease-in-out" },
        { offset: 0.3, d: HALF },
        { offset: 0.46, d: SHUT },
        { offset: 0.56, d: HALF },
        { offset: 0.7, d: SHUT },
        { offset: 0.8, d: HALF, easing: "ease-in-out" },
        {},
      ],
      [face]: moves(
        "transform",
        [0, "none"],
        [0.3, "translateY(4%)"],
        [0.46, "translateY(11%) rotate(5deg)"],
        [0.56, "translateY(4%)"],
        [0.7, "translateY(13%) rotate(6deg)"],
        [0.8, "translateY(4%)"],
        [1, "none"],
      ),
    },
  },
  wake: {
    ms: 1500,
    parts: {
      ...covered,
      ".eye-dot": [
        { transform: "translate(0px, 8px)" },
        { offset: 0.35, transform: "translate(0px, 6px)", easing: "ease-out" },
        { offset: 0.6, transform: "translate(0px, -5px)" },
        {},
      ],
      ".eye-lid": [
        { transform: "rotate(-94deg)" },
        { offset: 0.35, transform: "rotate(-94deg)", easing: "cubic-bezier(.3, 1.4, .5, 1)" },
        { offset: 0.7, transform: "none" },
        {},
      ],
      ".eye-lid path": [{ d: SHUT }, { offset: 0.3, d: SHUT, easing: "ease-out" }, { offset: 0.5, d: HALF }, {}],
      [face]: moves(
        "transform",
        [0, "translateY(6%) scale(1.04, .94)"],
        [0.35, "translateY(6%) scale(1.04, .94)"],
        [0.6, "translateY(-8%) scale(.97, 1.09)"],
        [0.8, "translateY(2%) scale(1.02, .98)"],
        [1, "none"],
      ),
    },
  },
  intent: {
    ms: 2400,
    parts: {
      ...covered,
      ".eye-pupil": hold({ r: "19px" }),
      ".eye-lid": hold({ transform: "rotate(-90deg)" }),
      ".eye-lid path": hold({ d: HALF }),
      [face]: hold({ transform: "scale(1.07)" }),
    },
  },
  party: {
    ms: 1900,
    easing: "ease-in-out",
    parts: {
      ".eye-dot": [
        { offset: 0.08, transform: "none" },
        { offset: 0.92, transform: "none" },
      ],
      ".eye-pupil": hold({ r: "28px" }, 0.2, 0.8),
      ".eye-lid": [{ transform: "rotate(0)" }, { transform: "rotate(720deg)" }],
      [face]: moves(
        "transform",
        [0, "none"],
        [0.1, "translateY(12%) scale(1.14, .82)"],
        [0.26, "translateY(-22%) scale(.96, 1.1)"],
        [0.44, "translateY(8%) scale(1.12, .86)"],
        [0.62, "translateY(-22%) scale(.96, 1.1)"],
        [0.8, "translateY(6%) scale(1.08, .92)"],
        [1, "none"],
      ),
    },
  },
  almost: {
    ms: 1800,
    parts: {
      ".eye-pupil": hold({ r: "28px" }),
      ".eye-dot": hold({ transform: "translate(5px, 0px)" }),
      [face]: moves(
        "transform",
        [0, "none"],
        ...[0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((offset, i): [number, string] => [
          offset,
          i % 2 ? "translateY(3%) scale(1.04, .96)" : "translateY(-9%) scale(.98, 1.05)",
        ]),
        [1, "none"],
      ),
    },
  },
  curious: act(2900, "lens", {
    dot: [
      [0.15, "translate(-6px, -6px) scale(.8)"],
      [0.4, "translate(-10px, -8px) scale(1.06)"],
      [0.62, "translate(-2px, -5px) scale(1.06)"],
      [0.85, "translate(-6px, -6px) scale(.8)"],
    ],
    whole: [
      [0.15, "translate(0%, 0%) rotate(0deg)"],
      [0.36, "translate(-8%, 6%) rotate(-16deg)"],
      [0.58, "translate(10%, 4%) rotate(12deg)"],
      [0.76, "translate(2%, -4%) rotate(0deg)"],
    ],
  }),
  startle: act(1300, "mark", {
    dot: [
      [0.3, "translate(0px, 32px) scale(.52)"],
      [0.7, "translate(0px, 32px) scale(.52)"],
    ],
    whole: [
      [0.26, "translateY(-16%) scale(1.12)"],
      [0.4, "translateY(4%) scale(1.04, .96)"],
      [0.52, "translateY(0%) scale(1)"],
      [0.7, "translateY(0%) scale(1)"],
    ],
  }),
  refuse: {
    ms: 460,
    parts: {
      [face]: moves(
        "transform",
        [0, "none"],
        [0.2, "translateX(-7%) rotate(-5deg)"],
        [0.45, "translateX(6%) rotate(4deg)"],
        [0.7, "translateX(-3%) rotate(-2deg)"],
        [1, "none"],
      ),
    },
  },
  glare: {
    ms: 1700,
    parts: {
      ...covered,
      ".eye-pupil": hold({ r: "20px" }),
      ".eye-dot": hold({ transform: "translate(0px, 5px)" }),
      ".eye-lid": hold({ transform: "rotate(-76deg)" }, 0.12),
      ".eye-lid path": hold({ d: HALF }, 0.12),
      [face]: moves(
        "transform",
        [0, "none"],
        [0.12, "scale(1.08)"],
        [0.3, "translateX(-3%) scale(1.08)"],
        [0.36, "translateX(3%) scale(1.08)"],
        [0.42, "translateX(-3%) scale(1.08)"],
        [0.48, "scale(1.08)"],
        [0.76, "scale(1.08)"],
        [1, "none"],
      ),
    },
  },
  dizzy: {
    ms: 1900,
    parts: {
      ".eye-dot": Array.from({ length: 17 }, (_, i) => ({
        offset: i / 16,
        transform: `translate(${(Math.sin((i * Math.PI) / 4) * 12 * (1 - i / 16)).toFixed(1)}px, ${(-Math.cos((i * Math.PI) / 4) * 12 * (1 - i / 16)).toFixed(1)}px)`,
      })),
      [face]: moves(
        "transform",
        [0, "none"],
        [0.2, "rotate(12deg)"],
        [0.45, "rotate(-10deg)"],
        [0.7, "rotate(6deg)"],
        [1, "none"],
      ),
    },
  },
  worry: act(3000, "battery", {
    dot: [
      [0.15, "translate(-10px, 0px) scale(.76)"],
      [0.34, "translate(-18px, 0px) scale(.6)"],
      [0.5, "translate(-22px, 0px) scale(.46)"],
      [0.6, "translate(-22px, 0px) scale(.52)"],
      [0.7, "translate(-24px, 0px) scale(.3)"],
      [0.85, "translate(-24px, 0px) scale(.36)"],
    ],
    whole: [
      [0.5, "rotate(0deg)"],
      [0.56, "rotate(-5deg)"],
      [0.62, "rotate(5deg)"],
      [0.68, "rotate(-4deg)"],
      [0.76, "rotate(0deg)"],
    ],
  }),
  offline: act(3000, "wave", {
    dot: [
      [0.15, "translate(0px, 30px) scale(.5)"],
      [0.5, "translate(0px, 30px) scale(.5)"],
      [0.6, "translate(-6px, 30px) scale(.5)"],
      [0.7, "translate(6px, 30px) scale(.5)"],
      [0.8, "translate(0px, 30px) scale(.5)"],
    ],
    tool: [
      [0.3, "scale(1)"],
      [0.42, "scale(.9)"],
      [0.5, "scale(1)"],
      [0.62, "scale(.86)"],
      [0.8, "scale(.92)"],
    ],
    extra: "smallWave",
    seen: [
      [0.14, 0],
      [0.22, 1],
      [0.36, 1],
      [0.42, 0.15],
      [0.48, 1],
      [0.54, 0.1],
      [0.84, 0.1],
    ],
  }),
  nod: {
    ms: 1500,
    parts: {
      ...covered,
      ".eye-lid": hold({ transform: BELOW }, 0.14, 0.82),
      ".eye-lid path": hold({ d: HALF }, 0.14, 0.82),
      ".eye-dot": path([
        [0.14, "translateY(-7px)"],
        [0.26, "translateY(4px)"],
        [0.4, "translateY(-9px)"],
        [0.54, "translateY(4px)"],
        [0.68, "translateY(-6px)"],
        [0.82, "translateY(-5px)"],
      ]),
      [face]: path([
        [0.12, "translateY(-8%)"],
        [0.26, "translateY(15%) scale(1.03, .94)"],
        [0.4, "translateY(-8%)"],
        [0.54, "translateY(13%) scale(1.03, .95)"],
        [0.68, "translateY(-3%)"],
        [0.82, "translateY(0%)"],
      ]),
    },
  },
  soso: {
    ms: 2100,
    parts: {
      ...covered,
      ".eye-lid": hold({ transform: "rotate(-90deg)" }, 0.14, 0.84),
      ".eye-lid path": hold({ d: HALF }, 0.14, 0.84),
      ".eye-dot": path([
        [0.16, "translate(-11px, 6px)"],
        [0.38, "translate(-11px, 6px)"],
        [0.5, "translate(11px, 6px)"],
        [0.72, "translate(11px, 6px)"],
        [0.84, "translate(0px, 6px)"],
      ]),
      [face]: path([
        [0.18, "rotate(-17deg)"],
        [0.36, "rotate(-14deg)"],
        [0.52, "rotate(17deg)"],
        [0.7, "rotate(14deg)"],
        [0.86, "rotate(0deg)"],
      ]),
    },
  },
  no: {
    ms: 1700,
    parts: {
      ...covered,
      ".eye-lid": hold({ transform: "rotate(-106deg)" }, 0.12, 0.82),
      ".eye-lid path": hold({ d: HALF }, 0.12, 0.82),
      ".eye-dot": path([
        [0.14, "translate(-8px, 8px)"],
        [0.28, "translate(8px, 8px)"],
        [0.42, "translate(-8px, 8px)"],
        [0.56, "translate(8px, 8px)"],
        [0.7, "translate(-4px, 9px)"],
        [0.82, "translate(0px, 9px)"],
      ]),
      [face]: path([
        [0.14, "translateX(-13%) rotate(-7deg)"],
        [0.28, "translateX(13%) rotate(7deg)"],
        [0.42, "translateX(-12%) rotate(-6deg)"],
        [0.56, "translateX(11%) rotate(5deg)"],
        [0.7, "translateX(-5%) rotate(-2deg)"],
        [0.82, "translateX(0%) rotate(0deg)"],
      ]),
    },
  },
  trophy: {
    stay: true,
    ...act(2500, "cup", {
      around: "50px 90px",
      dot: [
        [0.17, "translate(0px, -30px) scale(.72)"],
        [0.83, "translate(0px, -30px) scale(.72)"],
      ],
      whole: [
        [0.17, "translateY(4%) rotate(0deg)"],
        [0.32, "translateY(-15%) rotate(-7deg)"],
        [0.46, "translateY(-12%) rotate(7deg)"],
        [0.58, "translateY(-14%) rotate(-3deg)"],
        [0.74, "translateY(0%) rotate(0deg)"],
      ],
      extra: "sparks",
      seen: [
        [0.26, 0],
        [0.34, 1],
        [0.46, 0.3],
        [0.56, 1],
        [0.76, 0],
      ],
    }),
  },
  settings: {
    stay: true,
    ...act(2200, "gear", {
      dot: [
        [0.19, "scale(.7)"],
        [0.81, "scale(.7)"],
      ],
      tool: [
        [0.19, "rotate(0deg)"],
        [0.32, "rotate(98deg)"],
        [0.38, "rotate(90deg)"],
        [0.52, "rotate(188deg)"],
        [0.58, "rotate(180deg)"],
        [0.8, "rotate(360deg)"],
        [0.99, "rotate(360deg)"],
      ],
    }),
  },
  search: {
    stay: true,
    ...act(1700, "lens", {
      dot: [
        [0.25, "translate(-6px, -6px) scale(.8)"],
        [0.75, "translate(-6px, -6px) scale(.8)"],
      ],
      whole: [
        [0.25, "translate(0%, 0%)"],
        [0.42, "translate(9%, -5%) rotate(-10deg)"],
        [0.58, "translate(-5%, 4%) rotate(6deg)"],
        [0.74, "translate(0%, 0%) rotate(0deg)"],
      ],
    }),
  },
  field: { stay: true, ...act(1100, "field", {}) },
  video: {
    stay: true,
    ...act(2000, "play", {
      dot: [
        [0.21, "translate(-8px, 0px) scale(.78)"],
        [0.79, "translate(-8px, 0px) scale(.78)"],
      ],
      whole: [
        [0.21, "scale(1)"],
        [0.3, "scale(.88)"],
        [0.42, "scale(1.1)"],
        [0.52, "scale(.94)"],
        [0.62, "scale(1.05)"],
        [0.74, "scale(1)"],
        [0.79, "scale(1)"],
      ],
    }),
  },
  picture: {
    stay: true,
    ...act(2200, "frame", {
      dot: [
        [0.19, "translate(8px, 4px) scale(.6)"],
        [0.6, "translate(14px, -7px) scale(.7)"],
        [0.81, "translate(14px, -7px) scale(.7)"],
      ],
      whole: [
        [0.3, "rotate(-6deg)"],
        [0.48, "rotate(4deg)"],
        [0.62, "rotate(-2deg)"],
        [0.74, "rotate(0deg)"],
        [0.81, "rotate(0deg)"],
      ],
    }),
  },
} satisfies Record<string, Mood>;
