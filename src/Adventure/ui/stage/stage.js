/**
 * @file ui/stage/stage.js
 * @description One canvas, one clock, and the show on it. React tells it how things are and what moment it is, and it draws that
 * moment at the time that has passed. It keeps nothing about the game itself.
 *
 *   stage.tell({ page, run, moment, picked, looking })
 *     page      'pick', 'climb', 'fight' or 'end'
 *     moment    see moments.js, or null
 *     looking   true while the whole board is in view
 *   stage.pan(dx, dy)     moves over the board while looking, in pixels
 *   stage.hold(ms)        stops the clock of a moment there, to look at one instant. hold(null) lets go
 *   makeStage(canvas, onFail)     null if the graphics card cannot do it. `onFail` is told if it can no longer
 */

import { BADGES } from '../../data/badges.js';
import { ITEMS } from '../../data/items.js';
import { ALLIES_RIGHT, badgeArt, enemyArt, folkArt, heroArt, itemArt, kitArt } from '../art.js';
import { standing } from '../../rules/book.js';
import { KINDS } from '../../rules/run.js';
import { LETTERS } from '../kit/carve.js';
import { enemiesAt, placeOf } from '../moments.js';
import { findPicture, heroPicture, otherPicture, standingPicture } from '../props.js';
import { makeCave } from './cave.js';
import { makeEvents } from './events.js';
import { bind, buffer, clamp, ease, mix, openGL, program, texture } from './gl.js';
import { PLACES, TOKEN, besideOf, buildGlows, cellNumber, centreOf, feetIn, pickSpots, restIn, restToPick, tableIn, tokenAt, wholeBoard } from './layout.js';
import { makeMetal, turned } from './metal.js';
import { DEBRIS, DEBRIS_AT, GLOW, GLOWS, SPOT, SPOT_AT } from './shaders.js';
import { CLAIMS_AT, LANDS_AT, THROW, THROW_MS, claimAt, coinAt, faceAt, lightAt } from './throw.js';
import { makeWorld } from './world.js';

const COLOR = { fight: [1, 0.16, 0.08], explore: [0.22, 0.48, 1], treasure: [0.25, 0.95, 0.22], clear: [0.6, 0.68, 0.8], full: [1, 0.78, 0.18] };
const TALL = { hero: 122 };
/** How large a special badge lies on the coin, measured by the coin's radius. A little more than all of it. */
const CLAIMED = 2.16;
const itemPicture = (id) => itemArt(ITEMS[id].art);
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Whoever wants no motion sees one picture of each moment: where it comes to, or while it shows what happens. */
const PICTURE_AT = { event: 0.66, scene: 0.6, plunge: 0.5 };
const stillAt = ({ kind, ms }) => ms * (PICTURE_AT[kind] ?? 0.98);

/** One picture that fails is a hiccup. So many in a row, and it will not come back. */
const HICCUPS = 30;

