// CSS size units, so the layout scales with the window.
//
// Used by: ../controller/ControllerLab.tsx, ../home/hooks/useHomeState.ts, ../pages/AuroraPage.tsx,
//   ../theme/auroraStyle.ts, ../theme/css/base.ts, ../theme/css/companions.ts, ../theme/css/corner.ts,
//   ../theme/css/downloads.ts, ../theme/css/eye.ts, ../theme/css/gamePage.ts, ../theme/css/hero.ts,
//   ../theme/css/home.ts, ../theme/css/library.ts, ../theme/css/libraryFocus.ts, ../theme/css/menus.ts,
//   ../theme/css/motion.ts, ../theme/css/search.ts, ../theme/css/shelf.ts, ../theme/css/tonight.ts,
//   ../theme/css/touch.ts, ../theme/css/transitions.ts, ../theme/css/trophies.ts, ../theme/css/waking.ts,
//   ../theme/fit.ts, ../theme/labStyle.ts, ../theme/look.ts, ../theme/style.ts

export const UNIT = "max(min(0.8333vw, 1.4815vh), clamp(9px, min(0.9375vw, 1.6667vh), 12px))";
export const round = (n: number) => `calc(var(--aster-r) * ${n} * var(--aster-round, 1))`;
export const rem = (n: number) => `calc(var(--aster-r) * ${n})`;
export const txt = (n: number) => `max(var(--aster-r) * ${n}, 10.5px)`;
export const smaller = (share: number) => `--aster-r: calc(var(--aster-u) * ${share});`;
export const narrow = (units: number) => `@container aster (max-width: ${units}em)`;
export const low = (units: number) => `@container aster (max-height: ${units}em)`;

export function columnsOf(wide: number, high: number) {
  if (wide > 104 && wide <= 150) return 8;
  const across = Math.floor((wide - 7.6) / (wide > 150 ? 13 : 11.5)),
    low = Math.ceil((wide - 7.6) / Math.max(5, (high - (wide > THIN ? 13 : 15)) / 3.2 + 1.5));
  return Math.max(2, across, low);
}
export const THIN = 70;
export const LOW = 54;
export const TINY = 44;
export const WIDE_EDGE = `max(${rem(4)}, 50cqw - ${rem(59)})`;
export const upright = (units: number) => `@container aster (max-width: ${units}em) and (height > ${TINY}em)`;
