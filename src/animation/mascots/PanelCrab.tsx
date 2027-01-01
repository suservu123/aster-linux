// The crab at the top of Aster's panel in Decky: it acts out whichever option is picked.
//
// Uses: ../NapCrab.tsx
// Used by: ../../index.tsx

import { CrabFigure } from "../NapCrab";

export type PanelAct = "idle" | "on" | "off" | "update" | "log" | "export";

const CSS = `
.aster-panel-crab { position: relative; height: 64px; margin: 4px 0 2px; pointer-events: none; }
.aster-panel-crab svg { overflow: visible; }
.aster-panel-crab > .who { position: absolute; left: 50%; bottom: 4px; width: 66px; margin-left: -33px; }
.aster-panel-crab :is(.crab-body, .crab-leg, .crab-claw) { fill: #d97757; }
.aster-panel-crab :is(.crab-eyes, .claw-0, .claw-1) { transform-box: fill-box; transform-origin: 50% 60%; }
.aster-panel-crab .crab-eyes { fill: #14100f; animation: aster-pc-look 4s ease-in-out infinite; }
.aster-panel-crab .prop { position: absolute; bottom: 4px; left: 50%; }
.is-idle > .who { animation: aster-pc-bob 1.6s ease-in-out infinite; }
.is-on > .who { animation: aster-pc-jump 1s ease-in-out infinite; }
.is-on :is(.claw-0, .claw-1) { transform: translateY(-40px); }
.is-off > .who { animation: aster-pc-bob 3.2s ease-in-out infinite; }
.is-off .crab-eyes { animation: none; transform: scaleY(.14); }
.is-off .prop { margin-left: 30px; bottom: 30px; font: 700 13px sans-serif; color: #fff9; animation: aster-pc-z 2.4s ease-out infinite; }
.is-update .prop { margin-left: 34px; bottom: 10px; font: 700 26px sans-serif; color: #9be39b; animation: aster-pc-rise 1.2s ease-out infinite; }
.is-update .claw-1 { animation: aster-pc-point .6s ease-in-out infinite alternate; }
.is-log .prop { width: 26px; height: 32px; margin-left: -13px; bottom: 0; border-radius: 3px; background: repeating-linear-gradient(#f4f4f1 0 4px, #8a8a86 4px 6px); }
.is-log .crab-eyes { animation: aster-pc-read 1.4s steps(5) infinite; }
.is-export > .who { animation: aster-pc-push 1.8s ease-in-out infinite; }
.is-export .prop { width: 20px; height: 20px; margin-left: 30px; border: 3px solid #c89b63; box-sizing: border-box; background: #a87c4a; animation: aster-pc-box 1.8s ease-in-out infinite; }
@keyframes aster-pc-look { 0%, 35% { transform: none; } 45%, 60% { transform: translateX(-10px); } 70%, 85% { transform: translateX(10px); } }
@keyframes aster-pc-bob { 50% { transform: translateY(-4px); } }
@keyframes aster-pc-jump { 30% { transform: translateY(-14px) scale(.96, 1.06); } 55% { transform: scale(1.08, .9); } }
@keyframes aster-pc-z { from { opacity: 0; transform: none; } 30% { opacity: 1; } to { opacity: 0; transform: translate(12px, -18px); } }
@keyframes aster-pc-rise { from { opacity: 0; transform: translateY(12px); } 40% { opacity: 1; } to { opacity: 0; transform: translateY(-20px); } }
@keyframes aster-pc-point { to { transform: translate(18px, -44px) rotate(25deg); } }
@keyframes aster-pc-read { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
@keyframes aster-pc-push { 0%, 15% { transform: translateX(-26px); } 70%, 100% { transform: translateX(14px); } }
@keyframes aster-pc-box { 0%, 15% { transform: translateX(-26px); opacity: 1; } 70% { transform: translateX(14px); } 90% { transform: translateX(46px) rotate(20deg); opacity: 0; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .aster-panel-crab * { animation: none !important; } }
`;

const PROPS: Partial<Record<PanelAct, string>> = { off: "z", update: "↑", log: "", export: "" };

export const PanelCrab = ({ act }: { act: PanelAct }) => (
  <div className={`aster-panel-crab is-${act}`} aria-hidden>
    <style>{CSS}</style>
    <span className="who">
      <CrabFigure />
    </span>
    {PROPS[act] !== undefined && <span className="prop">{PROPS[act]}</span>}
  </div>
);
