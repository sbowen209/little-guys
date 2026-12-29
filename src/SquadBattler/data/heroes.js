/**
 * @file data/heroes.js
 * @description The Little Guys themselves, as units. They are meant to be much stronger than any pet (the owner,
 * 2026-12-29), so a team can have only TUNING.MAX_HEROES of them. What each does is worked out in
 * docs/squad-battler-prototype/LITTLE-GUYS.md, with what is the owner's and what is not confirmed yet.
 *
 * The same card and fields as the pets (pets.js). They are in the unit guide and in every team you build yourself, but in
 * no squad for the league or a single fight, in no lord's team, and not on the tier list. Stats are in stats.js, and
 * tests/heroes.mjs measures them.
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { unitFromCard } from './cards.js';

/** Every hero defends as Shadow, those who are still to come too (the owner, 29 December 2026). What they attack with is `strikes` in their kit. */
const card = (id, name, role) => ({ id, name, species: name, role, typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.SHADOW }, art: `/images/heroes/${id}.webp`, facing: 'Right' });

const KITS = {
  shiva: [card('shiva', 'Shiva', ROLE.ATTACKER), {
    strikes: ELEMENT.EARTH,
    about: 'Melee attacker that gets up again twice, and the second time she is transformed: in full health and stronger. She goes for the enemy with the most Attack, and her special cuts through a row.',
    reach: 'melee', passives: ['not_done_yet', 'looking_for_trouble', 'climber'], size: 1.24,
    forms: { risen: { name: 'Transformed', art: '/images/heroes/shiva_risen.webp', faces: 'right', size: 1.32 } },
    look: { vfx: 'cleaver', tint: '#f2b441' },
    special: { name: 'Cleave', attack: 'melee', shape: 'pierce', pick: 'widest', power: 105, risen: { shape: 'row', tint: '#ef3340' }, vfx: 'cleave' },
  }],
  garou: [card('garou', 'Garou', ROLE.STUNNER), {
    strikes: ELEMENT.AIR,
    about: 'Melee stunner whose tornadoes sweep a row and a column of the enemy squad every round. The special pulls in every enemy, and spits them out in other cells.',
    reach: 'melee', passives: ['master_of_the_winds', 'gale', 'pounce'], size: 1.3,
    look: { vfx: 'windclaw', tint: '#60a5fa' },
    special: { name: 'Tornado', attack: 'hybrid', shape: 'all', power: 48, scatters: true, vfx: 'tornado' },
  }],
};

export const HEROES = Object.fromEntries(Object.entries(KITS).map(([id, [from, kit]]) => [id, { ...unitFromCard(from, { ...kit, level: 1 }), hero: true }]));
export const HERO_IDS = Object.keys(HEROES);
