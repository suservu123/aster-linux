// Controller button names and hold detection.
//
// Uses: ../controller/padPlans.ts
// Used by: ../controller/ControllerLab.tsx, ../controller/PadStage.tsx, ../controller/lab.ts,
//   ../controller/labStage.tsx, ../controller/pad3d.ts, ../controller/padPlans.ts, ../controller/tabs/Analog.tsx,
//   ../controller/tabs/Buttons.tsx, ../controller/tabs/Diagnostics.tsx, ../controller/tabs/Overview.tsx,
//   ../controller/tabs/Triggers.tsx, ../controller/tabs/shared.tsx, ./hand.tsx, ./padFeed.ts

import type { PadKind } from "../controller/padPlans.ts";

export type Key =
  | "a"
  | "b"
  | "x"
  | "y"
  | "up"
  | "right"
  | "down"
  | "left"
  | "l1"
  | "r1"
  | "l2"
  | "r2"
  | "l3"
  | "r3"
  | "view"
  | "menu"
  | "steam"
  | "quick"
  | "pad"
  | "lpad"
  | "rpad"
  | "l4"
  | "r4"
  | "l5"
  | "r5";
export interface Held {
  index: number;
  keys: Set<Key>;
  left: [number, number];
  right: [number, number];
  l2: number;
  r2: number;
}

const LOWER: Partial<Record<number, Key>> = {
  0: "r2",
  1: "l2",
  2: "r1",
  3: "l1",
  4: "y",
  5: "b",
  6: "x",
  7: "a",
  8: "up",
  9: "right",
  10: "left",
  11: "down",
  12: "view",
  13: "steam",
  14: "menu",
  15: "l5",
  16: "r5",
  17: "lpad",
  18: "rpad",
  22: "l3",
  26: "r3",
  28: "pad",
};
const UPPER: Partial<Record<number, Key>> = { 9: "l4", 10: "r4", 18: "quick" };
const MESSAGES: Partial<Record<number, Key>> = {
  0: "a",
  1: "b",
  2: "x",
  3: "y",
  4: "up",
  5: "right",
  6: "down",
  7: "left",
  8: "menu",
  9: "view",
  25: "l3",
  28: "l2",
  29: "r2",
  30: "l1",
  31: "r1",
  32: "l5",
  33: "r5",
  34: "steam",
  35: "view",
  36: "menu",
  37: "lpad",
  39: "rpad",
  41: "r3",
  44: "l4",
  45: "r4",
};

const part = (value: unknown) => Math.max(-1, Math.min(1, (Number(value) || 0) / 32767));
const bits = (value: unknown, names: typeof LOWER) =>
  Object.entries(names).flatMap(([bit, key]) => (((Number(value) || 0) >>> Number(bit)) & 1 ? [key!] : []));

export function heldOf(state: any): Held {
  return {
    index: state.unControllerIndex ?? -1,
    keys: new Set([...(state.keys ?? []), ...bits(state.ulButtons, LOWER), ...bits(state.ulUpperButtons, UPPER)]),
    left: [part(state.sLeftStickX), -part(state.sLeftStickY)],
    right: [part(state.sRightStickX), -part(state.sRightStickY)],
    l2: Math.max(0, part(state.sTriggerL)),
    r2: Math.max(0, part(state.sTriggerR)),
  };
}

export interface Feed {
  service: any;
  pads: () => number[];
}
const FED: Record<string, Key> = {
  dpad_up: "up",
  dpad_right: "right",
  dpad_down: "down",
  dpad_left: "left",
  button_south: "a",
  button_east: "b",
  button_west: "x",
  button_north: "y",
  button_back_view: "view",
  button_start_options: "menu",
  button_steam: "steam",
  button_quick_access: "quick",
  left_stick_click: "l3",
  right_stick_click: "r3",
  left_bumper: "l1",
  right_bumper: "r1",
  left_trigger: "l2",
  right_trigger: "r2",
  l4: "l4",
  r4: "r4",
  l5: "l5",
  r5: "r5",
  left_trackpad_click: "lpad",
  center_trackpad_click: "pad",
  right_trackpad_click: "rpad",
};
const whole = (value: any) => (Number(value) || 0) * 32767;
const FLOWS: [mode: number, name: string, part: (body: any) => any][] = [
  [
    0,
    "RegisterForNotifyButtonStateChanged",
    (body) => ({
      keys: Object.keys(FED)
        .filter((name) => body[name])
        .map((name) => FED[name]),
    }),
  ],
  [
    1,
    "RegisterForNotifyAxesStateChanged",
    (body) => ({
      sLeftStickX: whole(body.joystick_left?.x),
      sLeftStickY: whole(body.joystick_left?.y),
      sRightStickX: whole(body.joystick_right?.x),
      sRightStickY: whole(body.joystick_right?.y),
      sTriggerL: whole(body.trigger_left),
      sTriggerR: whole(body.trigger_right),
      ...Object.fromEntries(
        ["left", "center", "right"].flatMap((side) =>
          ["x", "y"].map((end) => [
            `s${side[0].toUpperCase()}${side.slice(1)}Pad${end.toUpperCase()}`,
            whole(body[`trackpad_${side}`]?.[end]),
          ]),
        ),
      ),
    }),
  ],
  [
    2,
    "RegisterForNotifyGyroQuaternionStateChanged",
    ({ gyro_filtered_quaternion: q = {} }) => ({
      flSoftwareQuatW: q.w,
      flSoftwareQuatX: q.x,
      flSoftwareQuatY: q.y,
      flSoftwareQuatZ: q.z,
    }),
  ],
  [
    3,
    "RegisterForNotifyGyroSpeedStateChanged",
    ({ gyro_filtered_speed: v = {} }) => ({
      flSoftwareGyroDegreesPerSecondPitch: v.pitch,
      flSoftwareGyroDegreesPerSecondYaw: v.yaw,
      flSoftwareGyroDegreesPerSecondRoll: v.roll,
    }),
  ],
  [
    4,
    "RegisterForNotifyGyroAccelerometerStateChanged",
    ({ trusted_gravity_1g: g = {} }) => ({
      flTrustedGravityVectorX: g.x,
      flTrustedGravityVectorY: g.y,
      flTrustedGravityVectorZ: g.z,
    }),
  ],
];

