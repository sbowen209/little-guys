/**
 * @file data/cards.js
 * @description Puts a squad unit together. Every unit is one card:
 *
 *   Role, Defensive affinity, Health, Attack (type), Melee or ranged,
 *   Physical defence, Affinity defence, Special, Passives
 *
 *   name, art, role and types   its Pet Battler card (src/Pets), so they have one home
 *   the five numbers            data/stats.js, at level 1, and how much of them a level adds
 *   everything else             its kit in pets.js or enemies.js
 */

import { ELEMENT } from '../../Pets/data/constants.js';
import { SPECIES } from '../../Pets/data/species.js';
import { TUNING } from '../rules/tuning.js';
import { PASSIVES } from './passives.js';
import { regionOf } from './regions.js';
import { PET_STATS } from './stats.js';

/** Physical attackers hit physical defence. Everyone who slings an element hits affinity defence. */
export const attackKind = (type) => (type === ELEMENT.PHYSICAL ? 'physical' : 'affinity');

/**
 * `kit` is what neither the card nor the stats can say: { about, reach, special, passives, look }.
 * The basic attack has the same power for everyone, so the Attack stat is what counts.
 */
export const unitFromCard = (card, { name = card.name, about, level, reach, special, passives, look, size, boss = false, variantOf }) => {
  const type = card.typing.offensive;
  return {
    id: card.id,
    name, about, size, boss, variantOf,
    /** Virgil's pets have a name of their own. A wild pet goes by its species. */
    region: regionOf(card.id),
    /** The level Virgil's pets fight at. A wild pet's comes from its team. */
    level,
    species: card.species ?? SPECIES[card.baseSpeciesId]?.name ?? name,
    art: card.art,
    faces: card.facing === 'Right' ? 'right' : 'left',

    role: card.role,
    defenceType: card.typing.defensive,
    attackType: type,
    kind: attackKind(type),
    reach,
    ...PET_STATS[card.id].stats,
    growth: PET_STATS[card.id].growth,
    special: { ...look, ...special, type },
    passives,

    attack: {
      name: 'Attack', basic: true, attack: reach, shape: 'single', power: TUNING.ATTACK_POWER,
      ...look, ...Object.assign({}, ...passives.map((id) => PASSIVES[id].attack)), type,
    },
  };
};
