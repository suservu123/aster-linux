import { currentSettings } from "./settings";
import { noise } from "./sounds";

/** A trailer's sound as in a cinema: what compression took is made anew, then it is widened and given a hall. */
export interface Hall { context: BaseAudioContext; input: GainNode; plain: GainNode; full: GainNode }

/** Folding a wave over doubles its pitch, and does so alike at any volume. */
const FOLD = new Float32Array([1, 0, 1]);

export function openHall(context: BaseAudioContext): Hall {
  const gain = (value: number) => new GainNode(context, { gain: value });
  const filter = (type: BiquadFilterType, frequency: number, more: BiquadFilterOptions = {}) => new BiquadFilterNode(context, { type, frequency, ...more });
  const chain = (...nodes: AudioNode[]) => void nodes.reduce((from, to) => from.connect(to));
  const input = new GainNode(context, { channelCount: 2, channelCountMode: "explicit" }), plain = gain(1), full = gain(0), mix = gain(0.54);

  chain(input, plain, context.destination);
  chain(input, filter("lowshelf", 95, { gain: 5 }), filter("peaking", 2800, { gain: 1.2, Q: 0.7 }), filter("highshelf", 9000, { gain: 1.5 }), mix);
  // Bass a small speaker cannot play is heard through its overtones.
  chain(input, new GainNode(context, { channelCount: 1, channelCountMode: "explicit" }), filter("lowpass", 110), new WaveShaperNode(context, { curve: FOLD }),
    filter("highpass", 60), filter("lowpass", 260), gain(0.5), mix);
  // The top octave, thinned out by compression, is made from the one below it.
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
  chain(send, filter("highpass", 220), hall, filter("lowpass", 6500), gain(1.1), mix);

  chain(mix, new DynamicsCompressorNode(context, { threshold: -5, knee: 4, ratio: 20, attack: 0.003, release: 0.2 }), full, context.destination);
  return { context, input, plain, full };
}

export function setHall({ context, plain, full }: Hall, on: boolean, seconds = 0.25) {
  plain.gain.setTargetAtTime(on ? 0 : 1, context.currentTime, seconds / 3);
  full.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, seconds / 3);
}

interface Live extends Hall { context: AudioContext; heard: Set<HTMLVideoElement>; rest?: ReturnType<typeof setTimeout> }
let live: Live | undefined;
const sources = new WeakMap<HTMLVideoElement, MediaElementAudioSourceNode>();

/** Sends the sound of `video` through the hall. Until the browser allows that, it is heard as it is. */
export function enterHall(video: HTMLVideoElement) {
  if (!currentSettings().cinema || live?.heard.has(video)) return;
  try {
    live ??= { ...openHall(new AudioContext()), heard: new Set() } as Live;
    const hall = live;
    clearTimeout(hall.rest);
    hall.heard.add(video);
    setHall(hall, true, 0.01);
    hall.context.resume().then(() => {
      if (!hall.heard.has(video)) return;
      const source = hall.context.createMediaElementSource(video);
      sources.set(video, source);
      source.connect(hall.input);
    }).catch((error) => console.warn("[Aster] cinema sound", error));
  } catch (error) {
    console.warn("[Aster] cinema sound", error);
  }
}

export function leaveHall(video: HTMLVideoElement) {
  const hall = live;
  if (!hall?.heard.delete(video)) return;
  sources.get(video)?.disconnect();
  // Silent, it would still keep a processor core awake.
  if (!hall.heard.size) hall.rest = setTimeout(() => void hall.context.suspend(), 5000);
}

/** The setting was changed: heard at once in `videos`. */
export function tuneHall(videos: Iterable<HTMLVideoElement>) {
  const { cinema } = currentSettings();
  if (cinema) for (const video of videos) enterHall(video);
  if (live) setHall(live, cinema);
}

export function closeHall() {
  clearTimeout(live?.rest);
  void live?.context.close();
  live = undefined;
}
