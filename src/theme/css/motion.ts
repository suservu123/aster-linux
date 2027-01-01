// CSS: reduced motion and very small screens.
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem } from "../../core/unit.ts";

export const motionCss = `/* Nothing pops in: whatever arrives on screen fades and grows into its place. :where keeps any motion of its own. */
.aster-home :where(.btn-round, .btn-tip, .friends-here > span, .load-bar, .load-percent, .load-note, .lib-get, .lib-count, .hero-live, .hero-resume, .search-hint, .wifi-note, .wifi-lock, .aster-now-row, .corner-bolt, .corner-count, .trophies-count, .dl-note, .dl-line, .dl-next, .dl-tick, .dl-logo, .set-value, .set-dot, .set-here, .pad-line, .pad-small) { animation: aster-appear .34s ease-out backwards; }
.aster-launch :where(.launch-told, .launch-center) { animation: aster-appear .34s ease-out backwards; }
.aster-home :where(.load-percent, .load-note) { animation-delay: .3s; }
.aster-home .friends-here > span:nth-child(2) { animation-delay: .05s; } .aster-home .friends-here > span:nth-child(3) { animation-delay: .1s; } .aster-home .friends-here > span:nth-child(4) { animation-delay: .15s; } .aster-home .friends-here > span:nth-child(5) { animation-delay: .2s; }
.aster-home .btn { transition-property: background, color, box-shadow, transform, opacity; }
@keyframes aster-appear { from { opacity: 0; scale: .86; } }
@media (max-aspect-ratio: 3 / 2) { .aster-home .dl-column { width: ${rem(46)}; } }
@media (prefers-reduced-motion: reduce) {
  .aster-home *, .aster-home, .aster-launch *, .aster-launch { animation: none !important; transition: none !important; }
}
:is(.aster-home, .aster-launch).is-calm, :is(.aster-home, .aster-launch).is-calm :not(.film, .bg-layer, .hero-layer) { animation: none !important; transition-property: opacity, background, color, box-shadow !important; transition-duration: .12s !important; }
.aster-home.is-light * { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
.aster-home.is-light :is(.options, .lib-tabs, .search-bar) { background-color: rgb(24 24 28 / .96) !important; }
.aster-home.is-covered-up, .aster-home.is-covered-up * { animation-play-state: paused !important; }
.aster-home.is-visitor { position: fixed; inset: 0 auto auto 0; z-index: 7000; width: 0; height: 0; overflow: visible; background: none; pointer-events: none; }
.aster-home.is-visitor .eye-button { left: 14px; top: 3px; transform: scale(.52); }
.aster-home.is-visitor.is-waiting .eye-button > * { transform-origin: 50% 50%; animation: aster-turn 1.4s linear infinite; }
@keyframes aster-turn { to { rotate: 1turn; } }
.aster-home.is-covered :is(.hero-layer, .shelf, .page) { opacity: 0; }
`;
