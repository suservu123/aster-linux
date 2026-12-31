// CSS: opening animation.
// Class names used here are set in: ../../animation/Waking.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, txt } from "../../core/unit.ts";

export const wakingCss = `.aster-home .waking { position: absolute; inset: 0; z-index: 9; width: 100%; height: 100%; }
.aster-home .hero-live { color: #6fe08a; }
.aster-home .hero-live i { width: ${rem(0.7)}; height: ${rem(0.7)}; margin-right: ${rem(0.7)}; border-radius: 50%; background: currentColor; box-shadow: 0 0 ${rem(0.8)} currentColor; }
.aster-home .hero-resume { display: flex; align-items: center; gap: ${rem(0.9)}; align-self: center; font-size: ${txt(1.35)}; font-weight: 650; }
.aster-home .hero-resume b { display: grid; place-items: center; width: ${rem(2.6)}; height: ${rem(2.6)}; border-radius: 50%; background: var(--aster-ink); color: #0b0b0c; font-weight: 750; }
.aster-home .is-live .cover-frame::after { content: ""; position: absolute; right: ${rem(0.7)}; top: ${rem(0.7)}; width: ${rem(0.9)}; height: ${rem(0.9)}; border-radius: 50%; background: #6fe08a; box-shadow: 0 0 0 ${rem(0.25)} rgb(var(--aster-base) / .7), 0 0 ${rem(1)} #6fe08a; }
.aster-home .library-card span { padding: 0 ${rem(0.6)}; text-align: center; line-height: 1.4; }
`;
