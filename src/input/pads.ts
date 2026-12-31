// List of connected controllers.
//
// Used by: ../animation/eye/acts.ts, ../animation/moods/drawing.ts, ../animation/moods/reactions.ts,
//   ../components/Corner.tsx, ../components/corner/pads.tsx, ../controller/tabs/Overview.tsx, ../home/Now.tsx,
//   ./InputWatch.tsx, ./padFeed.ts, ../pages/settings/Controller.tsx, ../theme/shapes.ts

export interface Pad {
  id: string;
  index: number;
  type: number;
  style?: number;
  percent: number | null;
  charging: boolean;
}

const isPad = (type: number) => type !== 4 && type !== 43 && type < 100;
const SILENT = [31, 32, 46];

export const padsOf = (store: any): Pad[] =>
  ((store?.GetControllers?.() ?? []) as any[])
    .filter((one) => isPad(one.eControllerType))
    .map((one) => ({
      id: one.strSerialNumber || `${one.eControllerType}-${one.nControllerIndex}`,
      index: one.nControllerIndex,
      type: one.eControllerType,
      style: one.eControllerStyle,
      percent:
        (one.bBluetooth || one.bWireless) && !SILENT.includes(one.eControllerType) && one.ucBatteryLevel > 1
          ? Math.min(100, one.ucBatteryLevel)
          : null,
      charging: !!one.bCharging,
    }));

export const chargeColour = (percent: number) =>
  `hsl(${Math.round(Math.max(0, Math.min(1, (percent - 10) / 60)) * 130)} 85% 56%)`;

export const PAD_AT = { x: 91, y: 47, size: 64 };
export const FORM_MS = 420,
  KICK_MS = 430;
export const FLY_MS = 640;
const BACK_MS = 520;

interface Box {
  x: number;
  y: number;
  width: number;
}
export function flight(from: Box, to: Box, far: number): { frames: Keyframe[]; ms: number; hit: number } {
  const ms = KICK_MS + FLY_MS + BACK_MS,
    hit = (KICK_MS + FLY_MS) / ms,
    kick = KICK_MS / ms;
  const x = from.x + from.width / 2 - to.x - to.width / 2,
    y = from.y - to.y,
    big = from.width / to.width;
  const pose = (
    offset: number,
    dx: number,
    dy: number,
    turn: number,
    sx: number,
    sy = sx,
    more: Keyframe = {},
  ): Keyframe => ({
    offset,
    transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${turn.toFixed(1)}deg)`,
    opacity: 1,
    ...more,
  });
  const flying = Array.from({ length: 24 }, (_, i) => {
    const p = i / 23,
      way = 1 - (1 - p) ** 1.35,
      size = big + (1 - big) * way;
    return pose(
      kick + (hit - kick) * p,
      x + (far - x) * way,
      y * (1 - way) + from.width * 1.3 * 4 * way * (1 - way),
      720 * way,
      size,
    );
  });
  const back = (share: number) => hit + (1 - hit) * share;
  return {
    ms,
    hit,
    frames: [
      pose(0, x, y, 0, big, big, { opacity: 0 }),
      pose(0.07, x, y, 0, big),
      pose(kick * 0.8, x, y, 0, big),
      ...flying.slice(0, -1),
      pose(hit, far, 0, 720, 1),
      pose(back(0.1), far + to.width * 0.12, 0, 720, 0.72, 1.18, { easing: "cubic-bezier(.15, .6, .4, 1)" }),
      pose(back(0.55), -to.width * 0.16, 0, 702, 1.03, 0.98, { easing: "ease-in-out" }),
      pose(back(0.8), to.width * 0.05, 0, 725, 1, 1, { easing: "ease-in-out" }),
      pose(1, 0, 0, 720, 1),
    ],
  };
}
