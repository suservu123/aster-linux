// Interface sounds, made in code.
//
// Uses: ../core/log.ts, ../core/settings.ts
// Used by: ../animation/Waking.tsx, ../animation/launch/Launch.tsx, ../controller/ControllerLab.tsx,
//   ../home/TonightReel.tsx, ../home/controls/actions.ts, ../home/controls/buttons.ts, ../home/controls/dpad.ts,
//   ../home/controls/list.ts, ../home/controls/paging.ts, ../home/hooks/useHomeState.ts, ../index.tsx,
//   ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx, ../pages/settings/Audio.tsx, ./cinema.ts

import { note } from "../core/log.ts";
import { currentSettings } from "../core/settings.ts";

const [C3, G3, C4, G4, C5, D5, E5, G5, C6, E6] = [130.8, 196, 261.6, 392, 523.3, 587.3, 659.3, 784, 1046.5, 1318.5];
interface Tone {
  at?: number;
  hz: number;
  long: number;
  loud: number;
}
interface Sound {
  tones: Tone[];
  air?: { from: number; to: number; long: number; loud: number };
  room: number;
}

const ORDER = [
  "wake",
  "turn",
  "mark",
  "rise",
  "launch",
  "show",
  "hide",
  "into",
  "out",
  "tab",
  "ok",
  "edge",
  "move",
] as const;
type Name = (typeof ORDER)[number];

const SOUNDS: Record<Name, Sound> = {
  wake: {
    tones: [
      { hz: C3, long: 2.4, loud: 0.16 },
      { hz: G4, long: 1.8, loud: 0.12 },
      { at: 0.1, hz: D5, long: 1.6, loud: 0.08 },
      { at: 0.62, hz: E6, long: 0.4, loud: 0.05 },
      { at: 1.12, hz: G5, long: 0.4, loud: 0.06 },
    ],
    air: { from: 300, to: 2600, long: 0.6, loud: 0.25 },
    room: 1,
  },
  turn: { tones: [], air: { from: 400, to: 3400, long: 0.7, loud: 0.8 }, room: 0.8 },
  mark: {
    tones: [
      { hz: C3, long: 2.6, loud: 0.22 },
      { hz: G3, long: 2.2, loud: 0.14 },
      { at: 0.03, hz: C5, long: 1.6, loud: 0.13 },
      { at: 0.07, hz: G5, long: 1.6, loud: 0.11 },
      { at: 0.11, hz: E6, long: 1.8, loud: 0.07 },
    ],
    room: 1.1,
  },
  rise: {
    tones: [
      { at: 0.2, hz: E5, long: 0.7, loud: 0.08 },
      { at: 0.32, hz: G5, long: 0.7, loud: 0.08 },
      { at: 0.44, hz: C6, long: 0.8, loud: 0.07 },
      { at: 0.78, hz: C5, long: 1.2, loud: 0.14 },
      { at: 0.8, hz: C4, long: 1.4, loud: 0.14 },
    ],
    air: { from: 2400, to: 500, long: 0.8, loud: 0.5 },
    room: 0.9,
  },
  launch: {
    tones: [
      { hz: C3, long: 2.2, loud: 0.21 },
      { hz: G3, long: 2, loud: 0.13 },
      { at: 0.1, hz: C5, long: 1.4, loud: 0.13 },
      { at: 0.2, hz: G5, long: 1.4, loud: 0.12 },
      { at: 0.3, hz: C6, long: 1.5, loud: 0.11 },
      { at: 0.42, hz: E6, long: 1.7, loud: 0.09 },
    ],
    air: { from: 250, to: 5000, long: 0.9, loud: 0.07 },
    room: 0.9,
  },
  show: {
    tones: [
      { hz: G4, long: 0.4, loud: 0.3 },
      { at: 0.06, hz: D5, long: 0.6, loud: 0.3 },
    ],
    room: 0.6,
  },
  hide: {
    tones: [
      { hz: D5, long: 0.35, loud: 0.26 },
      { at: 0.06, hz: G4, long: 0.5, loud: 0.3 },
    ],
    room: 0.55,
  },
  into: {
    tones: [
      { hz: C4, long: 0.8, loud: 0.26 },
      { hz: C5, long: 0.6, loud: 0.2 },
      { at: 0.07, hz: G5, long: 0.8, loud: 0.2 },
      { at: 0.15, hz: E6, long: 1, loud: 0.14 },
    ],
    air: { from: 400, to: 3200, long: 0.35, loud: 0.07 },
    room: 0.8,
  },
  out: {
    tones: [
      { hz: G5, long: 0.4, loud: 0.16 },
      { at: 0.07, hz: C5, long: 0.6, loud: 0.17 },
      { at: 0.07, hz: C4, long: 0.6, loud: 0.17 },
    ],
    air: { from: 2600, to: 350, long: 0.3, loud: 0.05 },
    room: 0.7,
  },
  tab: {
    tones: [
      { hz: E5, long: 0.35, loud: 0.26 },
      { at: 0.04, hz: C6, long: 0.4, loud: 0.16 },
    ],
    air: { from: 700, to: 2600, long: 0.2, loud: 0.08 },
    room: 0.55,
  },
  ok: {
    tones: [
      { hz: C4, long: 0.22, loud: 0.34 },
      { hz: C5, long: 0.45, loud: 0.28 },
      { at: 0.045, hz: G5, long: 0.6, loud: 0.26 },
    ],
    room: 0.6,
  },
  edge: {
    tones: [
      { hz: C3, long: 0.2, loud: 0.6 },
      { hz: G3, long: 0.12, loud: 0.3 },
    ],
    room: 0.3,
  },
  move: { tones: [{ hz: C5, long: 0.32, loud: 0.38 }], room: 0.45 },
};
const stepNote = (x: number, y: number) => (y < 0 ? G5 : y > 0 ? C5 : x < 0 ? D5 : E5);

