// CSS: focused cover in the library.
// Class names used here are set in: ../../library/Library.tsx
//
// Uses: ../../core/unit.ts
// Used by: ../style.ts

import { rem, txt } from "../../core/unit.ts";

export const libraryFocusCss = `.aster-home .lib-strip { transition: opacity .35s ease, scale .45s var(--aster-rail); }
.aster-home .is-searching .lib-strip { opacity: .45; }
.aster-home .is-found .lib-strip { opacity: 0; scale: .96; pointer-events: none; }
.aster-home .lib-found { position: absolute; inset: 0; animation: aster-rise-far .45s var(--aster-rail) both; }
.aster-home .lib-none { display: flex; flex-wrap: wrap; align-items: center; gap: ${rem(1.2)} ${rem(2)}; position: absolute; left: ${rem(8.2)}; top: ${rem(10)}; font-size: ${txt(1.6)}; color: var(--aster-ink-2); }
.aster-home .lib-none .btn { width: auto; padding-inline: ${rem(1.6)}; }
.aster-home .lib-head > * { transition: opacity .25s ease; }
.aster-home .is-searching .lib-head > * { opacity: 0; pointer-events: none; }
.aster-home .lib-count { flex: none; margin: 0 auto 0 ${rem(1.2)}; font-size: ${txt(1.2)}; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--aster-ink-2); }
.aster-home .lib-title.is-sliding { text-overflow: clip; }
.aster-home .lib-title.is-sliding > span { display: inline-block; }
.aster-home .lib-title > span > span { white-space: pre; }
.aster-home.is-calm .lib-title > span { display: flex; }
.aster-home.is-calm .lib-title > span > :first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.aster-home.is-calm .lib-title > span > :last-child { flex: none; }
.aster-home .lib-jump { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 5; padding: ${rem(1)} ${rem(2.4)}; border-radius: ${rem(1.4)}; background: #000c; color: #fff; font-size: ${rem(3)}; font-weight: 700; white-space: nowrap; pointer-events: none; opacity: 0; }
.aster-home .lib-tip { flex: none; margin-right: auto; padding-left: ${rem(1.6)}; display: flex; align-items: center; gap: ${rem(0.6)}; font-size: ${txt(1.2)}; font-weight: 500; color: var(--aster-ink); animation: aster-search-in .25s ease-out; }
.aster-home .lib-tip .lib-key { align-self: center; margin: 0; }
.aster-home .lib-count:has(+ .lib-tip) { margin-right: 0; }
.aster-home .lib-sort { margin-left: max(${rem(1.2)}, 8px); display: flex; align-items: center; gap: ${rem(0.8)}; font-size: ${txt(1.2)}; color: var(--aster-ink-2); cursor: pointer; }
.aster-home .lib-sort .lib-key { align-self: center; margin: 0; }
.aster-home .lib-name { display: flex; justify-content: space-between; align-items: center; position: absolute; left: 0; right: 0; bottom: 0; padding: ${rem(3)} ${rem(4.5)} ${rem(1.2)}; font-size: ${txt(1.5)}; font-weight: 650; background: linear-gradient(0deg, rgb(var(--aster-base) / .92) 30%, transparent); }

.aster-home .library-card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rem(1.1)}; color: var(--aster-ink-2); font-size: ${txt(0.9)}; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
.aster-home .library-card svg { width: ${rem(2.6)}; height: ${rem(2.6)}; fill: currentColor; }

`;
