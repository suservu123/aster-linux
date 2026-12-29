import { note } from "./log";
import { liftAt, systemVolume, type Lift } from "./loudness";
import { currentSettings, type Audio } from "./settings";
import { noise, ring } from "./sounds";

/** A trailer's sound as in a cinema: brightened, widened and given a hall. */
export interface Hall { context: BaseAudioContext; input: GainNode; plain: GainNode; full: GainNode; /** What the ways to listen differ in. */ knobs: Record<Knob, AudioParam>; /** Loudness compensation, before all else. */ lift: Record<keyof Lift, AudioParam> }
type Knob = "bass" | "deep" | "voice" | "wide" | "room" | "threshold" | "ratio" | "release" | "loud";
/** Headphones have bass and width of their own: there the voice and a small room matter. At night bangs come down to the voices. */
const WAYS: Record<Exclude<Audio, "original">, Record<Knob, number>> = {
  cinema: { bass: 5, deep: 0.5, voice: 1.2, wide: 0.75, room: 1.1, threshold: -5, ratio: 20, release: 0.2, loud: 0.54 },
  headphones: { bass: 2.5, deep: 0, voice: 2.2, wide: 0.35, room: 0.5, threshold: -5, ratio: 20, release: 0.2, loud: 0.62 },
  night: { bass: -7, deep: 0, voice: 4, wide: 0.2, room: 0.15, threshold: -32, ratio: 8, release: 0.35, loud: 0.8 },
};

/** Folding a wave over doubles its pitch, and does so alike at any volume. */
const FOLD = new Float32Array([1, 0, 1]);

export function openHall(context: BaseAudioContext): Hall {
  const gain = (value: number) => new GainNode(context, { gain: value });
  const filter = (type: BiquadFilterType, frequency: number, more: BiquadFilterOptions = {}) => new BiquadFilterNode(context, { type, frequency, ...more });
  const chain = (...nodes: AudioNode[]) => void nodes.reduce((from, to) => from.connect(to));
  const input = new GainNode(context, { channelCount: 2, channelCountMode: "explicit" }), plain = gain(1), full = gain(0), mix = gain(0.54);
  const low = filter("lowshelf", 95, { gain: 5 }), mid = filter("peaking", 2800, { gain: 1.2, Q: 0.7 }), deep = gain(0.5), room = gain(1.1);
  const press = new DynamicsCompressorNode(context, { threshold: -5, knee: 4, ratio: 20, attack: 0.003, release: 0.2 });

  const door = new GainNode(context, { channelCount: 2, channelCountMode: "explicit" }), bass = filter("lowshelf", 120), treble = filter("highshelf", 7000), level = gain(1);
  chain(door, bass, treble, level, input);
  chain(input, plain, context.destination);
  chain(input, low, mid, filter("highshelf", 9000, { gain: 1.5 }), mix);
  // Bass a small speaker cannot play is heard through its overtones.
  chain(input, new GainNode(context, { channelCount: 1, channelCountMode: "explicit" }), filter("lowpass", 110), new WaveShaperNode(context, { curve: FOLD }),
    filter("highpass", 60), filter("lowpass", 260), deep, mix);
  // More sparkle in the top octave, made from the one below it.
  chain(input, filter("highpass", 5500), filter("lowpass", 10000), new WaveShaperNode(context, { curve: FOLD, oversample: "2x" }),
    filter("highpass", 10500), filter("highpass", 10500), gain(0.45), mix);

  // Only what differs between left and right is widened: voices stay in the middle, bass stays firm.
  const ears = new ChannelSplitterNode(context, { numberOfOutputs: 2 }), right = gain(-1), side = gain(1), wide = gain(0.75), sides = new ChannelMergerNode(context, { numberOfInputs: 2 });
  input.connect(ears);
  ears.connect(side, 0);
  ears.connect(right, 1);
  right.connect(side);
  chain(side, filter("highpass", 180), wide, sides, mix);
  wide.connect(gain(-1)).connect(sides, 0, 1);

  // The hall answers mostly the sides too, so that voices stay clear.
  const send = gain(1), hall = new ConvolverNode(context, { buffer: noise(context, 1.6, (t) => (t < 0.02 ? 0 : Math.exp(-4.5 * t))) });
  side.connect(send);
  chain(input, gain(0.3), send);
  chain(send, filter("highpass", 220), hall, filter("lowpass", 6500), room, mix);

  chain(mix, press, full, context.destination);
  return { context, input: door, plain, full, lift: { bass: bass.gain, treble: treble.gain, level: level.gain }, knobs: {
    bass: low.gain, deep: deep.gain, voice: mid.gain, wide: wide.gain, room: room.gain, threshold: press.threshold, ratio: press.ratio, release: press.release, loud: mix.gain,
  } };
}

