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
`;
