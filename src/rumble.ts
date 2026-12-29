// Vibration for a test: always for a time, never for longer.
export interface Motors { how: "pad" | "steam"; run: (left: number, right: number, seconds: number) => void; stop: () => void }
export const LONGEST = 3;

/** Whatever can shake this controller from here; none where nothing can. */
export function motorsOf(win: Window, index: number, type: number | undefined): Motors | null {
  let timer: ReturnType<typeof setTimeout> | undefined, beat: ReturnType<typeof setInterval> | undefined;
  const quiet = () => { clearTimeout(timer); clearInterval(beat); };
  // With several of them one could not tell which is ours.
  const pads = [...(win.navigator.getGamepads?.() ?? [])].filter((one) => one?.connected), actuator: any = pads.length === 1 ? pads[0]!.vibrationActuator : null;
  if (actuator?.playEffect) return {
    how: "pad",
    run(left, right, seconds) { quiet(); void actuator.playEffect("dual-rumble", { duration: Math.min(seconds, LONGEST) * 1000, strongMagnitude: left, weakMagnitude: right })?.catch?.(() => {}); },
    stop() { quiet(); void actuator.reset?.()?.catch?.(() => {}); },
  };
  const input = (globalThis as any).SteamClient?.Input;
  // Steam's own interface sends haptics to these two alone: the Deck and the Steam Controller of 2025.
  if ((type !== 4 && type !== 10) || !input?.TriggerSimpleHapticEvent) return null;
  return {
    how: "steam",
    run(left, right, seconds) {
      quiet();
      // shortcut: the sides are 0, 1 and both 2 as Steam's code suggests; swap them if a real Deck shows otherwise.
      const tick = () => input.TriggerSimpleHapticEvent(index, left && right ? 2 : left ? 0 : 1, 2, 1, Math.round(-24 + 24 * Math.max(left, right)));
      tick();
      beat = setInterval(tick, 60);
      timer = setTimeout(quiet, Math.min(seconds, LONGEST) * 1000);
    },
    stop: quiet,
  };
}
