// Sharpens trailers smaller than the screen on the graphics chip, with the two passes of AMD FidelityFX Super
// Resolution 1.0 (EASU enlarges along edges, RCAS sharpens), rewritten for WebGL from ffx_fsr1.h.
// Copyright (c) 2021 Advanced Micro Devices, Inc. MIT license: see LICENSE-FSR.

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;

const EASU = `#version 300 es
precision highp float;
uniform sampler2D image; uniform vec2 goal; out vec4 color;
ivec2 last;
vec3 at(ivec2 p) { return texelFetch(image, clamp(p, ivec2(0), last), 0).rgb; }
float luma(vec3 c) { return c.g + .5 * (c.r + c.b); }
void edge(inout vec2 dir, inout float len, float w, float a, float b, float c, float d, float e) {
  vec2 across = vec2(d - b, e - a);
  vec2 steep = max(max(abs(vec2(d, e) - c), abs(c - vec2(b, a))), 1e-5);
  vec2 l = clamp(abs(across) / steep, 0., 1.);
  dir += across * w; len += dot(l, l) * w;
}
vec3 sum; float weight;
void tap(vec2 off, vec2 dir, vec2 len2, float lobe, float clip, vec3 c) {
  vec2 v = vec2(dot(off, dir), dot(off, vec2(-dir.y, dir.x))) * len2;
  float d = min(dot(v, v), clip), b = .4 * d - 1., a = lobe * d - 1.;
  float w = (1.5625 * b * b - .5625) * a * a;
  sum += c * w; weight += w;
}
void main() {
  ivec2 size = textureSize(image, 0); last = size - 1;
  vec2 pp = gl_FragCoord.xy * vec2(size) / goal - .5, fp = floor(pp); pp -= fp;
  ivec2 o = ivec2(fp);
  vec3 b = at(o + ivec2(0, -1)), c = at(o + ivec2(1, -1)), e = at(o + ivec2(-1, 0)), f = at(o), g = at(o + ivec2(1, 0)), h = at(o + ivec2(2, 0));
  vec3 i = at(o + ivec2(-1, 1)), j = at(o + ivec2(0, 1)), k = at(o + ivec2(1, 1)), l = at(o + ivec2(2, 1)), m = at(o + ivec2(0, 2)), n = at(o + ivec2(1, 2));
  float bl = luma(b), cl = luma(c), el = luma(e), fl = luma(f), gl = luma(g), hl = luma(h), il = luma(i), jl = luma(j), kl = luma(k), ll = luma(l), ml = luma(m), nl = luma(n);
  vec2 dir = vec2(0), q = 1. - pp; float len = 0.;
  edge(dir, len, q.x * q.y, bl, el, fl, gl, jl);
  edge(dir, len, pp.x * q.y, cl, fl, gl, hl, kl);
  edge(dir, len, q.x * pp.y, fl, il, jl, kl, ml);
  edge(dir, len, pp.x * pp.y, gl, jl, kl, ll, nl);
  float r = dot(dir, dir);
  dir = r < 1. / 32768. ? vec2(1, 0) : dir / sqrt(r);
  len = .25 * len * len;
  vec2 len2 = vec2(1. + (1. / max(abs(dir.x), abs(dir.y)) - 1.) * len, 1. - .5 * len);
  float lobe = .5 - .29 * len, clip = 1. / lobe;
  sum = vec3(0); weight = 0.;
  tap(vec2(0, -1) - pp, dir, len2, lobe, clip, b); tap(vec2(1, -1) - pp, dir, len2, lobe, clip, c);
  tap(vec2(-1, 1) - pp, dir, len2, lobe, clip, i); tap(vec2(0, 1) - pp, dir, len2, lobe, clip, j);
  tap(vec2(0, 0) - pp, dir, len2, lobe, clip, f); tap(vec2(-1, 0) - pp, dir, len2, lobe, clip, e);
  tap(vec2(1, 1) - pp, dir, len2, lobe, clip, k); tap(vec2(2, 1) - pp, dir, len2, lobe, clip, l);
  tap(vec2(2, 0) - pp, dir, len2, lobe, clip, h); tap(vec2(1, 0) - pp, dir, len2, lobe, clip, g);
  tap(vec2(1, 2) - pp, dir, len2, lobe, clip, n); tap(vec2(0, 2) - pp, dir, len2, lobe, clip, m);
  color = vec4(clamp(sum / weight, min(min(f, g), min(j, k)), max(max(f, g), max(j, k))), 1);
}`;

