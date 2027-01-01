// CSS: touch, mouse and small screens. Must stay last so it wins.
//
// Uses: ../../core/unit.ts, ../fit.ts
// Used by: ../style.ts

import { rem, txt, low, narrow, TINY } from "../../core/unit.ts";
import { fitCss } from "../fit.ts";

export const touchCss = `.aster-home .hand-keys:has(.is-focused) { animation: none; opacity: 1; }
.aster-home .hand-key.is-focused { background: var(--aster-ink); color: #0b0b0c; transform: scale(1.08); box-shadow: 0 0 0 2px var(--aster-accent); }
.aster-home .hand-keys { position: absolute; z-index: 8; right: max(${rem(4.2)}, var(--cut-r, 0px)); bottom: max(${rem(1.4)}, env(safe-area-inset-bottom, 0px)); display: flex; gap: ${rem(1)}; animation: aster-hand-rest .6s ease 4s forwards; }
@keyframes aster-hand-rest { to { opacity: .55; } }
.aster-home.is-covered .hand-keys { right: auto; bottom: auto; left: ${rem(11.5)}; top: ${rem(0.5)}; }
.aster-home.is-library .hand-keys { right: ${rem(4.5)}; bottom: ${rem(1)}; }
.aster-home.is-library .hand-key { position: relative; width: ${rem(12)}; height: max(${rem(3.8)}, 34px); }
@container aster (min-width: 84.01em) { .aster-home[data-hand].is-library .library { --aster-card: max(var(--aster-full) * .9, min(var(--aster-full), (100cqh - ${rem(10.2)} - var(--aster-gap) - max(${rem(3.8)}, 34px) - 9px) / 3.0525)); } }
.aster-home.is-library .hand-key::after { content: ""; position: absolute; inset: calc((max(${rem(3.8)}, 34px) - max(${rem(3.8)}, var(--aster-tap))) / 2) 0; }
.aster-home[data-hand].is-library .lib-name { min-height: calc(${rem(4)} + max(${rem(3.8)}, 34px)); padding-bottom: ${rem(1)}; padding-right: calc(${rem(4.5)} + max(${rem(12)}, var(--aster-tap)) + ${rem(2.4)}); }
.aster-home.is-downloads:has(.dl-next) .hand-keys { bottom: ${rem(15.2)}; }
${low(TINY)} { .aster-home.is-downloads:has(.dl-next) .hand-keys { bottom: ${rem(9.6)}; } }
${narrow(84)} { .aster-home:is(.is-library, .is-covered) .hand-keys { top: auto; right: auto; left: 50%; bottom: ${rem(1.4)}; transform: translateX(-50%); } .aster-home[data-hand].is-library .lib-name { min-height: 0; padding-right: ${rem(2.5)}; } [data-hand].is-library :is(.corner-place:first-child, .corner-place.is-here) { display: none; } [data-hand].is-library .library, [data-hand].is-covered .pad { bottom: calc(var(--aster-tap) + var(--aster-r) * 2.4); } }
@container aster (max-width: 84em) and (max-height: ${TINY}em) { [data-hand].is-library .library { --aster-lone: 1; } }
.aster-home .hand-key { display: grid; place-items: center; min-width: max(${rem(9)}, var(--aster-tap)); height: max(${rem(4.6)}, var(--aster-tap)); padding: 0 ${rem(2)}; border-radius: 99px; background: linear-gradient(165deg, rgb(var(--aster-panel) / .9), rgb(var(--aster-base) / .94)); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .16), 0 8px 24px rgb(0 0 0 / .4); color: var(--aster-ink); font-size: ${txt(1.6)}; cursor: pointer; }
.aster-home .hand-key:is(:hover, :active) { background: var(--aster-ink); color: #0b0b0c; }
.aster-home .lib-key.is-turn { cursor: pointer; }
.aster-home .corner-quick { display: none; }
.aster-home[data-hand] .corner-quick { display: flex; }
.aster-home[data-hand] .corner-places { gap: 0; top: calc(100% - var(--aster-r) * .6); right: calc((max(var(--aster-tap), var(--aster-r) * 3.8) - var(--aster-r) * 2.1) / -2); }
.aster-home[data-hand] .corner-place { width: max(var(--aster-tap), ${rem(3.8)}); height: var(--aster-tap); align-items: center; justify-content: center; }
.aster-home[data-hand] .corner-place::before { inset: ${rem(0.2)}; }
.aster-home[data-hand] :is(.corner-net, .corner-battery, .lib-key, .lib-sort, .btn, .eye-button, .lib-tab)::after { content: ""; position: absolute; left: 50%; top: 50%; width: max(100%, var(--aster-tap)); height: max(100%, var(--aster-tap)); transform: translate(-50%, -50%); }
.aster-home[data-hand] :is(.lib-key, .lib-sort, .btn) { position: relative; }
.aster-home[data-hand].is-library .eye-button::after { width: calc(var(--aster-tap) / .75); height: calc(var(--aster-tap) / .75); }
.aster-home[data-hand]:is(.is-page, .is-settings, .is-covered) .eye-button::after { width: calc(var(--aster-tap) / .65); height: calc(var(--aster-tap) / .65); }
.aster-home[data-hand] .corner { gap: max(${rem(1.5)}, 14px); }
.aster-home[data-hand] :is(.option, .set-row, .side-item) { min-height: var(--aster-tap); }
${fitCss}`;
