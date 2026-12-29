/**
 * @file ui/stage/metal.js
 * @description Heavy things in three dimensions: the coin with his badges on its sides, and dice of bone. They are lit from the
 * upper left, like everything of his, and turned so that lying flat they look exactly like the picture on them.
 */

import { bind, buffer, program } from './gl.js';

const AT = `
layout(location=0) in vec3 a_at; layout(location=1) in vec3 a_out; layout(location=2) in vec3 a_uv;
uniform vec4 u_view; uniform vec4 u_place; uniform mat3 u_turn;
out vec3 out_; out vec3 uv; out vec3 at;
void main() {
  vec3 q = u_turn * a_at; out_ = u_turn * a_out; uv = a_uv; at = q;
  float near = 1. / (1. - q.z * .16);
  vec2 c = u_place.xy + vec2(q.x, -q.y) * u_place.z * near;
  vec2 s = (c - u_view.xy) / u_view.zw; gl_Position = vec4(s.x, -s.y, 0., 1.);
}`;
/** uv.z says which picture: 0 the front, 1 the back, 2 the rim. */
const COIN = `
in vec3 out_; in vec3 uv; in vec3 at;
uniform sampler2D u_front, u_back, u_rim; uniform float u_share, u_shine, u_hot; uniform vec3 u_hotColor; uniform mat3 u_turn;
out vec4 color;
const vec3 LIGHT = normalize(vec3(-.45, .62, .78));
vec4 side(vec2 p) { return uv.z < .5 ? texture(u_front, p) : texture(u_back, p); }
void main() {
  vec3 n = normalize(out_); vec4 t; float metal;
  if (uv.z > 1.5) { t = vec4(texture(u_rim, uv.xy).rgb, 1.); float g = texture(u_rim, uv.xy + vec2(.004, 0.)).g - t.g; n = normalize(n + u_turn * vec3(-uv.y * 0., 0., g)); metal = 1.; }
  else {
    t = side(uv.xy); if (t.a < .5) discard; t.rgb /= t.a;
    float e = 1.4 / 512.; float gx = dot(side(uv.xy + vec2(e, 0.)).rgb - side(uv.xy - vec2(e, 0.)).rgb, vec3(.4)), gy = dot(side(uv.xy + vec2(0., e)).rgb - side(uv.xy - vec2(0., e)).rgb, vec3(.4));
    n = normalize(n + u_turn * vec3(-gx, uv.z < .5 ? gy : -gy, 0.) * .55 * (1. - n.z * n.z * .4));
    float r = length(uv.xy - .5) * 2.; metal = max(smoothstep(.86, .9, r), smoothstep(.25, .5, t.r - t.b));
  }
  float flat_ = LIGHT.z; float lit = max(dot(n, LIGHT), 0.);
  float shade = .30 + .70 * lit / flat_;
  vec3 half_ = normalize(LIGHT + vec3(0., 0., 1.)); float gleam = pow(max(dot(n, half_), 0.), 26.) - pow(half_.z, 26.) * step(.985, n.z);
  vec3 c = t.rgb * shade + vec3(1., .86, .56) * max(gleam, 0.) * (.25 + .85 * metal) * u_shine;
  c += u_hotColor * u_hot * (uv.z > 1.5 ? 1. : smoothstep(.80, 1., length(uv.xy - .5) * 2.));
  color = vec4(c, 1.) * u_share;
}`;

const SIDES = 72;
const THICK = 0.13;
/** A thick coin with a bevelled rim. Its pictures are upright on both sides when it tumbles over its middle line. */
function coinShape() {
  const out = [];
  const ring = (i) => { const a = (i / SIDES) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
  const face = (z) => {
    for (let i = 0; i < SIDES; i += 1) {
      const [a, b] = z > 0 ? [ring(i), ring(i + 1)] : [ring(i + 1), ring(i)];
      for (const [x, y] of [[0, 0], a, b]) out.push(x * 0.965, y * 0.965, z * THICK, 0, 0, z, 0.5 + x * 0.5, 0.5 - y * 0.5 * z, z > 0 ? 0 : 1);
    }
  };
  face(1);
  face(-1);
  const steps = [[0.965, THICK, 0.55, 0.83], [1, THICK * 0.72, 1, 0.12], [1, -THICK * 0.72, 1, -0.12], [0.965, -THICK, 0.55, -0.83]];
  const along = [0.02, 0.24, 0.76, 0.98];
  for (let i = 0; i < SIDES; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      const point = (j, m) => { const [x, y] = ring(j); const [r, z, side, up] = steps[m]; return [x * r, y * r, z, x * side, y * side, up, (j / SIDES) * 6, along[m], 2]; };
      const [a, b, c, d] = [point(i, k), point(i + 1, k), point(i, k + 1), point(i + 1, k + 1)];
      out.push(...a, ...c, ...b, ...b, ...c, ...d);
    }
  }
  return new Float32Array(out);
}

