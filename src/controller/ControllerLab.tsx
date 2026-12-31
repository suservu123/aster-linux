// Controller test page: frame, tabs and input handling.
//
// Uses: ../animation/eye/signals.ts, ./PadStage.tsx, ./lab.ts, ./labStage.tsx, ./labWords.ts, ./pad3d.ts,
//   ./tabs/Advanced.tsx, ./tabs/Analog.tsx, ./tabs/Buttons.tsx, ./tabs/Diagnostics.tsx, ./tabs/Motion.tsx,
//   ./tabs/Overview.tsx, ./tabs/Triggers.tsx, ./tabs/Vibration.tsx, ./tabs/shared.tsx, ../core/i18n.ts,
//   ../core/unit.ts, ../input/buttons.ts, ../input/hand.tsx, ../input/padFeed.ts, ../input/rumble.ts,
//   ../pages/settings/Controller.tsx, ../theme/useFit.ts, ../video/sounds.ts
// Used by: ../pages/AuroraPage.tsx

import { Focusable, GamepadButton, type GamepadEvent } from "@decky/ui";
import { useEffect, useReducer, useRef, useState } from "react";
import { watchHeld } from "../input/buttons";
import { padFeed } from "../input/padFeed";
import { feel, refuse } from "../animation/eye/signals";
import { ButtonLog, hasMotion, HEARS, readingOf, STEPS, STILL, triggerVerdict, type Step } from "./lab";
import { Axes, Hub, Marks, Stage, useEvery, Waves } from "./labStage";
import { Advanced } from "./tabs/Advanced";
import { Analog } from "./tabs/Analog";
import { Buttons } from "./tabs/Buttons";
import { Diagnostics, findings, type Report, type Run } from "./tabs/Diagnostics";
import { Motion } from "./tabs/Motion";
import { Overview } from "./tabs/Overview";
import { Triggers } from "./tabs/Triggers";
import { Vibration } from "./tabs/Vibration";
import { wantedOf, type Tool } from "./tabs/shared";
import { l } from "./labWords";
import { inverse, multiply, type View } from "./pad3d";
import { padInUse, padNames } from "../pages/settings/Controller";
import { useSigns } from "../input/hand";
import { kindOf } from "./PadStage";
import { LONGEST, motorsOf } from "../input/rumble";
import { sound as play } from "../video/sounds";
import { t } from "../core/i18n";
import { THIN } from "../core/unit";
import { keepInSight, slide } from "../theme/useFit";

const steam = globalThis as any;
const WIDE = ["overview", "buttons", "analog", "triggers", "motion", "vibration", "advanced", "diagnostics"] as const;
type Tab = (typeof WIDE)[number] | "right";
const SPLIT: readonly Tab[] = WIDE.flatMap((one): Tab[] => (one === "analog" ? ["analog", "right"] : [one]));
const HOLD_MS = 1200,
  QUIT_MS = 3000;

const VIEWS: Record<Exclude<Tab, "right">, View> = {
  overview: { x: -0.49, y: 0.04, size: 0.84, pitch: 0.42, yaw: 0.1 },
  buttons: { x: 0, y: 0.17, size: 0.8, pitch: 0.34, yaw: 0 },
  analog: { x: 0, y: 0.12, size: 0.33, pitch: 0.5, yaw: 0, floor: 0.6 },
  triggers: { x: 0, y: 0.36, size: 0.66, pitch: 1.02, yaw: 0, floor: 0 },
  motion: { x: 0, y: 0.04, size: 0.74, pitch: 0.42, yaw: 0 },
  vibration: { x: 0, y: 0.07, size: 0.86, pitch: 0.3, yaw: 0 },
  advanced: { x: 0.69, y: 0.62, size: 0.34, pitch: 0.42, yaw: -0.3, floor: 0 },
  diagnostics: { x: -0.49, y: 0.04, size: 0.84, pitch: 0.42, yaw: 0 },
};
const GUIDED: Partial<Record<Step, Partial<View>>> = {
  left: { yaw: 0.34 },
  right: { yaw: -0.34 },
  triggers: { pitch: 1.02, y: -0.04 },
  ways: { yaw: 0.3 },
  feelLeft: { pitch: 0.3 },
  feelRight: { pitch: 0.3 },
};
const REPORT: View = { x: -0.62, y: 0.6, size: 0.36, pitch: 0.42, yaw: 0.1, floor: 0 };

