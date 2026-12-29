// The one size everything is measured in, and the windows that need another arrangement.
/** A 1280x720 window and larger is as it always was. Below, the unit goes on shrinking with the window, down to where the arrangement has to give way instead. */
export const UNIT = "max(min(0.8333vw, 1.4815vh), clamp(9px, min(0.9375vw, 1.6667vh), 12px))";
/** A corner: as round as the player likes. */
export const round = (n: number) => `calc(var(--aster-r) * ${n} * var(--aster-round, 1))`;
export const rem = (n: number) => `calc(var(--aster-r) * ${n})`;
/** Letters keep a readable size where everything else gets smaller. */
export const txt = (n: number) => `max(var(--aster-r) * ${n}, 10.5px)`;
/** A part of the page in a smaller unit of its own. */
export const smaller = (share: number) => `--aster-r: calc(var(--aster-u) * ${share});`;
/** Pages at most this many units wide or high. The unit counts, not the pixels, so a larger UI scale rearranges the page as a smaller window does. */
export const narrow = (units: number) => `@container aster (max-width: ${units}em)`;
export const low = (units: number) => `@container aster (max-height: ${units}em)`;

/** Covers in one row of the Library: eight on every usual screen; elsewhere as many as keep a cover its size, and small enough in a low window for two rows to be seen. */
export function columnsOf(wide: number, high: number) {
  if (wide > 104 && wide <= 150) return 8;
  const across = Math.floor((wide - 7.6) / (wide > 150 ? 13 : 11.5)), low = Math.ceil((wide - 7.6) / Math.max(5, (high - (wide > THIN ? 13 : 15)) / 3.2 + 1.5));
  return Math.max(2, across, low);
}
/** From here down two things no longer stand side by side. */
export const THIN = 70;
/** So low that pictures give their room to rows and numbers. */
export const LOW = 54;
/** So low that header, tabs and buttons take one line each, and what is between them is laid out by the height really left. */
export const TINY = 44;
/** Beside a page that is read and set, not looked at: on a very wide screen it stays in the middle, as wide as its height makes comfortable. A 16:9 screen never reaches it. */
export const WIDE_EDGE = `max(${rem(4)}, 50cqw - ${rem(59)})`;
/** Thin, but with the height for things to stand under each other. */
export const upright = (units: number) => `@container aster (max-width: ${units}em) and (height > ${TINY}em)`;