const times = (a, b) => { const out = new Float32Array(9); for (let c = 0; c < 3; c += 1) for (let r = 0; r < 3; r += 1) out[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return out; };
const aboutX = (a) => new Float32Array([1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)]);
const aboutY = (a) => new Float32Array([Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)]);
const aboutZ = (a) => new Float32Array([Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1]);
/** Turned over `half` half turns about a line that leans by `lean`, and rocking by `rock` towards `round`. */
export const turned = ({ turn = 0, lean = 0, rock = 0, round = 0 }) => times(times(aboutZ(round), times(aboutX(rock), aboutZ(-round))), times(times(aboutZ(lean), aboutX(turn * Math.PI)), aboutZ(-lean)));

const BONE = `
in vec3 out_; in vec3 uv; in vec3 at;
uniform sampler2D u_front; uniform vec3 u_ink, u_body; uniform vec2 u_rolled; uniform float u_share, u_hot; uniform mat3 u_turn;
out vec4 color;
const vec3 LIGHT = normalize(vec3(-.45, .62, .78));
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.54); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
/** uv.z is how far the edge is, and 10 more for every side. The first side has the number that was rolled, and the others the rest, mixed. */
vec4 cut(vec2 p, float one) {
  float sides = u_rolled.x, value = u_rolled.y - 1.;
  float other = mod((one - 1.) * 3., sides - 1.);
  float number = one < .5 || sides < 4.5 ? value : other < value ? other : other + 1.;
  vec2 cell = vec2(5., 4.);
  return textureGrad(u_front, (vec2(mod(number, 5.), floor(number / 5.)) + clamp(p, .01, .99)) / cell, dFdx(uv.xy) / cell, dFdy(uv.xy) / cell);
}
void main() {
  vec3 n = normalize(out_); float lit = max(dot(n, LIGHT), 0.);
  float one = floor(uv.z / 10.);
  float grain = noise(uv.xy * vec2(26., 5.)) * .5 + noise(uv.xy * vec2(60., 14.)) * .3 + noise(uv.xy * 7.) * .4;
  vec3 c = u_body * (.70 + .36 * grain);
  float edge = uv.z - one * 10.; c = mix(c, u_body * 1.35, smoothstep(.09, .02, edge) * .8); c *= .78 + .22 * smoothstep(.0, .22, edge);
  vec4 t = cut(uv.xy, one), up = cut(uv.xy + vec2(.012, .016), one);
  c = mix(c, u_ink * (.8 + .4 * grain), t.a); c += vec3(.5) * max(0., up.a - t.a) * .35;
  float gleam = pow(max(dot(n, normalize(LIGHT + vec3(0., 0., 1.))), 0.), 40.);
  c = c * (.24 + .92 * lit) + vec3(1., .93, .8) * gleam * .35 + u_ink * u_hot * .5;
  color = vec4(c, 1.) * u_share;
}`;

const GOLDEN = (1 + Math.sqrt(5)) / 2;
const SOLIDS = {
  4: { at: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], faces: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]], size: 1.24 },
  6: { at: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z]))), faces: [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], size: 0.98 },
  8: { at: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], faces: [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]], size: 1.12 },
  20: {
    at: [[-1, GOLDEN, 0], [1, GOLDEN, 0], [-1, -GOLDEN, 0], [1, -GOLDEN, 0], [0, -1, GOLDEN], [0, 1, GOLDEN], [0, -1, -GOLDEN], [0, 1, -GOLDEN], [GOLDEN, 0, -1], [GOLDEN, 0, 1], [-GOLDEN, 0, -1], [-GOLDEN, 0, 1]],
    faces: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], size: 1.06,
  },
};
/** What a die of so many sides is cut from: a die of three is a cube with every number on it twice. */
export const solidFor = (sides) => (SOLIDS[sides] ? sides : sides <= 6 ? 6 : 20);
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const minus = (a, b) => a.map((x, i) => x - b[i]);

