// Guided check and its report.
//
// Uses: ../lab.ts, ../labStage.tsx, ../labWords.ts, ../pad3d.ts, ../padPlans.ts, ./Analog.tsx, ./Buttons.tsx,
//   ./Overview.tsx, ./shared.tsx, ../../core/words.ts, ../../input/buttons.ts, ../../pages/settings/Companion.tsx
// Used by: ../ControllerLab.tsx

import { useRef, type ReactNode } from "react";
import { signOf } from "../../input/buttons";
import {
  buttonsVerdict,
  circleVerdict,
  driftVerdict,
  hasMotion,
  judged,
  STEPS,
  triggerVerdict,
  type Ended,
  type Step,
  type Verdict,
} from "../lab";
import { useChanges, useEvery, type Hub } from "../labStage";
import { l, type LabWord } from "../labWords";
import type { Quat } from "../pad3d";
import { FaceArt } from "../../pages/settings/Companion";
import type { PadKind } from "../padPlans";
import { type Word } from "../../core/words";
import { wantedOf, sgn, percent, Badge } from "./shared";
import { Keys } from "./Buttons";
import { Ways } from "./Overview";
import { Plot } from "./Analog";

export interface Finding {
  name: string;
  verdict: Verdict;
  detail: string;
}

export interface Report {
  of: string;
  early: boolean;
  findings: Finding[];
}

export interface Run {
  step: number;
  since: number;
  ended: Ended;
  asked: boolean;
  said: Partial<Record<Step | "sure", boolean>>;
  pose: Quat;
  pressed: boolean;
}

const SAY: Record<Step, [LabWord, LabWord, Word]> = {
  rest: ["dRest", "dRestNote", "sleepy"],
  left: ["dLeft", "dTurn", "curious"],
  right: ["dRight", "dTurn", "curious"],
  buttons: ["dButtons", "dButtonsNote", "focused"],
  ways: ["dWays", "dWaysNote", "curious"],
  triggers: ["dTriggers", "dTriggersNote", "focused"],
  feelLeft: ["dFeel", "dFeelNote", "surprised"],
  feelRight: ["dFeel", "dFeelNote", "surprised"],
  motion: ["dMotion", "dMotionNote", "confused"],
};

export function findings(
  hub: Hub,
  { ended, said }: Run,
  kind: PadKind,
  how: "pad" | "steam" | null,
  off: boolean,
  gone: boolean,
): Finding[] {
  const { sticks, triggers, buttons } = hub,
    wanted = wantedOf(kind),
    missing = wanted.filter((key) => !buttons.seen.has(key)),
    side = ["Left", "Right"] as const;
  const felt = (step: "feelLeft" | "feelRight"): Finding => ({
    name: l(step === "feelLeft" ? "leftMotor" : "rightMotor"),
    verdict:
      !how && !gone ? "unsupported" : judged(ended, step, () => (said[step] ? "passed" : off ? "warning" : "failed")),
    detail:
      ended[step] !== "done"
        ? ""
        : !said[step] && off
          ? l("steamOff")
          : how
            ? l(how === "pad" ? "viaPad" : "viaSteam")
            : "",
  });
  return [
    ...sticks.map((one, i): Finding => ({
      name: l(`rest${side[i]}`),
      verdict: judged(ended, "rest", () => (one.drift ? driftVerdict(one) : "warning")),
      detail: ended.rest !== "done" ? "" : one.drift ? `X ${sgn(one.drift.x)}  Y ${sgn(-one.drift.y)}` : l("noSteady"),
    })),
    ...sticks.map((one, i): Finding => {
      const { error, seen } = one.circle,
        step = i ? "right" : "left";
      return {
        name: l(`circle${side[i]}`),
        verdict: judged(ended, step, () => circleVerdict(one)),
        detail: !ended[step]
          ? ""
          : `${l("edge")} ${percent(seen)}${error !== null && seen >= 0.9 ? ` · ${l("circle")} ${percent(error)}` : ""}`,
      };
    }),
    {
      name: l("buttons"),
      verdict: judged(ended, "buttons", () => buttonsVerdict(buttons, wanted, said.sure)),
      detail: !ended.buttons
        ? ""
        : missing.length && missing.length < 6 && said.sure
          ? missing.map((key) => signOf(kind, key)).join(" ")
          : `${wanted.length - missing.length}/${wanted.length}`,
    },
    {
      name: l("dpad"),
      verdict: judged(ended, "ways", () => (buttons.ways.size === 8 ? "passed" : "warning")),
      detail: ended.ways ? `${buttons.ways.size}/8` : "",
    },
    ...triggers.map((one, i): Finding => ({
      name: signOf(kind, i ? "r2" : "l2"),
      verdict: judged(ended, "triggers", () => triggerVerdict(one)),
      detail: ended.triggers ? `${l("most")} ${percent(one.max)}` : "",
    })),
    felt("feelLeft"),
    felt("feelRight"),
    {
      name: l("motion"),
      verdict:
        !ended.motion && !gone && !hasMotion(hub.reading) ? "unsupported" : judged(ended, "motion", () => "passed"),
      detail: "",
    },
    { name: l("adaptive"), verdict: "unsupported", detail: l("needsBackend") },
  ];
}

