// The crab and the pupil's tea party, shown on Downloads while plugged in.
//
// Uses: ../NapCrab.tsx, ./BuildCrew.tsx
// Used by: ../../pages/DownloadPage.tsx

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CrabFigure } from "../NapCrab";
import { usePluggedIn } from "./BuildCrew.tsx";

/** Once the download is no longer running they clink cups, pack up and leave, then the scene is gone.
 * While it runs: the crab strolls in, the pupil hops down from its corner, and they have tea and watch. */
// Which download they have already walked in for. Outlives the page, so coming back finds them seated.
let seatedFor: number | undefined;
/** Far enough into the scene for everyone to have arrived and the table to be laid. */
const SEATED = 7500;

/** Leaving the page mid-party: a copy, held in the same pose, fades out over the page that follows. */
function fadeAway(party: HTMLElement) {
  const doc = party.ownerDocument,
    times = party.getAnimations({ subtree: true }).map((one) => one.currentTime),
    ghost = party.cloneNode(true) as HTMLElement;
  setTimeout(() => {
    const home = doc.querySelector(".aster-home");
    if (!home) return;
    home.append(ghost);
    ghost.getAnimations({ subtree: true }).forEach((one, i) => (one.currentTime = times[i] ?? SEATED));
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).onfinish = () =>
      ghost.remove();
  });
}

export function TeaParty({ id, on, beside }: { id?: number; on: boolean; beside: boolean }) {
  const plugged = usePluggedIn(),
    [here, setHere] = useState(on),
    // The queue empties as the download ends: the goodbye must stay where the party was.
    place = useRef(beside),
    party = useRef<HTMLDivElement>(null),
    shown = plugged && here;
  if (on) place.current = beside;
  useLayoutEffect(() => {
    const el = party.current;
    if (!el) return;
    if (seatedFor !== undefined && seatedFor === id) {
      el.getAnimations({ subtree: true }).forEach((one) => (one.currentTime = SEATED));
      el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
    }
    seatedFor = id;
    return () => {
      if (!el.classList.contains("is-over")) fadeAway(el);
    };
  }, [shown]);
  // A goodbye means they have left: the next start walks in again.
  useEffect(() => {
    if (!on && here) seatedFor = undefined;
  }, [on]);
  useEffect(() => {
    if (on) return setHere(true);
    const timer = setTimeout(() => setHere(false), 4600);
    return () => clearTimeout(timer);
  }, [on]);
  if (!shown) return null;
  return (
    <div ref={party} className={`tea-party${place.current ? " is-beside" : ""}${on ? "" : " is-over"}`} aria-hidden>
      <svg viewBox="0 0 240 110">
        <ellipse className="tea-mat" cx="122" cy="99" rx="108" ry="10" />
        <g className="tea-crab">
          <g className="tea-hop">
            <svg x="22" y="50" width="86" height="48">
              <CrabFigure />
            </svg>
            <path className="tea-pocket" d="M54 80h22v7q-11 7-22 0z" />
          </g>
        </g>
        <g className="tea-eye">
          <circle className="tea-ball" cx="192" cy="82" r="16" />
          <circle cx="187" cy="76" r="4" fill="#fff" opacity=".9" />
        </g>
        <g className="tea-set tea-table">
          <path d="M100 82h56v5h-56zM106 87h4v12h-4zM146 87h4v12h-4z" fill="#b9834a" />
        </g>
        {[104, 141].map((x, i) => (
          <g key={x} className={`tea-set tea-cup cup-${i}`}>
            <path d={`M${x} 73h11v5q0 4-5.5 4t-5.5-4z`} fill="#f4f4f1" />
            <path className="tea-steam" d={`M${x + 3} 70q-3-4 0-8t0-8`} />
            <path className="tea-steam late" d={`M${x + 8} 70q3-4 0-8t0-8`} />
          </g>
        ))}
        <g className="tea-set tea-pot">
          <path d="M121 72q7-7 14 0v10h-14zM135 75l6-4 1 3-7 5zM125 67h6v3h-6z" fill="#7fb7d9" />
        </g>
        <g className="tea-set tea-cake">
          <path d="M117 82l8-7v7z" fill="#ffd9a0" />
          <circle cx="124" cy="74" r="2" fill="#e5484d" />
        </g>
      </svg>
    </div>
  );
}
