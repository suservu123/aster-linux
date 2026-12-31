// CSS: achievements.
// Class names used here are set in: ../../pages/TrophyRoom.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, round, txt } from "../../core/unit.ts";

export const trophiesCss = `.aster-home .trophies { --aster-trophy: ${rem(7)}; position: absolute; inset: 0; padding: ${rem(7)} ${rem(4.5)} 0; background: linear-gradient(rgb(var(--aster-base) / .8), rgb(var(--aster-base) / .94) 30%); animation: aster-rise .35s var(--aster-rail) both; }
.aster-home .trophies-head { display: flex; justify-content: space-between; align-items: flex-end; }
.aster-home .trophies-head small { display: block; font-size: ${txt(1.2)}; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--aster-ink-3); }
.aster-home .trophies-head > div:first-child b { font-size: ${txt(3)}; font-weight: 600; letter-spacing: -.02em; }
.aster-home .trophies-count { display: flex; align-items: baseline; gap: ${rem(0.6)}; font-size: ${txt(1.8)}; color: var(--aster-ink-2); font-variant-numeric: tabular-nums; }
.aster-home .trophies-count svg { align-self: center; width: ${rem(2.6)}; height: ${rem(2.6)}; color: var(--aster-accent); }
.aster-home .trophies-count b { font-size: ${txt(3.4)}; font-weight: 600; color: var(--aster-ink); }
.aster-home .trophies-count em { margin-left: ${rem(1)}; font-style: normal; font-size: ${txt(1.35)}; }
.aster-home :is(.trophies-bar, .trophy-bar) { display: block; height: ${rem(0.5)}; border-radius: ${round(0.25)}; background: rgb(244 244 241 / .14); overflow: hidden; }
.aster-home :is(.trophies-bar, .trophy-bar) i { display: block; height: 100%; border-radius: inherit; background: var(--aster-accent); transform-origin: 0 50%; transition: transform .9s var(--aster-rail) .15s; }
.aster-home .trophies-bar { margin: ${rem(1.2)} 0 ${rem(1.8)}; }
.aster-home .trophies-sides { display: grid; grid-template-columns: 1fr 1fr; gap: ${rem(3)}; }
.aster-home .trophies-side h3 { margin: 0 0 ${rem(1)}; font-size: ${txt(1.5)}; font-weight: 600; }
.aster-home .trophies-side h3 span { margin-left: ${rem(0.7)}; color: var(--aster-ink-3); }
.aster-home .trophies-window { position: relative; height: calc(var(--aster-trophy) * 5.6); margin: 0 ${rem(-0.6)}; padding: 0 ${rem(0.6)}; overflow: hidden; -webkit-mask-image: linear-gradient(#000 88%, transparent); }
.aster-home .trophies-list { position: absolute; inset: ${rem(0.4)} ${rem(0.6)} auto; transition: transform .32s var(--aster-rail); }
.aster-home .trophy-place { position: absolute; left: 0; right: 0; height: calc(var(--aster-trophy) - var(--aster-r) * .8); }
.aster-home .trophy { display: flex; align-items: center; gap: ${rem(1.3)}; height: 100%; padding: 0 ${rem(1.3)}; border-radius: ${round(1.2)}; background: rgb(244 244 241 / .06); transition: background .2s ease, color .2s ease, transform .25s var(--aster-rail); }
.aster-home .trophy.is-focused { background: var(--aster-ink); color: #0b0b0c; transform: scale(1.015); }
.aster-home .trophy-picture { flex: none; display: grid; place-items: center; width: ${rem(4.2)}; height: ${rem(4.2)}; border-radius: ${round(0.7)}; overflow: hidden; background: rgb(127 127 127 / .22); }
.aster-home .trophy-picture img { width: 100%; height: 100%; object-fit: cover; }
.aster-home .trophy-picture svg { width: ${rem(2)}; height: ${rem(2)}; }
.aster-home .is-locked .trophy-picture img { filter: grayscale(1); opacity: .7; }
.aster-home .trophy-words { flex: 1; min-width: 0; }
.aster-home .trophy-words > * { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.aster-home .trophy-words b { font-size: ${txt(1.4)}; font-weight: 600; }
.aster-home .trophy-words small { margin-top: ${rem(0.3)}; font-size: ${txt(1.15)}; opacity: .7; }
.aster-home .trophy-bar { height: ${rem(0.35)}; margin-top: ${rem(0.6)}; }
.aster-home .is-focused .trophy-bar { background: rgb(var(--aster-base) / .18); }
.aster-home .is-focused .trophy-bar i { background: #b98f00; }
.aster-home .trophy-side { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: ${rem(0.4)}; font-size: ${txt(1.1)}; opacity: .7; }
.aster-home .trophies-wait { display: flex; justify-content: center; gap: ${rem(0.8)}; padding-top: ${rem(14)}; }
.aster-home .trophies-wait i { width: ${rem(1)}; height: ${rem(1)}; border-radius: 50%; background: var(--aster-ink); animation: aster-wait 1s ease-in-out infinite alternate; }
.aster-home .trophies-wait i:nth-child(2) { animation-delay: .2s; }
.aster-home .trophies-wait i:nth-child(3) { animation-delay: .4s; }
@keyframes aster-wait { from { opacity: .2; } }
`;
