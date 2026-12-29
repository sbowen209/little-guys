/**
 * @file ui/stage/cave.js
 * @description The fight, in the friend's glowing cave: his painting, and the two who fight. They stand still ("do not have any swaying animations, nor
 * move the creatures in odd ways when they attack or die", the friend, 29 December 2026): whoever is hurt flashes red, and whoever falls fades.
 * All in pixels of the screen. The rolls, the tokens and the words lie over it, in Fight.jsx.
 */

import { assetUrl } from '../../../utils/assets.js';
import { enemyArt, floats, heroArt, TURNED } from '../art.js';
import { placeOf } from '../moments.js';
import { heroPicture } from '../props.js';
import { flash } from './flash.js';
import { bind, buffer, clamp, ease, mix, program, texture } from './gl.js';
import { ringIn, isNarrowAt } from './layout.js';
import { CAVE, CAVE_AT, FIGHTER, FIGHTER_AT } from './shaders.js';

const at = (path) => assetUrl(`images/adventure/${path}`);

/** Every zone sees the cave in its own light, from its own place. */
const STYLE = {
  A: { tint: [0.80, 1.08, 0.90], light: [0.80, 1, 0.62], x: 0.46, zoom: 1.08 },
  B: { tint: [0.95, 0.95, 0.80], light: [1, 0.86, 0.50], x: 0.53, zoom: 1.16 },
  C: { tint: [0.98, 0.78, 1.24], light: [0.88, 0.66, 1], x: 0.49, zoom: 1.10 },
  lake: { tint: [0.68, 1.02, 1.12], light: [0.68, 1, 0.96], x: 0.48, zoom: 1.05 },
};
/** Level 5 is nearly night, and only the crystal burns. */
const NIGHT = [1, 0.96, 0.84, 0.70, 0.53, 0.36];

/** His plants, growing in from the edges: [piece, across, down, size, turned, turn]. Across and down are parts of the screen. */
const DRESS = {
  A: [['fern_green', 0.985, 1.05, 0.26, 1], ['thistle', 0.915, 1.07, 0.21, 1]],
  B: [['bramble', 1.00, 1.09, 0.44, 1], ['bramble', 0.99, 0.03, 0.36, 0, 2.6], ['bramble', 0.01, 0.01, 0.32, 1, -2.6]],
  C: [['bud', 0.975, 1.05, 0.24, 1], ['fern_violet', 0.89, 1.07, 0.19, 1]],
  lake: [['lotus', 0.97, 1.03, 0.22, 1], ['fern_violet', 0.90, 1.07, 0.19, 1]],
};

/** How far a second life has changed who gets up. */
const risenAt = (p) => ease(0.36, 0.54, p);