const COLOURS: [string, number, number, number][] = [
  ["#38e8ff", 187, 0.78, 1],
  ["#ff4d6a", 350, 0.7, 1],
  ["#63e6af", 155, 0.57, 0.9],
  ["#ffcf12", 48, 0.93, 1],
  ["#a06bff", 261, 0.58, 1],
];
interface Act {
  id: string;
  label: string;
  run: () => void;
  main?: boolean;
  off?: boolean;
}

export function Lab({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null),
    [hub] = useState(() => new Hub()),
    [chosen, setTab] = useState<Tab>("overview"),
    [thin, setThin] = useState(false),
    [zone, setZone] = useState<"tabs" | "acts">("tabs"),
    [at, setAt] = useState(0),
    [focused, setFocused] = useState(true);
  const TABS: readonly Tab[] = thin ? SPLIT : WIDE,
    tab = !thin && chosen === "right" ? "analog" : chosen,
    sheet = tab === "right" ? "analog" : tab;
  useEffect(() => {
    const el = root.current!,
      page = el.ownerDocument.defaultView as any,
      home = el.closest<HTMLElement>(".aster-home")!;
    const watch = new page.ResizeObserver(() =>
      setThin(home.clientWidth <= THIN * parseFloat(page.getComputedStyle(home).fontSize)),
    );
    watch.observe(home);
    return () => watch.disconnect();
  }, []);
  const [running, setRunning] = useState(false),
    [picked, setPicked] = useState<number | null>(null),
    [lock, setLock] = useState<number | null>(null),
    [resting, setResting] = useState(false),
    [report, setReport] = useState<Report | null>(null),
    [run, setRun] = useState<Run | null>(null);
  const [strength, setStrength] = useState(60),
    [seconds, setSeconds] = useState(1),
    [buzz, setBuzz] = useState<[number, number] | null>(null),
    [colour, setColour] = useState(-1),
    [, again] = useReducer((n: number) => n + 1, 0);
  const all: any[] = steam.ControllerStore?.GetControllers?.() ?? [],
    raw =
      lock !== null
        ? all.find((one) => one.nControllerIndex === lock)
        : (all.find((one) => one.nControllerIndex === picked) ?? padInUse()),
    index = raw?.nControllerIndex,
    last = useRef(raw);
  if (raw) last.current = raw;
  const kind = kindOf((raw ?? last.current)?.eControllerType),
    win = () => root.current!.ownerDocument.defaultView!,
    motors = useRef<ReturnType<typeof motorsOf>>(null),
    buzzing = useRef<ReturnType<typeof setTimeout>>(undefined),
    hold = useRef(0),
    ring = useRef<HTMLElement>(null);
  useEvery(1000, again);

  const before = useRef(index);
  useEffect(() => {
    if (index === undefined || index === before.current) return;
    if (before.current !== undefined) hub.swap();
    before.current = index;
  }, [index]);

  useEffect(() => {
    let frame = 0;
    const page = win(),
      stop = watchHeld((held, state) => {
        if (index !== undefined && held.index >= 0 && held.index !== index) return;
        hub.take(state ? readingOf(state) : { ...STILL, ...held }, !!state);
        frame ||= page.requestAnimationFrame(() => {
          frame = 0;
          hub.frames.forEach((one) => one());
        });
      }, padFeed());
    return () => {
      stop();
      page.cancelAnimationFrame(frame);
      hub.reading = STILL;
    };
  }, [index]);

  const quiet = () => {
    clearTimeout(buzzing.current);
    motors.current?.stop();
    setBuzz(null);
  };
  useEffect(() => {
    motors.current = motorsOf(win(), index, raw?.eControllerType);
    again();
    return quiet;
  }, [index, tab]);
  const shake = (left: number, right: number) => {
    motors.current ??= motorsOf(win(), index, raw?.eControllerType);
    if (!motors.current) return refuse();
    quiet();
    const force = strength / 100;
    motors.current.run(left * force, right * force, seconds);
    setBuzz([left, right]);
    buzzing.current = setTimeout(() => setBuzz(null), seconds * 1000);
  };
  const input = steam.SteamClient?.Input,
    lit =
      (kind === "dualsense" || kind === "dualshock") &&
      input?.PreviewControllerLEDColor &&
      Number.isFinite(raw?.nLEDColorR);
  const own = useRef<[number, number, number] | null>(null);
  const paint = (next: number) => {
    if (next >= 0) {
      if (!own.current) {
        const [r, g, b] = [raw.nLEDColorR, raw.nLEDColorG, raw.nLEDColorB].map((v: number) => v / 255),
          top = Math.max(r, g, b),
          d = top - Math.min(r, g, b);
        own.current = [
          d ? ((top === r ? (g - b) / d : top === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360 : 0,
          raw.flLEDSaturation ?? (top ? d / top : 0),
          raw.flLEDBrightness ?? top,
        ];
      }
      input.PreviewControllerLEDColor(...(COLOURS[next].slice(1) as [number, number, number]));
    } else if (own.current) {
      input.PreviewControllerLEDColor(...own.current);
      own.current = null;
    }
    setColour(next);
  };
  useEffect(
    () => () => {
      if (own.current) steam.SteamClient?.Input?.PreviewControllerLEDColor?.(...own.current);
    },
    [index],
  );

  const begin = () => {
    hub.clear(true);
    hub.hearAll();
    hub.recording = true;
    setLock(index ?? null);
    setRunning(true);
    play("into");
    feel("intent");
  };
  const end = (left = false) => {
    if (left) hub.buttons.drop("b");
    hub.recording = false;
    hub.hush = hub.reading.keys.size ? performance.now() : 0;
    hold.current = 0;
    setLock(null);
    setRunning(false);
    setResting(false);
    quiet();
    play("hide");
  };
  const measure = () => {
    hub.sticks.forEach(({ rest }) => (rest.length = 0));
    hub.hears = [];
    hub.recording = true;
    setLock(index ?? null);
    setRunning(true);
    setResting(true);
    play("into");
  };
  const off = raw?.eRumblePreference === 2,
    how = motors.current?.how ?? null;
  const finish = (done: Run) => {
    const found = findings(hub, done, kind, how, off, !raw);
    setReport({
      of: last.current?.strName || padNames()[kind],
      early: found.some(({ verdict }) => verdict === "untested"),
      findings: found,
    });
    setRun(null);
    end();
    feel(found.some(({ verdict }) => verdict === "failed") ? "sulk" : "cheer");
  };
  const next = (now: Run, how: "done" | "skipped" = "done") => {
    const ended = { ...now.ended, [STEPS[now.step]]: how };
    let step = now.step + 1;
    while (
      ((STEPS[step] === "feelLeft" || STEPS[step] === "feelRight") && !motors.current) ||
      (STEPS[step] === "motion" && !hasMotion(hub.reading))
    )
      step++;
    quiet();
    if (step >= STEPS.length) return finish({ ...now, ended });
    play(how === "done" ? "ok" : "hide");
    hub.hears = HEARS[STEPS[step]];
    pulled.current = 0;
    if (STEPS[step] === "buttons") hub.buttons = new ButtonLog(hub.reading.keys);
    setRun({ ...now, ended, step, since: performance.now(), asked: false, pose: hub.pose, pressed: true });
    if (STEPS[step] === "feelLeft") shake(1, 0);
    if (STEPS[step] === "feelRight") shake(0, 1);
  };
  const diagnose = () => {
    setTab("diagnostics");
    setReport(null);
    hub.clear();
    begin();
    hub.hears = HEARS.rest;
    setRun({ step: 0, since: performance.now(), ended: {}, asked: false, said: {}, pose: hub.pose, pressed: true });
  };

  const beat = useRef(() => {});
  beat.current = () => {
    const now = performance.now(),
      { keys, left, right } = hub.reading,
      b = keys.has("b"),
      a = keys.has("a");
    if (!raw) return run ? finish(run) : end();
    const held = b && hold.current ? now - hold.current : 0,
      short = !b && hold.current > 0 && now - hold.current < 500;
    ring.current?.style.setProperty("--hold", String(Math.min(1, held / HOLD_MS)));
    if (b && !hold.current) hold.current = now;
    if (!b) hold.current = 0;
    const loose = resting || (run && STEPS[run.step] === "rest");
    if (loose && Math.hypot(...left) < 0.45 && Math.hypot(...right) < 0.45) {
      hub.sticks[0].still(left);
      hub.sticks[1].still(right);
    }
    if (!run) {
      if (held > HOLD_MS || (resting && hub.sticks[0].drift && now - restedAt.current > 3000)) {
        end(held > HOLD_MS);
        hub.tell();
      }
      return;
    }
    if (held > QUIT_MS) return finish(run);
    if (held > HOLD_MS && !skipped.current) {
      skipped.current = true;
      return next(run, "skipped");
    }
    if (!b) skipped.current = false;
    const step = STEPS[run.step],
      since = now - run.since,
      fresh = a && !run.pressed,
      [one, two] = hub.sticks,
      [p, q] = hub.triggers;
    if (run.pressed && !a) return setRun({ ...run, pressed: false });
    if (step === "rest" && since > (one.drift && two.drift ? 3000 : 9000)) return next(run);
    if (step === "triggers") {
      if (hub.reading.l2 > 0.05 || hub.reading.r2 > 0.05) pulled.current = now;
      if (p.max > 0.05 && q.max > 0.05 && now - pulled.current > 4000) return next(run);
    }
    if (
      (step === "left" && Math.abs(one.turns) >= 3) ||
      (step === "right" && Math.abs(two.turns) >= 3) ||
      (step === "ways" && hub.buttons.ways.size === 8) ||
      (step === "triggers" && triggerVerdict(p) === "passed" && triggerVerdict(q) === "passed")
    )
      return next(run);
    if (step === "buttons") {
      if (wantedOf(kind).every((key) => hub.buttons.seen.has(key))) return next(run);
      if (run.asked)
        return fresh ? next({ ...run, said: { ...run.said, sure: true } }) : short ? next(run, "skipped") : undefined;
      const latest = hub.buttons.history[0]?.at ?? run.since;
      if (now - Math.max(latest, run.since) > 10000) return setRun({ ...run, asked: true, pressed: true });
    }
    if ((step === "feelLeft" || step === "feelRight") && since > 500 && (fresh || short))
      return next({ ...run, said: { ...run.said, [step]: fresh } });
    if (step === "motion") {
      const [turn] = multiply(inverse(run.pose), hub.pose);
      if (2 * Math.acos(Math.min(1, Math.abs(turn))) > 0.6) return next(run);
    }
  };
  const pulled = useRef(0),
    skipped = useRef(false),
    restedAt = useRef(0);
  useEffect(() => {
    if (resting) restedAt.current = performance.now();
  }, [resting]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => beat.current(), 40);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    const doc = root.current!.ownerDocument,
      hide = () => {
        if (doc.visibilityState === "hidden") {
          quiet();
          if (hub.recording) end();
          setRun(null);
        }
      };
    doc.addEventListener("visibilitychange", hide);
    return () => {
      doc.removeEventListener("visibilitychange", hide);
      hub.recording = false;
    };
  }, []);

  const start: Act = { id: "start", label: l("start"), run: begin, main: true, off: !raw },
    reset: Act = { id: "reset", label: l("again"), run: () => hub.clear() };
  const ACTS: Record<Exclude<Tab, "right">, Act[]> = {
    overview: [
      { id: "full", label: l("full"), run: diagnose, main: true, off: !raw },
      ...(all.length > 1
        ? [
            {
              id: "next",
              label: l("nextPad"),
              run: () =>
                setPicked(
                  all[(all.findIndex((one) => one.nControllerIndex === index) + 1) % all.length].nControllerIndex,
                ),
            },
          ]
        : []),
    ],
    buttons: [start, reset],
    analog: [start, { id: "rest", label: l("measureRest"), run: measure, off: !raw }, reset],
    triggers: [start, reset],
    motion: [
      {
        id: "level",
        label: l("level"),
        run: () => {
          hub.level = hub.pose;
          hub.tell();
        },
        main: true,
        off: !hasMotion(hub.reading),
      },
    ],
    vibration: how
      ? [
          { id: "l", label: l("leftMotor"), run: () => shake(1, 0) },
          { id: "r", label: l("rightMotor"), run: () => shake(0, 1) },
          { id: "both", label: l("both"), run: () => shake(1, 1) },
          {
            id: "force",
            label: `${l("strength")} ${strength}%`,
            run: () => setStrength(strength >= 100 ? 20 : strength + 20),
          },
          {
            id: "long",
            label: `${l("seconds")} ${seconds}s`,
            run: () => setSeconds(seconds >= LONGEST ? 1 : seconds + 1),
          },
          { id: "stop", label: l("stop"), run: quiet, main: true },
        ]
      : [],
    advanced: lit
      ? [
          { id: "colour", label: l("colour"), run: () => paint((colour + 1) % COLOURS.length), main: true },
          { id: "own", label: l("ownColour"), run: () => paint(-1), off: colour < 0 },
        ]
      : [],
    diagnostics: [{ id: "full", label: l(report ? "full" : "start"), run: diagnose, main: true, off: !raw }],
  };
  useEffect(() => keepInSight(root.current), [sheet, zone, at, focused]);
  const acts = running ? [] : ACTS[sheet],
    here = Math.min(at, Math.max(0, acts.length - 1));
  const turnTo = (to: number) => {
    if (to < 0 || to >= TABS.length) {
      play("edge");
      refuse();
      return;
    }
    play("tab", to > TABS.indexOf(tab) ? 1 : -1, 0);
    setTab(TABS[to]);
    setAt(0);
  };
  const press = (one?: Act) => {
    if (!one || one.off) {
      play("edge");
      return refuse();
    }
    if (one.id !== "l" && one.id !== "r" && one.id !== "both") play("ok");
    one.run();
  };

  const guard = (event: GamepadEvent, act: () => void) => {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (!hub.recording && !(hub.hush && performance.now() - hub.hush < 1500)) act();
    return true;
  };
  const steer = (event: GamepadEvent) =>
    guard(event, () => {
      const key = event.detail.button,
        step = key === GamepadButton.DIR_LEFT ? -1 : key === GamepadButton.DIR_RIGHT ? 1 : 0;
      const down = key === GamepadButton.DIR_DOWN ? 1 : key === GamepadButton.DIR_UP ? -1 : 0;
      if (down && (down > 0 ? zone === "tabs" : true) && slide(root.current!.querySelector(".lab-side"), down))
        return play("move", 0, down);
      if (key === GamepadButton.DIR_DOWN && zone === "tabs" && acts.length) {
        play("move", 0, 1);
        return setZone("acts");
      }
      if (key === GamepadButton.DIR_UP && zone === "acts") {
        play("move", 0, -1);
        return setZone("tabs");
      }
      if (!step) {
        play("edge");
        return refuse();
      }
      if (zone === "tabs" || !acts.length) return turnTo(TABS.indexOf(tab) + step);
      if (!acts[here + step]) {
        play("edge");
        return refuse();
      }
      play("move", step, 0);
      setAt(here + step);
    });
  const other = (event: GamepadEvent) => {
    const key = event.detail.button;
    if (
      key === GamepadButton.DIR_UP ||
      key === GamepadButton.DIR_DOWN ||
      key === GamepadButton.DIR_LEFT ||
      key === GamepadButton.DIR_RIGHT ||
      key === GamepadButton.OK ||
      key === GamepadButton.CANCEL
    )
      return;
    guard(event, () => {
      if (key === GamepadButton.BUMPER_LEFT) turnTo(TABS.indexOf(tab) - 1);
      if (key === GamepadButton.BUMPER_RIGHT) turnTo(TABS.indexOf(tab) + 1);
    });
  };
  const turnBy = (by: number) => {
    const to = TABS.indexOf(tab) + by;
    if (!running && TABS[to]) {
      turnTo(to);
      setZone("tabs");
    }
  };
  const choose = () =>
    active ? press(acts[here]) : acts.length ? (play("move", 0, 1), setZone("acts")) : (play("edge"), refuse());
  const back = () => {
    if (buzz) quiet();
    play(active ? "hide" : "out");
    if (active) setZone("tabs");
    else onClose();
  };
  const nothing = (event: GamepadEvent) => guard(event, () => {});
  const step = run ? STEPS[run.step] : null,
    view: View =
      tab === "diagnostics" && report && !run
        ? REPORT
        : step
          ? { ...VIEWS.diagnostics, ...GUIDED[step] }
          : VIEWS[sheet];
  const sign = useSigns();
  const tool: Tool = { hub, kind, raw },
    [a, b] = [sign("a"), sign("b")],
    active = zone === "acts" && acts.length > 0;
  return (
    <Focusable
      className={`lab is-${sheet}${tab === "right" ? " is-right" : ""}${running ? " is-running" : ""}`}
      aria-label={l("title")}
      noFocusRing
      preferredFocus
      {...{ autoFocus: true, focusable: true }}
      onGamepadFocus={() => setFocused(true)}
      onGamepadBlur={() => setFocused(false)}
      onGamepadDirection={steer}
      onButtonDown={other}
      onOKButton={(event) => guard(event, choose)}
      onCancelButton={(event) => guard(event, back)}
      onSecondaryButton={nothing}
      onOptionsButton={nothing}
      onMenuButton={nothing}
    >
      <div className="lab-in" ref={root}>
        <nav className="lab-tabs" role="tablist">
          {sign("l1") && <kbd onClick={() => turnBy(-1)}>{sign("l1")}</kbd>}
          {TABS.map((one) => (
            <span
              key={one}
              role="tab"
              aria-selected={one === tab}
              className={`${one === tab ? "is-here" : ""}${focused && !active && !running && one === tab ? " is-focused" : ""}`}
              onClick={() => {
                if (!running) {
                  turnTo(TABS.indexOf(one));
                  setZone("tabs");
                }
              }}
            >
              {l(one === "right" ? "rightStick" : thin && one === "analog" ? "leftStick" : one)}
            </span>
          ))}
          {sign("r1") && <kbd onClick={() => turnBy(1)}>{sign("r1")}</kbd>}
        </nav>
        <Stage
          hub={hub}
          kind={kind}
          index={index}
          view={view}
          turns={tab === "motion" || tab === "overview" || step === "motion"}
          away={!raw}
        >
          {tab === "buttons" || step === "buttons" || step === "ways" ? (
            <Marks hub={hub} wanted={wantedOf(kind)} />
          ) : tab === "motion" && hasMotion(hub.reading) ? (
            <Axes hub={hub} />
          ) : null}
          {buzz?.map((on, i) => on > 0 && <Waves key={i} hub={hub} side={i ? 1 : -1} force={strength / 100} />)}
        </Stage>
        <section className="lab-side" key={sheet}>
          {tab === "overview" ? (
            <Overview {...tool} />
          ) : tab === "buttons" ? (
            <Buttons {...tool} />
          ) : sheet === "analog" ? (
            <Analog {...tool} />
          ) : tab === "triggers" ? (
            <Triggers {...tool} />
          ) : tab === "motion" ? (
            <Motion {...tool} />
          ) : tab === "vibration" ? (
            <Vibration how={how} buzz={buzz} strength={strength} />
          ) : tab === "advanced" ? (
            <Advanced
              {...tool}
              light={lit ? (COLOURS[colour]?.[0] ?? null) : undefined}
              touch={hub.whole && ["dualsense", "dualshock", "deck"].includes(kind)}
            />
          ) : (
            <Diagnostics
              hub={hub}
              kind={kind}
              run={run}
              report={report}
              dead={raw?.nLStickDeadzone > 0 && raw.nLStickDeadzone < 32767 ? raw.nLStickDeadzone / 32767 : 0}
            />
          )}
        </section>
        <footer className="lab-foot">
          {running ? (
            <>
              <span className="lab-hold">
                <i ref={ring} />
                {resting ? l("letGo") : l(run ? "skip" : "stopped", { b })}
              </span>
              <div role="button" className="lab-act is-main" onClick={() => (run ? finish(run) : end())}>
                {l("stop")}
              </div>
            </>
          ) : (
            acts.map((one, i) => (
              <div
                key={one.id}
                role="button"
                aria-disabled={one.off}
                className={`lab-act${one.main ? " is-main" : ""}${one.off ? " is-off" : ""}${focused && active && i === here ? " is-focused" : ""}`}
                onClick={() => {
                  setZone("acts");
                  setAt(i);
                  press(one);
                }}
              >
                {one.label}
              </div>
            ))
          )}
        </footer>
        {running && <p className="lab-holds">{l("holds")}</p>}
        {!running && (
          <div className="set-keys">
            <span role="button" onClick={choose}>
              {a && <i>{a}</i>}
              {t("select")}
            </span>
            <span role="button" onClick={back}>
              {b && <i>{b}</i>}
              {t("back")}
            </span>
          </div>
        )}
      </div>
    </Focusable>
  );
}
