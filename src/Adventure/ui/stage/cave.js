/**
 * @file ui/stage/cave.js
 * @description The fight, in the friend's glowing cave: his painting with depth, light and water of its own, the two who fight, and
 * what their abilities do. All in pixels of the screen. The rolls and the words lie over it, in Fight.jsx.
 */

import { ITEMS } from '../../data/items.js';
import { assetUrl } from '../../../utils/assets.js';
import { arrivalOf, poseAt, surround } from './arrivals.js';
import { ALLIES_RIGHT, enemyArt, floats, folkArt, heroArt, itemArt, kitArt, TURNED } from '../art.js';
import { HERO_ICONS, HERO_LOOKS, ICONS, LOOKS } from '../looks.js';
import { placeOf } from '../moments.js';
import { heroPicture } from '../props.js';
import { EFFECTS, HERO_EFFECTS } from './effects.js';
import { bind, buffer, clamp, ease, mix, program, texture } from './gl.js';
import { ringIn, isNarrowAt } from './layout.js';
import { turned } from './metal.js';
import { gloomOf, posesOf, risenAt } from './poses.js';
import { CAVE, CAVE_AT, FIGHTER, FIGHTER_AT, MOTE, SPORES, VEIL } from './shaders.js';

/** The side of a coin that means nothing happens. */
const SAFE = { medal: 'slate', heart: true };
const at = (path) => assetUrl(`images/adventure/${path}`);
/** How long a new enemy has the cave to itself, in milliseconds at 1x. Fight.jsx waits as long. */
export const OPENING = 1700;

/** Every zone sees the cave in its own light, from its own place. */
const STYLE = {
  A: { tint: [0.80, 1.08, 0.90], light: [0.80, 1, 0.62], mist: [0.30, 0.55, 0.42], x: 0.46, zoom: 1.08 },
  B: { tint: [0.95, 0.95, 0.80], light: [1, 0.86, 0.50], mist: [0.34, 0.36, 0.28], x: 0.53, zoom: 1.16 },
  C: { tint: [0.98, 0.78, 1.24], light: [0.88, 0.66, 1], mist: [0.42, 0.28, 0.60], x: 0.49, zoom: 1.10 },
  lake: { tint: [0.68, 1.02, 1.12], light: [0.68, 1, 0.96], mist: [0.26, 0.52, 0.58], x: 0.48, zoom: 1.05 },
};
/** Level 5 is nearly night, and only the crystal burns. */
const NIGHT = [1, 0.96, 0.84, 0.70, 0.53, 0.36];

/** His plants, growing in from the edges: [piece, across, down, size, turned, turn]. Across and down are parts of the screen. */
const DRESS = {
  A: [['fern_green', 0.015, 1.04, 0.24, 0], ['aloe', 0.095, 1.07, 0.21, 0], ['fern_green', 0.985, 1.05, 0.26, 1], ['thistle', 0.915, 1.07, 0.21, 1]],
  B: [['bramble', 0.00, 1.10, 0.42, 0], ['bramble', 1.00, 1.09, 0.44, 1], ['bramble', 0.99, 0.03, 0.36, 0, 2.6], ['bramble', 0.01, 0.01, 0.32, 1, -2.6], ['fern_violet', 0.13, 1.06, 0.18, 0]],
  C: [['beast', 0.025, 1.05, 0.25, 0], ['bud', 0.975, 1.05, 0.24, 1], ['fern_violet', 0.115, 1.07, 0.18, 0], ['fern_violet', 0.89, 1.07, 0.19, 1]],
  lake: [['lotus', 0.03, 1.03, 0.20, 0], ['fern_green', 0.10, 1.07, 0.19, 0], ['lotus', 0.97, 1.03, 0.22, 1], ['fern_violet', 0.90, 1.07, 0.19, 1]],
};

const why_ = (why) => (why === 'overgrowth_heal' ? 'overgrowth' : why);
const hex = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);