export function makeCave(gl, world, tools) {
  const room = program(gl, CAVE_AT, CAVE);
  const fighter = program(gl, FIGHTER_AT, FIGHTER);
  let painting = null;
  let map = null;
  const screen = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2]]);
  const steps = 14;
  const strip = [];
  for (let j = 0; j < steps; j += 1) { const [a, b] = [j / steps, (j + 1) / steps]; strip.push(0, a, 1, a, 0, b, 1, a, 1, b, 0, b); }
  const body = buffer(gl, new Float32Array(strip), [[0, 2]]);
  const bare = () => { for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i); };

  const load = () => {
    painting ??= texture(gl, at('world/cave.webp'));
    map ??= texture(gl, at('world/cave-map.png'), { mip: false, plain: true });
  };

  function drawFighter({ src, x, y, w, h, up, turned, hit, alpha }, view, { time, rim, tint, light, mirror = false }) {
    const sheet = world.picture(src);
    if (!sheet.ready || alpha <= 0.01) return;
    gl.useProgram(fighter.made);
    bare();
    body.point();
    const u = fighter.at;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(u.u_view, view);
    gl.uniform4f(u.u_place, x, y + (mirror ? 2 : -up), w, h);
    gl.uniform1f(u.u_time, time);
    gl.uniform1f(u.u_mirror, mirror ? 1 : 0);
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
    gl.drawArrays(gl.TRIANGLES, 0, steps * 6);
  }

  /** `t` is how long this moment has been there, in milliseconds. */
  function draw({ width, height, time, told, t }) {
    load();
    const { run, moment } = told;
    const { fight } = run;
    const scene = moment?.scene ?? null;
    const p = moment ? clamp(t / moment.ms) : 0;
    const place = placeOf(run);
    const style = STYLE[place === '3B' ? 'lake' : place[1]] ?? STYLE.A;
    const night = NIGHT[Number(place[0]) || 1];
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
    const change = scene?.type !== 'revive' ? 1 : world.picture(later.src).ready ? risenAt(p) : 0;
    const heroes = change < 1 ? [{ ...dressed(run.hero), alpha: 1 - ease(0.5, 1, change) }, { ...later, alpha: ease(0, 0.6, change) }] : [later];
    const enemy = make(ring.enemy, art.src, art.wide, art.high, mix(0.66, 1.06, clamp((art.tall - 34) / 30)), art.turned);
    if (floats(fight.enemy.name)) enemy.up = height * (isTall ? 0.02 : 0.035);

    // Whoever lost it flashes red. Whoever falls fades, where it stands.
    const hurt = scene && ['hit', 'hurt'].includes(scene.type) ? flash((t * 1400) / Math.max(1400, moment.ms)) : 0;
    if (scene?.side === 'hero') for (const one of heroes) one.hit = hurt; else enemy.hit = hurt;
    const falls = scene?.type === 'fall' && scene.side === 'enemy';
    if (falls) enemy.alpha = 1 - ease(0.1, 0.8, p);
    else if (scene?.now.down || moment?.kind === 'won' || moment?.kind === 'back') enemy.alpha = 0;
    // The page takes the hero to the middle, see Defeated.jsx.
    if (moment?.kind === 'defeated') for (const one of heroes) one.alpha = 0;
    const gloom = moment?.kind === 'defeated' ? ease(0, 0.5, p) : scene?.type === 'meet' ? ease(0.4, 1, p) : 0;
    const raging = (scene ? scene.now.against : fight.enemy.power) > fight.enemy.power || (!scene && fight.enemy.ability.id === 'rage' && fight.enemy.hearts === 1);

    const scale = Math.max(width / 1600, height / 900) * style.zoom;
    const half = [width / 1600 / scale / 2, height / 900 / scale / 2];
    const middle = [clamp(isTall ? 0.478 : style.x, half[0], 1 - half[0]), clamp(0.53, half[1], 1 - half[1])];
    const crystal = { x: ((0.478 - middle[0]) / half[0] / 2 + 0.5) * width, y: ((0.275 - middle[1]) / half[1] / 2 + 0.5) * height };

    const spotOf = (one, wide) => [(one.x / width) * 2 - 1, 1 - ((one.y - one.h * 0.5) / height) * 2, (one.w * wide) / width, (one.h * 1.1) / height];
    gl.disable(gl.BLEND);
    gl.useProgram(room.made);
    bare();
    screen.point();
    gl.uniform4f(room.at.u_crop, ...middle, ...half);
    gl.uniform1f(room.at.u_time, time);
    gl.uniform1f(room.at.u_night, night);
    gl.uniform1f(room.at.u_gloom, gloom);
    gl.uniform3fv(room.at.u_tint, style.tint);
    gl.uniform3fv(room.at.u_light, style.light);
    gl.uniform4fv(room.at.u_dim, spotOf(later, 1.5));
    gl.uniform4fv(room.at.u_dim2, spotOf(enemy, 1.5));
    bind(gl, 0, painting, room.at.u_cave);
    bind(gl, 1, map, room.at.u_map);
    bind(gl, 2, world.art.water, room.at.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);

    // From here on everything is laid over it, in pixels.
    const view = [width / 2, height / 2, width / 2, height / 2];
    tools.view(view);
    world.look({ camera: { x: view[0], y: view[1], scale: 1 }, width, height, time });
    const day = mix(0.55, 1, night);
    const shared = { time, light: crystal, tint: style.tint.map((c) => c * mix(0.78, 1, night)) };
    const rim = style.light.map((c, i) => c * [0.95, 0.86, 0.66][i] * (0.55 + 0.35 * day));
    // The one further away first.
    for (const one of [enemy, ...heroes]) {
      drawFighter(one, view, { ...shared, rim, mirror: true });
      const wide = one.w * (one.up ? 0.30 : 0.40);
      tools.spot({ x: one.x + 5, y: one.y + 3, w: wide * 1.25, h: Math.max(9, one.h * 0.045), color: [0, 0, 0, 0.62 * one.alpha], shape: 1, soft: 0.95 });
      tools.spot({ x: one.x + 2, y: one.y + 1, w: wide * 0.86, h: Math.max(6, one.h * 0.026), color: [0, 0, 0, 0.75 * one.alpha], shape: 1, soft: 0.7 });
    }
    if (raging && enemy.alpha) tools.spot({ x: enemy.x, y: enemy.y - enemy.h * 0.4, w: enemy.w * 0.7, h: enemy.h * 0.6, color: [0.55, 0.08, 0.02], add: true });
    for (const one of [enemy, ...heroes]) drawFighter(one, view, { ...shared, rim: one === enemy && raging ? [1.5, 0.30, 0.10] : rim });

    const dress = DRESS[place === '3B' ? 'lake' : place[1]] ?? DRESS.A;
    const unitOf = isTall ? width * 0.95 : height;
    const shade = mix(0.17, 0.34, night) * (1 - 0.9 * gloom);
    world.drawThings(dress.map(([piece, x, y, size, isTurned, turn = 0]) => ({ piece, x: x * width, y: y * height + (turn ? size * unitOf * 0.5 : 0), w: size * unitOf * (piece === 'bud' ? 1.3 : 1), turned: Boolean(isTurned), turn, tone: [...style.tint.map((c) => c * shade), 1] })));
  }

  return { draw, load };
}
