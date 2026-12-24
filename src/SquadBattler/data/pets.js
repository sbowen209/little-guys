/**
 * @file data/pets.js
 * @description Virgil's eight pets, rebuilt for the grid. Pure data.
 *
 * A pet has one move per column, so where it stands decides what it does:
 *
 *   attack   'melee' | 'ranged' | 'hybrid' | 'support'
 *   shape    a key of SHAPES in rules/grid.js. Support shapes land on its own squad
 *   power    damage before attack, defence, type and passives
 *   hits     strikes per action (default 1). Each strike picks a legal target again if the last one fell
 *   spill    share of the damage dealt to everyone in the shape except the target (default 1)
 *   pick     'random' (default) | 'weakest' | 'healthiest' | 'widest' (covers the most units)
 *   inflict  [{ status, amount, chance, targetOnly }]
 *   gain     [{ status, amount }] placed on the user
 *   heal / shield / cleanse   for support moves
 *   aim      support only: 'self' | 'mostHurt'
 *   vfx      which projectile or slash the screen draws, and `tint` its colour
 */

import { ELEMENT } from '../rules/types.js';

const { FIRE, WATER, AIR, EARTH, SHADOW, PHYSICAL } = ELEMENT;
const art = (file) => `/images/pets/${file}.webp`;

const PINK = '#f472b6';
const BLUE = '#38bdf8';