/** A die, every side with room for its number. `home` turns the side that counts to you, upright. */
function dieShape(sides) {
  const { at, faces, size } = SOLIDS[sides];
  const points = at.map((v) => norm(v).map((x) => x * size));
  const out = [];
  let home = null;
  faces.forEach((face, i) => {
    let corners = face.map((k) => points[k]);
    let n = norm(cross(minus(corners[1], corners[0]), minus(corners[2], corners[0])));
    if (dot(n, corners[0]) < 0) { corners = [...corners].reverse(); n = n.map((x) => -x); }
    const middle = [0, 1, 2].map((k) => corners.reduce((sum, v) => sum + v[k], 0) / corners.length);
    // Up on a side is towards its first corner, or on a cube towards the middle of its first edge.
    const up = norm(minus(corners.length === 4 ? corners[0].map((x, k) => (x + corners[1][k]) / 2) : corners[0], middle));
    const right = cross(up, n);
    const far = Math.max(...corners.map((v) => Math.hypot(...minus(v, middle))));
    const inner = Math.hypot(...minus(corners[0].map((x, k) => (x + corners[1][k]) / 2), middle));
    if (i === 0) home = sides === 4 ? null : [...right, ...up, ...n];
    const vertex = (v, edge) => { const d = minus(v, middle); const s = sides === 6 ? far * 0.95 : far * 1.06; return [...v, ...n, 0.5 + dot(d, right) / s / 1.2, 0.5 - (dot(d, up) - (sides === 6 ? 0 : 0.06)) / s / 1.2, edge + i * 10]; };
    for (let k = 0; k < corners.length; k += 1) out.push(...vertex(middle, inner), ...vertex(corners[k], 0), ...vertex(corners[(k + 1) % corners.length], 0));
  });
  // The rows of the turned frame are the columns of the way back.
  const back = home && new Float32Array([home[0], home[3], home[6], home[1], home[4], home[7], home[2], home[5], home[8]]);
  return { data: new Float32Array(out), count: out.length / 9, back };
}

export function makeMetal(gl) {
  const PARTS = [[0, 3], [1, 3], [2, 3]];
  const coin = program(gl, AT, COIN);
  const bone = program(gl, AT, BONE);
  const shape = coinShape();
  const coinBuffer = buffer(gl, shape, PARTS);
  const dice = {};
  const begin = (it, view, place, turn, share) => {
    gl.useProgram(it.made);
    // Solid, whatever was drawn before it. Only looks that are laid over each other add up.
    if (share === 1) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (let i = 3; i < 6; i += 1) gl.disableVertexAttribArray(i);
    gl.uniform4fv(it.at.u_view, view);
    gl.uniform4fv(it.at.u_place, place);
    gl.uniformMatrix3fv(it.at.u_turn, false, turn);
  };
  const solid = (count) => { gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, count); gl.disable(gl.CULL_FACE); };

  return {
    /** `front` and `back` are pictures of badges, `radius` in the measure of the view. */
    coin({ view, x, y, radius, turn, front, back, rim, share = 1, shine = 1, hot = 0, hotColor = [1, 0.7, 0.3] }) {
      begin(coin, view, [x, y, radius, 0], turn, share);
      coinBuffer.point();
      bind(gl, 0, front, coin.at.u_front);
      bind(gl, 1, back, coin.at.u_back);
      bind(gl, 2, rim, coin.at.u_rim);
      gl.uniform1f(coin.at.u_share, share);
      gl.uniform1f(coin.at.u_shine, shine);
      gl.uniform1f(coin.at.u_hot, hot);
      gl.uniform3fv(coin.at.u_hotColor, hotColor);
      solid(shape.length / 9);
    },
    /** `numbers` is the sheet with all numbers of such a die. What was rolled is on the side that ends up in front. `turn` is what is left to tumble. */
    die({ view, x, y, radius, sides, value, turn, numbers, ink = [0.16, 0.07, 0.03], body = [0.86, 0.78, 0.62], share = 1, hot = 0 }) {
      const shaped = solidFor(sides);
      dice[shaped] ??= (() => { const made = dieShape(shaped); return { ...made, buffer: buffer(gl, made.data, PARTS) }; })();
      const it = dice[shaped];
      const rest = it.back ?? times(aboutX(-0.62), aboutZ(0));
      begin(bone, view, [x, y, radius, 0], times(turn, it.back ? times(aboutX(-0.16), times(aboutY(0.14), rest)) : rest), share);
      it.buffer.point();
      bind(gl, 0, numbers, bone.at.u_front);
      gl.uniform2f(bone.at.u_rolled, sides, Math.min(sides, value));
      gl.uniform3fv(bone.at.u_ink, ink);
      gl.uniform3fv(bone.at.u_body, body);
      gl.uniform1f(bone.at.u_share, share);
      gl.uniform1f(bone.at.u_hot, hot);
      solid(it.count);
    },
  };
}
export { aboutX, aboutY, aboutZ, times };