const PARTIALS = [
  [1, 1, 1],
  [1.004, 0.4, 0.9],
  [2, 0.26, 0.5],
  [3.01, 0.1, 0.28],
  [5.4, 0.04, 0.1],
];

export function noise(context: BaseAudioContext, seconds: number, shape: (t: number) => number) {
  const buffer = context.createBuffer(2, Math.ceil(context.sampleRate * seconds), context.sampleRate);
  for (const channel of [0, 1]) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / context.sampleRate);
  }
  return buffer;
}

export interface Room {
  context: BaseAudioContext;
  near: GainNode;
  far: GainNode;
  volume: GainNode;
  wind: AudioBuffer;
}

export function openRoom(context: BaseAudioContext): Room {
  const near = context.createGain(),
    far = context.createGain(),
    volume = context.createGain();
  const echo = context.createConvolver(),
    soft = context.createBiquadFilter(),
    limiter = context.createDynamicsCompressor();
  echo.buffer = noise(context, 2.2, (t) => (t < 0.025 ? 0 : Math.exp(-3 * t)));
  soft.type = "lowpass";
  soft.frequency.value = 3800;
  limiter.threshold.value = -6;
  limiter.ratio.value = 20;
  far.connect(echo).connect(soft).connect(volume);
  near.connect(volume).connect(limiter).connect(context.destination);
  return { context, near, far, volume, wind: noise(context, 1.3, () => 1) };
}

export function ring({ context, near, far, wind }: Room, name: Name, x = 0, y = 0) {
  const { tones, air, room } = SOUNDS[name];
  const start = context.currentTime + 0.005;
  const place = context.createPanner(),
    send = context.createGain();
  place.panningModel = "HRTF";
  place.distanceModel = "linear";
  place.rolloffFactor = 0;
  place.positionX.value = x * 1.6;
  place.positionY.value = -y * 0.3;
  place.positionZ.value = -1;
  send.gain.value = room;
  place.connect(near);
  place.connect(send).connect(far);
  const play = (
    source: AudioScheduledSourceNode,
    through: AudioNode,
    at: number,
    long: number,
    loud: number,
    attack: number,
  ) => {
    const level = context.createGain();
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(loud, at + attack);
    level.gain.exponentialRampToValueAtTime(0.0001, at + attack + long);
    through.connect(level).connect(place);
    source.start(at);
    source.stop(at + attack + long);
  };
  for (const { at = 0, hz, long, loud } of tones) {
    for (const [ratio, share, lasting] of PARTIALS) {
      const tone = context.createOscillator();
      tone.frequency.value = (name === "move" ? stepNote(x, y) : hz) * ratio;
      play(tone, tone, start + at, long * lasting, loud * share, 0.004);
    }
  }
  if (air) {
    const breath = context.createBufferSource(),
      band = context.createBiquadFilter();
    breath.buffer = wind;
    band.type = "bandpass";
    band.Q.value = 1.4;
    band.frequency.setValueAtTime(air.from, start);
    band.frequency.exponentialRampToValueAtTime(air.to, start + air.long);
    breath.connect(band);
    play(breath, band, start, air.long * 0.6, air.loud, air.long * 0.4);
  }
}

let live: (Room & { context: AudioContext }) | undefined;
const open = () =>
  (live ??= openRoom(new AudioContext({ latencyHint: "interactive" })) as Room & { context: AudioContext });
let asleep: ReturnType<typeof setTimeout> | undefined;
let next: { name: Name; x: number; y: number } | undefined;

export function sound(name: Name, x = 0, y = 0) {
  if (next) {
    if (ORDER.indexOf(name) < ORDER.indexOf(next.name)) next = { name, x, y };
    return;
  }
  next = { name, x, y };
  setTimeout(async () => {
    const wanted = next!,
      asked = performance.now(),
      level = currentSettings().muted ? 0 : currentSettings().clicks / 100;
    next = undefined;
    if (!level) return;
    try {
      const { context, volume } = open();
      if (context.state !== "running") await context.resume();
      if (performance.now() - asked > 500) return;
      volume.gain.value = 1.6 * level;
      ring(live!, wanted.name, wanted.x, wanted.y);
      clearTimeout(asleep);
      asleep = setTimeout(() => void context.suspend(), 15000);
    } catch (error) {
      note("no sound", error);
    }
  });
}

export function warmSounds() {
  if (live || !currentSettings().clicks) return;
  try {
    void open().context.suspend();
  } catch {}
}

export function closeSounds() {
  clearTimeout(asleep);
  void live?.context.close();
  live = undefined;
}
