// CSS: library grid.
// Class names used here are set in: ../../library/Library.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const libraryCss = `.aster-home .lib-card .cover-placeholder { align-items: flex-start; padding: ${rem(0.8)} ${rem(0.8)} ${rem(3.1)}; }
.aster-home .lib-card .cover-frame:has(.cover-placeholder) .lib-get { inset: auto auto ${rem(0.6)} ${rem(0.6)}; margin: 0; width: ${rem(2.1)}; height: ${rem(2.1)}; }
.aster-home .lib-card .cover-frame:has(.cover-placeholder) .lib-get svg { width: ${rem(1.4)}; height: ${rem(1.4)}; }
.aster-home .hero-eyebrow { display: flex; width: max-content; gap: ${rem(2.4)}; transform-origin: 0 50%; white-space: nowrap; }
.aster-home .hero-eyebrow b { font-weight: inherit; }
.aster-home .hero-eyebrow.is-signs { gap: ${rem(1.4)}; }
.aster-home .hero-eyebrow.is-signs b { display: none; }
.aster-home .hero-eyebrow span { display: flex; align-items: center; gap: ${rem(0.9)}; }
.aster-home .hero-eyebrow svg { width: ${rem(2.6)}; height: ${rem(2.6)}; color: var(--aster-ink); }

