/**
 * @file data/pets.js
 * @description The farm pets, who are yours: what each one adds to its Pet Battler card.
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
 *     gap      it lands on a free cell of the enemy grid, and hits whoever stands next to that: 'random', or 'widest' for
 *              where it hits the most. `whiff` is what its user gets when that is nobody: { gain, heal }
 *     swell    this much more damage to everyone for each one hit past the first
 *     gathers  { status, power }: takes that status off its own squad first, and gains this much power for each stack
 *     stacks   { status, power }: gains this much power for each stack of that status on its user
 *     strips   takes one random buff off everyone it hits
 *     curtain  { status, amount }: afterwards everyone in its user's squad gains this, in the same column as the one it hit
 *     calls    a passive: an ally next to it that has it uses its own special right away, for free
 *     perStun  [{ status, amount }] placed on the user for every enemy it stunned
 *     split    everyone hit shares the damage evenly, and it grows by this much for each past the first
 *     spill    share of the damage dealt to everyone in the shape except the target (default 1)
 *     pick     who it prefers: a key of PICKS in rules/simulate.js. Otherwise random
 *     inflict  [{ status, amount, chance, targetOnly }]. An amount can be a list to pick from
 *     gain     [{ status, amount }] placed on the user.   spoils   the same, for every knockout
 *     give     [{ status, amount }] for every ally a support special covers
 *     heal / shield / cleanse   for support specials, with aim: 'self' | 'mostHurt' | 'mate' (a random ally) |
 *              'two' (a random ally, and then anyone else on its side) | 'owner' (whoever summoned it). With
 *              `healsOne` only the target is healed, and with `beside`, { heal, each }, the others for that
 *              much, and `each` more for every debuff it cleared off them
 *     knights  { heal, hurt }: raises every stat of whoever it picks, and heals it for `heal` in full health up to `hurt`
 *              near none. With nobody to pick, its user surrenders
 *     fills    fills the special charge of whoever it picks
 *     summon   puts this decoy (data/decoys.js) in a free cell
 *     using    'defence' hits with physical defence
 *     drain    { power }: rolls the user's Special charge once, takes that much from everyone, and hits
 *              with this much power for each point it got
 *     shove    'swap' | 'drag' | 'back': moves the target afterwards
 *     buffs / debuffs   for wild specials: how many random ones an ally or an enemy gets. No damage
 *   look      { vfx, tint }: which projectile or slash the screen draws, and its colour
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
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
    special: { name: 'Rending Bite', attack: 'melee', shape: 'single', power: 122, pick: 'healthiest', inflict: [{ status: 'rend' }] },
  },
  lovey: {
    level: 1,
    about: 'Sturdy tank that takes some of the damage off Dovey and shields her with every attack. His special bursts among the enemies, weakens them, and lets Dovey use hers when she is next to him.',
    reach: 'melee', kind: 'affinity', strikes: ELEMENT.WATER, passives: ['loving_husband', 'protecting_husband'],
    // A bubble as large as its cell can hold.
    art: '/images/pets/Lovey.webp', faces: 'right', size: 1.3, sink: 16,
    look: { vfx: 'bubbles', tint: '#38bdf8' },
    special: {
      name: 'Bubble Bomb', attack: 'hybrid', shape: 'splash', gap: 'widest', power: 13, strips: true,
      inflict: [{ status: 'weaken' }, { status: 'vulnerable' }], calls: 'loving_wife', vfx: 'bomb',
    },
  },
  dovey: {
    level: 1,
    about: 'Bulky healer that heals Lovey along with everyone else and shields him with every attack. Her special shields and cleanses two allies, and lets Lovey use his when he is next to her.',
    role: ROLE.HEALER, reach: 'ranged', kind: 'affinity', strikes: ELEMENT.SPIRIT, passives: ['loving_wife', 'protecting_wife'],
    art: '/images/pets/Dovey.webp', faces: 'left', size: 1.3, sink: 16,
    look: { vfx: 'bubbles', tint: '#f472b6' },
    hearts: 42,
    special: { name: 'Loving Bubble', attack: 'support', shape: 'single', aim: 'two', shield: 12, cleanse: true, calls: 'loving_husband', vfx: 'bubble' },
  },
  fish_sticks: {
    level: 1,
    about: 'Fragile stunner that can hit anyone, and whose sound waves send enemies to other cells. Its special runs down a whole row, and it stuns whoever knocks it out.',
    reach: 'hybrid', kind: 'affinity', passives: ['sonic_boom', 'sonic_swan_song'], size: 1,
    look: { vfx: 'ring', tint: '#38bdf8' },
    special: {
      name: 'Sonar Wave', attack: 'hybrid', shape: 'row', lane: true, power: 86, swell: 0.25,
      inflict: [{ status: 'counter' }, { status: 'disoriented' }], perStun: [{ status: 'block', amount: 2 }], vfx: 'sonar',
    },
  },
  celery: {
    level: 1,
    about: 'Very frail, high-damage melee attacker with two blades that take turns: one tears through shields and leaves Bleed, the other cuts away buffs and healing. Its special hits everyone in an X.',
    // The picture looks left. The Pet Battler's card says right, and stays as it is.
    faces: 'left', reach: 'melee', passives: ['slice_and_dice', 'sharpen'], size: 1.1,
    look: { vfx: 'slash', tint: '#2dd4bf' },
    special: { name: 'X-Saber', attack: 'hybrid', shape: 'saber', power: 78, vfx: 'saber' },
  },
  peanut: {
    level: 1,
    about: 'Sturdy melee stunner that hits a whole column at a time, and charges allies with lightning. Its special is a storm that strikes the enemy squad at the start of the next three rounds.',
    reach: 'melee', passives: ['rolling_thunder', 'storm_warning'], size: 1.14,
    look: { vfx: 'thunder', tint: '#fde047' },
    special: {
      name: 'T-Storm', attack: 'storm', shape: 'all', vfx: 'clouds',
      storm: { rounds: 3, power: 26, spare: 13, inflict: [{ status: 'paralyzed' }, { status: 'counter' }] },
    },
  },
  syrup: {
    level: 1,
    about: 'Ranged support that poisons everyone else in the arena each round, including its own team. Its special poisons the whole enemy squad.',
    reach: 'ranged', passives: ['toxic_terrain', 'venom_blood', 'septic_burst'], size: 1,
    look: { vfx: 'orb', tint: '#84cc16' },
    special: { name: 'Toxic Spray', attack: 'hybrid', shape: 'all', power: 36, inflict: [{ status: 'poison', amount: 3 }], vfx: 'rain' },
  },
  birthday_phoenix: {
    level: 1,
    about: 'Ranged healer that sends every pet to a random cell at the start, and gains two random buffs each time it heals. Its special gives a random pet several buffs if it is an ally, or debuffs if not.',
    reach: 'ranged', passives: ['surprise', 'cake', 'present'], size: 1.15, hearts: 89,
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
