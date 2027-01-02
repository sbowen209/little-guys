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
import { HERO_STATS, PET_STATS } from './stats.js';

/** Physical attackers hit physical defence. Everyone who slings an element hits affinity defence. */
const attackKind = (type) => (type === ELEMENT.PHYSICAL ? 'physical' : 'affinity');

/**
 * `kit` is what neither the card nor the stats can say: { about, reach, special, passives, look }.
 * The basic attack has the same power for everyone, so the Attack stat is what counts.
 *
 * A kit can also differ from the Pet Battler's card: `name`, `role`, `kind` (physical or affinity),
 * `defends` and `strikes`, the types it defends and attacks with. Physical attacks have a type here
 * too. Unless the kit says otherwise it is the one the pet defends with.
 * `size` is how tall it is drawn, next to the usual, as far as its cell has room. `sink` lets something that floats hang
 * that much lower, behind its own health bar, and be as much taller. One that `looms` may be taller again by as much as the bar of whoever stands above it: its head comes in front of that one.
 * `hearts` is how much a Healer's Heal Charges heal, at level 1.
 * `art` and `faces` ('left' or 'right') give it a picture of its own, and the Pet Battler keeps its old one.
 * `treats` is what its own Sprinkles picks from for it at the Surprise Party, instead of every buff and debuff. `secrets` are passives that are on no card, and `farm` marks the farm pets, who are yours.
 * `forms` are other pictures of it, by the status that turns it into each: { status: { name, art, faces, size } }.
 */
export const unitFromCard = (card, { name = card.name, about, level, reach, special, passives, secrets = [], treats, farm = false, look, size, sink = 0, boss = false, shelved = false, variantOf, ...kit }) => {
  const { offensive, defensive } = card.typing;
  const { stats, growth } = PET_STATS[card.id] ?? HERO_STATS[card.id] ?? card.numbers;
  const kind = kit.kind ?? attackKind(offensive);
  const defenceType = kit.defends ?? defensive;
  const type = kit.strikes ?? (offensive === ELEMENT.PHYSICAL ? defenceType : offensive);
  return {
    id: card.id,
    name, about, size, sink, boss, shelved, variantOf, farm,
    /** The farm pets have a name of their own. A wild pet goes by its species. */
    region: regionOf(card.id),
    /** The level the farm pets fight at. A wild pet's comes from its team. */
    level,
    species: card.species ?? SPECIES[card.baseSpeciesId]?.name ?? name,
    art: kit.art ?? card.art,
    faces: kit.faces ?? (card.facing === 'Right' ? 'right' : 'left'),
    forms: kit.forms,
    /** Up in the air: true, or 'backline' for whoever only is there. */
    hovers: kit.hovers,
    looms: kit.looms,

    role: kit.role ?? card.role,
    defenceType,
    attackType: type,
    kind,
    reach,
    ...stats,
    hearts: kit.hearts,
    growth,
    special: { ...look, ...special, type, kind },
    /** Whoever has these uses one of them every turn, and has no special charge (Shiva). */
    specials: kit.specials?.map((one) => ({ ...look, ...one, type, kind })),
    passives,
    /** Everything that goes off in a fight: its passives, and `secrets`, which no card or page mentions. */
    traits: [...passives, ...secrets],
    treats,

    attack: {
      name: 'Attack', basic: true, attack: reach, shape: 'single', power: TUNING.ATTACK_POWER,
      ...look, ...Object.assign({}, ...passives.map((id) => PASSIVES[id].attack)), type, kind,
    },
  };
};
