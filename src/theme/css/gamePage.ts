// CSS: game page.
// Class names used here are set in: ../../pages/GamePage.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const gamePageCss = `.aster-home .pad { position: absolute; inset: 0; outline: none; }
.aster-home.is-page .shelf { opacity: 0; transform: translateY(${rem(3)}); pointer-events: none; }

.aster-home .page-actions { position: absolute; left: ${rem(4.5)}; bottom: ${rem(27.4)}; transition: transform var(--aster-t-page) var(--aster-rail); display: flex; gap: ${rem(0.8)}; animation: aster-rise var(--aster-t-page) var(--aster-rail) .08s both; }
.aster-home .btn {
  position: relative; display: flex; align-items: center; justify-content: center; gap: ${rem(0.75)}; height: ${rem(4.6)};
  border-radius: ${round(0.9)}; font-size: ${txt(1.3)}; font-weight: 650; white-space: nowrap; color: var(--aster-ink); background: rgb(var(--aster-panel) / calc(.78 * var(--aster-glass)));
  box-shadow: inset 0 0 0 1px rgb(244 244 241 / .18); transition: transform var(--aster-t-focus) var(--aster-rail), background .15s, color .15s;
}
.aster-home .btn svg { width: ${rem(1.8)}; height: ${rem(1.8)}; }
.aster-home .btn-play { min-width: ${rem(16)}; padding: 0 ${rem(2.4)}; }
.aster-home .btn-round { width: ${rem(4.6)}; }
.aster-home .btn.is-focused { transform: scale(1.05); background: var(--aster-ink); color: #0b0b0c; box-shadow: 0 0 ${rem(1.1)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .btn-load { width: ${rem(36)}; padding: 0 ${rem(1.8)}; justify-content: flex-start; }
.aster-home .btn-load.is-focused { transform: scale(1.02); background: rgb(var(--aster-panel) / calc(.9 * var(--aster-glass))); color: var(--aster-ink); box-shadow: 0 0 0 2px var(--aster-accent), 0 0 ${rem(1.4)} color-mix(in oklab, var(--aster-accent) 30%, transparent); }
.aster-home .load-bar { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
.aster-home .load-fill { position: absolute; inset: 0; transform-origin: 0 50%; background: linear-gradient(90deg, #3a4cb8, #4d64e0); transition: transform 1s linear, filter .3s ease; overflow: hidden; }
.aster-home .load-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / .28), transparent); animation: aster-sheen 2.2s ease-in-out infinite; }
.aster-home .is-held .load-fill { filter: grayscale(1); }
.aster-home .is-held .load-fill::after { display: none; }
.aster-home .btn-load > :not(.load-bar, .load-note) { position: relative; }
.aster-home .load-percent { margin-left: auto; font-size: ${txt(1.7)}; font-variant-numeric: tabular-nums; }
.aster-home .load-note { position: absolute; left: ${rem(0.3)}; top: calc(100% + var(--aster-r) * .7); font-size: ${txt(1.05)}; font-weight: 600; color: var(--aster-ink-2); font-variant-numeric: tabular-nums; }
@keyframes aster-sheen { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
.aster-home .btn-tip { position: absolute; top: calc(100% + var(--aster-r) * .5); font-size: ${txt(1)}; font-weight: 600; color: var(--aster-ink); }
.aster-home .page-info { position: absolute; left: ${rem(4.5)}; bottom: ${rem(14.4)}; transition: opacity var(--aster-t-cover) ease, transform var(--aster-t-page) var(--aster-rail); width: ${rem(58)}; max-width: 62vw; animation: aster-rise var(--aster-t-page) var(--aster-rail) both; }
.aster-home .page-about { margin: 0 0 ${rem(0.9)}; font-size: ${txt(1.25)}; line-height: 1.4; color: var(--aster-ink); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.aster-home .page-facts { display: flex; gap: ${rem(1.8)}; margin-bottom: ${rem(0.8)}; font-size: ${txt(1.1)}; font-weight: 600; color: var(--aster-ink-2); white-space: nowrap; }
.aster-home .page-features { display: flex; gap: ${rem(0.6)}; }
.aster-home .page-features span { padding: ${rem(0.35)} ${rem(0.8)}; border-radius: ${round(0.5)}; font-size: ${txt(1)}; white-space: nowrap; color: var(--aster-ink-2); background: rgb(244 244 241 / .09); }
.aster-home .shots { position: absolute; left: 0; right: 0; bottom: ${rem(3)}; transform-origin: 0 100%; transition: transform var(--aster-t-page) var(--aster-rail), bottom var(--aster-t-page) var(--aster-rail); display: flex; gap: ${rem(1)}; padding: ${rem(0.8)} ${rem(4.5)}; overflow: hidden; animation: aster-rise var(--aster-t-page) var(--aster-rail) .06s both; }
.aster-home .on-shots .shots { right: 40%; transform: translateY(${rem(-3)}) scale(1.6667); }
.aster-home .on-shots .page-info { opacity: 0; transform: translateY(${rem(-2)}); }
.aster-home .page.is-bare .shots { bottom: ${rem(12.4)}; }
.aster-home .shot { position: relative; flex: none; height: ${rem(9)}; aspect-ratio: 16 / 9; overflow: hidden; border-radius: ${round(0.9)}; opacity: .62; transition: transform var(--aster-t-focus) var(--aster-rail), opacity var(--aster-t-focus), box-shadow var(--aster-t-focus); }
.aster-home .shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.aster-home .shot.is-focused { opacity: 1; transform: scale(1.06); box-shadow: 0 0 0 ${rem(0.25)} var(--aster-accent), 0 ${rem(1.25)} ${rem(3)} ${rem(-1)} rgb(0 0 0 / .7); }
.aster-home .shot-play { position: absolute; inset: 0; margin: auto; width: ${rem(3.2)}; height: ${rem(3.2)}; border-radius: 50%; display: grid; place-items: center; background: rgb(var(--aster-base) / .66); box-shadow: inset 0 0 0 1px rgb(244 244 241 / .3); }
.aster-home .shot-play svg { width: ${rem(1.5)}; height: ${rem(1.5)}; }
.aster-home .shot-title { position: absolute; inset: auto ${rem(0.7)} ${rem(0.5)}; font-size: ${txt(0.95)}; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-shadow: 0 1px 3px #000; }
.aster-home .options { position: absolute; left: ${rem(4.5)}; bottom: ${rem(35)}; min-width: ${rem(26)}; padding: ${rem(0.8)}; border-radius: ${round(1.4)}; background: #161619; box-shadow: inset 0 0 0 1px rgb(244 244 241 / .14), 0 ${rem(2)} ${rem(5)} rgb(0 0 0 / .6); animation: aster-rise var(--aster-t-pop) var(--aster-rail) both; }
.aster-home .options-title { padding: ${rem(0.6)} ${rem(1.2)} ${rem(0.8)}; font-size: ${txt(1)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .option { padding: ${rem(1.1)} ${rem(1.2)}; border-radius: ${round(0.9)}; font-size: ${txt(1.35)}; font-weight: 550; color: var(--aster-ink); }
.aster-home .option.is-focused { background: var(--aster-ink); color: #0b0b0c; }
.aster-home iframe.youtube {
  position: absolute; left: 50%; top: 50%;
  border: 0; pointer-events: none; opacity: 0; transition: opacity 1.1s cubic-bezier(.45, 0, .25, 1);
}
.aster-home iframe.youtube.is-shown { opacity: 1; }
.aster-home iframe.song { display: none; }
`;
