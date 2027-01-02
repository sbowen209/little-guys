/**
 * @file data/pets.js
 * @description The farm pets, who are yours: what each one adds to its Pet Battler card.
 *
 *   level     the level it fights at
 *   about     what it does, in a sentence or two. Plain words, no jokes
 *   reach     'melee' | 'ranged' | 'hybrid', the same from every cell
 *   passives  ids from passives.js
 *   secrets   more of those, that no card or page mentions (the end of passives.js)
 *   treats    { buffs, debuffs }: the few that Sprinkles hands this pet at its Surprise Party when they are in one squad, instead of any at
 *             all: those that do it the most good, and those it minds the least. Everything else Sprinkles gives is from the full lists.
 *             No card or page mentions it (the owner, 2026-12-28)
 *   special   what happens at 100 Special charge:
 *     attack   'melee' | 'ranged' | 'hybrid' | 'support', 'curse' for the enemy with the most Attack,
 *              'wild' for anyone else in the arena at random, or 'storm' for one that strikes later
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
 *     bees     { status, power }: afterwards bees sting everyone in a Honey Coat, with this much power for each stack of that
 *              status on its user. It is not an attack
 *     strips   takes one random buff off everyone it hits
 *     curtain  { status, amount }: afterwards everyone in its user's squad gains this, in the same column as the one it hit
 *     calls    a passive: an ally next to it that has it uses its own special right away, for free
 *     perStun  [{ status, amount }] placed on the user for every enemy it stunned
 *     split    everyone hit shares the damage evenly, and it grows by this much for each past the first
 *     spill    share of the damage dealt to everyone in the shape except the target (default 1)
 *     pick     who it prefers: a key of PICKS in rules/simulate.js, or 'anyone' for a random enemy that no Tank can cover.
 *              Otherwise random among those it can reach
 *     lean     a key of LEANS in rules/simulate.js: who it picks more often, without ruling out the others
 *     rends    lowers both defences of everyone it hits by this share, for the rest of the fight
 *     banish   { burn, power }: whoever it hits is off the board until the end of the round, and then back with that much
 *              Burn. Those next to it are hit with that power then, and gain 1 Burn
 *     scatters afterwards everyone in the enemy squad is in another cell than before, at random
 *     risen    { ... }: what is different about it once its user is Transformed
 *     inflict  [{ status, amount, chance, targetOnly }]. An amount can be a list to pick from
 *     gain     [{ status, amount }] placed on the user.   spoils   the same, for every knockout
 *     give     [{ status, amount }] for every ally a support special covers
 *     heal / shield / cleanse   for support specials, with aim: 'self' | 'mostHurt' | 'mate' (a random ally) |
 *              'two' (a random ally, and then anyone else on its side) | 'owner' (whoever summoned it). With
 *              `healsOne` only the target is healed, and with `beside`, { heal, each }, the others for that
 *              much, and `each` more for every debuff it cleared off them
 *     names    it goes by another of these every time
 *     knights  { heal, hurt }: raises every stat of whoever it picks, and heals it for `heal` in full health up to `hurt`
 *              near none. With nobody to pick, its user surrenders
 *     fills    fills the special charge of whoever it picks
 *     summon   puts this decoy (data/decoys.js) in a free cell
 *     using    'defence' hits with physical defence
 *     drain    { power }: rolls the user's Special charge once, takes that much from everyone, and hits
 *              with this much power for each point it got
 *     shove    'swap' | 'drag' | 'back' | 'gust' | 'launch': moves the target afterwards. One that is launched flies back along its
 *              row, and whoever it ends up against is hit with `crash` power and stunned, or only hit when it is `soft`
 *     hurl     { ally, foe, ground }: comes to the front and throws an ally at any enemy, for `power`, and the ally takes
 *              `ally` of the damage that did. Without allies it throws the closest enemy at another, both for `foe`, or the last one into the ground
 *     buffs / debuffs   for wild specials: how many random ones an ally or an enemy gets
 *     shields / powers  the same: [least, most] of the shield an ally gets, and of the power an enemy is hit with
 *   look      { vfx, tint }: which projectile or slash the screen draws, and its colour
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';
import { PRESETS } from '../../Pets/data/presets.js';
import { unitFromCard } from './cards.js';
import { NEW_CARDS } from './newCards.js';

const KITS = {
  fluffy: {
    level: 2,
    about: 'Ranged fire attacker that goes for hurt enemies, burns them, and has its special ready whenever a burn knocks one out. Its special sends a random enemy off the board until the end of the round.',
    reach: 'ranged', passives: ['ruthless', 'flames_of_hades'],
    art: '/images/pets/Fluffy.webp', faces: 'left', size: 1.08,
    treats: { buffs: ['sweet', 'strength', 'block'], debuffs: ['poison', 'slow'] },
    look: { vfx: 'firebolt', tint: '#fb7a1e' },
    special: { name: 'Dragged to Hades', attack: 'hybrid', shape: 'single', power: 96, pick: 'anyone', banish: { burn: 3, power: 18 }, vfx: 'hades' },
  },
  fuzzy: {
    level: 2,
    about: 'Melee physical attacker that goes for hurt enemies, and marks its target so that everyone does more damage to it. Its special is a heavy hit that lowers both defences for good.',
    reach: 'melee', passives: ['ruthless', 'leader'],
    art: '/images/pets/Fuzzy.webp', faces: 'left', size: 1.08,
    treats: { buffs: ['sweet', 'block', 'zaptap'], debuffs: ['slow', 'disoriented', 'poison'] },
    look: { vfx: 'maul', tint: '#a78bfa' },
    special: { name: 'Rending Fangs', attack: 'melee', shape: 'single', power: 128, lean: 'hurt', rends: 0.2, vfx: 'rending' },
  },
  lovey: {
    level: 1,
    about: 'Sturdy tank that takes some of the damage off Dovey and shields her with every attack. His special bursts among the enemies, weakens them, and lets Dovey use hers when she is next to him.',
    reach: 'melee', kind: 'affinity', strikes: ELEMENT.WATER, passives: ['loving_husband', 'protecting_husband'],
    // A bubble as large as its cell can hold.
    art: '/images/pets/Lovey.webp', faces: 'right', size: 1.3, sink: 16,
    treats: { buffs: ['zaptap', 'block', 'sweet'], debuffs: ['slow', 'poison', 'bleed'] },
    look: { vfx: 'bubbles', tint: '#38bdf8' },
    special: {
      name: 'Bubble Bomb', attack: 'hybrid', shape: 'splash', gap: 'widest', power: 32, strips: true,
      inflict: [{ status: 'weaken' }, { status: 'vulnerable', chance: 0.5 }], calls: 'loving_wife', vfx: 'bomb',
    },
  },
  dovey: {
    level: 1,
    about: 'Bulky healer that heals Lovey along with everyone else and shields him with every attack. Her special shields and cleanses two allies, and lets Lovey use his when he is next to her.',
    role: ROLE.HEALER, reach: 'ranged', kind: 'affinity', strikes: ELEMENT.SPIRIT, passives: ['loving_wife', 'protecting_wife'],
    art: '/images/pets/Dovey.webp', faces: 'left', size: 1.3, sink: 16,
    treats: { buffs: ['zaptap', 'block', 'strength'], debuffs: ['slow', 'poison'] },
    look: { vfx: 'bubbles', tint: '#f472b6' },
    hearts: 28,
    special: { name: 'Loving Bubble', attack: 'support', shape: 'single', aim: 'two', shield: 40, cleanse: true, calls: 'loving_husband', vfx: 'bubble' },
  },
  fish_sticks: {
    level: 1,
    about: 'Fragile stunner that can hit anyone, and whose sound waves send enemies to other cells. Its special runs down a whole row, and it stuns whoever knocks it out.',
    reach: 'hybrid', kind: 'affinity', passives: ['sonic_boom', 'sonic_swan_song'], size: 0.95,
    treats: { buffs: ['block', 'sweet', 'zaptap'], debuffs: ['poison', 'slow', 'bleed'] },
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
    faces: 'left', reach: 'melee', passives: ['slice_and_dice', 'sharpen'], size: 1.02,
    treats: { buffs: ['block', 'sweet', 'strength'], debuffs: ['slow', 'poison'] },
    look: { vfx: 'slash', tint: '#2dd4bf' },
    special: { name: 'X-Saber', attack: 'hybrid', shape: 'saber', power: 78, vfx: 'saber' },
  },
  peanut: {
    level: 1,
    about: 'Sturdy melee stunner that hits a whole column at a time, and charges allies with lightning. Its special is a storm that strikes the enemy squad at the start of the next three rounds.',
    reach: 'melee', passives: ['rolling_thunder', 'storm_warning'],
    art: '/images/pets/Peanut.webp', faces: 'left', size: 1.3, sink: 14,
    treats: { buffs: ['energized', 'block', 'sweet'], debuffs: ['slow', 'disoriented', 'bleed'] },
    look: { vfx: 'thunder', tint: '#fde047' },
    special: {
      name: 'T-Storm', attack: 'storm', shape: 'all', vfx: 'clouds',
      storm: { rounds: 3, power: 26, spare: 13, inflict: [{ status: 'paralyzed' }, { status: 'counter' }] },
    },
  },
  syrup: {
    level: 1,
    about: 'Support that can hit anyone, and poisons whoever it attacks and whoever attacks it. Its special comes often, and poisons the whole enemy squad.',
    reach: 'hybrid', passives: ['poison_spray', 'poison_barbs'], secrets: ['swamp_born'], size: 0.9,
    treats: { buffs: ['zaptap', 'block', 'sweet'], debuffs: ['slow', 'disoriented', 'poison'] },
    look: { vfx: 'venom', tint: '#84cc16' },
    special: { name: 'Toxic Terrain', attack: 'hybrid', shape: 'all', power: 16, inflict: [{ status: 'poison', amount: [2, 3, 4] }], vfx: 'swamp' },
  },
  honey_buddy_bear: {
    level: 1,
    about: 'Sturdy ranged support that throws honey: bees sting that enemy, and whoever hits it next gets health, charge and better stats. Its special covers them all, and brings more bees the more it has eaten.',
    reach: 'ranged', passives: ['honeycoat', 'snack_time'], secrets: ['sticky_paws'], size: 1.03,
    treats: { buffs: ['zaptap', 'block', 'sweet'], debuffs: ['slow', 'weaken', 'poison'] },
    look: { vfx: 'honey', tint: '#f5a623' },
    special: {
      name: 'Honey Time', attack: 'hybrid', shape: 'all', power: 0, inflict: [{ status: 'honeycoat' }], bees: { status: 'sweet', power: 4 }, vfx: 'hunny',
      // It never spells it the same way twice.
      names: ['Hunny', 'Huny', 'Honny', 'Hunnie', 'Hunee', 'Hony', 'Hunney', 'Huneigh', 'Hunni', 'Honee', 'Hunneh', 'Huhney'].map((honey) => `${honey} Time`),
    },
  },
  birthday_phoenix: {
    level: 1,
    about: 'Ranged healer: everyone starts with a random buff and debuff, its heals add buffs, and it comes back once. Its special shields and buffs an ally, or hits and weakens an enemy, at random.',
    reach: 'ranged', passives: ['surprise', 'cake', 'rainbow_reincarnation'], size: 1.05, hearts: 73,
    treats: { buffs: ['zaptap', 'block'], debuffs: ['slow', 'poison'] },
    look: { vfx: 'rainbow', tint: '#f0abfc' },
    special: { name: 'Birthday Beam', attack: 'wild', shape: 'single', shields: [20, 180], powers: [20, 160], buffs: 3, debuffs: 3, vfx: 'beam' },
  },
  fruit_punch: {
    level: 1,
    about: 'Bulky melee attacker that hits harder for every debuff on it, and turns Super Simian when an ally falls. While it fights, everyone knocked out gets one last turn.',
    reach: 'melee', passives: ['fight_never_ends', 'peeved_off', 'super_simian'], size: 1.8, sink: 44, looms: true,
    forms: { simian: { name: 'Super Simian', art: '/images/pets/SuperSquash.webp', faces: 'left', size: 1.88, sink: 48 } },
    treats: { buffs: ['sweet', 'zaptap', 'block'], debuffs: ['poison', 'slow', 'bleed'] },
    look: { vfx: 'fist', tint: '#8b5cf6' },
    special: { name: 'Big Pawnch', attack: 'melee', shape: 'single', power: 114, pick: 'forward', shove: 'launch', crash: 40, vfx: 'pawnch' },
  },
};

/** The card behind each pet: the Pet Battler's own, or a new one waiting to join it. */
export const PET_CARDS = { ...PRESETS, ...NEW_CARDS };
export const PETS = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(PET_CARDS[id], { ...kit, farm: true })]));
export const PET_IDS = Object.keys(PETS);

/** What "Suggest a squad" places. Deliberately decent and not the answer to every team. */
export const SUGGESTED = { 8: 'peanut', 7: 'fuzzy', 9: 'lovey', 6: 'fish_sticks', 1: 'fluffy' };