const KINDS: Verdict[] = ["passed", "warning", "failed", "skipped", "untested", "unsupported"];

const ROUND = 2 * Math.PI * 44;

function Ring({ shares, children }: { shares: { size: number; tone: string; now?: boolean }[]; children: ReactNode }) {
  const all = shares.reduce((sum, { size }) => sum + size, 0) || 1,
    gap = shares.length > 1 ? 2.4 : 0;
  let from = 0;
  return (
    <div className="lab-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {shares.map(({ size, tone, now }, i) => {
          const long = (size / all) * ROUND,
            at = from;
          from += long;
          return (
            <circle
              key={i}
              cx="50"
              cy="50"
              r="44"
              className={`is-${tone}${now ? " is-now" : ""}`}
              strokeDasharray={`${Math.max(0.5, long - gap)} ${ROUND}`}
              strokeDashoffset={-at}
            />
          );
        })}
      </svg>
      <div>{children}</div>
    </div>
  );
}

export function Diagnostics({
  hub,
  kind,
  run,
  report,
  dead,
}: {
  hub: Hub;
  kind: PadKind;
  run: Run | null;
  report: Report | null;
  dead: number;
}) {
  useChanges(hub);
  const bar = useRef<HTMLElement>(null),
    step = run && STEPS[run.step];
  const names = {
    a: signOf(kind, "a"),
    b: signOf(kind, "b"),
    side: l(step === "feelRight" ? "rightMotor" : "leftMotor").toLowerCase(),
  };
  const share = () => {
    if (!run) return 0;
    const [one, two] = hub.sticks,
      [p, q] = hub.triggers,
      all = wantedOf(kind);
    return {
      rest: (performance.now() - run.since) / 3000,
      left: Math.abs(one.turns) / 3,
      right: Math.abs(two.turns) / 3,
      buttons: all.filter((key) => hub.buttons.seen.has(key)).length / all.length,
      ways: hub.buttons.ways.size / 8,
      triggers: (p.max + q.max + +p.released + +q.released) / 4,
      feelLeft: 0,
      feelRight: 0,
      motion: 0,
    }[STEPS[run.step]];
  };
  useEvery(60, () => {
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, share())})`;
  });
  if (!run && report) {
    const count = (one: Verdict) => report.findings.filter(({ verdict }) => verdict === one).length;
    return (
      <>
        <div className="lab-sum at-left">
          <Ring shares={KINDS.map((tone) => ({ tone, size: count(tone) })).filter(({ size }) => size)}>
            <b>
              {count("passed")}/{report.findings.length}
            </b>
            <small>{l("passedOf")}</small>
          </Ring>
          <ul>
            {KINDS.map((one) => (
              <li key={one} className={`is-${one}`}>
                <b>{count(one)}</b>
                {l(one)}
              </li>
            ))}
          </ul>
        </div>
        <div className="lab-card at-right">
          <h3>
            {l("report")}
            <small>{report.of}</small>
          </h3>
          {report.early && <p className="lab-dim">{l("early")}</p>}
          <div className="lab-report">
            {report.findings.map(({ name, verdict, detail }) => (
              <div key={name} className="lab-line">
                <span>
                  {name}
                  <small>{detail}</small>
                </span>
                <Badge of={verdict} />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }
  const [title, note, face] = step ? SAY[step] : (["hello", "helloNote", "happy"] as const),
    asked = step === "buttons" && run!.asked;
  return (
    <div className="lab-card lab-guide at-right">
      <Ring
        shares={STEPS.map((one, i) => ({
          size: 1,
          tone: run?.ended[one] === "done" ? "passed" : run?.ended[one] === "skipped" ? "skipped" : "todo",
          now: run?.step === i,
        }))}
      >
        <FaceArt name={asked ? "confused" : face} />
      </Ring>
      <p className="lab-step">{step ? l("step", { n: run!.step + 1, m: STEPS.length }) : l("diagnostics")}</p>
      <h2>{l(asked ? "dSure" : title, names)}</h2>
      <p className="lab-dim">{l(asked ? "dSureNote" : note, names)}</p>
      {step === "buttons" && (
        <Keys hub={hub} kind={kind} only={wantedOf(kind).filter((key) => !hub.buttons.seen.has(key))} />
      )}
      {step === "ways" && <Ways hub={hub} />}
      {(step === "left" || step === "right") && <Plot hub={hub} side={step === "left" ? 0 : 1} dead={dead} />}
      {step && (
        <div className="lab-progress">
          <i ref={bar} />
        </div>
      )}
    </div>
  );
}