/** What is lifted at the volume of now. */
export const liftNow = () => liftAt(currentSettings().volume / 100, systemVolume(), currentSettings().loudness);

export function setHall({ context, plain, full, knobs, lift }: Hall, way: Audio, seconds = 0.25, now = liftNow()) {
  for (const [part, value] of Object.entries(now)) lift[part as keyof Lift].setTargetAtTime(part === "level" ? 10 ** (value / 20) : value, context.currentTime, seconds / 3);
  const on = way !== "original";
  if (on) for (const [knob, value] of Object.entries(WAYS[way])) knobs[knob as Knob].setTargetAtTime(value, context.currentTime, seconds / 3);
  plain.gain.setTargetAtTime(on ? 0 : 1, context.currentTime, seconds / 3);
  full.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, seconds / 3);
}

interface Live extends Hall { context: AudioContext; heard: Set<HTMLVideoElement>; rest?: ReturnType<typeof setTimeout> }
let live: Live | undefined;
const sources = new WeakMap<HTMLVideoElement, MediaElementAudioSourceNode>();

const isPlain = () => currentSettings().audio === "original" && currentSettings().loudness === "off";

/** Sends the sound of `video` through the hall. Until the browser allows that, it is heard as it is. */
export function enterHall(video: HTMLVideoElement) {
  if (isPlain() || live?.heard.has(video)) return;
  try {
    live ??= { ...openHall(new AudioContext()), heard: new Set() } as Live;
    const hall = live;
    clearTimeout(hall.rest);
    hall.heard.add(video);
    setHall(hall, currentSettings().audio, 0.01);
    hall.context.resume().then(() => {
      if (!hall.heard.has(video)) return;
      const source = hall.context.createMediaElementSource(video);
      sources.set(video, source);
      source.connect(hall.input);
    }).catch((error) => note("cinema sound", error));
  } catch (error) {
    note("cinema sound", error);
  }
}

export function leaveHall(video: HTMLVideoElement) {
  const hall = live;
  if (!hall?.heard.delete(video)) return;
  sources.get(video)?.disconnect();
  if (hall.heard.size) return;
  // Awake, it holds the whole screen to the frame rate of the video that left, and a processor core with it.
  hall.full.gain.setTargetAtTime(0, hall.context.currentTime, 0.06);
  hall.rest = setTimeout(() => void hall.context.suspend(), 300);
}

/** The setting was changed: heard at once in `videos`. */
export function tuneHall(videos: Iterable<HTMLVideoElement>) {
  const { audio } = currentSettings();
  if (!isPlain()) for (const video of videos) enterHall(video);
  if (live) setHall(live, audio);
}

/** A few of our own sounds through the hall, from left to right, as `way` makes trailers sound. Gives what measures them. */
export async function hearSample(way: Audio): Promise<AnalyserNode | null> {
  try {
    live ??= { ...openHall(new AudioContext()), heard: new Set() } as Live;
    const hall = live, { context } = hall;
    clearTimeout(hall.rest);
    setHall(hall, way, 0.01);
    await context.resume();
    const meter = new AnalyserNode(context, { fftSize: 128, smoothingTimeConstant: 0.7 });
    hall.plain.connect(meter);
    hall.full.connect(meter);
    const room = { context, near: hall.input, far: new GainNode(context), volume: hall.input, wind: noise(context, 1.3, () => 1) };
    (["into", "move", "move", "ok"] as const).forEach((name, i) => setTimeout(() => live === hall && ring(room, name, (i - 1.5) / 1.5), i * 420));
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
