// Draws a controller in 3D, and only when something about it changed. No library: one shader, one buffer.
import type { Held, Key } from "./buttons";

/** What models/pad-*.js hold; art/models.swift makes them. */
export interface PadMesh { parts: [name: string, point: number, points: number, index: number, count: number, pivot: [number, number, number]][]; points: number; data: string }
export type Quat = [w: number, x: number, y: number, z: number];
type Mat = Float32Array;

export const multiply = ([a, b, c, d]: Quat, [e, f, g, h]: Quat): Quat => [a * e - b * f - c * g - d * h, a * f + b * e + c * h - d * g, a * g - b * h + c * e + d * f, a * h + b * g - c * f + d * e];
export const inverse = ([w, x, y, z]: Quat): Quat => [w, -x, -y, -z];
const about = (angle: number, x: number, y: number, z: number): Quat => { const s = Math.sin(angle / 2); return [Math.cos(angle / 2), x * s, y * s, z * s]; };

/** From one turn to another, the short way. */
const blend = (a: Quat, b: Quat, share: number): Quat => {
  const side = a.reduce((sum, v, i) => sum + v * b[i], 0) < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - share) + side * b[i] * share), long = Math.hypot(...q) || 1;
  return q.map((v) => v / long) as Quat;
};

/** Turns by `q` around `pivot`, then moves by `by`. Column by column, as WebGL wants it. */
function matrix([w, x, y, z]: Quat, [px, py, pz]: readonly number[], by: readonly number[] = [0, 0, 0]): Mat {
  const m = [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  const at = (i: number) => m[i] * px + m[i + 3] * py + m[i + 6] * pz;
  return new Float32Array([m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, px - at(0) + by[0], py - at(1) + by[1], pz - at(2) + by[2], 1]);
}

const VERTEX = `attribute vec3 p,n,c;uniform mat4 part,pose;uniform vec2 size,place;varying vec3 N,C,P;
void main(){vec4 q=pose*(part*vec4(p,1.));N=mat3(pose)*(mat3(part)*n);C=c;P=q.xyz;float d=4.6-q.z;gl_Position=vec4(q.xy*size*4.6+place*d,(d-4.6)/2.5*d,d);}`;
// A studio in a few sums: a key lamp, a long softbox above that glossy parts mirror, a cool light behind each side, and the accent from the floor.
// The lamps' balance and the gloss of the caps follow FluxArc's scene.
const FRAGMENT = `precision highp float;varying vec3 N,C,P;uniform vec3 accent,look;uniform float lit;
void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,4.6)-P);if(dot(n,v)<0.)n=-n;float nv=max(0.,dot(n,v)),gloss=look.x;
vec3 base=pow(C,vec3(2.2))*look.y+look.z,l=normalize(vec3(-.45,.75,.8));
float key=max(0.,dot(n,l)),fill=max(0.,dot(n,normalize(vec3(.8,.1,.5)))),up=n.y*.5+.5;
float deep=mix(.52,1.,smoothstep(-.42,.24,P.z))*mix(.8,1.,smoothstep(-.7,.35,P.y));
vec3 o=base*(vec3(1.,.98,.95)*key*1.02+vec3(.5,.62,.9)*fill*.24+mix(vec3(.05,.1,.18),vec3(.3,.34,.43),up)*.6)*deep;
vec3 r=reflect(-v,n);float soft=mix(.42,.05,gloss),box=smoothstep(.5-soft,.5+soft,r.y)*(1.-smoothstep(.9-soft,.9+soft,r.y))*smoothstep(1.-soft*.4,.55-soft,abs(r.x));
box+=smoothstep(-1.,-.62,r.y)*(1.-smoothstep(-.6,-.3,r.y))*.75;
float fres=.045+.955*pow(1.-nv,5.);o+=(vec3(.93,.96,1.)*box*1.25+mix(vec3(.02,.05,.1),vec3(.16,.2,.28),r.y*.5+.5))*(fres*(.35+gloss)+gloss*.045);
o+=pow(max(0.,dot(n,normalize(l+v))),mix(18.,120.,gloss))*mix(.05,.55,gloss);
float edge=pow(1.-nv,2.6)*smoothstep(.25,.9,abs(n.x));o+=edge*mix(vec3(.42,.6,.95),accent,.45)*.62+pow(1.-nv,3.)*(1.-up)*accent*.2;
o=mix(o,accent*(.5+.55*key)+box*fres+pow(max(0.,dot(n,normalize(l+v))),60.)*.35,lit);gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.);}`;
/** The floor: a soft shadow under the pad, inside a pool of the accent. */
const FLOOR_VERTEX = `attribute vec3 p;uniform vec4 box;varying vec2 Q;void main(){Q=p.xy;gl_Position=vec4(box.xy+p.xy*box.zw,.999,1.);}`;
const FLOOR_FRAGMENT = `precision highp float;varying vec2 Q;uniform vec3 accent;void main(){float d=length(Q),pool=pow(max(0.,1.-d),2.)*.5,shade=pow(max(0.,1.-length(Q*vec2(1.18,1.5))),1.1)*.92;
gl_FragColor=vec4(pow(accent,vec3(1./2.2))*pool*(1.-shade),max(pool*.55,shade));}`;
/** Gloss, how much of its colour shows, and light added to it: rubber, clear caps, a satin touchpad, the shell. */
const lookOf = (name: string): [number, number, number] =>
  name === "l3" || name === "r3" ? [0.22, 1.9, 0.012] : name === "pad" ? [0.5, 0.74, 0] : name === "body" ? [0.34, 0.94, 0.003] : /^[lr][12]$/.test(name) ? [0.62, 1.35, 0.006] : [0.9, 0.98, 0.004];

/** How far a part gives way: buttons go in, sticks lean, triggers swing. */
function partMatrix(name: string, pivot: readonly number[], held: Held): Mat {
  const none: Quat = [1, 0, 0, 0];
  if (name === "l3" || name === "r3") {
    const [x, y] = name === "l3" ? held.left : held.right;
    return matrix(multiply(about(y * 0.32, 1, 0, 0), about(x * 0.32, 0, 1, 0)), pivot, [0, 0, held.keys.has(name) ? -0.02 : 0]);
  }
  if (name === "l2" || name === "r2") return matrix(about(held[name] * 0.28, 1, 0, 0), pivot);
  if (name === "cross") {
    const on = (key: Key) => +held.keys.has(key);
    return matrix(multiply(about((on("down") - on("up")) * 0.09, 1, 0, 0), about((on("right") - on("left")) * 0.09, 0, 1, 0)), pivot);
  }
  return matrix(none, pivot, [0, 0, name !== "body" && held.keys.has(name as Key) ? -0.014 : 0]);
}
const glow = (name: string, held: Held) =>
  name === "body" ? 0 : name === "l2" || name === "r2" ? held[name] : name === "cross" ? +(["up", "down", "left", "right"] as Key[]).some((key) => held.keys.has(key)) * 0.8
    : held.keys.has(name as Key) ? 1 : name === "l3" || name === "r3" ? Math.min(0.55, Math.hypot(...(name === "l3" ? held.left : held.right)) * 0.6) : 0;

/** Where the pad stands and how it is seen: `x`, `y` from the middle of the canvas (-1 to 1), and its size where 1 just fits. */
export interface View { x: number; y: number; size: number; pitch: number; yaw: number; /** How much of the floor's light shows. */ floor?: number }
export interface Pad3D {
  /** Another controller in the same canvas. */ load: (mesh: PadMesh | null) => void; draw: (held: Held, turned?: Quat) => void;
  /** Glides to a view; at once where there is none yet, or where things should keep still. */ go: (view: View, still?: boolean) => void;
  /** Where a point of the pad is on the canvas now, in its pixels. */ spot: (point: readonly number[]) => [x: number, y: number]; has: (part: string) => readonly number[] | undefined;
  resize: () => void; close: () => void;
}
const GLIDE = 520, KEYS = ["x", "y", "size", "pitch", "yaw", "floor"] as const;

/** None where the browser has no WebGL. `drawn` is called after each picture, for what is laid over the pad. */
export function openPad(canvas: HTMLCanvasElement, accent: [number, number, number], drawn: () => void): Pad3D | null {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  const win = canvas.ownerDocument.defaultView!, build = (vertex: string, fragment: string) => {
    const program = gl.createProgram()!;
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
  };
  const program = build(VERTEX, FRAGMENT), floor = build(FLOOR_VERTEX, FLOOR_FRAGMENT);
  if (!program || !floor) return null;
  const quad = gl.createBuffer(), points = gl.createBuffer(), corners = gl.createBuffer(), light = accent.map((v) => v ** 2.2);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW);
  const where = (name: string) => gl.getUniformLocation(program, name), n = gl.getAttribLocation(program, "n"), c = gl.getAttribLocation(program, "c");
  const at = { part: where("part"), pose: where("pose"), size: where("size"), place: where("place"), lit: where("lit"), look: where("look") }, box = gl.getUniformLocation(floor, "box");
  for (const one of [program, floor]) { gl.useProgram(one); gl.uniform3fv(gl.getUniformLocation(one, "accent"), light); }
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let mesh: PadMesh | null = null, held: Held | undefined, turned: Quat = [1, 0, 0, 0], frame = 0, shape = [1, 1];
  let shown: Quat = turned, before: Quat = turned, view: Required<View> | undefined, from: Required<View>, to: Required<View>, since = 0;
  const pose = () => matrix(multiply(multiply(about(view!.pitch, 1, 0, 0), about(view!.yaw, 0, 1, 0)), shown), [0, 0, 0]);
  const paint = () => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!mesh || !view || !held) return;
    const [w, h] = [shape[0] * view.size, shape[1] * view.size];
    gl.useProgram(floor);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.disableVertexAttribArray(n);
    gl.disableVertexAttribArray(c);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.uniform4f(box, view.x, view.y - 0.84 * h, 1.16 * w, 0.3 * h * view.floor);
    if (view.floor > 0) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(program);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.enableVertexAttribArray(n);
    gl.enableVertexAttribArray(c);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.uniform2f(at.size, w, h);
    gl.uniform2f(at.place, view.x, view.y);
    gl.uniformMatrix4fv(at.pose, false, pose());
    for (const [name, point, , index, count, pivot] of mesh.parts) {
      gl.vertexAttribPointer(0, 3, gl.SHORT, true, 12, point * 12);
      gl.vertexAttribPointer(n, 3, gl.BYTE, true, 12, point * 12 + 6);
      gl.vertexAttribPointer(c, 3, gl.UNSIGNED_BYTE, true, 12, point * 12 + 9);
      gl.uniformMatrix4fv(at.part, false, partMatrix(name, pivot, held));
      gl.uniform1f(at.lit, glow(name, held));
      gl.uniform3fv(at.look, lookOf(name));
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, index * 2);
    }
    drawn();
  };
  const step = (now: number) => {
    const far = Math.min(1, Math.max(0, (now - since) / GLIDE)), eased = 1 - (1 - far) ** 3;
    for (const key of KEYS) view![key] = from[key] + (to[key] - from[key]) * eased;
    shown = blend(before, turned, eased);
    frame = far < 1 ? win.requestAnimationFrame(step) : 0;
    paint();
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    // Sharp enough at 4K without four times the work: at most 2560 across.
    const sharp = Math.min(2, win.devicePixelRatio || 1, Math.max(1, 2560 / w));
    canvas.width = w * sharp;
    canvas.height = h * sharp;
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The model is two wide: at size 1 it fills most of the width, or of the height where that is less.
    const fit = Math.min(w / 2.3, h / 1.62);
    shape = [(fit * 2) / w, (fit * 2) / h];
    paint();
  };
  resize();
  return {
    load(next) {
      mesh = next;
      if (next) {
        const bytes = Uint8Array.from(atob(next.data), (one) => one.charCodeAt(0)), split = next.points * 12;
        gl.bindBuffer(gl.ARRAY_BUFFER, points);
        gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(0, split), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, corners);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bytes.subarray(split), gl.STATIC_DRAW);
      }
      paint();
    },
    // While it glides, the next step draws it anyway.
    draw(now, by = [1, 0, 0, 0]) { held = now; turned = by; if (!frame) { shown = by; paint(); } },
    go(next, still) {
      to = { floor: 1, ...next };
      if (!view || still) { win.cancelAnimationFrame(frame); frame = 0; view = { ...to }; shown = turned; return paint(); }
      from = { ...view };
      before = shown;
      since = win.performance.now();
      frame ||= win.requestAnimationFrame(step);
    },
    spot(point) {
      if (!view) return [0, 0];
      const m = pose(), [x, y, z] = [0, 1, 2].map((i) => m[i] * point[0] + m[i + 4] * point[1] + m[i + 8] * point[2]), near = 4.6 / (4.6 - z);
      return [((view.x + x * shape[0] * view.size * near + 1) / 2) * canvas.clientWidth, ((1 - view.y - y * shape[1] * view.size * near) / 2) * canvas.clientHeight];
    },
    has: (part) => mesh?.parts.find(([name]) => name === part)?.[5],
    resize,
    close() { win.cancelAnimationFrame(frame); mesh = null; gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