const RCAS = `#version 300 es
precision highp float;
uniform sampler2D image; uniform vec2 goal; out vec4 color;
vec3 at(ivec2 p) { return texelFetch(image, clamp(p, ivec2(0), ivec2(goal) - 1), 0).rgb; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.x, goal.y - gl_FragCoord.y);
  vec3 b = at(p - ivec2(0, 1)), d = at(p - ivec2(1, 0)), e = at(p), f = at(p + ivec2(1, 0)), h = at(p + ivec2(0, 1));
  vec3 low = min(min(b, d), min(f, h)), high = max(max(b, d), max(f, h));
  vec3 lobes = max(-min(low, e) / max(4. * high, 1e-4), (1. - max(high, e)) / min(4. * low - 4., -1e-4));
  float lobe = clamp(max(lobes.r, max(lobes.g, lobes.b)), -.1875, 0.) * .87;
  color = vec4((lobe * (b + d + f + h) + e) / (4. * lobe + 1.), 1);
}`;

/** The size to enlarge to so that the picture covers the box, or null when it is already large enough. */
export function sharpSize(width: number, height: number, boxWidth: number, boxHeight: number): [number, number] | null {
  const scale = Math.min(Math.max(boxWidth / width, boxHeight / height), 3840 / width);
  return scale > 1.05 && Number.isFinite(scale) ? [Math.round(width * scale), Math.round(height * scale)] : null;
}

/** Lays a sharper copy over a playing `video`. Without WebGL, or on a chip too slow for it, the plain video stays. */
export function upscale(video: HTMLVideoElement, signal: AbortSignal): void {
  const doc = video.ownerDocument;
  const ratio = doc.defaultView!.devicePixelRatio;
  const goal = sharpSize(video.videoWidth, video.videoHeight, video.clientWidth * ratio, video.clientHeight * ratio);
  if (!goal || signal.aborted) return;
  const canvas = doc.createElement("canvas");
  [canvas.width, canvas.height] = goal;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return;
  const program = (fragment: string) => {
    const made = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return made;
  };
  const texture = () => {
    const made = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, made);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST);
    return made;
  };
  const passes = [program(EASU), program(RCAS)];
  const enlarged = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...goal, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const buffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, enlarged, 0);
  const picture = texture();
  gl.viewport(0, 0, ...goal);

  let request = 0, drawn = 0, from = 0;
  const stop = () => {
    video.cancelVideoFrameCallback(request);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  const draw = (_now: number, { presentedFrames }: VideoFrameCallbackMetadata) => {
    if (gl.isContextLost()) return stop();
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    passes.forEach((pass, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, i ? null : buffer);
      gl.bindTexture(gl.TEXTURE_2D, i ? enlarged : picture);
      gl.useProgram(pass);
      gl.uniform2f(gl.getUniformLocation(pass, "goal"), ...goal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    if (!drawn++) {
      if (gl.getError() || passes.some((pass) => !gl.getProgramParameter(pass, gl.LINK_STATUS))) return stop();
      canvas.className = "sharp";
      video.after(canvas);
      void canvas.offsetWidth;
      canvas.classList.add("is-shown");
    }
    // Smooth before sharp: past the start, missing a third of the pictures means the chip cannot keep up.
    if (drawn === 60) from = presentedFrames;
    if (drawn === 180 && presentedFrames - from > 180) return stop();
    request = video.requestVideoFrameCallback(draw);
  };
  request = video.requestVideoFrameCallback(draw);
  signal.addEventListener("abort", stop, { once: true });
}