export const PETS = {
  fluffy: {
    id: 'fluffy', name: 'Fluffy', role: 'Burner', level: 5,
    art: art('HellHound_Fluffy'), faces: 'right', size: 1.08,
    attackType: FIRE, defenceType: SHADOW,
    hp: 118, atk: 108, def: 88,
    passive: 'hell_flames',
    likes: 'Back, behind a tank',
    moves: {
      front: { name: 'Ember Fangs', type: FIRE, attack: 'melee', shape: 'single', power: 22, inflict: [{ status: 'burn', chance: 0.5 }], vfx: 'bite' },
      mid: { name: 'Fire Lash', type: FIRE, attack: 'melee', shape: 'pierce', power: 24, spill: 0.8, inflict: [{ status: 'burn', chance: 0.5 }], vfx: 'slash' },
      back: { name: 'Cinder Rain', type: FIRE, attack: 'hybrid', shape: 'splash', power: 24, spill: 0.8, inflict: [{ status: 'burn', chance: 0.6 }], vfx: 'rain' },
    },
    special: { name: 'Hellfire Bolt', type: FIRE, attack: 'hybrid', shape: 'splash', power: 74, spill: 0.4, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt' },
  },

  fuzzy: {
    id: 'fuzzy', name: 'Fuzzy', role: 'Hardest hitter', level: 5,
    art: art('HellHound_Fuzzy'), faces: 'right', size: 1.08,
    attackType: PHYSICAL, defenceType: SHADOW,
    hp: 132, atk: 122, def: 92,
    passive: 'bully',
    likes: 'Front, for two bites',
    moves: {
      front: { name: 'Savage Bite', type: PHYSICAL, attack: 'melee', shape: 'single', power: 24, hits: 2, vfx: 'bite' },
      mid: { name: 'Pounce', type: PHYSICAL, attack: 'melee', shape: 'single', power: 32, vfx: 'bite' },
      back: { name: 'Long Leap', type: PHYSICAL, attack: 'hybrid', shape: 'single', power: 18, pick: 'weakest', vfx: 'bite' },
    },
    special: { name: 'Rending Bite', type: PHYSICAL, attack: 'melee', shape: 'single', power: 88, pick: 'healthiest', inflict: [{ status: 'rend' }], vfx: 'bite' },
  },

  lovey: {
    id: 'lovey', name: 'Lovey', role: 'Tank', level: 2,
    art: art('BubbleTrouble_Physical'), faces: 'right', size: 0.92,
    attackType: PHYSICAL, defenceType: WATER,
    hp: 176, atk: 74, def: 126,
    passive: 'lovey_dovey',
    likes: 'Front, next to Dovey',
    moves: {
      front: { name: 'Bubble Bash', type: PHYSICAL, attack: 'melee', shape: 'single', power: 30, selfShield: 12, vfx: 'bump', tint: BLUE },
      mid: { name: 'Bubble Wrap', type: WATER, attack: 'support', shape: 'row', aim: 'self', shield: 22, vfx: 'bubble', tint: BLUE },
      back: { name: 'Bubble Toss', type: PHYSICAL, attack: 'ranged', shape: 'single', power: 20, vfx: 'orb', tint: BLUE },
    },
    special: { name: 'Bubble Shield', type: WATER, attack: 'support', shape: 'splash', aim: 'self', shield: 42, vfx: 'bubble', tint: BLUE },
  },

  dovey: {
    id: 'dovey', name: 'Dovey', role: 'Healer tank', level: 2,
    art: art('BubbleTrouble_Affinity'), faces: 'left', size: 0.92,
    attackType: WATER, defenceType: WATER,
    hp: 158, atk: 78, def: 108,
    passive: 'lovey_dovey',
    likes: 'Back or mid, next to Lovey',
    moves: {
      front: { name: 'Splashdown', type: WATER, attack: 'melee', shape: 'column', power: 14, spill: 0.8, vfx: 'wave', tint: PINK },
      mid: { name: 'Bubble Beam', type: WATER, attack: 'ranged', shape: 'row', power: 24, spill: 0.8, vfx: 'orb', tint: PINK },
      back: { name: 'Sweet Bubbles', type: WATER, attack: 'support', shape: 'single', aim: 'mostHurt', heal: 42, vfx: 'bubble', tint: PINK },
    },
    special: { name: 'Bubble Shield', type: WATER, attack: 'support', shape: 'splash', aim: 'self', shield: 28, heal: 18, cleanse: true, vfx: 'bubble', tint: PINK },
  },

  fish_sticks: {
    id: 'fish_sticks', name: 'Fish Sticks', role: 'Stunner', level: 2,
    art: art('Decrephin'), faces: 'left', size: 1,
    attackType: PHYSICAL, defenceType: WATER,
    hp: 112, atk: 106, def: 80,
    passive: 'last_legs',
    likes: 'Front, biting hard while it lasts',
    moves: {
      front: { name: 'Ragged Bite', type: PHYSICAL, attack: 'melee', shape: 'single', power: 40, vfx: 'bite' },
      mid: { name: 'Tail Sweep', type: PHYSICAL, attack: 'melee', shape: 'column', power: 24, vfx: 'slash' },
      back: { name: 'Sonar Ping', type: PHYSICAL, attack: 'hybrid', shape: 'single', power: 22, inflict: [{ status: 'stun', chance: 0.35 }], vfx: 'ring', tint: '#7dd3fc' },
    },
    special: { name: 'Sonic Boom', type: PHYSICAL, attack: 'hybrid', shape: 'row', power: 38, pick: 'widest', inflict: [{ status: 'stun' }], vfx: 'ring', tint: '#7dd3fc' },
  },

  celery: {
    id: 'celery', name: 'Celery', role: 'Glass cannon', level: 3,
    art: art('Slicer'), faces: 'right', size: 1.1,
    attackType: PHYSICAL, defenceType: WATER,
    hp: 104, atk: 132, def: 72,
    passive: 'open_wounds',
    likes: 'Mid or front, with a tank in the squad',
    moves: {
      front: { name: 'Twin Blades', type: PHYSICAL, attack: 'melee', shape: 'single', power: 22, hits: 2, inflict: [{ status: 'cut', amount: 1 }], vfx: 'slash', tint: '#2dd4bf' },
      mid: { name: 'Cross Cut', type: PHYSICAL, attack: 'melee', shape: 'cross', power: 36, spill: 0.75, inflict: [{ status: 'cut', amount: 1 }], vfx: 'slash', tint: '#2dd4bf' },
      back: { name: 'Flying Edge', type: PHYSICAL, attack: 'ranged', shape: 'single', power: 22, inflict: [{ status: 'cut', amount: 1 }], vfx: 'blade', tint: '#2dd4bf' },
    },
    special: { name: 'Sever', type: PHYSICAL, attack: 'melee', shape: 'pierce', power: 68, spill: 0.6, pick: 'widest', inflict: [{ status: 'cut', amount: 2 }], vfx: 'slash', tint: '#2dd4bf' },
  },

  peanut: {
    id: 'peanut', name: 'Peanut', role: 'Tough stunner', level: 2,
    art: art('Electrephant'), faces: 'left', size: 1.14,
    attackType: AIR, defenceType: AIR,
    hp: 158, atk: 80, def: 108,
    passive: 'first_impression',
    likes: 'Anywhere: front to soak hits, back to chain lightning',
    moves: {
      front: { name: 'Tusk Slam', type: AIR, attack: 'melee', shape: 'single', power: 36, vfx: 'bump', tint: '#fde047' },
      mid: { name: 'Thunder Stomp', type: AIR, attack: 'melee', shape: 'column', power: 16, vfx: 'zap', tint: '#fde047' },
      back: { name: 'Arc Lightning', type: AIR, attack: 'ranged', shape: 'chain', power: 13, spill: 0.8, vfx: 'zap', tint: '#fde047' },
    },
    special: { name: 'Static Charge', type: AIR, attack: 'hybrid', shape: 'chain', power: 44, spill: 0.8, pick: 'widest', gain: [{ status: 'static', amount: 14 }], vfx: 'zap', tint: '#fde047' },
  },

  syrup: {
    id: 'syrup', name: 'Syrup', role: 'Poisoner', level: 1,
    art: art('SwampFennec'), faces: 'left', size: 1,
    attackType: EARTH, defenceType: EARTH,
    hp: 96, atk: 82, def: 82,
    passive: 'toxic_terrain',
    likes: 'Mid or back, staying alive',
    moves: {
      front: { name: 'Thorn Whip', type: EARTH, attack: 'melee', shape: 'row', power: 14, spill: 0.8, inflict: [{ status: 'poison', amount: 1 }], vfx: 'slash', tint: '#84cc16' },
      mid: { name: 'Bog Spit', type: EARTH, attack: 'ranged', shape: 'single', power: 24, inflict: [{ status: 'poison', amount: 2 }], vfx: 'orb', tint: '#84cc16' },
      back: { name: 'Spore Cloud', type: EARTH, attack: 'ranged', shape: 'splash', power: 16, spill: 0.8, inflict: [{ status: 'poison', amount: 1 }], vfx: 'rain', tint: '#84cc16' },
    },
    special: { name: 'Toxic Spray', type: EARTH, attack: 'hybrid', shape: 'all', power: 22, inflict: [{ status: 'poison', amount: 2 }], vfx: 'rain', tint: '#84cc16' },
  },
};

export const PET_IDS = Object.keys(PETS);

/**
 * What "Suggest a squad" places. Deliberately decent and not the answer: it beats
 * the first team, about half of fights with the second and few with the third.
 */
export const SUGGESTED = { 8: 'peanut', 7: 'fuzzy', 9: 'lovey', 6: 'fish_sticks', 1: 'fluffy' };
