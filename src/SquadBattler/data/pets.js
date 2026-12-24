/**
 * @file data/pets.js
 * @description Virgil's pets: what each one adds to its Pet Battler card.
 *
 *   reach     'melee' | 'ranged', the same from every cell
 *   passives  ids from passives.js
 *   special   what happens at 100 Special charge:
 *     attack   'melee' | 'ranged' | 'hybrid' | 'support'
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
 *     refund   charge regained afterwards.   siphon   steals charge and heals from the damage
 *   look      { vfx, tint }: which projectile or slash the screen draws, and its colour
 */

import { PRESETS } from '../../Pets/data/presets.js';
import { SPECIES } from '../../Pets/data/species.js';
import { unitFromCard } from './cards.js';
import { NEW_CARDS } from './newCards.js';

const KITS = {
  fluffy: {
    reach: 'ranged', passives: ['hellfire', 'hell_flames'], size: 1.08, tune: { atk: 0.94 },
    look: { vfx: 'orb' },
    special: { name: 'Hellfire Bolt', attack: 'hybrid', shape: 'splash', power: 52, spill: 0.4, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt' },
  },
  fuzzy: {
    reach: 'melee', passives: ['intimidating', 'relentless'], size: 1.08,
    flavour: SPECIES.hellhound_physical.flavor,
    look: { vfx: 'bite' },
    special: { name: 'Rending Bite', attack: 'melee', shape: 'single', power: 115, pick: 'healthiest', inflict: [{ status: 'rend' }] },
  },
  lovey: {
    reach: 'melee', passives: ['lovey_dovey', 'together'], size: 0.92,
    look: { vfx: 'bump', tint: '#38bdf8' },
    special: { name: 'Bubble Shield', attack: 'support', shape: 'splash', aim: 'self', shield: 56, vfx: 'bubble' },
  },
  dovey: {
    reach: 'ranged', passives: ['lovey_dovey', 'together'], size: 0.92,
    look: { vfx: 'orb', tint: '#f472b6' },
    special: { name: 'Bubble Shield', attack: 'support', shape: 'splash', aim: 'self', shield: 42, heal: 42, cleanse: true, vfx: 'bubble' },
  },
  fish_sticks: {
    reach: 'melee', passives: ['dolphangs', 'last_bite'], size: 1, tune: { atk: 1.1 },
    look: { vfx: 'bite', tint: '#7dd3fc' },
    special: { name: 'Sonic Boom', attack: 'hybrid', shape: 'row', power: 40, pick: 'widest', inflict: [{ status: 'stun' }], vfx: 'ring' },
  },
  celery: {
    reach: 'melee', passives: ['wristblades', 'open_wounds'], size: 1.1, tune: { hp: 0.9, atk: 1.1 },
    flavour: 'Nothing it cuts stops bleeding.',
    look: { vfx: 'slash', tint: '#2dd4bf' },
    special: { name: 'Sever', attack: 'melee', shape: 'cross', power: 84, spill: 0.7, pick: 'widest', inflict: [{ status: 'sliced', amount: 1 }] },
  },
  peanut: {
    reach: 'melee', passives: ['first_impression'], size: 1.14,
    look: { vfx: 'zap', tint: '#fde047' },
    special: { name: 'Static Charge', attack: 'hybrid', shape: 'chain', power: 46, spill: 0.8, pick: 'widest', gain: [{ status: 'zaptap', amount: 20 }] },
  },
  syrup: {
    reach: 'ranged', passives: ['toxic_terrain', 'venom_blood', 'septic_burst'], size: 1, tune: { hp: 1.08 },
    look: { vfx: 'orb', tint: '#84cc16' },
    special: { name: 'Toxic Spray', attack: 'hybrid', shape: 'all', power: 24, inflict: [{ status: 'poison', amount: 3 }], vfx: 'rain' },
  },
  birthday_phoenix: {
    reach: 'ranged', passives: ['surprise', 'cake', 'present'], size: 1.15,
    tune: { hp: 1.25, atk: 1.2, physical: 1.25, spc: 1.1 },
    look: { vfx: 'orb', tint: '#f0abfc' },
    special: { name: 'Birthday Beam', attack: 'hybrid', shape: 'single', gamble: [0, 40, 80, 120], randomStatus: true, vfx: 'bolt' },
  },
  fruit_punch: {
    reach: 'melee', passives: ['spiked'], size: 1.2, tune: { hp: 1.15, physical: 1.05, affinity: 1.05 },
    look: { vfx: 'bump', tint: '#f43f5e' },
    special: { name: 'Punch Drunk', attack: 'melee', shape: 'column', power: 50, spill: 0.8, pick: 'widest', inflict: [{ status: 'disadvantage', amount: 1 }] },
  },
};

/** The card behind each pet: the Pet Battler's own, or a new one waiting to join it. */
export const PET_CARDS = { ...PRESETS, ...NEW_CARDS };
export const PETS = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(PET_CARDS[id], kit)]));
export const PET_IDS = Object.keys(PETS);

/** What "Suggest a squad" places. Deliberately decent and not the answer to every team. */
export const SUGGESTED = { 8: 'peanut', 7: 'fuzzy', 9: 'lovey', 6: 'fish_sticks', 1: 'fluffy' };
