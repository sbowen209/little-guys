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
import { TUNING } from '../rules/tuning.js';
import { unitFromCard } from './cards.js';

/** Every hero defends as Shadow, those who are still to come too (the owner, 29 December 2026). What they attack with is `strikes` in their kit. */
const card = (id, name, role) => ({ id, name, species: name, role, typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.SHADOW }, art: `/images/heroes/${id}.webp`, facing: 'Right' });

const KITS = {
  shiva: [card('shiva', 'Shiva', ROLE.ATTACKER), {
    strikes: ELEMENT.EARTH,
    about: 'Melee attacker that gets up again twice, the second time transformed and stronger. Every turn she attacks, and then bites a whole column, throws a big punch or pounces on the weakest.',
    reach: 'melee', passives: ['not_done_yet', 'no_holds_barred', 'looking_for_trouble'], size: 1.24,
    forms: { risen: { name: 'Transformed', art: '/images/heroes/shiva_risen.webp', faces: 'right', size: 1.32 } },
    look: { vfx: 'cleaver', tint: '#f2b441' },
    // One of these every turn, so they are announced a little quicker than others (`brisk`), and none is as strong as a special that has to be charged.
    special: { name: 'One of three, every turn', none: true, attack: 'melee', shape: 'single' },
    specials: [
      // After Twin Fang of Cerberus and Hellberus, without the fire (the owner, 30 December 2026).
      { name: 'Feral Fangs', attack: 'melee', shape: 'column', pick: 'widest', power: 24, spill: 0.6, spoils: [{ status: 'strength' }], brisk: true, vfx: 'feralfangs',
        risen: { spill: 1, tint: '#ef3340', says: 'everyone in the column is bitten just as hard' } },
      { name: 'Big Punch', attack: 'melee', shape: 'single', pick: 'forward', power: 43, shove: 'launch', crash: 22, soft: true, brisk: true, tint: '#f97316', vfx: 'bigpunch',
        risen: { shape: 'splash', spill: 0.5, crash: 44, soft: false, tint: '#ef3340', says: 'everyone next to the target takes half of it too, and whoever it ends up against is hit twice as hard and stunned' } },
      { name: 'Pounce', attack: 'hybrid', shape: 'single', pick: 'weakest', power: 58, brisk: true, tint: '#8b5cf6', vfx: 'ambush',
        risen: { chains: true, tint: '#ef3340', says: 'she pounces on the next one whenever it knocks its target out' } },
    ],
  }],
  garou: [card('garou', 'Garou', ROLE.STUNNER), {
    strikes: ELEMENT.AIR,
    about: 'Melee stunner whose tornadoes sweep a row and a column of the enemy squad every round. The special pulls in every enemy, and spits them out in other cells.',
    reach: 'melee', passives: ['master_of_the_winds', 'gale', 'pounce'], size: 1.3,
    look: { vfx: 'windclaw', tint: '#60a5fa' },
    special: { name: 'Tornado', attack: 'hybrid', shape: 'all', power: 64, scatters: true, vfx: 'tornado' },
  }],
  renekton: [card('renekton', 'Renekton', ROLE.TANK), {
    strikes: ELEMENT.WATER, faces: 'left',
    about: 'Melee tank that is very hard to wear down. He lays sea mines among the enemies and knocks them in, and his special is a wave that carries the mines wherever they do the most.',
    reach: 'melee', passives: ['minefield', 'thick_hide', 'shove_off'], size: 1.3,
    look: { vfx: 'warhammer', tint: '#2f9fe0' },
    special: { name: 'Tidal Wave', attack: 'hybrid', shape: 'all', power: 40, tide: true, vfx: 'tidalwave' },
  }],
  marinska: [card('marinska', 'Marinska', ROLE.AFF_ATTACKER), {
    strikes: ELEMENT.SHADOW, kind: 'affinity', faces: 'right',
    about: 'Ranged attacker that lives off the blood of her enemies: she comes into the fight on it, and her special makes it rain. In the backline she is hard to hit, and nothing on the ground gets to her.',
    reach: 'ranged', passives: ['pool_of_blood', 'blood_drinker', 'airborne'], size: 1.28, hovers: 'backline',
    look: { vfx: 'bloodarrow', tint: '#dc1f3f' },
    special: { name: 'Blood Rain', attack: 'storm', shape: 'all', vfx: 'bloodrain', storm: { rounds: 3, burst: 22, rain: 10, lance: 42, blood: 0.5, retreats: true } },
  }],
  remielle: [card('remielle', 'Remielle', ROLE.AFF_TANK), {
    strikes: ELEMENT.EARTH, faces: 'left',
    about: 'Melee tank with little health and by far the best defences. In the air she rams whole groups of enemies apart, and a ghostly arm keeps the first attacks off her whole team.',
    reach: 'melee', passives: ['ram_force', 'sorrow', 'head_maid'], size: 1.27,
    forms: { aloft: { name: 'Ram Force', art: '/images/heroes/remielle_aloft.webp', faces: 'left', size: 1.33, hovers: true } },
    look: { vfx: 'cane', tint: '#b9a8e8' },
    special: { name: 'Rampage', attack: 'melee', shape: 'splash', gap: 'widest', rams: true, airborne: true, times: 3, power: 19, slam: TUNING.RAM_SLAM, vfx: 'rampage' },
  }],
};

export const HEROES = Object.fromEntries(Object.entries(KITS).map(([id, [from, kit]]) => [id, { ...unitFromCard(from, { ...kit, level: 1 }), hero: true }]));
export const HERO_IDS = Object.keys(HEROES);
