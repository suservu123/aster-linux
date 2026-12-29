// What the player holds down, from the two ways Steam tells it.

export type Key = "a" | "b" | "x" | "y" | "up" | "right" | "down" | "left" | "l1" | "r1" | "l2" | "r2" | "l3" | "r3" | "view" | "menu" | "steam" | "quick" | "pad" | "lpad" | "rpad" | "l4" | "r4" | "l5" | "r5";
export interface Held { index: number; keys: Set<Key>; /** -1 to 1, right and down positive. */ left: [number, number]; right: [number, number]; /** 0 to 1. */ l2: number; r2: number }

/** Bit by bit, as Steam's own list of its buttons has them; the upper half is a number of its own. */
const LOWER: Partial<Record<number, Key>> = { 0: "r2", 1: "l2", 2: "r1", 3: "l1", 4: "y", 5: "b", 6: "x", 7: "a", 8: "up", 9: "right", 10: "left", 11: "down", 12: "view", 13: "steam", 14: "menu", 15: "l5", 16: "r5", 17: "lpad", 18: "rpad", 22: "l3", 26: "r3", 28: "pad" };
const UPPER: Partial<Record<number, Key>> = { 9: "l4", 10: "r4", 18: "quick" };
/** The numbers of Steam's messages about one button. */
const MESSAGES: Partial<Record<number, Key>> = { 0: "a", 1: "b", 2: "x", 3: "y", 4: "up", 5: "right", 6: "down", 7: "left", 8: "menu", 9: "view", 25: "l3", 28: "l2", 29: "r2", 30: "l1", 31: "r1", 32: "l5", 33: "r5", 34: "steam", 35: "view", 36: "menu", 37: "lpad", 39: "rpad", 41: "r3", 44: "l4", 45: "r4" };

const part = (value: unknown) => Math.max(-1, Math.min(1, (Number(value) || 0) / 32767));
const bits = (value: unknown, names: typeof LOWER) => Object.entries(names).flatMap(([bit, key]) => (((Number(value) || 0) >>> Number(bit)) & 1 ? [key!] : []));

export function heldOf(state: any): Held {
  return {
    index: state.unControllerIndex ?? -1, keys: new Set([...bits(state.ulButtons, LOWER), ...bits(state.ulUpperButtons, UPPER)]),
    left: [part(state.sLeftStickX), -part(state.sLeftStickY)], right: [part(state.sRightStickX), -part(state.sRightStickY)],
    l2: Math.max(0, part(state.sTriggerL)), r2: Math.max(0, part(state.sTriggerR)),
  };
}

/** Calls `told` at every change, with Steam's own state where there is one. Whole states say more; single messages fill in where Steam sends no states. */
export function watchHeld(told: (held: Held, state?: any) => void): () => void {
  const input = (globalThis as any).SteamClient?.Input;
  let whole = false;
  const pressed = new Map<number, Set<Key>>();
  const states = input?.RegisterForControllerStateChanges?.((changes: any[]) => {
    whole = true;
    changes.forEach((one) => told(heldOf(one), one));
  });
  const single = input?.RegisterForControllerInputMessages?.((index: number, button: number, down: boolean) => {
    const key = MESSAGES[button];
    if (whole || !key) return;
    const keys = pressed.get(index) ?? new Set<Key>();
    pressed.set(index, keys);
    if (down) keys.add(key);
    else keys.delete(key);
    told({ index, keys: new Set(keys), left: [0, 0], right: [0, 0], l2: +keys.has("l2"), r2: +keys.has("r2") });
  });
  return () => {
    states?.unregister?.();
    single?.unregister?.();
  };
}
