/**
 * @file rules/levels.js
 * @description What a level is worth. Each one adds the same share of a pet's Health, Attack and
 * flat amounts (LEVEL_HEALTH, LEVEL_ATTACK and LEVEL_FLAT in tuning.js), times the pet's own
 * `growth` in data/stats.js. At level 1 nothing is added, so growth never moves the tier list.
 */

import { TUNING as T } from './tuning.js';

/**
 * A unit's stats at a level. `might` multiplies every flat amount it deals in: heals, shields,
 * burns, poison, damage thrown back. Defences and Special charge stay as they are. A card with `hpPerLevel` gains that much Health a level instead.
 */
export const statsAt = (def, level = 1, ace = false) => {
  const grow = (each) => 1 + (level - 1) * each * def.growth;
  const stat = (key, each) => Math.round(def[key] * grow(each) * (ace ? T.ACE[key] : 1));
  const hp = def.hpPerLevel ? Math.round((def.hp + (level - 1) * def.hpPerLevel) * (ace ? T.ACE.hp : 1)) : stat('hp', T.LEVEL_HEALTH);
  return { hp, atk: stat('atk', T.LEVEL_ATTACK), physDef: def.physDef, affDef: def.affDef, spc: def.spc, might: grow(T.LEVEL_FLAT) };
};

/** The average level of these pets, as shown on screen: one decimal, and none for a whole number. */
export const averageLevel = (ids, levelOf) => String(Math.round((ids.reduce((sum, id) => sum + levelOf(id), 0) / ids.length) * 10) / 10);

/** A flat amount from this unit, at its level. */
export const flat = ({ might }, amount) => Math.round(amount * might);
