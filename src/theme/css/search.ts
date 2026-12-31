// CSS: search bar and results.
// Class names used here are set in: ../../home/Home.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const searchCss = `.aster-home .search-bar { position: absolute; z-index: 3; left: ${rem(7.7)}; top: ${rem(2.33)}; width: ${rem(36.9)}; height: ${rem(3)}; display: grid; align-items: center; color: #1b2036; font-size: ${txt(1.45)}; font-weight: 600; letter-spacing: .01em; text-align: center; cursor: text; border-radius: ${round(1.5)}; box-shadow: 0 ${rem(0.5)} ${rem(2.4)} rgb(91 120 238 / .45); animation: aster-search-in .3s .3s ease-out backwards; }
.aster-home .search-bar::before { content: ""; position: absolute; inset: 0; border-radius: 0 ${rem(1.5)} ${rem(1.5)} 0; background: linear-gradient(180deg, transparent 40%, rgb(125 149 244 / .2)); mask-image: linear-gradient(90deg, transparent, #000 12%); pointer-events: none; }
@keyframes aster-search-in { from { opacity: 0; } }
.aster-home .eye-sign { fill: none; stroke: #fff; stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transform-origin: 50px 50px; }
.aster-home.is-hit .eye-tick { animation: aster-tick 1.5s ease-out; }
.aster-home.is-hit .eye-mark > .eye-dot { animation: aster-hop .62s ease-out; }
.aster-home.is-hit .eye-mark > .eye-dot:not(.eye-pupil) { animation: aster-hop .62s ease-out, aster-glint 1.5s ease; }
.aster-home.is-miss .eye { --aster-iris: #f2455f !important; }
.aster-home.is-miss .eye :is(.iris, .iris-light, .iris-dark), .aster-home.is-miss .eye::after { transition-duration: .22s; }
.aster-home.is-miss .eye-cross { opacity: 1; stroke-dashoffset: 0; transition: stroke-dashoffset .3s ease-out, opacity .1s; }
.aster-home.is-miss .eye-mark > .eye-dot:not(.eye-pupil) { opacity: 0; }
.aster-home.is-miss .search-bar { color: #b3203a; }
.aster-home.is-miss .search-bar > b { background: #e23a55; }
.aster-home .search-bar, .aster-home .search-bar > b { transition: color .25s ease, background-color .25s ease; }
.aster-home.miss-0 :is(.eye, .search-bar) { animation: aster-no-0 .42s ease-in-out; }
.aster-home.miss-1 :is(.eye, .search-bar) { animation: aster-no-1 .42s ease-in-out; }
${[0, 1].map((i) => `@keyframes aster-no-${i} { 20% { translate: ${rem(-0.55)} 0; } 45% { translate: ${rem(0.45)} 0; } 70% { translate: ${rem(-0.25)} 0; } }`).join("\n")}
@keyframes aster-hop { 25% { translate: 0 -11px; scale: .96 1.05; } 50% { translate: 0 0; scale: 1.08 .93; } 72% { translate: 0 -4px; scale: 1; } }
@keyframes aster-glint { 12%, 78% { opacity: 0; } }
@keyframes aster-tick { 0% { opacity: 0; stroke-dashoffset: 1; translate: 0 -8px; } 14% { opacity: 1; stroke-dashoffset: 1; translate: 0 -10px; } 34% { translate: 0 0; } 40%, 78% { opacity: 1; stroke-dashoffset: 0; } 100% { opacity: 0; stroke-dashoffset: 0; } }
.aster-home .search-bar > * { grid-area: 1 / 1; min-width: 0; padding: 0 ${rem(4)}; white-space: nowrap; overflow: hidden; }
.aster-home .search-bar :is(div, label) { margin: 0 !important; width: 100%; box-sizing: border-box; background: none; border: 0; box-shadow: none; }
.aster-home .search-bar input { width: 100% !important; min-height: 0 !important; height: ${rem(3)} !important; line-height: ${rem(3)} !important; text-align: center !important; margin: 0 !important; padding: 0 !important; border: 0 !important; outline: 0; background: none !important; box-shadow: none !important; color: inherit !important; font: inherit !important; caret-color: #3d5bd9; }
.aster-home .search-bar .search-hint { opacity: .42; pointer-events: none; }
.aster-home .search-bar > b { justify-self: end; min-width: ${rem(2)}; margin-right: ${rem(0.5)}; padding: 0 ${rem(0.6)}; line-height: ${rem(2)}; border-radius: ${round(1)}; background: #4a67e0; color: #fff; font-size: ${txt(1.1)}; font-variant-numeric: tabular-nums; box-sizing: border-box; pointer-events: none; }
`;
