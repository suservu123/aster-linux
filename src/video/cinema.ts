// Sound "hall" effect and bass boost.
//
// Uses: ../core/log.ts, ../core/settings.ts, ./loudness.ts, ./sounds.ts
// Used by: ../index.tsx, ../pages/settings/Audio.tsx, ./player/playIn.ts, ./player/youtubeSound.ts, ./trailer.tsx

import { note } from "../core/log.ts";
import { liftAt, systemVolume, type Lift } from "./loudness.ts";
import { currentSettings, type Audio } from "../core/settings.ts";
import { noise, ring } from "./sounds.ts";

export interface Hall {
  context: BaseAudioContext;
  input: GainNode;
  plain: GainNode;
  full: GainNode;
  knobs: Record<Knob, AudioParam>;
  lift: Record<keyof Lift, AudioParam>;
}
type Knob = "bass" | "deep" | "voice" | "wide" | "room" | "threshold" | "ratio" | "release" | "loud";
const WAYS: Record<Exclude<Audio, "original">, Record<Knob, number>> = {
  cinema: { bass: 5, deep: 0.5, voice: 1.2, wide: 0.75, room: 1.1, threshold: -5, ratio: 20, release: 0.2, loud: 0.54 },
  headphones: {
    bass: 2.5,
    deep: 0,
    voice: 2.2,
    wide: 0.35,
    room: 0.5,
    threshold: -5,
    ratio: 20,
    release: 0.2,
    loud: 0.62,
  },
  night: { bass: -7, deep: 0, voice: 4, wide: 0.2, room: 0.15, threshold: -32, ratio: 8, release: 0.35, loud: 0.8 },
};

const FOLD = new Float32Array([1, 0, 1]);

export function openHall(context: BaseAudioContext): Hall {
  const gain = (value: number) => new GainNode(context, { gain: value });
  const filter = (type: BiquadFilterType, frequency: number, more: BiquadFilterOptions = {}) =>
    new BiquadFilterNode(context, { type, frequency, ...more });
  const chain = (...nodes: AudioNode[]) => void nodes.reduce((from, to) => from.connect(to));
  const input = new GainNode(context, { channelCount: 2, channelCountMode: "explicit" }),
    plain = gain(1),
    full = gain(0),
    mix = gain(0.54);
  const low = filter("lowshelf", 95, { gain: 5 }),
    mid = filter("peaking", 2800, { gain: 1.2, Q: 0.7 }),
    deep = gain(0.5),
    room = gain(1.1);
  const press = new DynamicsCompressorNode(context, { threshold: -5, knee: 4, ratio: 20, attack: 0.003, release: 0.2 });

  const door = new GainNode(context, { channelCount: 2, channelCountMode: "explicit" }),
    bass = filter("lowshelf", 120),
    treble = filter("highshelf", 7000),
    level = gain(1);
  chain(door, bass, treble, level, input);
  chain(input, plain, context.destination);
  chain(input, low, mid, filter("highshelf", 9000, { gain: 1.5 }), mix);
  chain(
    input,
    new GainNode(context, { channelCount: 1, channelCountMode: "explicit" }),
    filter("lowpass", 110),
    new WaveShaperNode(context, { curve: FOLD }),
    filter("highpass", 60),
    filter("lowpass", 260),
    deep,
    mix,
  );
  chain(
    input,
    filter("highpass", 5500),
    filter("lowpass", 10000),
    new WaveShaperNode(context, { curve: FOLD, oversample: "2x" }),
    filter("highpass", 10500),
    filter("highpass", 10500),
    gain(0.45),
    mix,
  );

  const ears = new ChannelSplitterNode(context, { numberOfOutputs: 2 }),
    right = gain(-1),
    side = gain(1),
    wide = gain(0.75),
    sides = new ChannelMergerNode(context, { numberOfInputs: 2 });
  input.connect(ears);
  ears.connect(side, 0);
  ears.connect(right, 1);
  right.connect(side);
  chain(side, filter("highpass", 180), wide, sides, mix);
  wide.connect(gain(-1)).connect(sides, 0, 1);

  const send = gain(1),
    hall = new ConvolverNode(context, { buffer: noise(context, 1.6, (t) => (t < 0.02 ? 0 : Math.exp(-4.5 * t))) });
  side.connect(send);
  chain(input, gain(0.3), send);
  chain(send, filter("highpass", 220), hall, filter("lowpass", 6500), room, mix);

  chain(mix, press, full, context.destination);
  return {
    context,
    input: door,
    plain,
    full,
    lift: { bass: bass.gain, treble: treble.gain, level: level.gain },
    knobs: {
      bass: low.gain,
      deep: deep.gain,
      voice: mid.gain,
      wide: wide.gain,
      room: room.gain,
      threshold: press.threshold,
      ratio: press.ratio,
      release: press.release,
      loud: mix.gain,
    },
  };
}

