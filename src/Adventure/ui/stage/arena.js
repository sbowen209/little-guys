/**
 * @file ui/stage/arena.js
 * @description The fight: the friend's picture of the Poison Swamp, the Deep Woods or the Toxic Bog, by the zone you are in, and the two who fight in front of
 * it. They stand still ("do not have any swaying animations, nor move the creatures in odd ways when they attack or die", the friend, 29 December 2026):
 * whoever is hurt flashes red, and whoever falls fades. Only Shiva's second life has more: an aura that grows in four steps, and is gone when she has changed.
 * All in pixels of the screen. The rolls, the tokens and the words lie over it, in Fight.jsx.
 */

import { assetUrl } from '../../../utils/assets.js';
import { TURNED, backdropArt, enemyArt, floats, heroArt } from '../art.js';
import { placeOf } from '../moments.js';
import { heroPicture } from '../props.js';
import { flash } from './flash.js';
import { bind, buffer, clamp, ease, mix, program, texture } from './gl.js';
import { ringIn, isNarrowAt } from './layout.js';
import { ARENA, ARENA_AT, AURA, AURA_AT, FIGHTER, FIGHTER_AT } from './shaders.js';

/** His pictures are so large. */
const [WIDE, HIGH] = [1672, 941];
/** Where the light comes from in each of them, as parts of the picture, what colour it has on the edge of whoever stands there, and how it tints them. */
const STYLE = {
  A: { from: [0.70, 0.06], light: [0.90, 1, 0.55], tint: [0.94, 1.04, 0.90] },
  B: { from: [0.60, 0.04], light: [0.86, 0.78, 1], tint: [0.98, 0.94, 1.06] },
  C: { from: [0.69, 0.05], light: [1, 0.74, 1], tint: [1, 0.93, 1.08] },
};

/** When what happens in a second life, as parts of its time: the aura grows in four bursts, she changes, and it goes out. */
const BURSTS = [0.12, 0.24, 0.36, 0.48];
const CHANGES = [0.56, 0.68];
const GOES_OUT = [0.80, 0.98];
/** Each burst shoots up a little too far, and settles. */
const grown = (p) => BURSTS.reduce((sum, at) => { const t = clamp((p - at) / 0.10); return sum + 0.25 * (t + 0.55 * Math.sin(Math.PI * t) * (p < at + 0.10 ? 1 : 0)); }, 0);
/** Sparks that rise with it: where across, how high, how quick, how large. */
const SPARKS = Array.from({ length: 26 }, (_, i) => { const own = (k) => ((Math.sin((i + 1) * k) * 43758.5453) % 1 + 1) % 1; return [own(12.9) * 1.9 - 0.95, own(78.2), 0.5 + own(39.3) * 0.9, 0.5 + own(94.7)]; });

