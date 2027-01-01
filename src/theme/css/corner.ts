// CSS: top right corner.
// Class names used here are set in: ../../components/Corner.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, txt } from "../../core/unit.ts";

export const cornerCss = `.aster-home .corner { position: absolute; z-index: 1; top: ${rem(2)}; right: ${rem(4.5)}; height: ${rem(5)}; display: flex; align-items: center; gap: ${rem(1.5)}; white-space: nowrap; color: var(--aster-ink); font-variant-numeric: tabular-nums; filter: drop-shadow(0 1px 4px rgb(0 0 0 / .55)); transition: opacity var(--aster-t-pop) ease, transform var(--aster-t-page) var(--aster-rail); }
.aster-home .corner::before { content: ""; position: absolute; z-index: -1; inset: ${rem(-3)} ${rem(-6)} ${rem(-5)} ${rem(-7)}; background: radial-gradient(50% 50% at 50% 50%, rgb(6 7 12 / .5), rgb(6 7 12 / .34) 45%, transparent); pointer-events: none; }
.aster-home.is-page .corner { transform: translateY(${rem(-0.95)}); }
.aster-home.is-library .corner { transform: translateY(${rem(-0.7)}); }
.aster-home .corner-places { position: absolute; top: calc(100% - var(--aster-r) * .1); right: 0; display: flex; gap: ${rem(1.7)}; transition: opacity var(--aster-t-focus) ease; }
.aster-home .corner-place { display: flex; opacity: .78; transition: opacity var(--aster-t-focus) ease, transform var(--aster-t-focus) var(--aster-rail); }
.aster-home .corner-place svg { width: ${rem(2.1)}; height: ${rem(2.1)}; }
.aster-home .here, .aster-home .here svg { display: block; flex: none; }
.aster-home .here svg { width: ${rem(3.8)}; height: ${rem(3.8)}; filter: drop-shadow(0 1px 4px rgb(0 0 0 / .45)); }
.aster-home .here-bar { position: absolute; z-index: 2; left: ${rem(12.6)}; top: ${rem(1.8)}; height: ${rem(6)}; display: flex; align-items: center; gap: ${rem(1.6)}; pointer-events: none; }
.aster-home .here-bar i { width: 1px; height: ${rem(3.8)}; background: rgb(244 244 241 / .42); }
.aster-home.is-library .here-bar { left: ${rem(10.4)}; top: ${rem(1.4)}; height: ${rem(4.6)}; gap: ${rem(1.2)}; } .aster-home.is-library .here-bar i { height: ${rem(2.8)}; } .aster-home.is-library .here svg { width: ${rem(2.8)}; height: ${rem(2.8)}; }
.aster-home .lib-add { color: var(--aster-ink-2); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .28); }
.aster-home .lib-add.is-focused { color: #0b0b0c; background: var(--aster-ink); }
.aster-home .corner-place.is-new { opacity: 1; }
.aster-home .corner-place.is-new::after { content: ""; position: absolute; z-index: -1; inset: ${rem(-1.4)}; border-radius: 50%; background: radial-gradient(closest-side, var(--aster-accent), transparent); opacity: .55; animation: aster-new 1.6s ease-in-out 4; }
@keyframes aster-new { 50% { opacity: .9; transform: scale(1.35); } }
.aster-home.is-calm .corner-place.is-new::after { animation: none; }
.aster-home .corner-place.is-focused { opacity: 1; transform: scale(1.15); }
.aster-home .corner-date { font-size: ${txt(1.05)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-2); }
.aster-home .corner-time { font-size: ${txt(1.9)}; font-weight: 420; letter-spacing: -.02em; }
.aster-home .corner-net { display: flex; }
/* A small crab comes to play with the update button: headers, a shove each way, a swing, a wave, and home. */
.aster-home .corner-place.is-new .update-crab { position: absolute; top: 100%; left: 50%; z-index: 5; width: 3.8em; margin-left: -1.9em; filter: drop-shadow(0 .15em .4em #000c); pointer-events: none; animation: aster-update-crab 10s ease-in-out 1.5s both; }
.aster-home .corner-place.is-new .update-crab svg { width: 100%; height: auto; overflow: visible; }
.aster-home .corner-place.is-new > svg { animation: aster-update-icon 10s ease-in-out 1.5s both; }
.aster-home .update-crab :is(.crab-body, .crab-leg, .crab-claw) { fill: #d97757; }
.aster-home .update-crab .crab-eyes { fill: #14100f; }
.aster-home .update-crab :is(.claw-0, .claw-1) { transform-box: fill-box; transform-origin: 50% 100%; animation: aster-update-claws 10s ease-in-out 1.5s both; }
@keyframes aster-update-crab { 0% { opacity: 0; transform: translate(-6em, .5em); } 6% { opacity: 1; } 16% { transform: translate(0, .5em); } 19% { transform: translate(0, .8em) scale(1.1, .85); } 23% { transform: translate(0, -.5em) scale(.92, 1.1); } 27%, 30% { transform: translate(0, .6em); } 34% { transform: translate(0, -.7em) scale(.92, 1.12); } 38% { transform: translate(0, .6em); } 44% { transform: translate(-1.4em, .2em) rotate(14deg); } 48% { transform: translate(-.5em, .2em) rotate(20deg); } 54% { transform: translate(1.4em, .2em) rotate(-14deg); } 58% { transform: translate(.5em, .2em) rotate(-20deg); } 64% { transform: translate(0, -.2em); } 68% { transform: translate(-.5em, .9em) rotate(16deg); } 72% { transform: translate(.5em, .9em) rotate(-16deg); } 76% { transform: translate(0, 1em); } 80%, 90% { opacity: 1; transform: translate(0, .5em); } 100% { opacity: 0; transform: translate(-6em, .5em); } }
@keyframes aster-update-icon { 0%, 22% { transform: none; } 27% { transform: translateY(-.9em) rotate(180deg); } 31%, 33% { transform: translateY(0) rotate(360deg); } 38% { transform: translateY(-1.4em) rotate(720deg); } 42% { transform: translateY(0) rotate(720deg); } 46% { transform: translateY(0) rotate(720deg); } 49% { transform: translate(.8em, 0) rotate(760deg); } 53% { transform: translate(.2em, 0) rotate(720deg); } 59% { transform: translate(-.8em, 0) rotate(680deg); } 64% { transform: rotate(720deg); } 68%, 74% { transform: translateY(.8em) rotate(720deg) scale(.85, 1.25); } 78% { transform: translateY(-.6em) rotate(720deg) scale(1.15, .85); } 82%, 100% { transform: rotate(720deg); } }
@keyframes aster-update-claws { 0%, 40% { transform: none; } 44%, 60% { transform: translateY(-46px); } 66%, 76% { transform: translateY(-70px) scale(1.15); } 80% { transform: none; } 83%, 87% { transform: translateY(-50px) rotate(-20deg); } 85%, 89% { transform: translateY(-50px) rotate(25deg); } 92%, 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .aster-home .corner-place.is-new .update-crab { display: none; } .aster-home .corner-place.is-new > svg { animation: none; } }
`;
