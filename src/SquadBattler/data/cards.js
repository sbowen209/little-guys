/**
 * @file data/cards.js
 * @description Turns a Pet Battler card into a squad unit. Every unit is one card:
 *
 *   Role, Defensive affinity, Health, Attack (type), Melee or ranged,
 *   Physical defence, Affinity defence, Special, Passives
 *
 * The Pet Battler card is read live from src/Pets, so names, art, roles, types,
 * levels and stat lines have one home: level a pet up there and it is stronger here.
 *
 *   Pet Battler     Squad stat
 *   hearts          Health             100 + 18 per heart
 *   ATK             Attack             60 + ATK, dealt as physical or affinity damage
 *   DEF             Physical defence   60 + DEF
 *                   Affinity defence   60 + DEF
 *   SPC             Special charge     used as it is
 *
 * The card is only the starting point. The role then shapes every stat (roles.js),
 * and a unit's own `tune` gives the last nudge towards what it should feel like.
 */

import { ELEMENT } from '../../Pets/data/constants.js';
import { TUNING } from '../rules/tuning.js';
import { PASSIVES } from './passives.js';
import { ROLES } from './roles.js';

/** Physical attackers hit physical defence. Everyone who slings an element hits affinity defence. */
export const attackKind = (type) => (type === ELEMENT.PHYSICAL ? 'physical' : 'affinity');

/**
 * `kit` is what the Pet Battler card cannot say: { reach, special, passives, look }.
 * `tune` multiplies single stats: { hp, atk, physical, affinity, spc }.
 * `flavour` replaces a card's line that talks about dice; most cards keep their own.
 * The basic attack has the same power for everyone, so the Attack stat is what counts.
 */
export const unitFromCard = (card, { name = card.name, reach, special, passives, look, size, flavour = card.flavor, tune = {}, boss = 1 }) => {
  const role = ROLES[card.role].stats;
  const stat = (value, key, share = 1) => Math.round(value * role[key] * (tune[key] ?? 1) * share);
  const type = card.typing.offensive;
  return {
    id: card.id,
    name,
    level: card.level ?? null,
    art: card.art,
    faces: card.facing === 'Right' ? 'right' : 'left',
    size, flavour, boss: boss > 1,

    role: card.role,
    defenceType: card.typing.defensive,
    hp: stat(100 + 18 * card.base.hp, 'hp', boss),
    atk: stat(60 + card.base.atk, 'atk'),
    attackType: type,
    kind: attackKind(type),
    reach,
    physDef: stat(60 + card.base.def, 'physical'),
    affDef: stat(60 + card.base.def, 'affinity'),
    spc: Math.round(card.base.spc * (tune.spc ?? 1)),
    special: { ...look, ...special, type },
    passives,

    attack: {
      name: 'Attack', basic: true, attack: reach, shape: 'single', power: TUNING.ATTACK_POWER,
      ...look, ...Object.assign({}, ...passives.map((id) => PASSIVES[id].attack)), type,
    },
  };
};