export function makeArena(gl, world, tools) {
  const room = program(gl, ARENA_AT, ARENA);
  const fighter = program(gl, FIGHTER_AT, FIGHTER);
  const aura = program(gl, AURA_AT, AURA);
  const pictures = {};
  let map = null;
  const screen = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2]]);
  const square = buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [[0, 2]]);
  const bare = () => { for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i); };

  /** Fetches the picture of this kind of zone. Each is asked for as you come in, before there is a fight. */
  const load = (zone) => {
    pictures[zone] ??= texture(gl, backdropArt(zone));
    map ??= texture(gl, assetUrl('images/adventure/world/fight-map.png'), { mip: false, plain: true });
    return pictures[zone];
  };

  function drawFighter({ src, x, y, w, h, up, turned, hit, alpha }, view, { rim, tint, light }) {
    const sheet = world.picture(src);
    if (!sheet.ready || alpha <= 0.01) return;
    gl.useProgram(fighter.made);
    bare();
    square.point();
    const u = fighter.at;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(u.u_view, view);
    gl.uniform4f(u.u_place, x, y - up, w, h);
    gl.uniform1f(u.u_turned, turned ? 1 : 0);
    gl.uniform1f(u.u_shape, w / h);
    gl.uniform1f(u.u_hit, hit);
    gl.uniform1f(u.u_alpha, alpha);
    const from = [light.x - x, light.y - (y - h * 0.6)];
    const far = Math.hypot(...from) || 1;
    gl.uniform2f(u.u_from, from[0] / far, from[1] / far);
    gl.uniform3fv(u.u_rim, rim);
    gl.uniform3fv(u.u_tint, tint);
    bind(gl, 0, sheet, u.u_sheet);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawAura({ src, x, y, w, h, turned }, view, time, grow, much) {
    const sheet = world.picture(src);
    if (!sheet.ready || much <= 0.01) return;
    gl.useProgram(aura.made);
    bare();
    square.point();
    const u = aura.at;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(u.u_view, view);
    gl.uniform4f(u.u_place, x, y, w, h);
    gl.uniform1f(u.u_time, time);
    gl.uniform1f(u.u_turned, turned ? 1 : 0);
    gl.uniform1f(u.u_shape, w / h);
    gl.uniform1f(u.u_grow, Math.min(1.25, grow));
    gl.uniform1f(u.u_much, much);
    bind(gl, 0, sheet, u.u_sheet);
    bind(gl, 1, world.art.water, u.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** `t` is how long this moment has been there, in milliseconds. */
  function draw({ width, height, time, told, t }) {
    const { run, moment } = told;
    const { fight } = run;
    const scene = moment?.scene ?? null;
    const p = moment ? clamp(t / moment.ms) : 0;
    const zone = STYLE[placeOf(run)[1]] ? placeOf(run)[1] : 'A';
    const picture = load(zone);
    const style = STYLE[zone];
    const ring = ringIn(width, height);
    const isTall = isNarrowAt(width, height) && height > 480;
    const art = enemyArt(fight.enemy.name);

    // Who stands where.
    const make = (spot, src, wide, high, share, turned) => {
      let h = spot.tall * share;
      let w = (h * wide) / high;
      const most = width * (isTall ? 0.56 : 0.40);
      if (w > most) { h *= most / w; w = most; }
      return { src, x: spot.x, y: spot.y, w, h, up: 0, hit: 0, alpha: 1, turned };
    };
    const dressed = (id) => { const { width: wide, height: high } = world.picture(heroArt(id)); return make(ring.hero, heroArt(id), wide, high, 1, TURNED.includes(run.hero)); };
    // With her second life Shiva becomes another picture of herself. Two of the same shape, so one comes through the other.
    const later = dressed(heroPicture(run, moment));
    const rises = scene?.type === 'revive';
    const change = !rises ? 1 : world.picture(later.src).ready ? ease(...CHANGES, p) : 0;
    const heroes = change < 1 ? [{ ...dressed(run.hero), alpha: 1 - ease(0.5, 1, change) }, { ...later, alpha: ease(0, 0.6, change) }] : [later];
    const enemy = make(ring.enemy, art.src, art.wide, art.high, mix(0.66, 1.06, clamp((art.tall - 34) / 30)), art.turned);
    if (floats(fight.enemy.name)) enemy.up = height * (isTall ? 0.02 : 0.035);

    // Whoever lost it flashes red. Whoever falls fades, where it stands.
    const hurt = scene && ['hit', 'hurt'].includes(scene.type) ? flash((t * 1400) / Math.max(1400, moment.ms)) : 0;
    if (scene?.side === 'hero') for (const one of heroes) one.hit = hurt; else enemy.hit = hurt;
    const falls = scene?.type === 'fall' && scene.side === 'enemy';
    if (falls) enemy.alpha = 1 - ease(0.1, 0.8, p);
    else if (scene?.now.down || moment?.kind === 'won' || moment?.kind === 'back') enemy.alpha = 0;
    // The page takes the hero to the middle, see Defeated in Show.jsx.
    if (moment?.kind === 'defeated') for (const one of heroes) one.alpha = 0;
    const grow = rises ? grown(p) : 0;
    const flares = rises ? ease(BURSTS[0], BURSTS[0] + 0.05, p) * (1 - ease(...GOES_OUT, p)) : 0;
    const bang = rises ? Math.max(0, 1 - Math.abs(p - CHANGES[0] - 0.05) / 0.07) : 0;
    const gloom = moment?.kind === 'defeated' ? ease(0, 0.5, p) : scene?.type === 'meet' ? ease(0.4, 1, p) : 0.62 * flares;
    // She glows red more and more, until she is.
    if (rises) for (const one of heroes) one.hit = Math.max(one.hit, 0.34 * grow * flares * (1 - change));
    const raging = (scene ? scene.now.against : fight.enemy.power) > fight.enemy.power || (!scene && fight.enemy.ability.id === 'rage' && fight.enemy.hearts === 1);

    // The picture fills the screen. On a phone held upright it ends where the page begins, so that its ground lies under the two.
    const open = isTall ? ring.ground : height;
    const scale = Math.max(width / WIDE, open / HIGH);
    const half = [width / WIDE / scale / 2, height / HIGH / scale / 2];
    const middle = [0.5, isTall ? half[1] : clamp(0.56, half[1], 1 - half[1])];
    const light = { x: ((style.from[0] - middle[0]) / half[0] / 2 + 0.5) * width, y: ((style.from[1] - middle[1]) / half[1] / 2 + 0.5) * height };

    const spotOf = (one, wide) => [(one.x / width) * 2 - 1, 1 - ((one.y - one.h * 0.5) / height) * 2, (one.w * wide) / width, (one.h * 1.1) / height];
    gl.disable(gl.BLEND);
    gl.useProgram(room.made);
    bare();
    screen.point();
    gl.uniform4f(room.at.u_crop, ...middle, ...half);
    gl.uniform1f(room.at.u_time, time);
    gl.uniform1f(room.at.u_row, 'ABC'.indexOf(zone));
    gl.uniform1f(room.at.u_gloom, gloom);
    gl.uniform1f(room.at.u_whole, isTall ? 0 : 1);
    gl.uniform4fv(room.at.u_dim, spotOf(later, 1.5));
    gl.uniform4fv(room.at.u_dim2, spotOf(enemy, 1.5));
    bind(gl, 0, picture, room.at.u_picture);
    bind(gl, 1, map, room.at.u_map);
    bind(gl, 2, world.art.water, room.at.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);

    // From here on everything is laid over it, in pixels.
    const view = [width / 2, height / 2, width / 2, height / 2];
    tools.view(view);
    const rim = style.light.map((c) => c * 0.62);
    for (const one of [enemy, ...heroes]) {
      const wide = one.w * (one.up ? 0.30 : 0.40);
      tools.spot({ x: one.x + 5, y: one.y + 3, w: wide * 1.25, h: Math.max(9, one.h * 0.045), color: [0, 0, 0, 0.62 * one.alpha], shape: 1, soft: 0.95 });
      tools.spot({ x: one.x + 2, y: one.y + 1, w: wide * 0.86, h: Math.max(6, one.h * 0.026), color: [0, 0, 0, 0.75 * one.alpha], shape: 1, soft: 0.7 });
    }
    if (raging && enemy.alpha) tools.spot({ x: enemy.x, y: enemy.y - enemy.h * 0.4, w: enemy.w * 0.7, h: enemy.h * 0.6, color: [0.55, 0.08, 0.02], add: true });
    if (flares) {
      const { x, y, w, h } = later;
      // Its light on the ground and in the air, and then the flames behind her.
      tools.spot({ x, y, w: w * (0.8 + 0.5 * grow), h: h * 0.10 * (1 + grow), color: [0.9 * flares, 0.10 * flares, 0.05 * flares], add: true });
      tools.spot({ x, y: y - h * 0.5, w: w * (0.9 + 0.7 * grow), h: h * (0.8 + 0.4 * grow), color: [0.42 * flares * grow, 0.03 * flares, 0.02 * flares], add: true });
      drawAura(change < 0.5 ? heroes[0] : later, view, time, grow, flares);
      for (const [across, wait, quick, size] of SPARKS) {
        const up = (time * quick * 0.8 + wait) % 1;
        const r = h * 0.011 * size * (0.6 + grow);
        const much = flares * grow * Math.sin(Math.PI * up);
        tools.spot({ x: x + across * w * 0.75, y: y - up * h * (0.7 + 0.6 * grow), w: r, h: r * 2.6, color: [1.4 * much, 0.42 * much, 0.18 * much], add: true });
      }
    }
    for (const one of [enemy, ...heroes]) drawFighter(one, view, { light, tint: style.tint, rim: one !== enemy && flares ? rim.map((c, i) => mix(c, [1.9, 0.30, 0.16][i], flares)) : one === enemy && raging ? [1.5, 0.30, 0.10] : rim });
    // A thin veil of it in front of her, and the moment in which she changes.
    if (flares) drawAura(change < 0.5 ? heroes[0] : later, view, time + 7.3, grow * 0.8, flares * 0.24);
    if (bang) tools.spot({ x: later.x, y: later.y - later.h * 0.5, w: later.h * (0.8 + 1.2 * bang), h: later.h * (0.8 + 1.2 * bang), color: [1.3 * bang, 0.62 * bang, 0.45 * bang], add: true });
  }

  return { draw, load };
}
