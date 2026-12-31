// Connected controller pictures with their battery rings.
//
// Uses: ../../animation/eye/signals.ts, ../../input/pads.ts, ../../steam/status.ts, ../../theme/shapes.ts
// Used by: ../Corner.tsx, ../../home/Now.tsx

import { findModuleExport } from "@decky/ui";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { kick } from "../../animation/eye/signals";
import { chargeColour, flight, PAD_AT, type Pad } from "../../input/pads";
import { PAD } from "../../theme/shapes";
import { type Battery } from "../../steam/status";

let steamPad: ComponentType<{ controllerType: number; controllerStyle?: number }> | null | undefined;

export function PadPicture({ type, style }: Pad) {
  if (steamPad === undefined) {
    try {
      steamPad =
        findModuleExport(
          (one: any) =>
            typeof one === "function" &&
            /controllerType/.test(one.toString()) &&
            /8bitdo_ultimate/.test(one.toString()),
        ) ?? null;
    } catch {
      steamPad = null;
    }
  }
  const Picture = steamPad;
  if (Picture) return <Picture controllerType={type} controllerStyle={style} />;
  return (
    <svg viewBox="0 0 40 40">
      <path
        fill="currentColor"
        fillRule="evenodd"
        stroke="currentColor"
        strokeLinejoin="round"
        d={`M${PAD.map((point) => point.join(" ")).join("L")}ZM13 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM27 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6Z`}
      />
    </svg>
  );
}

export const PadRing = ({ percent, charging }: Battery) => (
  <svg className="pad-charge" viewBox="0 0 36 36" aria-hidden="true">
    <circle cx="18" cy="18" r="16.5" opacity=".22" />
    <circle
      className="pad-ring"
      cx="18"
      cy="18"
      r="16.5"
      pathLength="100"
      style={{ strokeDasharray: `${percent} 100` }}
    />
    {charging && <path className="corner-bolt" d="M19.2 30.5l-4 4.5h2.7l-.9 3.3 4-4.5h-2.7z" />}
  </svg>
);

export function Pads({ pads, active }: { pads: Pad[]; active: number }) {
  const [lead, setLead] = useState(() => pads[pads.length - 1]?.id);
  const [way, setWay] = useState<"" | " is-coming" | " is-landed">("");
  const picture = useRef<HTMLSpanElement>(null),
    bar = useRef<HTMLElement>(null),
    known = useRef(pads.map(({ id }) => id));
  useEffect(() => {
    const used = pads.find(({ index }) => index === active);
    if (used) setLead(used.id);
  }, [active]);
  useEffect(() => {
    const fresh = pads.find(({ id }) => !known.current.includes(id));
    known.current = pads.map(({ id }) => id);
    if (!fresh) return;
    setLead(fresh.id);
    setWay(" is-coming");
    kick((eye) => {
      const pad = picture.current,
        wall = bar.current;
      if (!eye || !pad || !wall) return setWay("");
      const to = pad.getBoundingClientRect(),
        size = (eye.width * PAD_AT.size) / 100;
      const from = {
        x: eye.x + (eye.width * PAD_AT.x) / 100 - size / 2,
        y: eye.y + (eye.height * PAD_AT.y) / 100 - to.height / 2,
        width: size,
      };
      const { frames, ms, hit } = flight(from, to, wall.getBoundingClientRect().left - to.right);
      const shake = (much: number) =>
        [0, 1, -0.6, 0.35, -0.15, 0].map((part) => ({
          transform: `translateX(${part * much}px) rotate(${part * much}deg)`,
        }));
      const late = { delay: ms * hit, duration: 480, easing: "ease-out" };
      wall.animate(shake(to.width * 0.16), late);
      wall.nextElementSibling?.animate(shake(to.width * 0.07), { ...late, delay: late.delay + 30 });
      pad.animate(frames, { duration: ms }).finished.then(
        () => setWay(" is-landed"),
        () => setWay(""),
      );
    });
  }, [pads]);
  const now = pads.find(({ id }) => id === lead) ?? pads[pads.length - 1] ?? null,
    last = useRef(now);
  const pad = now ?? last.current;
  last.current = pad;
  const level = pad?.percent ?? null;
  const state = `${now ? "" : " is-away"}${way}`;
  return (
    <>
      <span className={`corner-pad${state}`} aria-hidden={!now}>
        {pads.length > 1 && <span className="corner-count">×{pads.length}</span>}
        <span
          className="pad-round"
          style={level === null ? undefined : { color: chargeColour(level) }}
          {...(level !== null && { role: "img", "aria-label": `${level}%` })}
        >
          {level !== null && <PadRing percent={level} charging={pad!.charging} />}
          <span ref={picture} className="corner-picture">
            {pad && <PadPicture {...pad} />}
          </span>
        </span>
      </span>
      <i ref={bar} className={`corner-bar${now ? "" : " is-away"}`} />
    </>
  );
}