export const liftNow = () => liftAt(currentSettings().volume / 100, systemVolume(), currentSettings().loudness);

export function setHall({ context, plain, full, knobs, lift }: Hall, way: Audio, seconds = 0.25, now = liftNow()) {
  for (const [part, value] of Object.entries(now))
    lift[part as keyof Lift].setTargetAtTime(
      part === "level" ? 10 ** (value / 20) : value,
      context.currentTime,
      seconds / 3,
    );
  const on = way !== "original";
  if (on)
    for (const [knob, value] of Object.entries(WAYS[way]))
      knobs[knob as Knob].setTargetAtTime(value, context.currentTime, seconds / 3);
  plain.gain.setTargetAtTime(on ? 0 : 1, context.currentTime, seconds / 3);
  full.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, seconds / 3);
}

interface Live extends Hall {
  context: AudioContext;
  heard: Set<HTMLVideoElement>;
  rest?: ReturnType<typeof setTimeout>;
}
let live: Live | undefined;
const sources = new WeakMap<HTMLVideoElement, MediaElementAudioSourceNode>();

const isPlain = () => currentSettings().audio === "original" && currentSettings().loudness === "off";

export function enterHall(video: HTMLVideoElement) {
  if (isPlain() || live?.heard.has(video)) return;
  try {
    live ??= { ...openHall(new AudioContext()), heard: new Set() } as Live;
    const hall = live;
    clearTimeout(hall.rest);
    hall.heard.add(video);
    setHall(hall, currentSettings().audio, 0.01);
    hall.context
      .resume()
      .then(() => {
        if (!hall.heard.has(video)) return;
        const source = hall.context.createMediaElementSource(video);
        sources.set(video, source);
        source.connect(hall.input);
      })
      .catch((error) => note("cinema sound", error));
  } catch (error) {
    note("cinema sound", error);
  }
}

export function leaveHall(video: HTMLVideoElement) {
  const hall = live;
  if (!hall?.heard.delete(video)) return;
  sources.get(video)?.disconnect();
  if (hall.heard.size) return;
  hall.full.gain.setTargetAtTime(0, hall.context.currentTime, 0.06);
  hall.rest = setTimeout(() => void hall.context.suspend(), 300);
}

export function tuneHall(videos: Iterable<HTMLVideoElement>) {
  const { audio } = currentSettings();
  if (!isPlain()) for (const video of videos) enterHall(video);
  if (live) setHall(live, audio);
}

export async function hearSample(way: Audio): Promise<AnalyserNode | null> {
  try {
    live ??= { ...openHall(new AudioContext()), heard: new Set() } as Live;
    const hall = live,
      { context } = hall;
    clearTimeout(hall.rest);
    setHall(hall, way, 0.01);
    await context.resume();
    const meter = new AnalyserNode(context, { fftSize: 128, smoothingTimeConstant: 0.7 });
    hall.plain.connect(meter);
    hall.full.connect(meter);
    const room = {
      context,
      near: hall.input,
      far: new GainNode(context),
      volume: hall.input,
      wind: noise(context, 1.3, () => 1),
    };
    (["into", "move", "move", "ok"] as const).forEach((name, i) =>
      setTimeout(() => live === hall && ring(room, name, (i - 1.5) / 1.5), i * 420),
    );
    hall.rest = setTimeout(() => {
      hall.plain.disconnect(meter);
      hall.full.disconnect(meter);
      if (!hall.heard.size) void context.suspend();
    }, 3200);
    return meter;
  } catch (error) {
    note("sound sample", error);
    return null;
  }
}

export function closeHall() {
  clearTimeout(live?.rest);
  void live?.context.close();
  live = undefined;
}