export function makeStage(canvas, onFail = () => {}) {
  const gl = openGL(canvas);
  if (!gl) return null;
  const world = makeWorld(gl);
  const metal = makeMetal(gl);
  const spots = program(gl, SPOT_AT, SPOT);
  const debris = program(gl, DEBRIS_AT, DEBRIS);
  const glows = program(gl, GLOWS, GLOW);
  const unit = buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [[0, 2]]);
  const glowing = buildGlows();
  const glowBuffer = buffer(gl, glowing, [[1, 4], [2, 4]], { each: 1 });
  const badges = Object.fromEntries([...KINDS, 'clear', 'full'].map((kind) => [kind, world.picture(badgeArt(kind))]));
  const rim = texture(gl, kitArt('rim'), { repeat: true });
  const gems = Object.fromEntries(['red', 'blue', 'green'].map((color) => [color, kitArt(`gem-${color}`)]));
  const strokes = [kitArt('stroke-1'), kitArt('stroke-2')];
  world.picture(kitArt('crack'));

  let told = { page: 'pick', run: null, moment: null, picked: null, looking: false };
  let began = performance.now();
  let looked = -1e6;
  let held = null;
  let ambient = null;
  let panned = { x: 0, y: 0 };
  let slidBegan = -1e6;
  const steps = {};
  let last = performance.now();
  let slow = 0;
  let quickest = 50;
  let quality = 2;
  let raf = 0;
  let alive = true;
  let failed = 0;
  let from = null;            // the view that this frame is drawn with

  const elapsed = () => held ?? (told.moment && isStill() ? stillAt(told.moment) : performance.now() - began);
  /** How long ago something began that is not a moment. Without motion it is long over. */
  const ago = (then) => (isStill() ? 1e6 : performance.now() - then);

  // Small tools, all in the measure of the map.
  const spot = ({ x, y, w, h = w, color, turn = 0, soft = 1, shape = 0, seed = 0, add = false }) => {
    gl.useProgram(spots.made);
    for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i);
    unit.point();
    gl.blendFunc(gl.ONE, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(spots.at.u_view, from);
    gl.uniform4f(spots.at.u_place, x, y, w, h);
    gl.uniform4fv(spots.at.u_color, add ? [...color, 0] : color);
    gl.uniform1f(spots.at.u_turn, turn);
    gl.uniform1f(spots.at.u_soft, soft);
    gl.uniform1f(spots.at.u_shape, shape);
    gl.uniform1f(spots.at.u_seed, seed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const veil = (much) => { if (much > 0.002) spot({ x: from[0], y: from[1], w: from[2] * 9, h: from[3] * 9, color: [0, 0, 0, much], shape: 1, soft: 0.1 }); };
  const things = (list) => world.drawThings(list);
  const flat = (src, x, y, w, more = {}) => ({ src, x, y, w, flat: true, ...more });
  const dust = (x, y, radius, age, { much = 1, ink = [1, 1, 1], count = 1 } = {}) => {
    if (age <= 0 || age > 1.6) return;
    gl.useProgram(debris.made);
    for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i);
    unit.point();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(debris.at.u_view, from);
    gl.uniform4f(debris.at.u_from, x, y, radius, much);
    gl.uniform1f(debris.at.u_age, age);
    gl.uniform3fv(debris.at.u_ink, ink);
    for (const [kind, n] of [[1, 30], [0, 90]]) { gl.uniform1f(debris.at.u_kind, kind); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(n * count)); }
  };
  const shine = (known) => {
    gl.useProgram(glows.made);
    gl.uniform1fv(glows.at.u_known, known);
    for (let i = 3; i < 6; i += 1) gl.disableVertexAttribArray(i);
    unit.point();
    glowBuffer.point();
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform4fv(glows.at.u_view, from);
    gl.uniform1f(glows.at.u_time, ambient);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glowing.length / 8);
  };

  /** The flight from one rest to another: out, across, and in again. */
  const flight = (a, b, t, pull = 0.5) => {
    const at = ease(0, 1, t);
    const far = Math.hypot(a.x - b.x, a.y - b.y);
    const out = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), at) - Math.sin(Math.PI * t) * pull * Math.min(1.4, far / 560));
    return { x: mix(a.x, b.x, at), y: mix(a.y, b.y, at), scale: out };
  };

  /** Far enough out to see where you are and everywhere you could go. */
  const widePose = ({ from: here, options }, rest, width, height) => {
    const all = [here, ...options].map(centreOf);
    const [x, y] = [all.map((c) => c.x), all.map((c) => c.y)];
    const [left, right, top, bottom] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    return { x: (left + right) / 2, y: (top + bottom) / 2, scale: Math.min(width / (right - left + 760), height / (bottom - top + 560), rest.scale) };
  };

  /** The numbers that are cut into a die, all of them on one sheet: 5 in a row, see metal.js. */
  const numbers = new Map();
  const numbersOf = (sides) => {
    if (!numbers.has(sides)) {
      const sheet = document.createElement('canvas');
      sheet.width = 5 * 128;
      sheet.height = 4 * 128;
      const c = sheet.getContext('2d');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 5;
      for (let i = 0; i < sides; i += 1) {
        const text = String(i + 1);
        const [x, y] = [(i % 5) * 128 + 64, Math.floor(i / 5) * 128 + 70];
        c.font = `${text.length > 1 ? 74 : 92}px ${LETTERS}`;
        c.strokeText(text, x, y);
        c.fillText(text, x, y);
      }
      numbers.set(sides, texture(gl, sheet));
    }
    return numbers.get(sides);
  };
  /** One side of a coin: a medallion with a sign on it, or with a crystal heart. Until it is drawn, the medallion alone. */
  const sidesMade = new Map();
  const sideOf = ({ badge, medal, icon, heart }) => {
    if (badge) return world.picture(badgeArt(badge));
    const plain = world.picture(kitArt(`medal-${medal}`));
    const key = `${medal}|${icon}|${heart}`;
    if (!sidesMade.has(key)) {
      const made = texture(gl, null);
      sidesMade.set(key, made);
      const load = (src) => new Promise((done) => { const image = new Image(); image.onload = () => done(image); image.onerror = () => done(null); image.src = src; });
      Promise.all([load(kitArt(`medal-${medal}`)), heart ? load(itemArt('heart')) : null]).then(([under, over]) => {
        if (!under || !alive) return;
        const sheet = document.createElement('canvas');
        sheet.width = 256;
        sheet.height = 256;
        const c = sheet.getContext('2d');
        c.drawImage(under, 0, 0, 256, 256);
        if (over) { c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.drawImage(over, 72, 74, 112, 112); }
        if (icon) {
          c.translate(64, 64);
          c.scale(128 / 24, 128 / 24);
          c.lineCap = 'round';
          c.lineJoin = 'round';
          for (const [ink, wide] of [['#1a0a03', 4.6], ['#f0d3a4', 2.1]]) { c.strokeStyle = ink; c.lineWidth = wide; c.stroke(new Path2D(icon)); }
        }
        made.fill(sheet);
      });
    }
    const made = sidesMade.get(key);
    return made.ready ? made : plain;
  };

  const coinTexture = (kind) => badges[kind] ?? badges.fight;

  function throwCoin(view, table, t, { what, slot, slots }) {
    const sideAt = (turn) => coinTexture(slots[faceAt(turn, slot)]);
    const { land, radius } = table;
    const start = { x: (table.slot(0, false).x + table.slot(2, false).x) / 2, y: table.slot(0, false).y + table.badge * 0.7 };
    const pose = coinAt(t);
    if (!pose) return null;
    const size = radius * (1 + pose.high * 0.72);
    // High up it is large, and stays clear of the edge of the screen.
    const [side, top] = [Math.max(0, from[2] - size * 1.02), from[1] - from[3] + size * 1.02];
    const x = clamp(mix(start.x, land.x, pose.way), from[0] - side, from[0] + side);
    const y = mix(start.y, land.y, pose.way) + Math.sin(pose.way * Math.PI) * radius * 0.7;
    const lift = Math.min(pose.high * radius * 0.5, Math.max(0, y - top));
    // Its shadow is far from it while it is high, and pale.
    const thin = Math.abs(Math.cos(pose.turn * Math.PI)) * 0.8 + 0.2;
    spot({ x: x + pose.high * radius * 1.05 + radius * 0.06, y: y + pose.high * radius * 0.72 + radius * 0.08, w: radius * (1.03 + pose.high * 0.2), h: radius * (1.03 + pose.high * 0.2) * thin, color: [0, 0, 0, mix(0.72, 0.34, clamp(pose.high))], shape: 1, soft: 0.05 + pose.high * 0.35, turn: pose.lean });
    const looks = Math.max(1, Math.min(6, Math.round(1 + pose.blur * 5)));
    const drawAt = (when, share) => {
      const p = coinAt(when) ?? pose;
      const up = Math.round(p.turn);
      const other = up + (p.turn > up ? 1 : -1);
      const [front, back] = up % 2 ? [sideAt(other), sideAt(up)] : [sideAt(up), sideAt(other)];
      metal.coin({ view: from, x, y: y - lift, radius: size, turn: turned(p), front, back, rim, share, shine: 1, hot: share < 1 ? 0 : 0.6 * ease(0, 200, pose.after) * (0.7 + 0.3 * Math.sin(ambient * 3.4)), hotColor: COLOR[what] });
    };
    if (looks === 1) { gl.disable(gl.BLEND); drawAt(t, 1); gl.enable(gl.BLEND); } else {
      const [w, h] = [canvas.width, canvas.height];
      if (!smear.made || smear.w !== w || smear.h !== h) smear.make(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, smear.frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = 0; i < looks; i += 1) drawAt(t - i * (14 / looks) - 2, 1 / looks);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      smear.show();
    }
    return pose;
  }
  /** For a coin that turns too fast to see: several looks at it, laid over each other. */
  const smear = {
    made: null,
    make(w, h) {
      if (smear.made) { gl.deleteTexture(smear.made); gl.deleteFramebuffer(smear.frame); }
      Object.assign(smear, { w, h, made: gl.createTexture(), frame: gl.createFramebuffer() });
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, smear.made);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, smear.frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, smear.made, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    show() {
      gl.useProgram(lay.made);
      unit.point();
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      bind(gl, 0, smear, lay.at.u_sheet);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
  const lay = program(gl, 'layout(location=0) in vec2 a_at; out vec2 uv; void main() { uv = a_at; gl_Position = vec4(a_at * 2. - 1., 0., 1.); }', 'in vec2 uv; uniform sampler2D u_sheet; out vec4 color; void main() { color = texture(u_sheet, uv); }');

  const redX = (x, y, size, first, second, alpha = 0.92) => {
    const list = [];
    for (const [i, much, turn] of [[0, first, 0.72], [1, second, -0.72]]) if (much > 0) list.push(flat(strokes[i], x, y, size * 1.28, { h: size * 0.2, turn, reveal: much, tone: [1, 1, 1, alpha] }));
    if (list.length) things(list);
  };

  function drawClimb(width, height, t) {
    const { moment, looking } = told;
    const kind = moment?.kind;
    // On the way through more than one zone, the page still shows the first, and the camera is ahead of it.
    const here = moment?.now?.place ?? placeOf(told.run);
    const run = here === placeOf(told.run) ? told.run : { ...told.run, slots: KINDS, done: [], clear: null, as: null, ask: null, level: here === 'start' ? 0 : here === 'goal' ? 6 : Number(here[0]), zone: here.length === 2 ? here[1] : null };
    const rest = restIn(here, width, height);
    const table = tableIn(here, width, height);
    const known = new Float32Array(21);
    for (const id of ['start', here, ...run.seen, ...(run.level > 5 ? ['goal'] : [])]) known[cellNumber(id)] = 1;
    const view = { time: ambient, width, height, known, corner: 0.72, among: [], over: [] };
    const hero = { src: heroArt(heroPicture(run)), h: TALL.hero, ...table.feet, shade: 0.62, turned: false, tone: [1, 1, 1, 1], sway: 0.9, lift: 0 };
    let camera = { ...rest };
    let shake = 0;
    let dark = 0;
    let tear = null;
    let light = { x: table.feet.x, y: table.feet.y - 40, size: 190, color: [0.30, 0.26, 0.14], much: run.level > 1 && run.level < 6 ? 0.3 + run.level * 0.12 : 0 };

    // Where the light stands while it chooses.
    let lit = null;
    if (kind === 'paths') {
      const go = lightAt(t, moment.ms, moment.options.length, moment.pick);
      const middle = moment.options.map(centreOf);
      const wide = widePose(moment, rest, width, height);
      const out = ease(0, 420, t);
      camera = { x: mix(rest.x, wide.x, out), y: mix(rest.y, wide.y, out), scale: Math.exp(mix(Math.log(rest.scale), Math.log(wide.scale), out)) };
      lit = { ...middle[go.on], since: go.since, still: go.still };
      view.dawn = out;
      light = { x: lit.x, y: lit.y, size: 330, color: [0.85, 0.72, 0.38], much: (go.still ? 2.1 : 1.35) * ease(120, 320, t) };
    }
    if (kind === 'flight') {
      const p = clamp(t / moment.ms);
      const to = restIn(moment.to, width, height);
      const target = feetIn(moment.to);
      // If the choice was shown first, the camera is already far out.
      const isOut = moment.options.length > 1;
      camera = flight(isOut ? widePose(moment, rest, width, height) : rest, to, p, isOut ? 0.12 : 0.62);
      const hop = ease(0.10, 0.66, p);
      const far = Math.hypot(target.x - hero.x, target.y - hero.y);
      Object.assign(hero, { x: mix(hero.x, target.x, hop), y: mix(hero.y, target.y, hop), lift: Math.sin(Math.PI * hop) * Math.min(230, far * 0.36), turned: target.x < hero.x - 40 });
      const open = ease(0.36, 0.95, p);
      const c = centreOf(moment.to);
      tear = [c.x, c.y, Math.max(0.001, open), 0];
      if (p >= 0.66) shake = Math.max(0, 1 - (p - 0.66) * 14) * 2.4;
      light = { ...light, x: hero.x, y: hero.y - 40, much: 0.7 };
      view.dawn = 1 - ease(0.5, 1, p);
      view.landing = { ...target, age: ((p - 0.66) * moment.ms) / 1000 };
    }
    if (kind === 'stalk') {
      const go = lightAt(t, moment.ms * 0.62, 3, moment.pick, 2);
      lit = { ...go, at: besideOf(moment.place, go.on) };
      const reach = ease(0, 260, t);
      // On a phone they stand outside the picture, so the camera leans over to them.
      const side = besideOf(moment.place, 1);
      const half = width / 2 / rest.scale;
      const need = Math.max(0, Math.abs(side.x - rest.x) + 70 - half) * Math.sign(side.x - rest.x);
      camera.x += need * reach * (1 - ease(moment.ms * 0.62, moment.ms, t));
      light = { x: lit.at.x, y: lit.at.y - 30, size: 78, color: [1.9, 0.62, 0.34], much: reach * (go.still ? 1.2 : 0.95) };
    }
    if (kind === 'plunge') {
      const p = clamp(t / moment.ms);
      const down = p * p;
      camera = { x: mix(rest.x, table.land.x, ease(0, 0.6, p)), y: mix(rest.y, table.land.y, ease(0, 0.6, p)), scale: rest.scale * Math.exp(down * 2.3) };
      dark = ease(0.42, 0.98, p);
      shake = (1 - p) * 4.5;
    }
    if (kind === 'surface' && !moment.onMap) {
      const p = clamp(t / moment.ms);
      camera.scale = rest.scale * mix(1.9, 1, 1 - (1 - p) ** 3);
      camera.x = mix(hero.x, rest.x, ease(0, 1, p));
      camera.y = mix(hero.y - 60, rest.y, ease(0, 1, p));
      dark = 1 - ease(0, 0.6, p);
    }

    const quick = kind === 'throw' ? (moment.ms / THROW_MS) : 1;
    const thrown = kind === 'throw' ? t / quick : null;
    const landed = thrown !== null ? thrown - LANDS_AT : ['stalk', 'seek', 'claim'].includes(kind) || (kind === 'plunge' && !moment.bare) ? 9999 : -1;
    const what = moment?.what ?? (kind === 'stalk' || kind === 'plunge' ? 'fight' : null);
    if (landed >= 0 && landed < 900) {
      shake = Math.max(shake, 9 * Math.exp(-landed / 90));
      view.ring = [table.land.x, table.land.y, table.radius + landed * 0.62, Math.max(0, 1 - landed / 620)];
      light = { x: table.land.x, y: table.land.y, size: 330, color: COLOR[what].map((c) => c * 1.5), much: 0.9 * Math.exp(-landed / 330) };
      view.flash = 0.42 * Math.exp(-landed / 260);
    }
    if (kind === 'stamp') { const since = t - 390; if (since > 0) { shake = 9 * Math.exp(-since / 90); view.ring = [table.land.x, table.land.y, table.big * 0.5 + since * 0.6, Math.max(0, 1 - since / 520)]; } }
    if (kind === 'claim') { const since = t - CLAIMS_AT; if (since > 0) { shake = 9 * Math.exp(-since / 90); view.ring = [table.land.x, table.land.y, table.radius + since * 0.6, Math.max(0, 1 - since / 520)]; light = { x: table.land.x, y: table.land.y, size: 330, color: COLOR[what].map((c) => c * 1.5), much: 0.9 * Math.exp(-since / 330) }; } }
    if (kind === 'slam') { const since = t - 210; if (since > 0) { shake = 8 * Math.exp(-since / 80); view.ring = [table.clear.x, table.clear.y, table.big * 0.5 + since * 0.6, Math.max(0, 1 - since / 420)]; } }

    // At the end of a run the camera stands closer, and higher, so that the page below it hides nobody.
    if (told.page === 'end' && !['flight', 'surface'].includes(kind)) {
      const near = here === 'goal' ? { x: centreOf('goal').x - 14, y: centreOf('goal').y + 66 } : { x: hero.x, y: hero.y - 58 };
      const come = kind === 'chest' ? ease(0, 700, t) : moment ? 0 : here === 'goal' ? 1 : ease(0, 900, ago(endBegan));
      const scale = rest.scale * (here === 'goal' ? 1.5 : 1.28);
      // On a phone lying down the words stand beside it instead of below.
      const aside = height < 480 ? { x: width * 0.29, y: height * 0.02 } : { x: 0, y: height * 0.15 };
      camera = { x: mix(rest.x, near.x + aside.x / scale, come), y: mix(rest.y, near.y + aside.y / scale, come), scale: mix(rest.scale, scale, come) };
      if (here === 'goal') light = { x: centreOf('goal').x, y: centreOf('goal').y + 54, size: 260, color: [1.1, 0.72, 0.26], much: kind === 'chest' ? ease(500, 1100, t) : 0.8 };
    }

    // The board from far away, for who wants to look around.
    const look = ease(0, 460, ago(looked));
    const seen = looking ? look : 1 - look;
    if (seen > 0.001 && !moment) {
      const wide = wholeBoard(width, height, { x: rest.x + panned.x, y: rest.y + panned.y });
      const e = seen;
      camera = { x: mix(rest.x, wide.x, e), y: mix(rest.y, wide.y, e), scale: Math.exp(mix(Math.log(rest.scale), Math.log(wide.scale), e)) };
      view.mist = 1 - 0.25 * e;
      view.corner = 0.72 - 0.3 * e;
      view.dawn = e;
    } else if (!moment) {
      // At rest it is never quite still, as if somebody holds it.
      camera.x += Math.sin(ambient * 0.23) * 3.2;
      camera.y += Math.cos(ambient * 0.19) * 2.2;
    }
    // The question about who comes along is long. On a phone lying down it stands beside the three, and on a short one they stand lower.
    steps.beside = (steps.beside ?? 0) + ((run.ask?.kind === 'ally' && !moment ? 1 : 0) - (steps.beside ?? 0)) * (isStill() ? 1 : 0.12);
    if (height < 480) camera.x += (steps.beside * width * 0.2) / camera.scale;
    else if (table.isNarrow && height < 760) camera.y -= (steps.beside * Math.max(0, height - 126 - ((table.feet.y + 74 - rest.y) * rest.scale + height / 2))) / camera.scale;
    if (shake) { const s = performance.now(); camera.x += (Math.sin(s * 0.11) * shake) / camera.scale; camera.y += (Math.cos(s * 0.137) * shake) / camera.scale; }

    // Who lives beside each zone you know, and who lies beaten on it.
    for (const id of PLACES) {
      if (id.length > 2 || (!run.seen.includes(id) && id !== moment?.to && id !== here)) continue;
      const beaten = run.fallen?.[id];
      enemiesAt(run, id).map(({ name }) => name).forEach((name, i) => {
        const at = besideOf(id, i);
        const out = kind === 'stalk' && moment.place === id && lit.still && i === moment.pick;
        const hot = (kind === 'stalk' && moment.place === id && lit.on === i) || (!moment && run.ask?.kind === 'opponent' && id === here);
        const step = out ? ease(0, 330, lit.since) : 0;
        const goal = { x: mix(at.x, table.land.x - Math.sign(table.land.x - at.x) * 40, 0.5), y: mix(at.y, table.land.y + 66, 0.6) };
        const [, , wide, high] = tokenAt(enemyArt(name).token);
        const place = { x: mix(at.x, goal.x, step), y: mix(at.y, goal.y, step), w: (TOKEN * Math.min(1, wide / high) * (wide > high ? 1.12 : 1)) * (1 + step * 1.5 + (hot && !out ? 0.08 : 0)) };
        view.among.push({ token: enemyArt(name).token, ...place, turned: enemyArt(name).turned !== (id[1] === 'A'), shade: 0.6, sway: 0.7, wait: i / 3, tone: hot || out ? [1.5, 1.3, 1.2, 1] : beaten === name ? [0.42, 0.42, 0.48, 1] : [1.3, 1.3, 1.3, 1] });
      });
    }
    if (run.end === 'lost') { hero.tone = [0.62, 0.62, 0.66, 1]; hero.sway = 0; }
    // Whoever came along keeps a step behind.
    if (run.ally) {
      const back = hero.turned ? 1 : -1;
      const friend = { src: folkArt(run.ally), h: 72, x: hero.x + back * 62, y: hero.y + 9, shade: 0.6, turned: ALLIES_RIGHT.includes(run.ally) === hero.turned, sway: 0.9, wait: 0.4, lift: hero.lift > 4 ? hero.lift * 0.8 : 0, tone: hero.tone };
      if (friend.lift) view.over.push(friend); else view.among.push(friend);
    }
    if (run.ask?.kind === 'ally' && !moment) run.ask.who.forEach((id, i) => view.among.push({ src: folkArt(id), h: 96, x: table.feet.x + (i - 1) * (table.isNarrow ? 92 : 132), y: table.feet.y + 74 - Math.abs(i - 1) * 16, shade: 0.6, turned: false, sway: 1, wait: i / 3, tone: [1.08, 1.04, 1, 1] }));
    // On the way he is above the mist.
    if (hero.lift > 4) view.over.push(hero); else view.among.push(hero);
    view.camera = camera;
    view.tear = tear;
    view.glow = { at: [light.x, light.y, light.size, light.much], color: light.color };
    from = [camera.x, camera.y, width / 2 / camera.scale, height / 2 / camera.scale];
    if (kind === 'plunge') view.crack = { ...table.land, much: ease(0, 0.35, t / moment.ms) };
    world.draw(view);
    shine(known);
    if (view.flash) spot({ ...table.land, w: 420, color: COLOR[what].map((c) => c * view.flash), add: true });
    if (kind === 'stalk') spot({ x: lit.at.x, y: lit.at.y - 34, w: 92, color: [0.75, 0.16, 0.06].map((c) => c * ease(0, 200, t) * (1 - ease(0, 260, lit.still ? lit.since : 0))), add: true });
    if (view.landing) dust(view.landing.x, view.landing.y, 16, view.landing.age, { much: 0.7, count: 0.5 });

    // Whoever you beat lies on the map, large, with a red X. In zones further away too.
    const lying = [];
    for (const [id, name] of Object.entries(run.fallen ?? {})) {
      const isHere = id === here;
      const at = isHere ? table.fallen : tableIn(id, 1440, 900).fallen;
      if (kind === 'surface' && isHere && moment.lost) continue;
      const crossing = isHere && kind === 'cross';
      const waits = isHere && kind === 'surface';
      const art = enemyArt(name);
      const w = Math.min(at.w, (at.w * art.wide) / art.high);
      lying.push({ src: art.src, x: at.x, y: at.y, w, turned: art.turned, shade: 0.55, tone: [0.92, 0.92, 0.95, 1], cross: [waits ? 0 : crossing ? ease(0.10, 0.42, t / moment.ms) : 1, waits ? 0 : crossing ? ease(0.48, 0.82, t / moment.ms) : 1], high: (w * art.high) / art.wide });
    }
    for (const it of lying) { things([it]); redX(it.x, it.y - it.high / 2, Math.min(it.w, it.high) * 1.12 + 12, ...it.cross); }

    // His badges.
    const slide = kind === 'throw' ? 0 : ease(0, 420, ago(slidBegan));
    const drawBadge = (src, x, y, size, lift = 0, tone = [1, 1, 1, 1]) => {
      spot({ x: x + 3 + lift * 0.6, y: y + 4 + lift * 0.4, w: size * 0.51, color: [0, 0, 0, 0.62 * tone[3] * (1 - Math.min(0.5, lift / 160))], shape: 1, soft: 0.10 + lift * 0.006 });
      things([flat(src, x, y - lift, size * (1 + lift * 0.004), { tone })]);
    };
    if (run.level > 0 && run.level < 6 && !['flight', 'paths'].includes(kind) && told.page !== 'end') {
      const gather = thrown !== null ? ease(0, THROW.gather, thrown) : 0;
      const center = { x: (table.slot(0, false).x + table.slot(2, false).x) / 2, y: table.slot(0, false).y + table.badge * 0.7 };
      const flying = thrown !== null && thrown >= THROW.gather && landed < 0;
      const lies = landed >= 0;
      if (!flying) {
        run.slots.forEach((name, i) => {
          if (lies && i === (moment.slot ?? steps.lying?.slot)) return;
          const done = run.done.includes(i);
          const at = table.slot(i, done);
          const wasThrown = i === steps.lying?.slot && steps.lying.place === here;
          const pose = { x: at.x, y: at.y, size: table.badge, lift: 0 };
          if (gather && thrown < THROW.gather) Object.assign(pose, { x: mix(at.x, center.x, gather * gather), y: mix(at.y, center.y, gather * gather), lift: 34 * gather, size: table.badge * (1 + gather * 0.25) });
          if (lies && landed < 1500) { const back = ease(120, 520, landed); Object.assign(pose, { x: mix(table.land.x, at.x, back), y: mix(table.land.y, at.y, back), lift: Math.sin(back * Math.PI) * 26, size: table.badge * mix(0.6, 1, back) }); }
          // The one that was rolled goes to the corner it belongs in now.
          if (!moment && wasThrown && slide < 1) Object.assign(pose, { x: mix(table.land.x, at.x, slide), y: mix(table.land.y, at.y, slide), size: mix(table.radius * 2, table.badge, slide), lift: Math.sin(slide * Math.PI) * 30 });
          drawBadge(badgeArt(name), pose.x, pose.y, pose.size, pose.lift, done && !lies ? [0.86, 0.86, 0.86, 1] : [1, 1, 1, 1]);
        });
      }
      if (thrown !== null) {
        throwCoin(view, table, thrown, moment);
        if (landed >= 0) dust(table.land.x, table.land.y, table.radius, landed / 1000);
      } else if (lies) {
        const cracked = kind === 'plunge' ? t / moment.ms : 0;
        if (cracked) things([flat(kitArt('crack'), table.land.x, table.land.y, table.radius * mix(2, 6.4, ease(0, 0.4, cracked)), { tone: [0, 0, 0, 0.94] })]);
        spot({ x: table.land.x, y: table.land.y, w: table.radius * 1.5, color: COLOR[what].map((c) => c * 0.35 * (0.8 + 0.2 * Math.sin(ambient * 3))), add: true });
        drawBadge(badgeArt(what), table.land.x, table.land.y + cracked * cracked * 60, table.radius * 2 * (1 - cracked * 0.5), 0, [1, 1, 1, 1 - ease(0.4, 0.8, cracked)]);
      }
      // On the way through, the page does not know the badge yet that lies here.
      const special = kind === 'stamp' ? moment.id : run.badges?.[here];
      // Its turn: it lies on the coin, and what it does happens on top of it.
      if (moment?.over) {
        const { way, high } = kind === 'claim' ? claimAt(t) : { way: 1, high: 0 };
        const since = kind === 'claim' ? t - CLAIMS_AT : 9999;
        const sinks = kind === 'plunge' ? t / moment.ms : 0;
        const [x, y] = [mix(table.special.x, table.land.x, way), mix(table.special.y, table.land.y, way) + sinks * sinks * 60];
        drawBadge(badgeArt(moment.over), x, y - high * 30, mix(table.big, table.radius * CLAIMED, way) * (1 + high * 0.1) * (1 - sinks * 0.5), high * 60, [1, 1, 1, 1 - ease(0.4, 0.8, sinks)]);
        dust(table.land.x, table.land.y, table.radius, since / 1000, { much: 1.1 });
        if (since > 0 && since < 800) spot({ x, y, w: table.radius * 2.2, color: COLOR[BADGES[moment.over].kind].map((c) => c * 0.6 * (1 - since / 800)), add: true });
      }
      if (kind === 'seek') {
        const go = lightAt(t, moment.ms, 6, moment.pick, 2);
        const color = what === 'explore' ? 'blue' : 'green';
        const come = ease(0, 200, t);
        for (let i = 0; i < 6; i += 1) {
          const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const far = table.radius * mix(0.8, 1.36, come);
          const at = { x: table.land.x + Math.cos(angle) * far, y: table.land.y + Math.sin(angle) * far };
          const on = go.on === i;
          const grown = on && go.still ? 1 + 0.5 * ease(0, 160, go.since) : 1;
          things([flat(gems[color], at.x, at.y, table.radius * 0.6 * grown, { tone: on ? [1.5, 1.5, 1.5, come] : [0.42, 0.42, 0.42, come] })]);
          if (on) spot({ ...at, w: table.radius * 0.62 * grown, color: COLOR[what].map((c) => c * (go.still ? 1.1 : 0.8)), add: true });
        }
      }
      // What was found stands where the badge came down, and what it does happens around it.
      const picture = kind === 'reveal' ? findPicture(moment.find) : !moment || kind === 'event' ? (kind === 'event' ? steps.shown : standingPicture(run, told.last)) : null;
      steps.shown = kind === 'reveal' || (!moment && picture) ? picture : kind === 'event' ? steps.shown : null;
      if (picture && !(kind === 'event' && ['chance', 'tame', 'lose', 'double', 'void', 'swap', 'foresee', 'gift', 'clash', 'bait', 'cast', 'knack', 'felled', 'solved'].includes(moment.beat.type))) events.show(picture, table.land, kind === 'reveal' ? ease(0, 0.7, t / moment.ms) : 1, ambient, table.radius / 90);
      if (kind === 'event') {
        const crossed = events.draw({ beat: moment.beat, t, ms: moment.ms, hero, land: table.land, radius: table.radius, zone: run.zone, time: ambient, before: run });
        if (crossed) redX(...crossed);
      }
      if (special && !moment?.over) {
        const fall = kind === 'stamp' ? clamp((t - 160) / 230) : 1;
        const since = kind === 'stamp' ? t - 390 : 9999;
        const high = 1 - fall * fall;
        // It is new, so for a moment it lies in the middle of everything, and then goes to its corner.
        // After its turn it goes back there.
        const isBack = kind !== 'stamp' && steps.left?.place === here;
        const go = kind === 'stamp' ? ease(moment.ms * 0.68, moment.ms, t) : isBack ? ease(0, 420, ago(steps.left.at)) : 1;
        const [x, y] = [mix(table.land.x, table.special.x, go), mix(table.land.y, table.special.y, go)];
        drawBadge(badgeArt(special), x, y - high * 60, (isBack ? mix(table.radius * CLAIMED, table.big, go) : table.big * mix(1.12, 1, go)) * (1 + high * 1.1), high * 110 + Math.sin(go * Math.PI) * 24, [1, 1, 1, ease(0, 0.4, fall)]);
        dust(table.land.x, table.land.y, table.big * 0.5, since / 1000, { much: 1.1 });
        if (since > 0 && since < 800) spot({ x, y, w: table.big * 1.1, color: COLOR[BADGES[special].kind].map((c) => c * 0.6 * (1 - since / 800)), add: true });
      }
      if (run.clear) {
        const fall = kind === 'slam' ? clamp(t / 210) : 1;
        const since = kind === 'slam' ? t - 210 : 9999;
        const high = 1 - fall * fall;
        if (kind !== 'surface' && kind !== 'cross') {
          drawBadge(badgeArt(run.clear), table.clear.x, table.clear.y - high * 60, table.big * (1 + high * 1.1 - (since < 90 ? 0.03 * (1 - since / 90) : 0)), high * 110, [1, 1, 1, ease(0, 0.4, fall)]);
          dust(table.clear.x, table.clear.y, table.big * 0.48, since / 1000, { much: 1.1 });
          if (since > 0 && since < 700) spot({ x: table.clear.x, y: table.clear.y, w: table.big, color: COLOR[run.clear].map((c) => c * 0.5 * (1 - since / 700)), add: true });
        }
      }
    }
    // Special badges of other zones shine through the mist.
    for (const [id, name] of Object.entries(run.badges ?? {})) {
      if (id === here) continue;
      const at = tableIn(id, 1440, 900);
      const known_ = run.seen.includes(id) ? 1 : 0.72;
      things([flat(badgeArt(name), at.special.x, at.special.y, at.big, { tone: [known_, known_, known_, 1] })]);
    }
    // What the zones you left came to, for the board from far away.
    for (const [id, how] of Object.entries(run.cleared)) {
      if (id === here) continue;
      const at = tableIn(id, 1440, 900);
      things([flat(badgeArt(how), at.clear.x, at.clear.y, at.big)]);
    }
    if (here === 'goal' && run.end === 'temple') {
      // The black chest: light breaks out of it, and then what it kept.
      const c = { x: centreOf('goal').x, y: centreOf('goal').y + 62 };
      const items = kind === 'chest' ? moment.items : [];
      const open = kind === 'chest' ? ease(500, 900, t) : 1;
      const burst = kind === 'chest' ? Math.exp(-(((t - 820) / 240) ** 2)) : 0;
      spot({ x: c.x, y: c.y - 24, w: 96, h: 150, color: [1, 0.62, 0.20].map((k) => k * (0.30 + burst) * open), shape: 5, seed: Math.floor(ambient * 6) * 0.1, add: true });
      for (let i = 0; i < 9; i += 1) spot({ x: c.x + Math.cos(-0.35 - i * 0.305) * 82, y: c.y - 12 + Math.sin(-0.35 - i * 0.305) * 82, w: 84, h: 13 + 5 * Math.sin(ambient * 0.7 + i * 2), turn: -0.35 - i * 0.305 + Math.PI, color: [1, 0.74, 0.34].map((k) => k * open * (0.20 + 0.10 * Math.sin(ambient + i * 1.7) + burst * 0.5)), shape: 3, add: true });
      spot({ x: c.x, y: c.y - 14, w: 120, color: [1, 0.66, 0.24].map((k) => k * open * (0.34 + burst * 0.9)), add: true });
      items.forEach((item, i) => {
        const e = clamp((t - 850 - i * 190) / 620);
        if (e <= 0) return;
        const out = 1 - (1 - e) ** 3;
        const place = { x: c.x + (i - (items.length - 1) / 2) * Math.min(44, (from[2] * 1.8) / items.length), y: c.y - 92 + Math.abs(i - (items.length - 1) / 2) * 11 };
        const at = { x: mix(c.x, place.x, out), y: mix(c.y - 20, place.y, out) - Math.sin(Math.PI * e) * 22 };
        spot({ ...at, w: 34, color: [0.8, 0.56, 0.22].map((k) => k * 0.6 * out), add: true });
        things([flat(itemPicture(item), at.x, at.y, 40 * (0.4 + 0.6 * out), { tone: [1, 1, 1, clamp(e * 4)] })]);
      });
    }
    if (run.end === 'lost') {
      const cross = kind === 'surface' && !moment.onMap ? 0 : ago(endBegan);
      redX(hero.x, hero.y - 56, 128, ease(500, 780, cross), ease(900, 1180, cross));
    }
    veil(dark);
  }
  const events = makeEvents({ spot, things, metal, numbers: numbersOf, side: sideOf, rim: () => rim, picture: world.picture, view: () => from });
  let endBegan = 0;
  const cave = makeCave(gl, world, metal, { numbers: numbersOf, side: sideOf, spot, things, veil, rim: () => rim, view: (view) => { from = view; } });

  function drawPick(width, height) {
    const rest = restToPick(width, height);
    const known = new Float32Array(21);
    known[cellNumber('start')] = 1;
    const places = pickSpots(width, height);
    const list = Object.entries(places).map(([id, at]) => {
      const goal = id === told.picked ? 1 : 0;
      steps[id] ??= goal;
      steps[id] += (goal - steps[id]) * (isStill() ? 1 : 0.11);
      const s = steps[id];
      const how = told.book ? standing(told.book, id) : 'ready';
      return { src: heroArt(id), x: mix(at.x, at.front.x, s), y: mix(at.y, at.front.y, s), h: at.h * (1 + 0.24 * s), turned: false, shade: 0.62, sway: 0.9, wait: at.x / 700, tone: how === 'ready' ? [mix(0.60, 1.08, s), mix(0.62, 1.06, s), mix(0.70, 1.02, s), 1] : [mix(0.30, 0.6, s), mix(0.32, 0.6, s), mix(0.38, 0.66, s), 1], id, how };
    });
    const chosen = list.find(({ id }) => id === told.picked) ?? list[0];
    const camera = { ...rest, x: rest.x + Math.sin(ambient * 0.23) * 3, y: rest.y + Math.cos(ambient * 0.19) * 2 };
    from = [camera.x, camera.y, width / 2 / camera.scale, height / 2 / camera.scale];
    world.draw({ time: ambient, width, height, known, camera, among: list, corner: 0.95, glow: { at: [chosen.x, chosen.y - 40, 170, 1], color: [0.85, 0.68, 0.36] } });
    shine(known);
    // Who had their turn has a badge at their feet. Who was knocked out has a red X, as on his page.
    for (const { x, y, h, how, id } of list) {
      if (how === 'out' || told.book?.went[id] === 'lost') redX(x, y - h * 0.5, h * 0.9, 1, 1);
      else if (how === 'went') things([flat(badgeArt(told.book.went[id] === 'temple' ? 'full' : 'clear'), x + h * 0.34, y - h * 0.12, h * 0.42)]);
    }
  }

  const frame = () => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    // A phone that cannot keep up gets fewer pixels, not fewer pictures.
    const took = now - last;
    last = now;
    // Slow is measured against the quickest this screen has been: some only show 30 pictures a second, to save power.
    if (took > 5 && took < quickest) quickest = took;
    if (took < 160) slow = slow * 0.95 + (took > Math.max(24, quickest * 1.6) ? 1 : 0) * 0.05;
    if (slow > 0.55 && quality > 1) { quality = Math.max(1, quality - 0.25); slow = 0; }
    ambient = held !== null ? 40 + held / 1000 : isStill() ? 40 : now / 1000;
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height || gl.isContextLost()) return;
    const sharp = Math.min(devicePixelRatio || 1, quality);
    const [w, h] = [Math.round(width * sharp), Math.round(height * sharp)];
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    const t = elapsed();
    const { page, run, moment } = told;
    try {
      if (page === 'pick' || !run) drawPick(width, height);
      else if (page === 'fight') cave.draw({ width, height, time: ambient, told, t, since: held ?? ago(enteredAt) });
      else drawClimb(width, height, t, moment);
      failed = 0;
    } catch (error) {
      failed += 1;
      if (failed === 1) console.error(error);
      if (failed > HICCUPS) { alive = false; onFail(); }
    }
  };
  let enteredAt = 0;

  frame();
  return {
    tell(next) {
      const now = performance.now();
      if (next.moment !== told.moment) {
        // The badge that was rolled lies there until its moment is over.
        if (next.moment?.kind === 'throw') steps.lying = { slot: next.moment.slot, what: next.moment.what, place: placeOf(told.run) };
        if (told.moment?.over && !next.moment?.over) steps.left = { place: placeOf(told.run), at: now };
        if (!next.moment) slidBegan = now;
        began = now;
      }
      if (next.looking !== told.looking) { looked = now; if (next.looking) panned = { x: 0, y: 0 }; }
      if (next.page === 'climb') cave.load();
      const other = next.run && otherPicture(next.run.hero);
      if (other) world.picture(heroArt(other));
      if (next.page === 'fight' && next.run.wins !== told.run?.wins) enteredAt = now;
      if (next.page !== told.page) { enteredAt = now; if (next.page === 'end') endBegan = now; }
      if (next.run?.zone && next.run.zone !== told.run?.zone) for (const { name } of enemiesAt(next.run, placeOf(next.run))) world.picture(enemyArt(name).src);
      told = next;
    },
    pan(dx, dy) {
      const { scale } = wholeBoard(canvas.clientWidth, canvas.clientHeight, { x: 0, y: 0 });
      const rest = restIn(placeOf(told.run), canvas.clientWidth, canvas.clientHeight);
      const at = { x: rest.x + panned.x - dx / scale, y: rest.y + panned.y - dy / scale };
      const kept = wholeBoard(canvas.clientWidth, canvas.clientHeight, at);
      panned = { x: kept.x - rest.x, y: kept.y - rest.y };
    },
    hold(ms) { held = ms; },
    told: () => told,
    fetch(...paths) { for (const path of paths) world.picture(path); },
    loaded: world.loaded,
    stop() { alive = false; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
