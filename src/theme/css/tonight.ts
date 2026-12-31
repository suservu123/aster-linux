// CSS: "tonight" screen.
// Class names used here are set in: ../../home/TonightReel.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const tonightCss = `.aster-home .tonight { position: absolute; inset: 0; background: rgb(var(--aster-base) / .9); text-align: center; }
.aster-home .tonight-title { padding-top: ${rem(9)}; font-size: ${txt(3.4)}; font-weight: 600; letter-spacing: -.02em; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .reel { position: absolute; left: 0; right: 0; top: ${rem(12)}; height: ${rem(32)}; -webkit-mask-image: linear-gradient(90deg, transparent, #000 24%, #000 76%, transparent); }
.aster-home .reel-strip { position: absolute; width: max-content; left: 50%; top: ${rem(6.4)}; display: flex; gap: ${rem(1.6)}; margin-left: ${rem(-6.4)}; will-change: transform; }
.aster-home .reel-card { position: relative; flex: none; width: ${rem(12.8)}; height: ${rem(19.2)}; transition: transform .5s cubic-bezier(.3, 1.5, .5, 1), opacity .4s ease; }
.aster-home .reel-card .cover-frame { position: absolute; inset: 0; border-radius: ${round(1.2)}; overflow: hidden; }
.aster-home .tonight.is-landed .reel-card { opacity: .22; transform: scale(.92); }
.aster-home .tonight.is-landed .reel-card.is-past { visibility: hidden; }
.aster-home .tonight.is-landed .reel-card.is-chosen { opacity: 1; transform: scale(1.12); }
.aster-home .tonight.is-landed .is-chosen .cover-frame { box-shadow: 0 0 0 ${rem(0.25)} var(--aster-accent), 0 0 ${rem(3)} color-mix(in oklab, var(--aster-accent) 45%, transparent); }
.aster-home .tonight-answer { position: absolute; left: 0; right: 0; top: ${rem(41.5)}; opacity: 0; transform: translateY(${rem(1.5)}); transition: opacity .3s ease, transform .4s var(--aster-rail); }
.aster-home .tonight.is-landed .tonight-answer { opacity: 1; transform: none; transition-delay: .15s; }
.aster-home .tonight-answer > b { display: block; font-size: ${txt(2.6)}; font-weight: 600; }
.aster-home .tonight-answer > span { display: block; margin-top: ${rem(0.5)}; font-size: ${txt(1.35)}; color: var(--aster-ink-2); }
.aster-home .tonight-buttons { display: flex; justify-content: center; gap: ${rem(1.2)}; margin-top: ${rem(2)}; }
.aster-home .tonight-buttons .btn { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home { touch-action: none; user-select: none; -webkit-user-select: none; }
.aster-home input { user-select: text; -webkit-user-select: text; }
.aster-home :is(.dl-row, .lab) { touch-action: auto; }
.aster-home { --aster-tap: 44px; }
`;
