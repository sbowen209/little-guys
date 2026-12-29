/**
 * @file ui/stage/events.js
 * @description One thing that happens to you on the map: dice that fall in the grass, harm, luck, a creature that comes nearer. All
 * in the measure of the map. `land` is where the badge came down, and `hero` where you stand.
 */

import { TAMES } from '../../data/asks.js';
import { ITEMS } from '../../data/items.js';
import { badgeArt, enemyArt, folkArt, itemArt, kitArt, tokenArt } from '../art.js';
import { HERO_ICONS, ICONS } from '../looks.js';
import { EFFECTS, HERO_EFFECTS } from './effects.js';
import { clamp, ease, mix } from './gl.js';
import { turned } from './metal.js';

const SOURCES = { badge: badgeArt, item: itemArt, folk: folkArt, enemy: tokenArt };
export const pictureOf = ({ art: [where, id] }) => SOURCES[where](id);
const COLORS = { passive: { A: [0.45, 1, 0.12], B: [0.6, 1, 0.45], C: [0.66, 0.28, 1] }, find: [0.45, 1, 0.12], plants: [0.6, 1, 0.3], dare: [0.5, 1, 0.2], seed: [1, 0.4, 0.2], poacher: [1, 0.35, 0.15], elemental: [0.6, 1, 0.2], season: [1, 0.8, 0.3], coin: [1, 0.8, 0.3], cultivate: [1, 0.35, 0.45], whirl: [0.5, 0.75, 1], shell: [0.5, 1, 0.5] };
const GIFT = { luck: 'luck', toxicNext: null, immune: null, vaccine: null, shuffle: 'random_zone', abnormal: 'more_difficult', wax: 'fishing', fish: 'fishing', mustFight: 'fight', prize: 'chest', nextTreasure: null };

const SAFE = { medal: 'slate', heart: true };
/** What the two sides of a coin say: if it comes up, and if it does not. */
const sidesOf = ({ why, what }) => ({
  whirl: [{ badge: what }, { medal: 'slate', icon: HERO_ICONS.whirl }],
  coin: [{ badge: 'auto_victory' }, { badge: 'less_hearts' }],
  season: [{ badge: 'lose_random' }, { badge: 'double_treasure' }],
  plants: [{ medal: 'red', icon: ICONS.poison }, { medal: 'green', heart: true }],
}[why] ?? [{ medal: 'red', icon: ICONS.poison }, SAFE]);

