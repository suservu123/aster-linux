// CSS: downloads page.
// Class names used here are set in: ../../pages/DownloadPage.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const downloadsCss = `.aster-home .dl-head { position: absolute; left: ${rem(12.6)}; top: ${rem(1.8)}; height: ${rem(6)}; display: flex; align-items: center; gap: ${rem(2.2)}; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .dl-head i { width: 1px; height: ${rem(3.8)}; background: rgb(244 244 241 / .42); }
.aster-home .dl-head h1 { margin: 0; font-size: ${txt(2.9)}; font-weight: 420; letter-spacing: -.01em; text-shadow: 0 1px 8px rgb(0 0 0 / .5); }
.aster-home .dl-shade { position: absolute; inset: 0; background: linear-gradient(rgb(var(--aster-base) / .72), transparent 24%),
  linear-gradient(90deg, rgb(var(--aster-base) / .94) 0%, rgb(var(--aster-base) / .84) 36%, rgb(var(--aster-base) / .58) 62%, rgb(var(--aster-base) / 0) 88%),
  linear-gradient(0deg, rgb(var(--aster-base) / .92) 0%, rgb(var(--aster-base) / .5) 24%, rgb(var(--aster-base) / 0) 46%); }
.aster-home .dl-main { position: absolute; left: ${rem(4.5)}; top: 0; bottom: ${rem(16.6)}; padding-top: ${rem(9.6)}; display: flex; align-items: center; gap: ${rem(3.2)}; }
.aster-home .dl-cover { flex: none; width: ${rem(22)}; aspect-ratio: 2 / 3; animation: aster-rise .4s var(--aster-rail) both; }
.aster-home .dl-cover .cover-frame { position: relative; width: 100%; height: 100%; }
.aster-home .dl-column { width: ${rem(52)}; display: flex; flex-direction: column; animation: aster-rise .4s var(--aster-rail) .05s both; }
.aster-home .dl-logo { align-self: flex-start; max-width: ${rem(37.5)}; max-height: ${rem(10.5)}; margin-bottom: ${rem(2)}; object-fit: contain; object-position: 0 100%; filter: drop-shadow(0 ${rem(0.2)} ${rem(1)} rgb(0 0 0 / .6)); }
.aster-home .dl-name { margin: 0 0 ${rem(1.6)}; font-size: ${txt(4)}; line-height: 1.12; font-weight: 700; letter-spacing: -.02em; text-wrap: balance; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.aster-home .dl-name.is-long { font-size: ${txt(2.7)}; -webkit-line-clamp: 3; }
.aster-home.is-downloads .cover-placeholder { display: block; padding: 0; text-align: center; font-size: 0; line-height: 0; background: linear-gradient(160deg, rgb(125 149 244 / .3), rgb(125 149 244 / .06)); }
.aster-home.is-downloads .cover-placeholder > span { display: inline; }
.aster-home.is-downloads .cover-placeholder::first-letter { font-size: ${txt(9)}; line-height: ${rem(33)}; font-weight: 700; color: rgb(244 244 241 / .8); }
.aster-home.is-downloads .dl-card .cover-placeholder::first-letter { font-size: ${txt(2.4)}; line-height: ${rem(7.6)}; }
.aster-home .dl-note { margin: 0 0 ${rem(2)}; font-size: ${txt(1.65)}; color: var(--aster-ink-2); }
.aster-home .dl-line { display: flex; align-items: flex-end; justify-content: space-between; gap: ${rem(2)}; }
.aster-home .dl-state { display: flex; align-items: center; gap: ${rem(0.8)}; padding-bottom: ${rem(0.7)}; font-size: ${txt(1.65)}; font-weight: 600; }
.aster-home .dl-state > i { width: ${rem(0.8)}; height: ${rem(0.8)}; border-radius: 50%; background: #6d86ff; }
.aster-home .dl-state svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .dl-state.is-done { color: #7fe0a0; }
.aster-home .is-failed { color: #ff9a86 !important; }
.aster-home .dl-percent { font-size: ${txt(5.8)}; line-height: 1; font-weight: 600; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.aster-home .dl-percent small { margin-left: .06em; font-size: .46em; font-weight: 600; letter-spacing: 0; color: var(--aster-ink-2); }
.aster-home .dl-bar { position: relative; height: ${rem(1.6)}; margin-top: ${rem(1)}; border-radius: 99px; overflow: hidden; background: rgb(244 244 241 / .16); box-shadow: inset 0 1px 2px rgb(0 0 0 / .45); }
.aster-home .dl-bar > div { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; background: linear-gradient(180deg, rgb(255 255 255 / .34), rgb(255 255 255 / 0) 55%), linear-gradient(90deg, #3f55d8, #7d95f4); transition: transform 1s linear, filter .3s ease; }
.aster-home .dl-bar.is-held > div { filter: grayscale(1) brightness(1.15); }
.aster-home .dl-stats { display: flex; flex-wrap: wrap; gap: ${rem(0.4)} ${rem(2.2)}; min-height: ${rem(1.8)}; margin-top: ${rem(1.2)}; font-size: ${txt(1.5)}; font-weight: 500; color: rgb(244 244 241 / .86); font-variant-numeric: tabular-nums; }
.aster-home .dl-stats span { display: flex; align-items: center; gap: ${rem(0.5)}; }
.aster-home .dl-stats svg { width: ${rem(1.7)}; height: ${rem(1.7)}; }
.aster-home .dl-actions { display: flex; gap: ${rem(1)}; margin-top: ${rem(2)}; }
.aster-home .dl-actions .btn { border-radius: 99px; }
.aster-home .dl-actions .dl-said { width: auto; padding: 0 ${rem(2.2)}; }
.aster-home .dl-actions .btn:is(.btn-round, .dl-said) { background: linear-gradient(180deg, rgb(255 255 255 / .2), rgb(255 255 255 / .07)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), inset 0 0 0 1px rgb(244 244 241 / .13); }
.aster-home .dl-actions .btn:is(.btn-round, .dl-said).is-focused:not(.btn-load) { background: var(--aster-ink); color: #0b0b0c; }
.aster-home .dl-actions :is(.btn-round, .dl-said)::before { display: none; }
.aster-home .dl-actions .btn-round svg { filter: none; }
.aster-home .btn.dl-go, .aster-home .btn.dl-go.is-focused:not(.btn-load) { background: linear-gradient(180deg, #5b75f0, #3f55d8); color: #fff; }
.aster-home .btn.dl-go.is-focused { box-shadow: 0 0 0 ${rem(0.22)} var(--aster-ink), 0 0 ${rem(2)} rgb(91 117 240 / .55); }
.aster-home .dl-next { position: absolute; left: 0; right: 0; bottom: ${rem(2.6)}; }
.aster-home .dl-title { display: flex; align-items: center; gap: ${rem(0.9)}; margin: 0 ${rem(4.5)} ${rem(0.4)}; font-size: ${txt(1.75)}; font-weight: 500; }
.aster-home .dl-title span { min-width: ${rem(2)}; padding: 0 ${rem(0.6)}; border-radius: 99px; font-size: ${txt(1.2)}; line-height: ${rem(2)}; font-weight: 600; text-align: center; background: rgb(244 244 241 / .15); }
.aster-home .dl-row { display: flex; gap: ${rem(1.2)}; padding: ${rem(0.8)} ${rem(4.5)}; overflow: auto hidden; scrollbar-width: none; }
.aster-home .dl-card { flex: none; display: flex; align-items: center; gap: ${rem(1.3)}; width: ${rem(28.8)}; height: ${rem(10)}; padding: ${rem(0.8)}; border-radius: ${round(1.4)}; background: linear-gradient(160deg, rgb(255 255 255 / .13), rgb(255 255 255 / .02) 58%), rgb(var(--aster-panel) / calc(.6 * var(--aster-glass))); box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), inset 0 0 0 1px rgb(244 244 241 / .1); transition: transform .16s var(--aster-rail), box-shadow .16s ease, background .16s ease; }
.aster-home .dl-card.is-focused { transform: scale(1.04); background: rgb(48 50 62 / .92); box-shadow: inset 0 0 0 ${rem(0.2)} var(--aster-ink), 0 ${rem(0.6)} ${rem(1.8)} rgb(0 0 0 / .45); }
.aster-home .dl-card .cover-frame { position: relative; flex: none; height: 100%; width: auto; aspect-ratio: 2 / 3; border-radius: ${round(0.6)}; }
.aster-home .dl-about { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: ${rem(0.4)}; font-size: ${txt(1.25)}; font-weight: 480; color: var(--aster-ink-2); }
.aster-home .dl-about > * { overflow: hidden; text-overflow: ellipsis; }
.aster-home .dl-about b { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: ${txt(1.55)}; line-height: 1.22; font-weight: 560; color: var(--aster-ink); }
.aster-home .dl-about em { height: ${rem(0.45)}; margin-top: ${rem(0.3)}; border-radius: 99px; background: rgb(244 244 241 / .16); }
.aster-home .dl-about em i { display: block; height: 100%; border-radius: inherit; background: #7d95f4; transform-origin: 0 50%; }
.aster-home .dl-card.is-focused .cover-frame { box-shadow: none; }
.aster-home .dl-tick { position: absolute; right: ${rem(0.4)}; bottom: ${rem(0.4)}; display: grid; place-items: center; width: ${rem(1.9)}; height: ${rem(1.9)}; border-radius: 50%; color: #08240f; background: #7fe0a0; }
.aster-home .dl-tick svg { width: ${rem(1.4)}; height: ${rem(1.4)}; }
.aster-home.is-downloads .options { right: auto; bottom: ${rem(16.6)}; width: ${rem(28.8)}; }
`;
