// CSS: viewer and page transitions.
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { round } from "../../core/unit.ts";

export const transitionsCss = `.aster-home .viewer { position: absolute; inset: 0; background: rgb(0 0 0 / .94); animation: aster-fade-in var(--aster-t-pop) ease both; }
.aster-home .viewer > * { animation: aster-grow var(--aster-t-pop) var(--aster-rail) both; }
.aster-home .presence { position: absolute; inset: 0; pointer-events: none; transition: opacity var(--aster-t-cover) ease, translate var(--aster-t-cover) ease; }
.aster-home .presence > * { pointer-events: auto; }
.aster-home .presence.is-gone { opacity: 0; translate: 0 1.6vh; }
.aster-home .bg .presence.is-gone { translate: none; }
.aster-home .presence.is-gone * { pointer-events: none; }
.aster-home .dive { position: absolute; z-index: 5; overflow: hidden; border-radius: ${round(1.1)}; pointer-events: none; will-change: transform, opacity; }
.aster-home .viewer > img { width: 100%; height: 100%; object-fit: contain; }

`;
