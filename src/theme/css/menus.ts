// CSS: options, add game and Wi-Fi menus.
// Class names used here are set in: ../../pages/GamePage.tsx, ../../library/AddGame.tsx, ../../pages/Wifi.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, txt } from "../../core/unit.ts";

export const menusCss = `.aster-home .options.wifi { left: auto; bottom: auto; right: ${rem(4.5)}; top: ${rem(7.4)}; z-index: 2; width: ${rem(30)}; max-height: 62vh; overflow: hidden auto; scrollbar-width: none; }
.aster-home .add-shade { position: absolute; z-index: 4; inset: 0; }
.aster-home .options.adding { right: auto; left: ${rem(10.4)}; width: ${rem(56)}; max-height: 72vh; z-index: 4; display: flex; flex-direction: column; overflow: hidden; }
.aster-home .add-place { padding: 0 ${rem(1.2)} ${rem(0.8)}; font-size: ${txt(1.1)}; color: var(--aster-ink-3); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; direction: rtl; text-align: left; }
.aster-home .add-list { flex: 1 1 auto; min-height: 0; overflow: hidden auto; scrollbar-width: none; }
.aster-home .add-list .wifi-note { max-width: 50%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .option.is-chosen:not(.is-focused) { box-shadow: inset 0 0 0 ${rem(0.2)} var(--aster-accent); }
.aster-home .add-foot { flex: none; display: flex; align-items: center; gap: ${rem(0.8)}; padding: ${rem(0.8)} 0 0 ${rem(1.2)}; }
.aster-home .add-said { flex: 1; min-width: 0; font-size: ${txt(1.1)}; color: var(--aster-ink-3); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .add-foot .option { flex: none; justify-content: center; padding: ${rem(1)} ${rem(2)}; }
.aster-home .add-foot .option:not(.is-focused) { background: rgb(244 244 241 / .1); }
.aster-home .add-foot [aria-disabled=true] { opacity: .45; }
.aster-home .wifi .option { display: flex; align-items: center; gap: ${rem(1)}; }
.aster-home .wifi .option svg { flex: none; width: ${rem(1.9)}; height: ${rem(1.9)}; }
.aster-home .wifi-name { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .wifi-note { font-size: ${txt(1.1)}; opacity: .7; }
.aster-home .corner-net svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .corner-percent { max-width: 4em; margin-left: ${rem(0.6)}; overflow: hidden; transition: max-width .3s var(--aster-rail), margin-left .3s var(--aster-rail), opacity .2s ease; }
.aster-home .corner-percent.is-hidden { max-width: 0; margin-left: 0; opacity: 0; }
.aster-home .corner-battery { display: flex; align-items: center; font-size: ${txt(1.25)}; font-weight: 600; }
.aster-home .corner-battery svg { width: ${rem(2.5)}; }
.aster-home .corner-level { fill: currentColor; }
.aster-home .is-charging .corner-level { fill: var(--aster-accent); }
.aster-home .is-low .corner-level { fill: #ff5d52; }
.aster-home .is-saving .corner-level { fill: #ffd23f; }
`;
