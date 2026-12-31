// CSS: game logo and facts.
// Class names used here are set in: ../../home/parts/hero.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, txt, smaller } from "../../core/unit.ts";

export const heroCss = `.aster-home .hero {
  position: absolute; left: ${rem(4.5)}; top: ${rem(8)}; width: ${rem(74)};
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
}
.aster-home:not(.is-page) .hero::before, .aster-home:not(.is-page) .hero::after { content: ""; flex: 1; }
.aster-home .hero > * { flex-shrink: 0; }
.aster-home .hero > * { animation: aster-item-in var(--aster-t-page) var(--aster-rail) both; }
.aster-home .hero > :nth-child(2) { animation-delay: 45ms; }
.aster-home .hero > :nth-child(3) { animation-delay: 90ms; }
.aster-home .hero-layer { transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-cover) ease; }
.aster-home .hero-layer.is-leaving { opacity: 0; transform: translateX(-16px); }
.aster-home .hero-eyebrow { position: absolute; left: ${rem(15.4)}; top: ${rem(-4.9)}; height: ${rem(2.8)}; font-size: ${txt(1.4)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-2); }
.aster-home .hero-title { margin-bottom: ${rem(2.8)}; }
.aster-home .hero-logo { display: block; max-height: min(${rem(20)}, 28vh); max-width: min(${rem(62)}, 52vw); object-fit: contain; }
.aster-home .hero.is-sparse .hero-logo { max-height: min(${rem(25)}, 42vh); max-width: min(${rem(68)}, 58vw); }
.aster-home .hero.is-sparse .hero-name { font-size: ${txt(7.5)}; max-width: 60vw; }
@container aster (min-height: 78em) { .aster-home:not(.is-page) .hero > :is(.hero-title, .hero-stats) { ${smaller(1.2)} } }
@container aster (min-height: 78em) and (min-width: 71em) { .aster-home:not(.is-page) .bg-shade::after { content: ""; position: absolute; inset: 0; background: radial-gradient(78% 36% at 24% 46%, rgb(var(--aster-base) / .74) 30%, transparent); } }
@container aster (min-height: 95em) { .aster-home:not(.is-page) .hero > .hero-title { ${smaller(1.5)} } }
.aster-home .hero-name { font-size: ${txt(5)}; font-weight: 700; line-height: 1.05; letter-spacing: -.03em; }
.aster-home .hero-stats { display: flex; position: relative; isolation: isolate; width: fit-content; }
.aster-home.is-page .hero-stats { text-shadow: 0 0 .25em rgb(var(--aster-base)), 0 0 .7em rgb(var(--aster-base)), 0 0 1.4em rgb(var(--aster-base)); }
.aster-home:not(.is-page) .hero-stats::before { content: ""; position: absolute; z-index: -1; inset: 0 ${rem(-0.4)} 0 ${rem(-1)}; border-radius: ${rem(1)}; background: rgb(var(--aster-base) / .72); box-shadow: 0 0 ${rem(3.4)} ${rem(1.3)} rgb(var(--aster-base) / .72); }
.aster-home .stat { padding-right: ${rem(2.8)}; }
.aster-home .stat + .stat { padding-left: ${rem(2.8)}; box-shadow: inset 1px 0 0 rgb(244 244 241 / .18); }
.aster-home .stat-value { font-size: ${txt(2.5)}; font-weight: 380; letter-spacing: -.03em; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
.aster-home .stat-value svg { width: .72em; height: .72em; margin-right: .32em; vertical-align: -.04em; color: var(--aster-ink-3); }
.aster-home .stat-label { margin-top: ${rem(0.6)}; font-size: ${txt(0.95)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; color: var(--aster-ink-3); }

.aster-home.is-page .hero-eyebrow { left: ${rem(5.2)}; top: ${rem(-4.85)}; }
.aster-home.is-page .hero { top: ${rem(7)}; bottom: ${rem(35)}; }
.aster-home.is-page .hero-logo { max-height: ${rem(13)}; max-width: ${rem(44)}; }
.aster-home.is-page .hero.is-sparse .hero-logo { max-height: ${rem(14.5)}; max-width: ${rem(52)}; }
.aster-home.is-page .hero.is-sparse .hero-name { font-size: ${txt(5.5)}; }
.aster-home.is-page .hero.is-bare .hero-logo { max-height: ${rem(18)}; max-width: ${rem(60)}; }
.aster-home.is-page .hero.is-bare .hero-name { font-size: ${txt(7)}; }
.aster-home.is-page .hero.is-bare { bottom: ${rem(31)}; }
.aster-home.is-page .hero-title { margin-bottom: ${rem(1.8)}; }
`;
