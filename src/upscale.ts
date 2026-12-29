// Enlarges trailers smaller than the screen on the graphics chip with Anime4K's networks (anime4k.ts).
import { note } from "./log.ts";
import { MEDIUM, SMALL } from "./anime4k.ts";

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;

export interface Step { inputs: string[]; output: string | null; fragment: string }

/** mpv's shader hooks as WebGL programs. The last one draws to the screen, whose rows run the other way, or into `SHARP`. */
export function stepsOf(source: string, toScreen = true): Step[] {
  return source.split(/(?=\/\/!HOOK)/).filter((block) => block.trim()).map((block, i, all) => {
    const last = i === all.length - 1;
    const inputs = [...new Set([...block.matchAll(/^\/\/!BIND (\w+)/gm)].map((found) => found[1]))];
    const at = last && toScreen ? "vec2(gl_FragCoord.x, goal.y - gl_FragCoord.y) / goal" : "gl_FragCoord.xy / goal";
    return {
      inputs,
      output: last ? (toScreen ? null : "SHARP") : /^\/\/!SAVE (\w+)/m.exec(block)![1],
      fragment: `#version 300 es
precision highp float;
uniform vec2 goal; out vec4 color;
${inputs.map((name) => `uniform sampler2D ${name}_s;
#define ${name}_size vec2(textureSize(${name}_s, 0))
#define ${name}_pt (1. / ${name}_size)
#define ${name}_pos (${at})
#define ${name}_tex(p) texture(${name}_s, p)
#define ${name}_texOff(p) texture(${name}_s, ${name}_pos + vec2(p) * ${name}_pt)`).join("\n")}
${block.replace(/^\/\/!.*$/gm, "")}
void main() { color = vec4(hook().rgb${last ? ", 1" : ", 0"}); }`.replace("vec4(hook().rgb, 0)", "hook()"),
    };
  });
}

/** From the network's size to exactly the screen's (Catmull-Rom). */
const FIT = `//!HOOK MAIN
//!BIND MAIN
float near(float x) { x = abs(x); return x < 1. ? (1.5 * x - 2.5) * x * x + 1. : x < 2. ? ((-.5 * x + 2.5) * x - 4.) * x + 2. : 0.; }
vec4 hook() {
    vec2 p = MAIN_pos * MAIN_size - .5, f = fract(p);
    vec4 sum = vec4(0.);
    for (int y = -1; y < 3; y++) for (int x = -1; x < 3; x++)
        sum += near(float(x) - f.x) * near(float(y) - f.y) * MAIN_tex((floor(p) + vec2(x, y) + .5) * MAIN_pt);
    return clamp(sum, 0., 1.);
}`;
const WORTH = 1.2, WIDEST = 3840;

export interface Plan { size: [number, number]; passes: number }

/** The picture as large as the screen shows it, up to 4K, and how often the network doubles it on the way. Null when the video already fills the box. */
export function sharpPlan(width: number, height: number, boxWidth: number, boxHeight: number): Plan | null {
  const scale = Math.max(boxWidth / width, boxHeight / height);
  if (!(width > 0) || width > 1920 || scale <= WORTH) return null;
  const fit = Math.min(scale, WIDEST / width);
  return { size: [Math.round(width * fit), Math.round(height * fit)], passes: fit / 2 > WORTH && width * 2 <= 1920 ? 2 : 1 };
}

/** Whether the chip fell behind: a third of the pictures missing that both the video had and the screen could show. */
export const isBehind = (drawn: number, shown: number, seconds: number, hz: number) => Math.min(shown, hz * seconds) > drawn * 1.5;

/** Pictures a second the screen shows just now; with a variable rate the fastest it went. */
export const refreshRate = (win: Window) => new Promise<number>((done) => {
  let last = 0, left = 12, least = Infinity;
  const tick = (now: number) => {
    if (last && now > last) least = Math.min(least, now - last);
    last = now;
    if (left--) win.requestAnimationFrame(tick);
    else done(1000 / least);
  };
  win.requestAnimationFrame(tick);
});

/** Keeps a sharper copy over a playing `video`, made for the screen it is on, and made anew when that changes (a dock, a TV, another resolution). */
export function upscale(video: HTMLVideoElement, signal: AbortSignal, /** The lighter filter, whatever the size. */ light = false, /** The finer one, whatever the size. */ fine = false): void {
  const win = video.ownerDocument.defaultView!;
  let shown = "", running: AbortController | undefined, timer: ReturnType<typeof setTimeout>;
  const fit = () => {
    const ratio = win.devicePixelRatio;
    const plan = sharpPlan(video.videoWidth, video.videoHeight, video.clientWidth * ratio, video.clientHeight * ratio);
    if (signal.aborted || JSON.stringify(plan) === shown) return;
    shown = JSON.stringify(plan);
    running?.abort();
    const { signal: mine } = (running = new AbortController());
    if (plan) void refreshRate(win).then((hz) => sharpen(video, mine, plan, hz, fine ? false : light || undefined));
  };
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(fit, 400);
  };
  const watch = new ResizeObserver(later);
  watch.observe(video);
  win.addEventListener("resize", later);
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    watch.disconnect();
    win.removeEventListener("resize", later);
    running?.abort();
  }, { once: true });
  fit();
}

/** The middle colours of a picture, dark and light parts apart: a tint shows in the shadows first. */
export function tones(pixels: ArrayLike<number>): number[] {
  const sums = [0, 0, 0, 0, 0, 0], counts = [0, 0];
  for (let i = 0; i < pixels.length; i += 4) {
    const half = pixels[i] + pixels[i + 1] + pixels[i + 2] < 300 ? 0 : 1;
    counts[half]++;
    for (let c = 0; c < 3; c++) sums[half * 3 + c] += pixels[i + c];
  }
  return sums.map((sum, i) => Math.round(sum / Math.max(1, counts[i < 3 ? 0 : 1])));
}
export const isTinted = (before: number[], after: number[]) => before.some((tone, i) => Math.abs(tone - after[i]) > 4);

/** Some drivers hand a video to WebGL in other colours than they show it in: then it goes there by way of a plain canvas. */
let detour = false;

/** Without WebGL, or on a chip too slow for it, the plain video stays. */
function sharpen(video: HTMLVideoElement, signal: AbortSignal, { size: goal, passes }: Plan, hz: number, small = video.videoHeight > 900): void {
  const doc = video.ownerDocument;
  const { videoWidth: width, videoHeight: height } = video;
  if (signal.aborted) return;
  const canvas = doc.createElement("canvas");
  [canvas.width, canvas.height] = goal;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"))) return;
  const texture = () => {
    const made = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, made);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    return made;
  };
  const picture = texture();
  const textures = new Map([["MAIN", picture]]);
  const whole = goal[0] === width * 2 ** passes;
  const stages = Array.from({ length: passes }, (_, i) => ({
    at: [width * 2 ** i, height * 2 ** i] as const, out: [width * 2 ** (i + 1), height * 2 ** (i + 1)] as const,
    steps: stepsOf(small || i ? SMALL : MEDIUM, whole && i === passes - 1),
  }));
  if (!whole) stages.push({ at: goal, out: goal, steps: stepsOf(FIT) });
  const steps = stages.flatMap(({ at, out, steps }, stage) => steps.map(({ inputs, output, fragment }) => {
    // Each round starts from what the one before made.
    if (stage && textures.has("SHARP")) textures.set("MAIN", textures.get("SHARP")!), textures.delete("SHARP");
    const size = output && output !== "SHARP" ? at : out;
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    let buffer: WebGLFramebuffer | null = null;
    if (output) {
      const target = texture();
      gl.texStorage2D(gl.TEXTURE_2D, 1, output === "SHARP" ? gl.RGBA8 : gl.RGBA16F, ...size);
      textures.set(output, target);
      buffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    }
    return { program, buffer, inputs: inputs.map((name) => ({ name, from: textures.get(name)! })), size };
  }));

  const plainCanvas = (across: number, down: number) => {
    const made = doc.createElement("canvas");
    [made.width, made.height] = [across, down];
    return made.getContext("2d")!;
  };
  let copy = detour ? plainCanvas(width, height) : undefined;
  const tonesOf = (from: CanvasImageSource) => {
    const little = plainCanvas(64, 36);
    little.drawImage(from, 0, 0, 64, 36);
    return tones(little.getImageData(0, 0, 64, 36).data);
  };
  let request = 0, drawn = 0, from = 0, since = 0;
  const stop = () => {
    signal.removeEventListener("abort", stop);
    video.cancelVideoFrameCallback(request);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  const setUp = () => steps.every(({ program, inputs, size }) => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, "goal"), ...size);
    inputs.forEach(({ name }, i) => gl.uniform1i(gl.getUniformLocation(program, `${name}_s`), i));
    return true;
  });
  const draw = (now: number, { presentedFrames }: VideoFrameCallbackMetadata) => {
    if (gl.isContextLost() || (!drawn && !setUp())) return stop();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy ? (copy.drawImage(video, 0, 0, width, height), copy.canvas) : video);
    for (const { program, buffer, inputs, size } of steps) {
      gl.useProgram(program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.viewport(0, 0, ...size);
      inputs.forEach((input, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, input.from);
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!drawn++) {
      if (gl.getError()) return stop();
      const before = tonesOf(video), after = tonesOf(canvas);
      if (isTinted(before, after)) {
        note(`sharpening changed the colours${copy ? " again" : ""}: ${before} became ${after}`);
        if (copy) return stop();
        detour = true;
        copy = plainCanvas(width, height);
        drawn = 0;
        request = video.requestVideoFrameCallback(draw);
        return;
      }
      canvas.className = "sharp";
      video.after(canvas);
    }
    // Smooth before sharp: past the start, the chip has to keep up.
    if (drawn === 60) [from, since] = [presentedFrames, now];
    if (drawn === 180 && isBehind(120, presentedFrames - from, (now - since) / 1000, hz)) {
      stop();
      return small && passes === 1 ? undefined : sharpen(video, signal, { size: goal, passes: 1 }, hz, true);
    }
    request = video.requestVideoFrameCallback(draw);
  };
  request = video.requestVideoFrameCallback(draw);
  signal.addEventListener("abort", stop, { once: true });
  // The driver took the canvas away: the plain video is still under it.
  canvas.addEventListener("webglcontextlost", stop, { once: true });
}
