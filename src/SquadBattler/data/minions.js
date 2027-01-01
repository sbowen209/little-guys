/**
 * @file data/minions.js
 * @description Units that a pet brings into the fight. Unlike a decoy (decoys.js) a minion takes turns, charges a
 * special and can have any status. But it is not a pet: a squad with nothing else standing has lost, and
 * knocking one out earns nothing. Its level is that of whoever summoned it, its `owner`.
 */

import { TUNING } from '../rules/tuning.js';

const TYPE = { type: 'AIR', kind: 'physical' };

/**
 * The two who come to Remielle's side (Sorrow in passives.js). Their card is the friend's, of 31 December 2026: health low, Attack and physical defence very low, affinity defence
 * medium, special low, tier D-. The numbers are ours, but for their health: "60% what it is now" (the owner), and it was 300, and half of that since 1 January 2027 ("cut the health in half"). They only differ in their picture and their name: "Cass (Girl) and Nero (boy)" (the owner).
 */
const MIST = { type: 'SHADOW', kind: 'affinity' };
const child = (id, name) => ({
  id, name, species: 'Minion', minion: true, level: 1, size: 0.84, hovers: true,
  about: "One of Sorrow's Children, two ghosts summoned to defend Remielle.",
  art: `/images/heroes/${id}.webp`, faces: 'left',
  role: 'AFF_ATTACKER', defenceType: 'SHADOW', attackType: 'SHADOW', kind: 'affinity', reach: 'melee',
  hp: 90, atk: 66, physDef: 56, affDef: 100, spc: 22, growth: 1,
  passives: ['spectral_barrier', 'spectral_link'],
  attack: { name: 'Attack', basic: true, attack: 'melee', shape: 'single', power: TUNING.ATTACK_POWER, vfx: 'mistbutt', tint: '#5fbf8f', ...MIST },
  // Over to Remielle's side, whoever it hits (`wraps` in rules/simulate.js), and the other one of them has to charge anew (`empties`).
  special: { name: 'Wrap', attack: 'melee', shape: 'single', power: 22, wraps: 'owner', empties: true, vfx: 'mistwrap', tint: '#5fbf8f', ...MIST },
});

export const MINIONS = {
  /** Medium Attack and very little of everything else, from the notes on Royal Grouse. The notes do not name its special. */
  goose_goon: {
    id: 'goose_goon', name: 'Goose Goon', species: 'Minion', minion: true, level: 1, size: 0.74,
    about: 'A frail goose with a leek for a spear, at the service of Royal Grouse.',
    art: '/images/pets/GooseGoon.webp', faces: 'left',
    role: null, defenceType: 'AIR', attackType: 'AIR', kind: 'physical', reach: 'melee',
    hp: 58, atk: 62, physDef: 50, affDef: 44, spc: 9, growth: 1,
    passives: [],
    attack: { name: 'Attack', basic: true, attack: 'melee', shape: 'single', power: TUNING.ATTACK_POWER, vfx: 'leek', ...TYPE },
    special: { name: 'Royal Service', attack: 'support', shape: 'single', aim: 'owner', heal: 140, fills: true, vfx: 'salute', ...TYPE },
  },
  sorrows_son: child('sorrows_son', 'Nero'),
  sorrows_daughter: child('sorrows_daughter', 'Cass'),
};
