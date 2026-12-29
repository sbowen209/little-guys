/**
 * @file ui/stage/stage.js
 * @description One canvas and one camera: the friend's map with your hero on it, his picture behind a fight, and the pond. React tells it how things are and what
 * moment it is. What happens by chance, what you find and what you can choose lies over it, in React: this draws only where you are.
 *
 *   stage.tell({ page, run, moment, picked, looking, book })
 *     page      'pick', 'climb', 'fight' or 'end'
 *     moment    see moments.js, or null
 *     looking   true while you look at the whole map in between
 *   makeStage(canvas, onFail)     null if the graphics card cannot do it. `onFail` is told if it can no longer
 */

import { badgeArt, heroArt, kitArt } from '../art.js';
import { standing } from '../../rules/book.js';
import { isFishing, isWide, placeOf } from '../moments.js';
import { heroPicture, otherPicture } from '../props.js';
import { LEAPS } from '../roulette.js';
import { makeArena } from './arena.js';
import { bind, buffer, clamp, ease, mix, openGL, program } from './gl.js';
import { flash } from './flash.js';
import { buildGlows, cellNumber, feetIn, pickSpots, restIn, restToPick, standIn, wholeIn } from './layout.js';
import { GLOW, GLOWS, POND, SCREEN, SPOT, SPOT_AT } from './shaders.js';
import { makeWorld } from './world.js';

/** So long the camera takes, in or out. The moments `out` and `dive` are as long. */
const TRAVELS = 950;
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** One picture that fails is a hiccup. So many in a row, and it will not come back. */
const HICCUPS = 30;