export function makeCave(gl, world, metal, tools) {
  const room = program(gl, CAVE_AT, CAVE);
  const fighter = program(gl, FIGHTER_AT, FIGHTER);
  const spores = program(gl, SPORES, MOTE);
  const front = program(gl, CAVE_AT, VEIL);
  let painting = null;
  let map = null;
  const screen = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2]]);
  const unit = buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [[0, 2]]);
  const steps = 14;
  const strip = [];
  for (let j = 0; j < steps; j += 1) { const [a, b] = [j / steps, (j + 1) / steps]; strip.push(0, a, 1, a, 0, b, 1, a, 1, b, 0, b); }
  const body = buffer(gl, new Float32Array(strip), [[0, 2]]);
  const bare = () => { for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i); };

  const load = () => {
    painting ??= texture(gl, at('world/cave.webp'));
    map ??= texture(gl, at('world/cave-map.png'), { mip: false, plain: true });
  };

  function drawFighter(one, pose, view, { time, rim, tint, light, mirror = false, alpha = 1, hot }) {
    const sheet = world.picture(one.src);
    if (!sheet.ready) return;
    const side = one.isHero ? 1 : -1;               // Which way is towards the other.
    const x = one.x + side * (pose.go * one.reach.x - (pose.back / 100) * one.h) + (one.dx ?? 0);
    const y = one.y + pose.go * one.reach.y;
    gl.useProgram(fighter.made);
    bare();
    body.point();
    const u = fighter.at;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4fv(u.u_view, view);
    gl.uniform4f(u.u_place, x, y + (mirror ? 2 : 0) - (mirror ? 0 : one.up), one.w, one.h);
    gl.uniform1f(u.u_time, time);
    gl.uniform1f(u.u_lean, side * pose.lean);
    gl.uniform1f(u.u_sway, pose.sway * one.loose);
    gl.uniform1f(u.u_breath, pose.sway);
    gl.uniform1f(u.u_wait, one.isHero ? 0 : 2.2);
    gl.uniform1f(u.u_roll, side * pose.roll);
    gl.uniform1f(u.u_mirror, mirror ? 1 : 0);
    gl.uniform1f(u.u_turned, one.turned ? 1 : 0);
    gl.uniform1f(u.u_shape, one.w / one.h);
    gl.uniform1f(u.u_hit, pose.hit);
    gl.uniform1f(u.u_gone, pose.gone);
    gl.uniform1f(u.u_alpha, alpha);
    gl.uniform1f(u.u_under, pose.under);
    gl.uniform1f(u.u_dark, pose.dark);
    const from = [light.x - x, light.y - (y - one.h * 0.6)];
    const far = Math.hypot(...from) || 1;
    gl.uniform2f(u.u_from, from[0] / far, from[1] / far);
    gl.uniform3fv(u.u_rim, rim);
    gl.uniform3fv(u.u_tint, tint);
    gl.uniform3fv(u.u_edge, hot);
    gl.uniform4fv(u.u_stain, pose.stain ?? [0, 0, 0, 0]);
    bind(gl, 0, sheet, u.u_sheet);
    bind(gl, 1, world.art.water, u.u_water);
    gl.drawArrays(gl.TRIANGLES, 0, steps * 6);
  }

  function draw({ width, height, time, told, t, since }) {
    load();
    const { run, moment, speed = 1 } = told;
    const { fight } = run;
    const scene = moment?.scene ?? null;
    const pace = scene ? scene.ms / moment.ms : 1;
    const now = Math.min(t * pace, scene?.ms ?? 0);
    const p = scene ? clamp(now / scene.ms) : 0;
    const place = placeOf(run);
    const style = STYLE[place === '3B' ? 'lake' : place[1]] ?? STYLE.A;
    const level = Number(place[0]) || 1;
    const ring = ringIn(width, height);
    const isTall = isNarrowAt(width, height) && height > 480;
    const art = enemyArt(fight.enemy.name);
    const came = clamp((since * speed) / OPENING);
    const isNew = fight.round === 0 && !scene;
    const open = isNew ? came : 1;

    // Who stands where.
    const make = (spot, src, wide, high, share, more) => {
      let h = spot.tall * share;
      let w = (h * wide) / high;
      const most = width * (isTall ? 0.56 : 0.40);
      if (w > most) { h *= most / w; w = most; }
      return { src, x: spot.x, y: spot.y, w, h, up: 0, loose: 1, ...more };
    };
    const dressed = (id) => { const { width: wide, height: high } = world.picture(heroArt(id)); return make(ring.hero, heroArt(id), wide, high, 1, { isHero: true, turned: TURNED.includes(run.hero) }); };
    // With her second life Shiva becomes another picture of herself, in the flash. Two of the same shape, so one comes through the other.
    const later = dressed(heroPicture(run, scene));
    const change = scene?.type !== 'revive' ? 1 : world.picture(later.src).ready ? risenAt(p) : 0;
    const hero = change < 1 ? { ...dressed(run.hero), alpha: 1 - ease(0.5, 1, change) } : later;
    const over = change > 0 && change < 1 ? { ...later, alpha: ease(0, 0.6, change), isOver: true } : null;
    const isFloating = floats(fight.enemy.name);
    const enemy = make(ring.enemy, art.src, art.wide, art.high, mix(0.66, 1.06, clamp((art.tall - 34) / 30)), { isHero: false, turned: art.turned, loose: isFloating ? 1.7 : 1 });
    if (isFloating) enemy.up = height * (isTall ? 0.02 : 0.035) + Math.sin(time * 1.1) * 5;
    const way = arrivalOf(art.token);
    const coming = isNew ? poseAt(way, came) : null;
    const gap = { x: Math.abs(enemy.x - hero.x) - (hero.w + enemy.w) * 0.22, y: enemy.y - hero.y };
    hero.reach = { x: gap.x, y: gap.y * 0.62 };
    enemy.reach = { x: gap.x, y: -gap.y * 0.62 };
    if (over) over.reach = hero.reach;

    const poses = posesOf(scene, now);
    if (isNew) {
      Object.assign(poses.enemy, { dark: coming.dark, lean: coming.lean, shake: coming.shake });
      Object.assign(enemy, { alpha: coming.alpha, dx: coming.dx * width, up: enemy.up + coming.up * enemy.h, w: enemy.w * coming.grow, h: enemy.h * coming.grow });
      hero.dx = -(1 - ease(0, 0.42, came)) * width * 0.16;
      poses.hero.dark = 0.75 * (1 - ease(0.10, 0.5, came));
    }
    const shake = (poses.hero.shake + poses.enemy.shake) * (scene?.heavy ? 15 : 7) * (width < 700 ? 0.7 : 1);
    const jolt = [Math.sin(performance.now() * 0.13) * shake, Math.cos(performance.now() * 0.17) * shake * 0.7];
    const gloom = Math.max(gloomOf(scene, now), isNew ? 1 - ease(0, 0.42, came) : 0, scene?.type === 'meet' ? ease(0.35, 1, p) : 0, scene?.type === 'fall' && scene.side === 'hero' ? 0.75 * ease(0.4, 1, p) : 0);
    const raging = (scene ? scene.now.against : fight.enemy.power) > fight.enemy.power || (!scene && fight.enemy.ability.id === 'rage' && fight.enemy.hearts === 1);
    const toxic = scene ? scene.now.toxic : fight.hero.toxic;

    // The camera leans towards whoever strikes, and comes closer for the great moments.
    const isHeros = ['stand', 'revive'].includes(scene?.type);
    const lean = poses.hero.go * 0.4 - poses.enemy.go * 0.4 + (scene?.cut && scene.type !== 'hit' ? (isHeros ? -0.5 : 0.5) * gloom : 0);
    const zoom = style.zoom * (1 + 0.22 * (1 - ease(0, 0.6, open)) + 0.05 * gloomOf(scene, now)) * (isTall ? 1 : 1);
    const scale = Math.max(width / 1600, height / 900) * zoom;
    const half = [width / 1600 / scale / 2, height / 900 / scale / 2];
    const middle = [
      clamp((isTall ? 0.478 : style.x) + Math.sin(time * 0.09) * 0.006 + lean * 0.022 - jolt[0] / 1600, half[0], 1 - half[0]),
      clamp(0.53 - 0.20 * (1 - ease(0, 0.6, open)) + Math.cos(time * 0.07) * 0.004 - jolt[1] / 900, half[1], 1 - half[1]),
    ];
    const crystal = { x: ((0.478 - middle[0]) / half[0] / 2 + 0.5) * width, y: ((0.275 - middle[1]) / half[1] / 2 + 0.5) * height };
    const night = NIGHT[level] * (isNew ? mix(0.25, 1, ease(0.1, 0.6, came)) : 1);

    const spotOf = (one, wide) => [(one.x / width) * 2 - 1, 1 - ((one.y - one.h * 0.5) / height) * 2, (one.w * wide) / width, (one.h * 1.1) / height];
    gl.disable(gl.BLEND);
    gl.useProgram(room.made);
    bare();
    screen.point();
    gl.uniform4f(room.at.u_crop, ...middle, ...half);
    gl.uniform1f(room.at.u_time, time);
    gl.uniform1f(room.at.u_night, night);
    gl.uniform1f(room.at.u_gloom, gloom);
    gl.uniform2f(room.at.u_shift, Math.sin(time * 0.11) * 0.010 + lean * 0.030, Math.cos(time * 0.08) * 0.005 + 0.05 * (1 - ease(0, 0.6, open)));
    gl.uniform3fv(room.at.u_tint, style.tint);
    gl.uniform3fv(room.at.u_light, style.light);
    gl.uniform4fv(room.at.u_dim, spotOf(hero, 1.5));
    gl.uniform4fv(room.at.u_dim2, spotOf(enemy, 1.5));
    bind(gl, 0, painting, room.at.u_cave);
    bind(gl, 1, map, room.at.u_map);
    bind(gl, 2, world.art.water, room.at.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);

    // From here on everything is laid over it, in pixels.
    const view = [width / 2 - jolt[0], height / 2 - jolt[1], width / 2, height / 2];
    tools.view(view);
    world.look({ camera: { x: view[0], y: view[1], scale: 1 }, width, height, time });
    const { spot, things } = tools;
    const small = { spot, things, item: itemArt, kit: kitArt };

    const day = mix(0.55, 1, night);
    const look = LOOKS[why_(scene?.why)] ?? LOOKS[scene?.cut] ?? HERO_LOOKS[scene?.why];
    const hot = hex(look?.color ?? '#ffb060');
    const shared = { time, light: crystal, tint: style.tint.map((c) => c * mix(0.78, 1, night)), hot };
    const rimHero = style.light.map((c, i) => c * [0.95, 0.86, 0.66][i] * (0.55 + 0.35 * day));
    const rimEnemy = raging ? [1.5, 0.30, 0.10] : rimHero;
    // Your ally stands behind you, and keeps out of it.
    const friend = run.ally && world.picture(folkArt(run.ally));
    if (friend) {
      const h = hero.h * (isTall ? 0.40 : 0.44);
      const one = { src: folkArt(run.ally), isHero: true, turned: !ALLIES_RIGHT.includes(run.ally), x: Math.max(h * 0.34, hero.x - hero.w * (isTall ? 0.42 : 0.56)), y: hero.y - height * 0.028, w: (h * friend.width) / friend.height, h, up: 0, loose: 1, reach: { x: 0, y: 0 }, dx: hero.dx };
      spot({ x: one.x + (one.dx ?? 0) + 3, y: one.y + 1, w: one.w * 0.36, h: Math.max(6, h * 0.05), color: [0, 0, 0, 0.6], shape: 1, soft: 0.9 });
      drawFighter(one, { ...posesOf(null, 0).hero, dark: poses.hero.dark }, view, { ...shared, rim: rimHero.map((c) => c * 0.8) });
    }
    // The one further away first.
    const order = [enemy, hero, ...(over ? [over] : [])];
    for (const one of order) {
      const pose = one.isHero ? poses.hero : poses.enemy;
      const alpha = one.alpha ?? 1;
      const x = one.x + (one.isHero ? 1 : -1) * (pose.go * one.reach.x - (pose.back / 100) * one.h) + (one.dx ?? 0);
      const y = one.y + pose.go * one.reach.y;
      drawFighter(one, pose, view, { ...shared, rim: rimHero, mirror: true, alpha: alpha * (1 - pose.gone) * (1 - Math.min(1, Math.abs(pose.roll))) });
      if (one.isOver) continue;
      const solid = (one.isHero ? 1 : alpha) * (1 - pose.gone * 0.9);
      const wide = one.w * (one.up ? 0.30 : 0.40) * (1 + Math.abs(pose.roll) * 0.7);
      spot({ x: x + 5 + (one.isHero ? 1 : -1) * pose.roll * -one.h * 0.28, y: y + 3, w: wide * 1.25, h: Math.max(9, one.h * 0.045), color: [0, 0, 0, 0.62 * solid], shape: 1, soft: 0.95 });
      spot({ x: x + 2 + (one.isHero ? 1 : -1) * pose.roll * -one.h * 0.28, y: y + 1, w: wide * 0.86, h: Math.max(6, one.h * 0.026), color: [0, 0, 0, 0.75 * solid], shape: 1, soft: 0.7 });
    }
    if (raging) spot({ x: enemy.x, y: enemy.y - enemy.h * 0.4, w: enemy.w * 0.7, h: enemy.h * 0.6, color: [0.55, 0.08, 0.02], add: true });
    for (const one of order) {
      const pose = one.isHero ? poses.hero : poses.enemy;
      drawFighter(one, pose, view, { ...shared, rim: one.isHero ? rimHero : rimEnemy, alpha: one.alpha ?? 1 });
    }

    // What it does to you stays to be seen.
    if (toxic) things([0, 1, 2].map((i) => ({ piece: 'smoke', flat: true, x: hero.x + (i - 1) * hero.w * 0.26, y: hero.y - hero.h * (0.10 + 0.07 * i), w: hero.h * 0.26, h: hero.h * 0.26, kind: 1, more: 1, wait: i * 0.37, tone: [1, 1, 1, 0.8] })));
    if (isNew) surround(way, { ...small, folk: folkArt }, { came, time, enemy: { ...enemy, x: enemy.x + (enemy.dx ?? 0), y: enemy.y } });
    if (isNew && came > 0.1 && came < 0.75) for (const side of [-1, 1]) spot({ x: enemy.x + (enemy.dx ?? 0) + side * enemy.w * 0.1, y: enemy.y - enemy.h * 0.55, w: enemy.w * 0.5, h: enemy.h * 0.5, color: rimHero.map((c) => c * 0.10 * Math.sin((came - 0.1) * 4.8)), add: true });

    if (scene) act({ scene, p, now, hero, enemy, small, view, time, ring, width, hot });

    // Mist and light in front of them, and his plants at the edges.
    const dress = DRESS[place === '3B' ? 'lake' : place[1]] ?? DRESS.A;
    const unitOf = isTall ? width * 0.95 : height;
    const shade = mix(0.17, 0.34, night) * (1 - 0.6 * gloom);
    things(dress.map(([piece, x, y, size, isTurned, turn = 0], i) => ({
      piece, x: x * width + (x < 0.5 ? -1 : 1) * lean * 16, y: y * height + (turn ? size * unitOf * 0.5 : 0), w: size * unitOf * (piece === 'beast' ? 1.4 : piece === 'bud' ? 1.3 : 1), turned: Boolean(isTurned), turn, sway: 5, wait: i * 0.23,
      tone: [shade * style.tint[0], shade * style.tint[1], shade * style.tint[2], 1],
    })));
    if (place[1] === 'C') things([0, 1, 2, 3].map((i) => ({ piece: 'smoke', flat: true, x: (i % 2 ? 0.96 : 0.05) * width + Math.sin(time * 0.3 + i) * 12, y: height * (0.80 - 0.10 * i), w: unitOf * 0.20, h: unitOf * 0.22, kind: 1, more: 1, wait: i * 0.21, tone: [1, 1, 1, 0.5] })));
    gl.useProgram(front.made);
    bare();
    screen.point();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4f(front.at.u_crop, 0.5 + lean * 0.05, 0.5, 0.5, 0.5);
    gl.uniform1f(front.at.u_time, time);
    gl.uniform1f(front.at.u_much, (0.20 + 0.05 * level) * (1 - gloom * 0.7));
    gl.uniform3fv(front.at.u_ink, style.mist.map((c) => c * mix(0.5, 1, night)));
    bind(gl, 0, world.art.water, front.at.u_water);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(spores.made);
    unit.point();
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform4fv(spores.at.u_view, view);
    gl.uniform1f(spores.at.u_time, time);
    gl.uniform1f(spores.at.u_size, isTall ? 0.8 : 1);
    gl.uniform1f(spores.at.u_strong, 0.9 * (1 - gloom * 0.6));
    gl.uniform3fv(spores.at.u_hue, style.light);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 64);
    // Down through the ground, out of the dark.
    tools.veil(isNew ? 1 - ease(0, 0.24, came) : scene?.type === 'fall' && scene.side === 'hero' ? 0.9 * ease(0.86, 1, p) : 0);
  }

  /** The one thing that happens in this scene. */
  function act({ scene, p, now, hero, enemy, small, view, time, ring, hot, width }) {
    const { type, side, why, heavy, cut } = scene;
    const { spot, things } = small;
    const from = { ...enemy, y: enemy.y - enemy.up };
    const effect = (id, more = {}) => EFFECTS[id]?.(small, { p, from, to: hero, time, ...more });

    // What the hero does goes the other way.
    const own = (id, more = {}) => HERO_EFFECTS[id]?.(small, { p, from: hero, to: from, time, ...more });
    if (type === 'leech' || type === 'shell' || type === 'bloom') own(type, { hits: scene.hits });
    if (type === 'stand') own('last_stand');
    if (type === 'revive') own('second_life');
    if (type === 'dice' && why === 'gale' && scene.hits) own('gale', { p: clamp((now - 520) / (scene.ms - 520)) });
    if (type === 'verdict' && why === 'first_strike') effect('first_strike');
    if (type === 'hit') {
      const one = side === 'enemy' ? enemy : hero;
      const [x, y] = [one.x - (side === 'enemy' ? 1 : -1) * one.w * 0.10, one.y - one.up - one.h * 0.54];
      if (heavy) effect('heavy');
      else {
        // A streak of light where it lands, and splinters.
        const last = 1 - ease(60, 330, now);
        const turn = side === 'enemy' ? 0.42 : Math.PI - 0.42;
        spot({ x, y, w: one.h * 0.50, h: one.h * 0.50, turn, color: (side === 'enemy' ? [1, 0.95, 0.80] : [1, 0.42, 0.24]).map((c) => c * 1.25 * last), shape: 6, add: true });
        spot({ x, y, w: one.h * 0.36, color: (side === 'enemy' ? [1, 0.86, 0.55] : [1, 0.30, 0.14]).map((c) => c * 1.1 * (1 - ease(40, 240, now))), add: true });
      }
      const fly = ease(0, 1, clamp(now / 460));
      for (let i = 0; i < (heavy ? 26 : 15); i += 1) {
        const r = Math.sin(i * 91.7) * 0.5 + 0.5;
        const turn = (side === 'enemy' ? -0.5 : Math.PI + 0.5) + (Math.sin(i * 37.1)) * 1.25;
        const far = one.h * (0.14 + 0.58 * r) * (1 - (1 - fly) ** 3);
        spot({ x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far + fly * fly * 40, w: one.h * (0.05 + 0.05 * r), h: 4, turn, color: [1, 0.80, 0.45].map((c) => c * 1.5 * (1 - ease(0.35, 1, fly))), shape: 3, add: true });
      }
    }
    if (type === 'hurt' && side === 'enemy') own(why);
    else if (type === 'hurt' || type === 'weaken') effect(why_(why));
    if (type === 'afflict') effect(why);
    if (type === 'rage') effect('rage');
    if (type === 'gain') effect(why === 'rise' ? 'rise' : 'regrow');
    if (type === 'brambles') effect('brambles', { count: scene.count });
    if (type === 'fall' && cut) effect('last_breath');
    if (type === 'meet') effect(why === 'plague' ? 'plague' : 'ambush');
    if (type === 'clash') {
      const e = ease(0, 0.4, p);
      if (why === 'brambles') {
        effect('brambles', { p: 0.5 + p * 0.2, count: 1 });
        things([{ piece: 'bramble', x: hero.x + hero.w * mix(0.62, scene.lost ? 0.18 : 0.62, e), y: hero.y + 12, w: hero.h * 0.44, h: hero.h * 0.46 * (scene.lost ? 1 : 1 - 0.75 * ease(0.45, 0.8, p)), sway: 7, shade: 0.6, tone: scene.lost ? [1.3, 0.9, 1.3, 1] : [0.7, 0.7, 0.7, 1 - ease(0.6, 1, p)] }]);
      } else {
        const size = ring.medal * 0.62;
        const y = enemy.y - enemy.h * mix(0.12, 0.62, e);
        spot({ x: enemy.x, y, w: size * 1.3, color: (scene.lost ? [0.5, 1, 0.2] : [0.2, 0.25, 0.3]).map((c) => c * (scene.lost ? 0.9 : 0.4)), add: true });
        things([{ src: itemArt('heart'), flat: true, x: enemy.x, y: y + (scene.lost ? 0 : ease(0.5, 1, p) * enemy.h * 0.4), w: size, tone: scene.lost ? [1.1, 1.2, 1, 1] : [mix(1, 0.3, e), mix(1, 0.3, e), mix(1, 0.35, e), 1 - ease(0.6, 1, p)] }]);
      }
    }
    if (type === 'loot') {
      const e = ease(0, 0.5, p);
      const y = enemy.y - enemy.h * mix(0.05, 0.42, e);
      spot({ x: enemy.x, y, w: ring.medal * 0.95, color: [0.9 * e, 0.66 * e, 0.25 * e], add: true });
      things([{ src: itemArt(ITEMS[scene.item].art), flat: true, x: enemy.x, y, w: ring.medal * 0.72 * mix(0.5, 1, e), tone: [1, 1, 1, e] }]);
    }
    if (type === 'dice') dice({ scene, now, view, ring, spot, hot, time, width });
  }

  /** Real dice, thrown one after the other. A one is what it hopes for, and burns in its colour. */
  function dice({ scene, now, view, ring, spot, hot, time, width }) {
    const { sides, rolls, why } = scene;
    /** A coin has the sign of the ability on one side, and a whole Heart on the other. */
    const sign = { medal: LOOKS[why]?.medal ?? HERO_LOOKS[why]?.medal ?? 'red', icon: ICONS[why] ?? HERO_ICONS[why] };
    const n = rolls.length;
    const size = Math.min(ring.medal * 0.31, ring.wide / (n * 2.35));
    rolls.forEach((value, i) => {
      const start = i * 45;
      const e = clamp((now - start) / 430);
      if (e <= 0) return;
      const isHit = value === 1;
      const home = { x: ring.medals.x + (i - (n - 1) / 2) * size * 2.45, y: ring.medals.y + ((i % 2) - 0.5) * size * (n > 2 ? 0.55 : 0) };
      const inAir = 1 - e;
      const x = home.x + inAir * (width * 0.22) + Math.sin(i * 3) * inAir * 40;
      const high = Math.abs(Math.sin(e * Math.PI * 1.5)) * (e < 0.667 ? 1 : 0.28) * size * 2.6 * inAir + inAir * size * 2;
      const still = e >= 1;
      const glow = still ? ease(0, 160, now - start - 430) : 0;
      spot({ x: x + high * 0.34 + size * 0.16, y: home.y + high * 0.1 + size * 0.82, w: size * (1.12 + inAir * 0.4), h: size * 0.44, color: [0, 0, 0, 0.72 * (1 - inAir * 0.5)], shape: 1, soft: 0.8 });
      if (glow && isHit) spot({ ...home, w: size * 2.5, color: hot.map((c) => c * 0.75 * glow * (0.85 + 0.15 * Math.sin(time * 5))), add: true });
      const spin = inAir * inAir * 5 + (i % 3) * inAir;
      if (sides === 2) metal.coin({ view, x, y: home.y - high, radius: size * 1.02, turn: turned({ turn: spin * 2, lean: 0.4 * inAir, rock: still ? 0.16 * Math.exp(-(now - start - 430) / 120) : 0, round: now / 40 }), front: tools.side(isHit ? sign : SAFE), back: tools.side(isHit ? SAFE : sign), rim: tools.rim(), hot: isHit ? glow : 0, hotColor: hot });
      else metal.die({ view, x, y: home.y - high, radius: size, sides, turn: turned({ turn: spin, lean: 0.7 + i, rock: 0, round: 0 }), value, numbers: tools.numbers(sides), ink: [0.15, 0.06, 0.02], body: isHit ? [0.92, 0.84, 0.68].map((c, k) => mix(c, hot[k] * 1.05, 0.62 * glow)) : [0.62, 0.55, 0.43], hot: 0 });
    });
  }

  return { draw, load };
}
