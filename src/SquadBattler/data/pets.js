/**
 * @file data/pets.js
 * @description Virgil's pets: what each one adds to its Pet Battler card.
 *
 *   level     the level it fights at
 *   about     what it does, in a sentence or two. Plain words, no jokes
 *   reach     'melee' | 'ranged' | 'hybrid', the same from every cell
 *   passives  ids from passives.js
 *   special   what happens at 100 Special charge:
 *     attack   'melee' | 'ranged' | 'hybrid' | 'support', 'curse' for the enemy with the most Attack,
 *              'wild' for anyone in the arena at random, or 'storm' for one that strikes later
 *     storm    { rounds, power, spare, inflict }: at the start of that many rounds it hits a random enemy
 *              with `power` and one more cell with `spare`. Used again before it ends, all the other cells
 *     shape    a key of SHAPES in rules/grid.js. Support shapes land on its own squad. With nobody in a
 *              fixed one, the special goes wrong: its user throws a fit
 *     power    a basic attack is TUNING.ATTACK_POWER, for comparison
 *     hits     strikes (default 1). A strike picks a new target if the last one fell, or every time
 *              with `retarget`. `shapes` gives each strike a shape of its own, round the same cell
 *     leap     { chances, keep }: the chance of each jump to another enemy, the last one for all after
 *              it, and the share of damage each jump keeps
 *     lane     it runs down its user's own row. Before that the user moves within its column, to where it hits the
 *              most. With no enemy in any row it can get to, it waits
 *     swell    this much more damage to everyone for each one hit past the first
 *     gathers  { status, power }: takes that status off its own squad first, and gains this much power for each stack
 *     perStun  [{ status, amount }] placed on the user for every enemy it stunned
 *     split    everyone hit shares the damage evenly, and it grows by this much for each past the first
 *     spill    share of the damage dealt to everyone in the shape except the target (default 1)
 *     pick     who it prefers: a key of PICKS in rules/simulate.js. Otherwise random
 *     inflict  [{ status, amount, chance, targetOnly }]. An amount can be a list to pick from
 *     gain     [{ status, amount }] placed on the user.   spoils   the same, for every knockout
 *     give     [{ status, amount }] for every ally a support special covers
 *     heal / shield / cleanse   for support specials, with aim: 'self' | 'mostHurt'. With
 *              `healsOne` only the target is healed, and with `beside`, { heal, each }, the others for that
 *              much, and `each` more for every debuff it cleared off them
 *     summon   puts this decoy (data/decoys.js) in a free cell
 *     using    'defence' hits with physical defence
 *     drain    { power }: rolls the user's Special charge once, takes that much from everyone, and hits
 *              with this much power for each point it got
 *     shove    'swap' | 'drag' | 'back': moves the target afterwards
 *     buffs / debuffs   for wild specials: how many random ones an ally or an enemy gets. No damage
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
    about: 'Fragile stunner that can hit anyone, and whose sound waves send enemies to other cells. Its special runs down a whole row, and it stuns whoever knocks it out.',
    reach: 'hybrid', kind: 'affinity', passives: ['sonic_boom', 'sonic_swan_song'], size: 1,
    look: { vfx: 'ring', tint: '#38bdf8' },
    special: {
      name: 'Sonar Wave', attack: 'hybrid', shape: 'row', lane: true, power: 78, swell: 0.2,
      inflict: [{ status: 'counter' }, { status: 'disoriented' }], perStun: [{ status: 'block', amount: 2 }], vfx: 'sonar',
    },
  },
  celery: {
    level: 1,
    about: 'Very frail, high-damage melee attacker with two blades that take turns: one tears through shields and leaves Bleed, the other cuts away buffs and healing. Its special hits everyone in an X.',
    // The picture looks left. The Pet Battler's card says right, and stays as it is.
    faces: 'left', reach: 'melee', passives: ['slice_and_dice', 'sharpen'], size: 1.1,
    look: { vfx: 'slash', tint: '#2dd4bf' },
    special: { name: 'X-Saber', attack: 'hybrid', shape: 'saber', power: 74, vfx: 'saber' },
  },
  peanut: {
    level: 1,
    about: 'Sturdy melee stunner that hits a whole column at a time, and charges allies with lightning. Its special is a storm that strikes the enemy squad at the start of the next three rounds.',
    reach: 'melee', passives: ['rolling_thunder', 'storm_warning'], size: 1.14,
    look: { vfx: 'thunder', tint: '#fde047' },
    special: {
      name: 'T-Storm', attack: 'storm', shape: 'all', vfx: 'clouds',
      storm: { rounds: 3, power: 28, spare: 14, inflict: [{ status: 'paralyzed' }, { status: 'counter' }] },
    },
  },
  syrup: {
    level: 1,
    about: 'Ranged support that poisons everyone else in the arena each round, including its own team. Its special poisons the whole enemy squad.',
    reach: 'ranged', passives: ['toxic_terrain', 'venom_blood', 'septic_burst'], size: 1,
    look: { vfx: 'orb', tint: '#84cc16' },
    special: { name: 'Toxic Spray', attack: 'hybrid', shape: 'all', power: 34, inflict: [{ status: 'poison', amount: 3 }], vfx: 'rain' },
  },
  birthday_phoenix: {
    level: 1,
    about: 'Ranged healer that sends every pet to a random cell at the start, and gains two random buffs each time it heals. Its special gives a random pet several buffs if it is an ally, or debuffs if not.',
    reach: 'ranged', passives: ['surprise', 'cake', 'present'], size: 1.15,
    look: { vfx: 'orb', tint: '#f0abfc' },
    special: { name: 'Birthday Beam', attack: 'wild', shape: 'single', buffs: 5, debuffs: 5, vfx: 'beam' },
  },
  fruit_punch: {
    level: 1,
    about: 'Physical tank that gains Attack when hit, and makes everyone in the arena deal and take more damage each round. Its special hits a column, and weakens the next attack of everyone it hits.',
    reach: 'melee', passives: ['punch_drunk', 'spiked', 'rough_and_tumble'], size: 1.2,
    look: { vfx: 'fist', tint: '#f43f5e' },
    special: { name: 'Ground Pound', attack: 'melee', shape: 'column', power: 50, spill: 0.8, pick: 'widest', inflict: [{ status: 'weaken' }], vfx: 'quake' },
  },
};

/** The card behind each pet: the Pet Battler's own, or a new one waiting to join it. */
export const PET_CARDS = { ...PRESETS, ...NEW_CARDS };
export const PETS = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(PET_CARDS[id], kit)]));
export const PET_IDS = Object.keys(PETS);

/** What "Suggest a squad" places. Deliberately decent and not the answer to every team. */
export const SUGGESTED = { 8: 'peanut', 7: 'fuzzy', 9: 'lovey', 6: 'fish_sticks', 1: 'fluffy' };