export function makeStage(canvas, onFail = () => {}) {
  const gl = openGL(canvas);
  if (!gl) return null;
  const world = makeWorld(gl);
  const spots = program(gl, SPOT_AT, SPOT);
  const glows = program(gl, GLOWS, GLOW);
  const pond = program(gl, SCREEN, POND);
  const screen = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2]]);
  const unit = buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [[0, 2]]);
  const glowing = buildGlows();
  const glowBuffer = buffer(gl, glowing, [[1, 4], [2, 4]], { each: 1 });
  const strokes = [kitArt('stroke-1'), kitArt('stroke-2')];

  let told = { page: 'pick', run: null, moment: null, picked: null, looking: false };
  let began = performance.now();
  /** Where the camera is, where it comes from, and where it goes: { key, from, since }. */
  let trip = null;
  let camera = null;
  /** For looking at one instant: the camera is there at once. See roll20-art.local/_mockups/show.js. */
  let isQuick = false;
  const steps = {};
  let last = performance.now();
  let slow = 0;
  let quickest = 50;
  let quality = 2;
  let raf = 0;
  let alive = true;
  let failed = 0;
  let from = null;            // the view that this frame is drawn with

  const spot = ({ x, y, w, h = w, color, soft = 1, shape = 0, add = false }) => {
    gl.useProgram(spots.made);
    for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i);
    unit.point();
    gl.blendFunc(gl.ONE, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(spots.at.u_view, from);
    gl.uniform4f(spots.at.u_place, x, y, w, h);
    gl.uniform4fv(spots.at.u_color, add ? [...color, 0] : color);
    gl.uniform1f(spots.at.u_soft, soft);
    gl.uniform1f(spots.at.u_shape, shape);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const shine = (only, near) => {
    gl.useProgram(glows.made);
    for (let i = 3; i < 6; i += 1) gl.disableVertexAttribArray(i);
    unit.point();
    glowBuffer.point();
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform4fv(glows.at.u_view, from);
    gl.uniform1i(glows.at.u_only, only);
    gl.uniform1f(glows.at.u_near, near);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glowing.length / 8);
  };
  const seenBy = (width, height) => { from = [camera.x, camera.y, width / 2 / camera.scale, height / 2 / camera.scale]; };

  /** You on the map. The camera goes from where it is to where it should be, whatever made it move. */
  function drawClimb(width, height, time) {
    const { run, moment, looking } = told;
    const place = moment?.now?.place ?? placeOf(run);
    const wide = looking || (moment ? Boolean(moment.wide) : isWide(run));
    // At the end the words lie below, so your hero stands higher.
    const isEnd = told.page === 'end';
    const goal = wide ? wholeIn(width, height) : restIn(place, width, height, isEnd);
    const key = wide ? 'whole' : `${place}${isEnd}`;
    if (trip?.key !== key) trip = { key, from: trip && camera ? camera : goal, since: performance.now() };
    const there = isQuick || isStill() ? 1 : ease(0, TRAVELS, performance.now() - trip.since);
    camera = there >= 1 ? goal : { x: mix(trip.from.x, goal.x, there), y: mix(trip.from.y, goal.y, there), scale: Math.exp(mix(Math.log(trip.from.scale), Math.log(goal.scale), there)) };
    const [whole, near] = [wholeIn(width, height).scale, restIn(place, width, height).scale];
    const out = clamp((Math.log(near) - Math.log(camera.scale)) / (Math.log(near) - Math.log(whole)));
    seenBy(width, height);
    // While all of it is in view the page draws the small ones, see Board.jsx.
    const alpha = 1 - ease(0.35, 0.85, out);
    const among = [];
    if (alpha > 0.01 && !(isEnd && run.end === 'lost')) {
      const hurt = moment?.kind === 'harm' ? (isStill() ? 0.5 : flash(performance.now() - began)) : 0;
      among.push({ src: heroArt(heroPicture(run, moment)), ...feetIn(place), h: standIn(width, height, isEnd).tall / near, shade: 0.62, tone: [1 + 0.8 * hurt, 1 - 0.55 * hurt, 1 - 0.6 * hurt, alpha] });
    }
    const [only, close] = [cellNumber(place), 1 - ease(0.10, 0.70, out)];
    world.draw({ time, width, height, camera, among, corner: mix(0.72, 0.3, out), wide: out, only, near: close });
    shine(only, close);
  }

  const arena = makeArena(gl, world, { spot, view: (view) => { from = view; } });

  /** At the water. It stirs until something jumps out of it, and lies dark and quiet under everything else. `t` is how long this moment has been there. */
  function drawPond(width, height, time, t) {
    const { moment } = told;
    const isStirred = moment?.kind === 'pond';
    const p = isStirred ? clamp(t / moment.ms) : 0;
    const since = isStirred && p > LEAPS ? ((p - LEAPS) * moment.ms) / 1000 : 0;
    camera = { x: 0, y: 0, scale: 1 };
    trip = null;
    gl.disable(gl.BLEND);
    gl.useProgram(pond.made);
    for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i);
    screen.point();
    gl.uniform4f(pond.at.u_view, 0, 0, width / 2, height / 2);
    gl.uniform1f(pond.at.u_time, time);
    gl.uniform1f(pond.at.u_shape, width / height);
    gl.uniform1f(pond.at.u_power, !isStirred ? 0.06 : since ? Math.max(0.1, 1 - since) : ease(0, LEAPS, p));
    gl.uniform1f(pond.at.u_burst, since);
    gl.uniform1f(pond.at.u_fish, isStirred && !since ? 1 : 0);
    gl.uniform1f(pond.at.u_dark, isStirred ? 1 : 0.55);
    gl.uniform2f(pond.at.u_middle, 0, isStirred ? 0 : 0.5);
    bind(gl, 0, world.art.water, pond.at.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
  }

  function drawPick(width, height, time) {
    camera = restToPick(width, height);
    const places = pickSpots(width, height);
    const list = Object.entries(places).map(([id, at]) => {
      const goal = id === told.picked ? 1 : 0;
      steps[id] ??= goal;
      steps[id] += (goal - steps[id]) * (isStill() ? 1 : 0.14);
      const s = steps[id];
      const how = told.book ? standing(told.book, id) : 'ready';
      return { src: heroArt(id), x: mix(at.x, at.front.x, s), y: mix(at.y, at.front.y, s), h: at.h * (1 + 0.24 * s), shade: 0.62, tone: how === 'ready' ? [mix(0.98, 1.08, s), mix(0.97, 1.06, s), mix(0.96, 1.02, s), 1] : [mix(0.30, 0.6, s), mix(0.32, 0.6, s), mix(0.38, 0.66, s), 1], id, how };
    });
    seenBy(width, height);
    const only = cellNumber('start');
    world.draw({ time, width, height, camera, among: list, corner: 0.95, only, near: 1 });
    shine(only, 1);
    // Who had their turn has a badge at their feet. Who was knocked out has a red X, as on his page.
    for (const { x, y, h, how, id } of list) {
      if (how === 'out' || told.book?.went[id] === 'lost') world.drawThings([0.72, -0.72].map((turn, i) => ({ src: strokes[i], x, y: y - h * 0.5, w: h * 1.15, h: h * 0.18, flat: true, turn, tone: [1, 1, 1, 0.92] })));
      else if (how === 'went') world.drawThings([{ src: badgeArt(told.book.went[id] === 'temple' ? 'full' : 'clear'), x: x + h * 0.34, y: y - h * 0.12, w: h * 0.42, flat: true }]);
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
    const time = isStill() ? 40 : now / 1000;
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height || gl.isContextLost()) return;
    const sharp = Math.min(devicePixelRatio || 1, quality);
    const [w, h] = [Math.round(width * sharp), Math.round(height * sharp)];
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    try {
      if (told.page === 'pick' || !told.run) drawPick(width, height, time);
      else if (told.page === 'fight') arena.draw({ width, height, time, told, t: isStill() ? told.moment?.ms * (told.moment?.scene?.type === 'revive' ? 0.75 : 0.12) : now - began });
      else if (told.page === 'climb' && isFishing(told.run, told.moment)) drawPond(width, height, time, isStill() ? told.moment?.ms * 0.4 : now - began);
      else drawClimb(width, height, time);
      failed = 0;
    } catch (error) {
      failed += 1;
      if (failed === 1) console.error(error);
      if (failed > HICCUPS) { alive = false; onFail(); }
    }
  };

  frame();
  return {
    tell(next) {
      if (next.moment !== told.moment) began = performance.now();
      // Out of a fight the camera is there at once. From the front page it goes out to the whole map.
      if (next.page !== told.page && told.page === 'fight') trip = null;
      if (next.page !== told.page && told.page === 'pick') trip = { key: 'pick' };
      if (next.page === 'pick') trip = null;
      const kind = next.page === 'climb' && placeOf(next.run)[1];
      if ('ABC'.includes(kind || '-')) arena.load(kind);
      const other = next.run && otherPicture(next.run.hero);
      if (other) world.picture(heroArt(other));
      told = next;
      if (trip?.key === 'pick') trip.from = camera;
    },
    quick(is) { isQuick = is; },
    loaded: world.loaded,
    stop() { alive = false; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
