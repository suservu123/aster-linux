// Settings row controls (switch, choice).
//
// Uses: ../core/words.ts
// Used by: ./AuroraPage.tsx, ./settings/Audio.tsx, ./settings/Companion.tsx, ./settings/Controller.tsx,
//   ./settings/System.tsx, ./settings/Trailers.tsx, ./settings/shared.tsx

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { w } from "../core/words";

interface Common {
  id: string;
  label: string;
  note?: string;
  off?: boolean;
}
export type Row = Common &
  (
    | { kind: "toggle"; on: boolean; set: (on: boolean) => void }
    | {
        kind: "slider";
        value: number;
        min: number;
        max: number;
        step: number;
        show: string;
        set: (value: number) => void;
      }
    | {
        kind: "choice";
        at: number;
        names: string[];
        dots?: string[];
        open?: boolean;
        set: (at: number) => void;
        press?: () => void;
      }
    | { kind: "press"; run: () => void; value?: ReactNode; main?: boolean }
  );

const limit = (value: number, { min, max, step }: { min: number; max: number; step: number }) =>
  Math.max(min, Math.min(max, +(min + Math.round((value - min) / step) * step).toFixed(3)));

export function turn(row: Row, step: number): boolean {
  if (row.off) return false;
  if (row.kind === "slider") {
    const to = limit(row.value + step * row.step, row);
    if (to === row.value) return false;
    row.set(to);
    return true;
  }
  if (row.kind === "choice") {
    if (row.at + step < 0 || row.at + step >= row.names.length) return false;
    row.set(row.at + step);
    return true;
  }
  return false;
}

export function press(row: Row) {
  if (row.off) return;
  if (row.kind === "toggle") row.set(!row.on);
  else if (row.kind === "press") row.run();
  else if (row.kind === "choice") row.press ? row.press() : row.set((row.at + 1) % row.names.length);
}

const ARROW = (flip: boolean, dim: boolean) => (
  <svg className={`set-arrow${dim ? " is-dim" : ""}`} viewBox="0 0 12 20" aria-hidden="true">
    <path d={flip ? "M9 3L3 10l6 7" : "M3 3l6 7-6 7"} />
  </svg>
);

function Slide({ row }: { row: Extract<Row, { kind: "slider" }> }) {
  const track = useRef<HTMLDivElement>(null),
    from = useRef<{ x: number; y: number; held: boolean } | null>(null);
  const slide = (event: { clientX: number }) => {
    if (row.off) return;
    const box = track.current!.getBoundingClientRect(),
      to = limit(row.min + ((event.clientX - box.x) / box.width) * (row.max - row.min), row);
    if (to !== row.value) row.set(to);
  };
  const drag = (event: PointerEvent) => {
    const start = from.current;
    if (!start || !event.buttons) return;
    const across = Math.abs(event.clientX - start.x);
    if (!start.held && (across < 6 || across <= Math.abs(event.clientY - start.y))) return;
    if (!start.held) {
      start.held = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    slide(event);
  };
  const part = (row.value - row.min) / (row.max - row.min);
  return (
    <>
      <div
        ref={track}
        className="set-track"
        onPointerDown={(event) => {
          from.current = { x: event.clientX, y: event.clientY, held: false };
        }}
        onPointerMove={drag}
        onPointerLeave={() => {
          from.current = null;
        }}
        onClick={slide}
      >
        <div className="set-fill" style={{ transform: `scaleX(${part})` }} />
        <i style={{ left: `${part * 100}%` }} />
      </div>
      <span className="set-value">{row.show}</span>
    </>
  );
}

export function RowView({ row, focused, onPick }: { row: Row; focused: boolean; onPick: () => void }) {
  const said =
    row.kind === "toggle"
      ? { role: "switch", "aria-checked": row.on }
      : row.kind === "slider"
        ? {
            role: "slider",
            "aria-valuenow": row.value,
            "aria-valuemin": row.min,
            "aria-valuemax": row.max,
            "aria-valuetext": row.show,
          }
        : { role: "button" };
  return (
    <div
      {...said}
      aria-label={row.label}
      aria-disabled={row.off || undefined}
      className={`set-row is-${row.kind}${focused ? " is-focused" : ""}${row.off ? " is-off" : ""}`}
      onClick={() => {
        onPick();
        if (row.kind === "toggle" || row.kind === "press") press(row);
      }}
    >
      <span className="set-label">{row.label}</span>
      {row.kind === "toggle" && (
        <>
          <span className="set-value">{w(row.on ? "on" : "off")}</span>
          <span className={`set-switch${row.on ? " is-on" : ""}`}>
            <i />
          </span>
        </>
      )}
      {row.kind === "slider" && <Slide row={row} />}
      {row.kind === "choice" && row.open && (
        <>
          <span className="set-value" key={row.at}>
            {row.names[row.at]}
          </span>
          <span className="set-swatches">
            {row.dots!.map((colour, i) => (
              <i
                key={i}
                role="button"
                aria-label={row.names[i]}
                className={i === row.at ? "is-chosen" : ""}
                style={{ "--dot": colour } as CSSProperties}
                onClick={() => !row.off && row.set(i)}
              />
            ))}
          </span>
        </>
      )}
      {row.kind === "choice" && !row.open && (
        <span className="set-choice">
          <b role="button" aria-label="-" onClick={() => turn(row, -1)}>
            {ARROW(true, row.at <= 0)}
          </b>
          <span key={row.at} className="set-name">
            {row.dots && <i className="set-dot" style={{ background: row.dots[row.at] }} />}
            {row.names[row.at]}
          </span>
          <b role="button" aria-label="+" onClick={() => turn(row, 1)}>
            {ARROW(false, row.at >= row.names.length - 1)}
          </b>
        </span>
      )}
      {row.kind === "press" && (
        <span className="set-value">
          {row.value}
          {ARROW(false, false)}
        </span>
      )}
    </div>
  );
}
