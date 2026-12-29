/**
 * @file ui/stage/poses.js
 * @description How the two who fight stand in every scene of a round: heavy, and never bouncing. Only sums, no pictures.
 *
 *   posesOf(scene, at)   `at` is how far the scene is, in the milliseconds of scenes.js
 *   pose = { go, back, lean, roll, hit, dark, gone, under, stain, sway, shake }
 *     go      towards the other, 1 is all the way
 *     back    thrown back, in hundredths of its height
 *     lean    how far the top is ahead of the feet, in its own height. Ahead is towards the other
 *     roll    turned over, in radians, for who falls
 *     hit     a flash of light on contact
 *     dark    1 is only an outline
 *     gone    0 to 1, crumbling away
 *     under   lit from below
 */

import { clamp, ease, mix } from './gl.js';

/** A blow stops for a moment on contact. That is what makes it heavy. */
export const HOLD = 80;
const REST = { go: 0, back: 0, lean: 0, roll: 0, hit: 0, dark: 0, gone: 0, under: 0, stain: null, sway: 1, shake: 0 };

/** Back, and then in with everything. It ends on contact: the next scene is the blow. `from` and `to` are parts of the scene. */
const strikes = (p, from = 0.46) => {
  const wind = ease(from, from + 0.27, p);
  const drive = clamp((p - from - 0.27) / (1 - from - 0.27));
  const in_ = drive * drive;
  return { go: -0.07 * wind * (1 - in_) + 0.62 * in_, lean: -0.13 * wind * (1 - in_) + 0.20 * in_ };
};
const returns = (at, ms) => { const p = ease(HOLD + 60, ms * 0.86, at); return { go: 0.62 * (1 - p), lean: 0.20 * (1 - ease(HOLD, ms * 0.5, at)) }; };
const thrown = (at, much) => {
  const since = Math.max(0, at - HOLD);
  const away = since < 70 ? since / 70 : Math.exp(-(since - 70) / 190);
  return { back: 17 * much * away, lean: -0.24 * much * away - (at < HOLD ? 0.05 * much : 0), hit: at < HOLD ? 0.9 : 0.9 * Math.exp(-since / 60), shake: at < HOLD ? 1 : Math.exp(-since / 90) };
};

export function posesOf(scene, at) {
  const [hero, enemy] = [{ ...REST }, { ...REST }];
  if (!scene) return { hero, enemy };
  const { type, side, heavy, why, roll, cut, ms } = scene;
  const p = clamp(at / ms);
  if (scene.now.down) enemy.gone = 1;

  if (type === 'spin') { hero.lean = 0.05 * ease(0, 1, p); enemy.lean = 0.04 * ease(0, 1, p); }
  if (type === 'land') { hero.lean = 0.05; enemy.lean = mix(0.04, 0.06, p); }
  if (type === 'tie') { const push = Math.sin(Math.PI * p); hero.lean = 0.05 - 0.08 * push; enemy.lean = 0.05 - 0.08 * push; }
  if (type === 'verdict') {
    const one = roll.winner === 'hero' ? hero : enemy;
    const other = one === hero ? enemy : hero;
    Object.assign(one, strikes(p, cut ? 0.62 : 0.46));
    other.lean = mix(0.05, -0.02, ease(0.4, 1, p));
    if (cut) one.under = ease(0, 0.18, p) * (1 - ease(0.72, 0.95, p));
  }
  if (type === 'hit') {
    Object.assign(side === 'enemy' ? hero : enemy, returns(at, ms));
    Object.assign(side === 'enemy' ? enemy : hero, thrown(at, heavy ? 1.7 : 1));
  }
  if (type === 'hurt' && side === 'enemy') {
    const lands = ms * 0.3;
    if (at > lands) Object.assign(enemy, thrown(at - lands, 0.9));
  } else if (type === 'hurt') {
    const lands = ms * 0.34;
    if (at > lands) Object.assign(hero, thrown(at - lands, 0.62));
    if (why !== 'toxic') enemy.lean = 0.10 * Math.sin(Math.PI * clamp(p * 1.5));
  }
  if (type === 'weaken' || type === 'afflict') { enemy.lean = 0.08 * Math.sin(Math.PI * p); hero.lean = -0.07 * Math.sin(Math.PI * p); }
  if (type === 'gain') {
    if (why === 'rise') { enemy.gone = 1 - ease(0.12, 0.62, p); enemy.under = Math.sin(Math.PI * clamp(p * 1.05)); enemy.lean = 0; } else enemy.lean = -0.03 * Math.sin(Math.PI * p);
  }
  if (type === 'rage') { enemy.under = ease(0, 0.2, p) * (1 - ease(0.8, 1, p)); enemy.lean = 0.09 * ease(0.2, 0.5, p) * (1 - ease(0.8, 1, p)); enemy.shake = 0.35 * ease(0.2, 0.4, p) * (1 - p); }
  if (type === 'leech') { hero.lean = 0.06 * Math.sin(Math.PI * p); enemy.lean = -0.05 * Math.sin(Math.PI * p); }
  if (type === 'shell') { enemy.lean = 0.12 * Math.sin(Math.PI * clamp(p * 1.6)); hero.lean = -0.08 * Math.sin(Math.PI * clamp(p * 1.4)); hero.shake = 0.6 * Math.exp(-(((p - 0.28) / 0.08) ** 2)); }
  if (type === 'bloom') { hero.lean = 0.14 * Math.sin(Math.PI * p); if (scene.hits && p > 0.5) enemy.lean = -0.06; }
  if (type === 'stand') { hero.under = ease(0, 0.2, p) * (1 - ease(0.8, 1, p)) * 0.8; hero.lean = 0.05 * ease(0.2, 0.5, p) * (1 - ease(0.8, 1, p)); }
  if (type === 'revive') { hero.roll = -(0.4 * (1 - ease(0.16, 0.56, p))); hero.under = Math.sin(Math.PI * clamp(p * 1.04)) * 0.8; hero.dark = 0.6 * (1 - ease(0.1, 0.5, p)); }
  if (type === 'clash' && why === 'brambles') { if (scene.lost) { if (p > 0.5) Object.assign(hero, thrown((p - 0.5) * ms, 0.4)); } else hero.lean = 0.10 * Math.sin(Math.PI * p); }
  if (type === 'fall') {
    if (side === 'enemy') {
      enemy.gone = 0;
      if (cut) { enemy.under = ease(0, 0.15, p) * (1 - ease(0.7, 0.9, p)); enemy.gone = ease(0.62, 1, p); enemy.lean = 0.12 * ease(0, 0.4, p); } else { enemy.gone = ease(0.18, 1, p); enemy.lean = -0.16 * ease(0, 0.7, p); }
    } else {
      // To the knees, and then over.
      hero.back = -34 * ease(0.30, 0.68, p);
      hero.roll = -(0.10 * ease(0, 0.3, p) + 1.32 * ease(0.34, 0.68, p) ** 2);
      hero.dark = 0.72 * ease(0.55, 1, p);
      hero.sway = 0;
      hero.shake = p > 0.66 ? Math.exp(-(p - 0.66) * 18) : 0;
    }
  }
  return { hero, enemy };
}

/** How far a second life has changed who gets up: 0 before the flash, 1 after it. */
export const risenAt = (p) => ease(0.36, 0.54, p);

/** How dark the cave is for the great moments, and how much it closes in. */
export function gloomOf(scene, at) {
  if (!scene?.cut) return 0;
  const p = clamp(at / scene.ms);
  return ease(0, 0.14, p) * (1 - ease(0.80, 1, p));
}
