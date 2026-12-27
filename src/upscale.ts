// Enlarges trailers smaller than the screen on the graphics chip with Anime4K's networks (anime4k.ts).
import { MEDIUM, SMALL } from "./anime4k.ts";

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;

export interface Step { inputs: string[]; output: string | null; fragment: string }

/** mpv's shader hooks as WebGL programs. The last one draws to the screen, whose rows run the other way. */
export function stepsOf(source: string): Step[] {
  return source.split(/(?=\/\/!HOOK)/).filter((block) => block.trim()).map((block, i, all) => {
    const last = i === all.length - 1;
    const inputs = [...new Set([...block.matchAll(/^\/\/!BIND (\w+)/gm)].map((found) => found[1]))];
    const at = last ? "vec2(gl_FragCoord.x, goal.y - gl_FragCoord.y) / goal" : "gl_FragCoord.xy / goal";
    return {
      inputs,
      output: last ? null : /^\/\/!SAVE (\w+)/m.exec(block)![1],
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

/** Twice the video's size, or null when that is not worth it: the video already fills the box, or would pass 4K. */
export function sharpSize(width: number, height: number, boxWidth: number, boxHeight: number): [number, number] | null {
  return Math.max(boxWidth / width, boxHeight / height) > 1.2 && width > 0 && width <= 1920 ? [width * 2, height * 2] : null;
}

/** Lays a sharper copy over a playing `video`. Without WebGL, or on a chip too slow for it, the plain video stays. */
export function upscale(video: HTMLVideoElement, signal: AbortSignal, small = video.videoHeight > 900): void {
  const doc = video.ownerDocument;
  const ratio = doc.defaultView!.devicePixelRatio;
  const { videoWidth: width, videoHeight: height } = video;
  const goal = sharpSize(width, height, video.clientWidth * ratio, video.clientHeight * ratio);
  if (!goal || signal.aborted) return;
  const canvas = doc.createElement("canvas");
  [canvas.width, canvas.height] = goal;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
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
  const steps = stepsOf(small ? SMALL : MEDIUM).map(({ inputs, output, fragment }) => {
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
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
      textures.set(output, target);
      buffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    }
    return { program, buffer, inputs: inputs.map((name) => ({ name, from: textures.get(name)! })), size: output ? [width, height] as const : goal };
  });

  let request = 0, drawn = 0, from = 0;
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
  const draw = (_now: number, { presentedFrames }: VideoFrameCallbackMetadata) => {
    if (gl.isContextLost() || (!drawn && !setUp())) return stop();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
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
      canvas.className = "sharp";
      video.after(canvas);
    }
    // Smooth before sharp: past the start, missing a third of the pictures means the chip cannot keep up.
    if (drawn === 60) from = presentedFrames;
    if (drawn === 180 && presentedFrames - from > 180) {
      stop();
      return small ? undefined : upscale(video, signal, true);
    }
    request = video.requestVideoFrameCallback(draw);
  };
  request = video.requestVideoFrameCallback(draw);
  signal.addEventListener("abort", stop, { once: true });
}
