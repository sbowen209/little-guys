/**
 * @file data/minions.js
 * @description Units that a pet brings into the fight. Unlike a decoy (decoys.js) a minion takes turns, charges a
 * special and can have any status. But it is not a pet: a squad with nothing else standing has lost, and
 * knocking one out earns nothing. Its level is that of whoever summoned it, its `owner`.
 */

import { TUNING } from '../rules/tuning.js';

const TYPE = { type: 'AIR', kind: 'physical' };

export const MINIONS = {
  /** Medium Attack and very little of everything else, from the notes on Royal Grouse. The notes do not name its special. */
  goose_goon: {
    id: 'goose_goon', name: 'Goose Goon', species: 'Minion', minion: true, level: 1, size: 0.84,
    about: 'A frail goose with a leek for a spear, at the service of Royal Grouse.',
    art: '/images/pets/GooseGoon.webp', faces: 'left',
    role: null, defenceType: 'AIR', attackType: 'AIR', kind: 'physical', reach: 'melee',
    hp: 58, atk: 74, physDef: 50, affDef: 44, spc: 9, growth: 1,
    passives: [],
    attack: { name: 'Attack', basic: true, attack: 'melee', shape: 'single', power: TUNING.ATTACK_POWER, vfx: 'leek', ...TYPE },
    special: { name: 'Royal Service', attack: 'support', shape: 'single', aim: 'owner', heal: 140, fills: true, vfx: 'salute', ...TYPE },
  },
};