export function makeEvents({ spot, things, metal, numbers, side, rim, picture, view }) {
  const flat = (src, x, y, w, more = {}) => ({ src, x, y, w, flat: true, ...more });
  const tools = { spot, things, item: itemArt, kit: kitArt };
  const boxOf = (hero, wide = 0.8) => ({ x: hero.x, y: hero.y, w: hero.h * wide, h: hero.h });

  /** Rises out of the ground at the spot, and stays there. */
  function show({ art, size, stands }, land, much, time, scale = 1) {
    const src = pictureOf({ art });
    const it = picture(src);
    if (!it.ready) return;
    const w = size * scale * Math.min(1, it.width / it.height) * (0.5 + 0.5 * much);
    const h = (w * it.height) / it.width;
    spot({ x: land.x, y: land.y, w: size * scale * 0.95, color: [0.80 * much, 0.60 * much, 0.26 * much], add: true });
    if (stands) things([{ src, x: land.x, y: land.y + size * scale * 0.42, w, h: h * much, shade: 0.6, sway: 0.8, tone: [1, 1, 1, clamp(much * 2)] }]);
    else {
      if (art[0] === 'badge') spot({ x: land.x + 5, y: land.y + 6, w: w * 0.50, color: [0, 0, 0, 0.55 * much], shape: 1, soft: 0.2 });
      else spot({ x: land.x + 7, y: land.y + w * 0.30, w: w * 0.44, h: w * 0.17, color: [0, 0, 0, 0.5 * much], shape: 1, soft: 0.95 });
      things([flat(src, land.x, land.y + (1 - much) * 26 + Math.sin(time * 1.1) * 1.2, w, { tone: [1, 1, 1, clamp(much * 2)] })]);
    }
  }

  /** A die that falls beside you. It lies still at two thirds, and burns if it hits. */
  function die({ sides, value, need = 1, why, what }, land, radius, t, ms, zone, time) {
    const falls = ms * 0.50;
    const e = clamp(t / falls);
    const air = 1 - e;
    const isHit = value <= need;
    const [up, down] = sides === 2 ? sidesOf({ why, what }) : [];
    const color = why === 'passive' ? COLORS.passive[zone] : COLORS[why] ?? [1, 0.7, 0.3];
    const size = radius * 0.62;
    const high = Math.abs(Math.sin(e * Math.PI * 2)) * air * size * 2.4 + air * air * size * 3;
    const [x, y] = [land.x + air * radius * 1.7, land.y + air * radius * 0.5];
    const glow = e >= 1 ? ease(0, 170, t - falls) : 0;
    spot({ x: x + high * 0.5 + size * 0.22, y: y + high * 0.3 + size * 0.58, w: size * (1.1 + air * 0.4), h: size * 0.72, color: [0, 0, 0, 0.62], shape: 1, soft: 0.55 });
    if (isHit && glow) spot({ x, y, w: size * 2.6, color: color.map((c) => c * 0.8 * glow * (0.88 + 0.12 * Math.sin(time * 5))), add: true });
    const spin = air * air * 6 + air * 2;
    if (sides === 2) metal.coin({ view: view(), x, y: y - high, radius: size, turn: turned({ turn: spin, lean: 0.5 * air, rock: e >= 1 ? 0.18 * Math.exp(-(t - falls) / 120) : 0, round: t / 40 }), front: side(isHit ? up : down), back: side(isHit ? down : up), rim: rim(), hot: isHit ? glow : 0, hotColor: color });
    else metal.die({ view: view(), x, y: y - high, radius: size, sides, turn: turned({ turn: spin, lean: 0.8 }), value, numbers: numbers(sides), ink: [0.15, 0.06, 0.02], body: isHit ? [0.92, 0.84, 0.68].map((c, k) => mix(c, color[k], 0.6 * glow)) : [0.80, 0.73, 0.58] });
  }

  /** Rings on the water, further and further out. */
  const rings = (land, radius, e) => { if (e > 0 && e < 1) spot({ x: land.x, y: land.y + radius * 0.2, w: radius * (0.7 + 1.5 * e), h: radius * (0.35 + 0.7 * e), color: [0.5, 0.95, 0.9].map((c) => c * 0.7 * (1 - e)), shape: 2, soft: 0.12, add: true }); };

  /** What has to be drawn over the map in this moment. */
  function draw({ beat, t, ms, hero, land, radius, zone, time, before }) {
    const p = clamp(t / ms);
    const { type, why } = beat;
    const you = boxOf(hero);
    if (type === 'chance') die(beat, land, radius, t, ms, zone, time);
    if (type === 'chance' && why === 'whirl') HERO_EFFECTS.gale(tools, { p: 0.12 + p * 0.7, from: you, to: you, time });
    if (type === 'hurt') {
      const id = why === 'bush' ? 'thorns' : why === 'passive' && zone === 'C' ? 'toxic' : why === 'dare' && beat.n > 1 ? 'toxic' : 'poison';
      EFFECTS[id](tools, { p, from: { x: land.x, y: land.y + 40, w: 80, h: 100 }, to: you, time });
      spot({ x: hero.x, y: hero.y - hero.h * 0.5, w: hero.h * 0.7, color: [0.9, 0.08, 0.03].map((c) => c * Math.exp(-(((p - 0.36) / 0.12) ** 2))), add: true });
    }
    if (type === 'heal') EFFECTS.regrow(tools, { p, from: you, to: you, time });
    if (type === 'power') {
      if (beat.n < 0) EFFECTS.sap(tools, { p, from: { x: land.x, y: land.y + 20, w: 50, h: 60 }, to: you, time });
      else EFFECTS.rise(tools, { p, from: you, to: you, time });
    }
    if (type === 'safe') { const m = Math.sin(Math.PI * p); spot({ x: hero.x, y: hero.y - hero.h * 0.5, w: hero.h * 0.72, color: [0.35 * m, 0.95 * m, 0.7 * m], shape: 2, soft: 0.16, add: true }); spot({ x: hero.x, y: hero.y - hero.h * 0.5, w: hero.h * 0.7, color: [0.1 * m, 0.4 * m, 0.3 * m], add: true }); }
    if (type === 'clash') {
      const up = ease(0, 0.28, p);
      const cut = beat.lost ? 0 : ease(0.45, 0.8, p);
      const x = mix(land.x, hero.x + (land.x > hero.x ? 1 : -1) * hero.h * 0.36, beat.lost ? ease(0.30, 0.55, p) : 0.4 * up);
      things([{ piece: 'bramble', x, y: hero.y + 8, w: radius * 1.35, h: radius * 1.4 * up * (1 - 0.8 * cut), turned: Boolean(beat.i % 2), sway: 6, shade: 0.6, tone: beat.lost ? [1.25, 0.95, 1.25, 1] : [1, 1, 1, 1 - ease(0.75, 1, p)] }]);
      if (cut && p < 0.72) spot({ x, y: hero.y - radius * 0.6, w: radius * 0.95, h: radius * 0.95, turn: 0.4, color: [1, 0.93, 0.75].map((c) => c * (1 - ease(0.45, 0.72, p))), shape: 6, add: true });
    }
    if (type === 'lose' || type === 'double' || type === 'void') {
      const src = itemArt(ITEMS[beat.item].art);
      const come = ease(0, 0.2, p);
      const size = radius * 1.25 * (0.6 + 0.4 * come);
      if (type === 'double') {
        const apart = ease(0.3, 0.62, p);
        spot({ ...land, w: radius * (1.3 + apart), color: [0.85, 0.64, 0.25].map((c) => c * come * 0.9), add: true });
        things([-1, 1].map((side) => flat(src, land.x + side * apart * size * 0.56, land.y, size, { tone: [1, 1, 1, come] })));
      } else {
        const gone = type === 'void' ? ease(0.45, 1, p) : ease(0.75, 1, p);
        things([flat(src, land.x, land.y + (type === 'void' ? gone * 46 : 0), size, { tone: [mix(1, 0.4, gone), mix(1, 0.4, gone), mix(1, 0.4, gone), come * (1 - gone)] })]);
        if (type === 'lose') return [land.x, land.y, size * 1.05, ease(0.26, 0.46, p), ease(0.46, 0.66, p), 1 - gone];
      }
    }
    if (type === 'swap') { const src = (id) => itemArt(ITEMS[id].art); const f = ease(0.25, 0.7, p); things([flat(src(beat.from), land.x, land.y - f * 24, radius * 1.1, { tone: [1, 1, 1, 1 - f] }), flat(src(beat.to), land.x, land.y + (1 - f) * 24, radius * 1.1, { tone: [1, 1, 1, f] })]); }
    if (type === 'tame') {
      const { need, art } = TAMES[beat.id];
      const near = ease(0, 0.5, p);
      show({ art: art ? ['enemy', art] : ['item', 'fishing_lure'], size: 128, stands: Boolean(art) }, { x: mix(land.x, land.x + (hero.x - land.x) * 0.22, near), y: land.y }, 1, time);
      // As many lights as it takes, in a ring round it. The new ones come on one after the other.
      for (let i = 0; i < need; i += 1) {
        const angle = (i / need) * Math.PI * 2 - Math.PI / 2;
        const isOn = i < beat.total - beat.n || (i < beat.total && p > 0.35 + (i - (beat.total - beat.n)) * 0.11);
        spot({ x: land.x + Math.cos(angle) * radius * 1.22, y: land.y + Math.sin(angle) * radius * 1.22, w: isOn ? 15 : 7, color: isOn ? [1.2, 0.9, 0.35] : [0.18, 0.13, 0.06], add: true });
      }
      if (beat.done) spot({ ...land, w: radius * 2 * ease(0.6, 1, p), color: [1, 0.8, 0.3].map((c) => c * (1 - ease(0.7, 1, p))), shape: 2, soft: 0.14, add: true });
    }
    if (type === 'gift') {
      const id = GIFT[beat.what];
      const m = ease(0, 0.4, p);
      if (beat.what === 'potion') show({ art: ['item', `potion_${beat.id}`], size: 104 }, { x: mix(land.x, hero.x, ease(0.55, 1, p) * 0.8), y: mix(land.y, hero.y - hero.h * 0.5, ease(0.55, 1, p) * 0.8) }, m, time, 1 - 0.5 * ease(0.6, 1, p));
      else if (beat.what === 'ally') show({ art: ['folk', beat.id], size: 120, stands: true }, { x: mix(land.x, hero.x - 60, ease(0.3, 1, p)), y: mix(land.y, hero.y - 44, ease(0.3, 1, p)) }, 1, time);
      else if (id) show({ art: ['badge', id], size: 116 }, { x: mix(land.x, hero.x, ease(0.55, 1, p) * 0.8), y: mix(land.y, hero.y - hero.h * 0.5, ease(0.55, 1, p) * 0.8) }, m, time, 1 - 0.5 * ease(0.6, 1, p));
      else if (beat.what === 'toxicNext') EFFECTS.toxic(tools, { p, from: you, to: you, time });
      else { const g = Math.sin(Math.PI * p); spot({ x: hero.x, y: hero.y - hero.h * 0.5, w: hero.h * 0.85, color: [0.9 * g, 0.8 * g, 0.4 * g], add: true }); }
    }
    if (type === 'cast') {
      // It pulls, and what it comes to shows at the end: out of the water, or gone.
      const over = ease(0.82, 1, p);
      const pull = Math.sin(t * 0.021) * 7 * (1 - over) * ease(0, 0.1, p);
      rings(land, radius, (p * 2.2) % 1);
      show({ art: ['item', beat.fish], size: 168 }, { x: land.x + pull, y: land.y + (beat.end === 'snapped' ? over * 44 : beat.end === 'caught' ? -over * 26 : 0) }, beat.end === 'snapped' ? 1 - over : 1, time, 1 + (beat.end === 'caught' ? 0.2 * over : 0));
    }
    if (type === 'bait') {
      // The line goes out, and something comes up out of the dark.
      rings(land, radius, clamp(p * 1.5));
      rings(land, radius, clamp(p * 1.5 - 0.35));
      const up = ease(0.62, 0.86, p);
      if (up) show({ art: ['item', beat.fish], size: 168 }, { x: land.x, y: land.y + (1 - up) * 30 }, up, time);
    }
    if (type === 'knack') {
      const m = Math.sin(Math.PI * clamp(p * 1.04));
      show({ art: ['folk', beat.id], size: 150, stands: true }, { x: land.x - radius * 0.8, y: land.y }, ease(0, 0.2, p) * (1 - ease(0.9, 1, p)), time);
      show({ art: ['item', ITEMS[beat.item].art], size: 100 }, { x: land.x + radius * 0.8, y: land.y }, m, time);
    }
    if (type === 'felled') {
      const { src, wide, high, turned: isTurned } = enemyArt(beat.enemy);
      const h = Math.min(radius * 2, (radius * 2 * high) / wide);
      things([{ src, x: land.x, y: land.y + h * 0.5, h: h * ease(0, 0.2, p), turned: isTurned, shade: 0.55, tone: [1, 1, 1, 1] }]);
      return [land.x, land.y, radius * 2, ease(0.34, 0.5, p), ease(0.5, 0.68, p), 1];
    }
    if (type === 'solved') show({ art: ['folk', 'sphinx'], size: 176, stands: true }, land, beat.isRight ? 1 - ease(0.5, 1, p) : 1, time);
    if (type === 'reroll') show({ art: ['badge', 'luck'], size: 150 }, { x: land.x, y: land.y }, Math.sin(Math.PI * clamp(p * 1.05)), time);
    if (type === 'foresee') {
      beat.dice.forEach((value, i) => {
        const on = ease(0.08 + i * 0.16, 0.26 + i * 0.16, p) * (1 - ease(0.9, 1, p));
        const kind = before.slots[value - 1] ?? 'fight';
        if (on) { spot({ x: land.x + (i - 1) * radius * 1.12, y: land.y, w: radius * 0.9, color: [0.2 * on, 0.32 * on, 0.7 * on], add: true }); things([flat(badgeArt(kind), land.x + (i - 1) * radius * 1.12, land.y - (1 - on) * 24, radius * 0.95, { tone: [1, 1, 1, on] })]); }
      });
    }
    if (type === 'stash' || type === 'recover') show({ art: ['folk', 'chest'], size: 128, stands: true }, { x: land.x, y: land.y + (type === 'stash' ? ease(0.5, 1, p) * 40 : 0) }, type === 'stash' ? 1 - ease(0.6, 1, p) : ease(0, 0.5, p), time);
    if (type === 'unclear' || type === 'stuck') { const m = Math.sin(Math.PI * p); spot({ x: hero.x, y: hero.y - 20, w: 120, h: 70, turn: p * 5, color: [0.4 * m, 0.5 * m, 0.9 * m], shape: 2, soft: 0.2, add: true }); }
    return null;
  }
  return { draw, show };
}