.aster-home :is(.btn, .options) {
  -webkit-backdrop-filter: blur(${rem(1.4)}) saturate(1.7) brightness(1.08); backdrop-filter: blur(${rem(1.4)}) saturate(1.7) brightness(1.08);
  background: linear-gradient(180deg, rgb(255 255 255 / .16), rgb(255 255 255 / .05) 45%, rgb(255 255 255 / .09)), rgb(24 24 28 / .42);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), inset 0 0 0 1px rgb(255 255 255 / .1), inset 0 ${rem(-0.6)} ${rem(1)} ${rem(-0.6)} rgb(255 255 255 / .16), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .32);
}
.aster-home .btn.is-focused:not(.btn-load) { background: var(--aster-ink); }
.aster-home .btn.btn-round, .aster-home .btn.btn-round.is-focused:not(.btn-load) { -webkit-backdrop-filter: none; backdrop-filter: none; background: none; box-shadow: none; }
.aster-home .btn-round::before { content: ""; position: absolute; z-index: -1; inset: ${rem(-0.6)}; background: radial-gradient(closest-side, rgb(125 149 244 / .7), rgb(125 149 244 / .22) 55%, transparent); opacity: 0; scale: .6; transition: opacity var(--aster-t-focus) ease, scale var(--aster-t-focus) var(--aster-rail); }
.aster-home .btn-round.is-focused { color: var(--aster-accent); }
.aster-home .btn-round.is-focused::before { opacity: 1; scale: 1; }
.aster-home .btn-round svg { width: ${rem(2.2)}; height: ${rem(2.2)}; filter: drop-shadow(0 0 ${rem(0.4)} rgb(0 0 0 / .6)); transition: transform .4s cubic-bezier(.3, 1.6, .5, 1); }
.aster-home .btn-round.is-focused svg { transform: scale(1.3); }
.aster-home .btn:is(.btn-play, .btn-load) {
  --aster-main: #17864a; --aster-main-lit: #1a9150; margin-right: ${rem(1.6)}; color: #fff;
  -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--aster-main);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .32);
}
.aster-home .btn:is(.is-fetch, .btn-load) { --aster-main: #4459cf; --aster-main-lit: #4d64e0; }
.aster-home .btn.btn-load { background: #1b2350; }
.aster-home .btn.btn-load.is-held { background: #2a2b31; }
.aster-home .btn.btn-play.is-focused:not(.btn-load) { background: var(--aster-main-lit); }
.aster-home .btn:is(.btn-play, .btn-load).is-focused { color: #fff; box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 0 0 ${rem(0.22)} #fff, 0 0 ${rem(1.8)} var(--aster-main-lit); }

.aster-home.is-library .hero-layer, .aster-home.is-library .shelf { opacity: 0 !important; pointer-events: none; }
.aster-home .bg::after { content: ""; position: absolute; inset: 0; background: rgb(var(--aster-base) / .8); opacity: 0; transition: opacity .4s ease; }
.aster-home.is-library .bg::after { opacity: 1; }
.aster-home .library {
  --aster-gap: ${rem(1.4)}; --aster-full: calc((100cqw - var(--aster-side, ${rem(9)}) - var(--aster-gap) * (var(--aster-columns, 8) - 1)) / var(--aster-columns, 8));
  --aster-card: var(--aster-full); --aster-column: calc(var(--aster-full) + var(--aster-gap)); --aster-row: calc(var(--aster-card) * 1.5 + var(--aster-gap));
  position: absolute; inset: 0; overflow: hidden;
}
.aster-home .lib-strip { position: absolute; inset: 0; animation: aster-rise-far var(--aster-t-page) var(--aster-rail) both; }
.aster-home .lib-grid { position: absolute; inset: ${rem(9.2)} 0 0 ${rem(4.5)}; transition: transform var(--aster-t-cover) var(--aster-rail); will-change: transform; }
.aster-home .lib-rows { position: absolute; inset: 0; transition: transform .42s var(--aster-rail); will-change: transform; }
.aster-home .lib-card { position: absolute; width: var(--aster-card); transition: transform .3s var(--aster-rail); }
.aster-home .lib-card.is-focused { z-index: 1; transform: scale(1.07); }
.aster-home .lib-card .cover-frame { border-radius: ${round(1.1)}; }
.aster-home .lib-get { position: absolute; inset: 0; margin: auto; width: ${rem(3.6)}; height: ${rem(3.6)}; display: grid; place-items: center; border-radius: 50%; background: rgb(var(--aster-base) / .72); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .3); }
.aster-home .lib-get svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .lib-from { position: absolute; right: ${rem(0.6)}; bottom: ${rem(0.6)}; display: grid; place-items: center; width: ${rem(2.1)}; height: ${rem(2.1)}; border-radius: 50%; background: rgb(var(--aster-base) / .72); }
.aster-home .lib-from svg { width: ${rem(1.4)}; height: ${rem(1.4)}; }
.aster-home .lib-head { position: absolute; left: 0; right: 0; top: 0; height: ${rem(8)}; padding: ${rem(1.6)} 0 0 ${rem(16)}; display: flex; align-items: flex-start; gap: ${rem(0.8)}; background: linear-gradient(180deg, rgb(var(--aster-base) / .94) 60%, transparent); animation: aster-drop .45s var(--aster-rail) both; }
.aster-home .lib-key { align-self: flex-start; margin-top: ${rem(1)}; padding: ${rem(0.2)} ${rem(0.6)}; border-radius: ${round(0.5)}; font-size: ${txt(0.9)}; font-weight: 700; color: var(--aster-ink-2); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .4); }
.aster-home .lib-tabs { position: relative; display: flex; gap: var(--aster-between); padding: ${rem(0.4)}; --aster-between: ${rem(1.1)}; }
.aster-home .lib-tab { position: relative; display: grid; place-items: center; width: ${rem(3.4)}; height: ${rem(3.4)}; border-radius: 50%; cursor: pointer; color: var(--aster-ink-2); transition: color .25s; }
.aster-home .lib-tab[aria-selected=true] { color: #fff; }
.aster-home .lib-tab svg { width: ${rem(1.95)}; height: ${rem(1.95)}; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
.aster-home .lib-tab[aria-selected=true] svg { transform: scale(1.3); }
.aster-home .is-active .lib-tab[aria-selected=true] svg { transform: scale(1.45); }
.aster-home .lib-blob { position: absolute; left: 0; width: ${rem(3.4)}; top: ${rem(0.4)}; height: ${rem(3.4)}; transition: transform .5s cubic-bezier(.3, 1.45, .5, 1); }
.aster-home .lib-blob::before { content: ""; position: absolute; inset: ${rem(-0.9)}; background: radial-gradient(closest-side, rgb(125 149 244 / .62), rgb(125 149 244 / .2) 55%, transparent); transition: scale .3s var(--aster-rail); }
.aster-home .is-active .lib-blob::before { scale: 1.3; }
.aster-home .is-active .lib-tab[aria-selected=true] { color: var(--aster-accent); }
.aster-home .lib-head .lib-key { padding: 0 ${rem(0.3)}; margin-top: ${rem(1.45)}; box-shadow: none; opacity: .6; }
`;