const users = new Map<string, number>();
export function watchFeed({ service, pads }: Feed, told: (state: any) => void): () => void {
  const states = new Map<number, any>(),
    on = new Set<number>();
  const heard = FLOWS.map(([, name, part]) =>
    service[name]?.((message: any) => {
      const body = message.Body().toObject(),
        index = body.controller_index ?? 0;
      if ((body.imu_index ?? 1) !== 1) return 1;
      const state = { ...states.get(index), ...part(body), unControllerIndex: index };
      state.unPacketNum = (state.unPacketNum ?? 0) + 1;
      states.set(index, state);
      told(state);
      return 1;
    }),
  );
  const ask = (what: "StartControllerStateFlow" | "EndControllerStateFlow", index: number) =>
    FLOWS.forEach(([flow_mode]) => {
      const id = `${index}:${flow_mode}`,
        start = what[0] === "S",
        before = users.get(id) ?? 0;
      users.set(id, before + (start ? 1 : -1));
      if (before !== (start ? 0 : 1)) return;
      Promise.resolve(service[what]({ controller_index: index, flow_mode })).catch(() => {});
    });
  const follow = () => {
    const now = pads();
    on.forEach(
      (index) => now.includes(index) || (on.delete(index), states.delete(index), ask("EndControllerStateFlow", index)),
    );
    now.forEach((index) => on.has(index) || (on.add(index), ask("StartControllerStateFlow", index)));
  };
  follow();
  const timer = setInterval(follow, 1000);
  return () => {
    clearInterval(timer);
    heard.forEach((one) => one?.unregister?.());
    on.forEach((index) => ask("EndControllerStateFlow", index));
  };
}

export function watchHeld(told: (held: Held, state?: any) => void, feed?: Feed): () => void {
  const input = (globalThis as any).SteamClient?.Input;
  let stated = false;
  const state = (one: any) => {
    stated = true;
    told(heldOf(one), one);
  };
  const pressed = new Map<number, Set<Key>>();
  const states = input?.RegisterForControllerStateChanges?.((changes: any[]) => changes.forEach(state));
  const fed = feed && watchFeed(feed, state);
  const single = input?.RegisterForControllerInputMessages?.((index: number, button: number, down: boolean) => {
    const key = MESSAGES[button];
    if (stated || !key) return;
    const keys = pressed.get(index) ?? new Set<Key>();
    pressed.set(index, keys);
    if (down) keys.add(key);
    else keys.delete(key);
    told({ index, keys: new Set(keys), left: [0, 0], right: [0, 0], l2: +keys.has("l2"), r2: +keys.has("r2") });
  });
  return () => {
    fed?.();
    states?.unregister?.();
    single?.unregister?.();
  };
}

const SIGNS: Partial<Record<PadKind, Partial<Record<Key, string>>>> = {
  dualsense: { a: "✕", b: "○", x: "□", y: "△", view: "Create", menu: "Options" },
  dualshock: { a: "✕", b: "○", x: "□", y: "△", view: "Share", menu: "Options" },
  xbox: { l1: "LB", r1: "RB", l2: "LT", r2: "RT", l3: "LS", r3: "RS" },
  switch: { a: "B", b: "A", x: "Y", y: "X", view: "−", menu: "+", l1: "L", r1: "R", l2: "ZL", r2: "ZR" },
};
const PLAIN: Partial<Record<Key, string>> = {
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  view: "View",
  menu: "Menu",
  steam: "Steam",
  quick: "…",
  pad: "Touchpad",
  lpad: "Pad L",
  rpad: "Pad R",
};
export const signOf = (kind: PadKind, key: Key) => SIGNS[kind]?.[key] ?? PLAIN[key] ?? key.toUpperCase();
