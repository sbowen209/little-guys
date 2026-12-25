/**
 * @file data/pets.js
 * @description Virgil's pets: what each one adds to its Pet Battler card.
 *
 *   level     the level it fights at
 *   about     what it does, in a sentence or two. Plain words, no jokes
 *   reach     'melee' | 'ranged', the same from every cell
 *   passives  ids from passives.js
 *   special   what happens at 100 Special charge:
 *     attack   'melee' | 'ranged' | 'hybrid' | 'support', or 'wild' for anyone in the arena at random
 *     shape    a key of SHAPES in rules/grid.js. Support shapes land on its own squad
 *     power    a basic attack is TUNING.ATTACK_POWER, for comparison
 *     hits     strikes (default 1). A strike picks a new target if the last one fell
 *     spill    share of the damage dealt to everyone in the shape except the target (default 1)
 *     pick     'random' (default) | 'weakest' | 'healthiest' | 'widest' (covers the most units)
 *     inflict  [{ status, amount, chance, targetOnly }]
 *     gain     [{ status, amount }] placed on the user
 *     heal / shield / cleanse   for support specials, with aim: 'self' | 'mostHurt'
 *     using    'defence' hits with physical defence, 'both' adds it to attack
 *     versus   { roles, times } extra damage against those roles
 *     gamble   power is picked at random from this list.   randomStatus   adds one random debuff
 *     weaken   takes this much Attack off everyone hit, for the rest of the fight
 *     buffs / debuffs   for wild specials: how many random ones an ally or an enemy gets. No damage
 *     refund   charge regained afterwards.   siphon   steals charge and heals from the damage
 *   look      { vfx, tint }: which projectile or slash the screen draws, and its colour
 */

import { PRESETS } from '../../Pets/data/presets.js';
import { unitFromCard } from './cards.js';
import { NEW_CARDS } from './newCards.js';

const KITS = {
  fluffy: {
    level: 2,
    about: 'Frail ranged fire attacker that burns with half its attacks, and its burns do double damage. Its special hits and burns a group.',
    reach: 'ranged', passives: ['hellfire', 'hell_flames'], size: 1.08,
    look: { vfx: 'orb' },
    special: { name: 'Hellfire Bolt', attack: 'hybrid', shape: 'splash', power: 52, spill: 0.4, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt' },
  },
  fuzzy: {
    level: 2,
    about: 'Melee physical attacker that deals extra damage to enemies near full health or close to being knocked out. Its special is a heavy single hit that halves the target\'s defences.',
    reach: 'melee', passives: ['intimidating', 'relentless'], size: 1.08,
    look: { vfx: 'bite' },
    special: { name: 'Rending Bite', attack: 'melee', shape: 'single', power: 115, pick: 'healthiest', inflict: [{ status: 'rend' }] },
  },
  lovey: {
    level: 1,
    about: 'Physical tank that draws attacks, and shields itself and adjacent allies. Next to Dovey, both take less damage, charge faster and join each other\'s attacks.',
    reach: 'melee', passives: ['lovey_dovey', 'together'], size: 0.92,
    look: { vfx: 'bump', tint: '#38bdf8' },
    special: { name: 'Bubble Shield', attack: 'support', shape: 'splash', aim: 'self', shield: 56, vfx: 'bubble' },
  },
  dovey: {
    level: 1,
    about: 'Affinity tank that draws attacks, and heals, shields and cleanses itself and adjacent allies. Next to Lovey, both take less damage, charge faster and join each other\'s attacks.',
    reach: 'ranged', passives: ['lovey_dovey', 'together'], size: 0.92,
    look: { vfx: 'orb', tint: '#f472b6' },
    special: { name: 'Bubble Shield', attack: 'support', shape: 'splash', aim: 'self', shield: 42, heal: 42, cleanse: true, vfx: 'bubble' },
  },
  fish_sticks: {
    level: 1,
    about: 'Fragile melee stunner that deals up to double damage as it loses health. Its special stuns a whole row, and it stuns whoever knocks it out.',
    reach: 'melee', passives: ['dolphangs', 'last_bite'], size: 1,
    look: { vfx: 'bite', tint: '#7dd3fc' },
    special: { name: 'Sonic Boom', attack: 'hybrid', shape: 'row', power: 40, pick: 'widest', inflict: [{ status: 'stun' }], vfx: 'ring' },
  },
  celery: {
    level: 1,
    about: 'Very frail, high-damage melee attacker. Its hits make enemies take more damage from every later hit, and repeated hits cause bleeding.',
    reach: 'melee', passives: ['wristblades', 'open_wounds'], size: 1.1,
    look: { vfx: 'slash', tint: '#2dd4bf' },
    special: { name: 'Sever', attack: 'melee', shape: 'cross', power: 84, spill: 0.7, pick: 'widest', inflict: [{ status: 'sliced', amount: 1 }] },
  },
  peanut: {
    level: 1,
    about: 'Sturdy melee stunner that stuns each enemy the first time it targets them, and charges faster after every stun. Its special hits up to three enemies and shocks anyone who attacks it.',
    reach: 'melee', passives: ['first_impression', 'overcharge'], size: 1.14,
    look: { vfx: 'zap', tint: '#fde047' },
    special: { name: 'Static Charge', attack: 'hybrid', shape: 'chain', power: 46, spill: 0.8, pick: 'widest', gain: [{ status: 'zaptap', amount: 20 }] },
  },
  syrup: {
    level: 1,
    about: 'Ranged support that poisons everyone else in the arena each round, including its own team. Its special poisons the whole enemy squad.',
    reach: 'ranged', passives: ['toxic_terrain', 'venom_blood', 'septic_burst'], size: 1,
    look: { vfx: 'orb', tint: '#84cc16' },
    special: { name: 'Toxic Spray', attack: 'hybrid', shape: 'all', power: 24, inflict: [{ status: 'poison', amount: 3 }], vfx: 'rain' },
  },
  birthday_phoenix: {
    level: 1,
    about: 'Ranged healer that sends every pet on both sides to a random cell at the start, and gains two random buffs each time it heals. Its special deals random damage and adds a random debuff.',
    reach: 'ranged', passives: ['surprise', 'cake', 'present'], size: 1.15,
    look: { vfx: 'orb', tint: '#f0abfc' },
    special: { name: 'Birthday Beam', attack: 'hybrid', shape: 'single', gamble: [0, 40, 80, 120], randomStatus: true, vfx: 'bolt' },
  },
  fruit_punch: {
    level: 1,
    about: 'Physical tank that gains Attack when hit, and makes everyone in the arena deal and take more damage each round. Its special gives a random pet several buffs if it is an ally, or debuffs if not.',
    reach: 'melee', passives: ['punch_drunk', 'spiked', 'rough_and_tumble'], size: 1.2,
    look: { vfx: 'bump', tint: '#f43f5e' },
    special: { name: 'Mystery Punch', attack: 'wild', shape: 'single', buffs: 4, debuffs: 4, vfx: 'mystery' },
  },
};

/** The card behind each pet: the Pet Battler's own, or a new one waiting to join it. */
export const PET_CARDS = { ...PRESETS, ...NEW_CARDS };
export const PETS = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(PET_CARDS[id], kit)]));
export const PET_IDS = Object.keys(PETS);

/** What "Suggest a squad" places. Deliberately decent and not the answer to every team. */
export const SUGGESTED = { 8: 'peanut', 7: 'fuzzy', 9: 'lovey', 6: 'fish_sticks', 1: 'fluffy' };
