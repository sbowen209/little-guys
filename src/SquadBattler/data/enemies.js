/**
 * @file data/enemies.js
 * @description Seven enemies and the three teams they form. Same shape as pets.js.
 * An enemy can use one move from every column (`moves.any`) or differ by column.
 */

import { ELEMENT } from '../rules/types.js';

const { FIRE, WATER, AIR, EARTH, SPIRIT, PHYSICAL } = ELEMENT;
const swamp = (file) => `/images/enemies/${file}.webp`;

export const ENEMIES = {
  mire_man: {
    id: 'mire_man', name: 'Mire Man', role: 'Wall',
    art: swamp('MireMan'), faces: 'left', size: 1.12,
    attackType: EARTH, defenceType: EARTH,
    hp: 178, atk: 84, def: 108,
    passive: 'mire_regen',
    moves: { any: { name: 'Mud Fist', type: EARTH, attack: 'melee', shape: 'single', power: 30, vfx: 'bump', tint: '#a16207' } },
    special: { name: 'Mudslide', type: EARTH, attack: 'melee', shape: 'row', power: 44, spill: 0.8, pick: 'widest', vfx: 'wave', tint: '#a16207' },
  },
  bog_bug: {
    id: 'bog_bug', name: 'Bog Bug', role: 'Spitter',
    art: swamp('BogBug'), faces: 'left', size: 0.95,
    attackType: AIR, defenceType: AIR,
    hp: 88, atk: 92, def: 70,
    passive: null,
    moves: { any: { name: 'Acid Drip', type: AIR, attack: 'ranged', shape: 'single', power: 25, inflict: [{ status: 'poison', amount: 1 }], vfx: 'orb', tint: '#a3e635' } },
    special: { name: 'Swarm Dive', type: AIR, attack: 'ranged', shape: 'column', power: 34, pick: 'widest', inflict: [{ status: 'poison', amount: 1 }], vfx: 'rain', tint: '#a3e635' },
  },
  mire_mantis: {
    id: 'mire_mantis', name: 'Mire Mantis', role: 'Skewer',
    art: swamp('MireMantis'), faces: 'left', size: 1.05,
    attackType: PHYSICAL, defenceType: EARTH,
    hp: 116, atk: 112, def: 78,
    passive: null,
    moves: { any: { name: 'Scythe Strike', type: PHYSICAL, attack: 'melee', shape: 'pierce', power: 27, spill: 0.8, vfx: 'slash', tint: '#4ade80' } },
    special: { name: 'Reaping Dance', type: PHYSICAL, attack: 'melee', shape: 'column', power: 46, pick: 'widest', inflict: [{ status: 'cut', amount: 1 }], vfx: 'slash', tint: '#4ade80' },
  },
  salamandar: {
    id: 'salamandar', name: 'Salamandar', role: 'Caster',
    art: swamp('Salamandar'), faces: 'left', size: 1.05,
    attackType: SPIRIT, defenceType: WATER,
    hp: 112, atk: 112, def: 72,
    passive: null,
    moves: { any: { name: 'Glow Spit', type: SPIRIT, attack: 'hybrid', shape: 'splash', power: 23, spill: 0.6, vfx: 'orb', tint: '#e879f9' } },
    special: { name: 'Violet Flood', type: SPIRIT, attack: 'hybrid', shape: 'splash', power: 60, spill: 0.6, pick: 'widest', vfx: 'rain', tint: '#e879f9' },
  },
  poacher: {
    id: 'poacher', name: 'Poacher', role: 'Marksman',
    art: swamp('Merc'), faces: 'right', size: 1.05,
    attackType: PHYSICAL, defenceType: PHYSICAL,
    hp: 116, atk: 108, def: 88,
    passive: null,
    moves: { any: { name: 'Thrown Axe', type: PHYSICAL, attack: 'ranged', shape: 'single', power: 34, vfx: 'blade', tint: '#cbd5e1' } },
    special: { name: 'Axe Volley', type: PHYSICAL, attack: 'ranged', shape: 'column', power: 48, pick: 'widest', vfx: 'blade', tint: '#cbd5e1' },
  },
  cerberus: {
    id: 'cerberus', name: 'Cerberus', role: 'Guard dog',
    art: '/images/pets/Cerberus.webp', faces: 'right', size: 1.05,
    attackType: PHYSICAL, defenceType: EARTH,
    hp: 150, atk: 112, def: 84,
    passive: null,
    moves: { any: { name: 'Twin Bite', type: PHYSICAL, attack: 'melee', shape: 'single', power: 18, hits: 2, vfx: 'bite' } },
    special: { name: 'Twin Fangs', type: PHYSICAL, attack: 'melee', shape: 'single', power: 38, hits: 2, vfx: 'bite' },
  },
  brute: {
    id: 'brute', name: 'Brute', role: 'Warlord', boss: true,
    art: swamp('Brute'), faces: 'right', size: 1.2,
    attackType: FIRE, defenceType: FIRE,
    hp: 300, atk: 116, def: 104,
    passive: 'warlord',
    moves: { any: { name: 'Burning Cleave', type: FIRE, attack: 'melee', shape: 'column', power: 26, spill: 0.8, vfx: 'slash', tint: '#f97316' } },
    special: { name: 'Warlord\'s Torch', type: FIRE, attack: 'hybrid', shape: 'splash', power: 62, spill: 0.6, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt', tint: '#f97316' },
  },
};

/** Difficulty runs 1 to 3. `cells` maps a cell number to an enemy; `level` raises the whole team. */
export const TEAMS = [
  {
    id: 'sunken_row', name: 'The Sunken Row', difficulty: 1, level: 3, label: 'Warm-up',
    cells: { 7: 'mire_mantis', 8: 'mire_man', 5: 'salamandar', 2: 'bog_bug' },
    lesson: 'Salamandar sits in the middle of a full row, where plain melee and ranged attacks cannot pick it.',
    tip: 'Bring hybrid attacks and shapes: Row, Pierce, Splash or Chain.',
  },
  {
    id: 'firing_line', name: 'The Firing Line', difficulty: 2, level: 4, label: 'Tricky',
    cells: { 1: 'poacher', 3: 'poacher', 4: 'bog_bug', 6: 'bog_bug', 8: 'mire_man' },
    lesson: 'Four ranged attackers. They hit whoever stands last in each row, so a soft backline dies first.',
    tip: 'Try something tough at the back of each row, and soft pets in front of it.',
  },
  {
    id: 'warlords_camp', name: 'The Warlord\'s Camp', difficulty: 3, level: 4, label: 'Hard',
    cells: { 5: 'brute', 8: 'cerberus', 2: 'poacher', 4: 'mire_mantis', 6: 'salamandar' },
    lesson: 'Brute takes far less damage while a bodyguard stands in an adjacent cell, and gets angrier below half health.',
    tip: 'All four guards stand next to Brute. A splash on the middle hits everyone; otherwise break the guard first.',
  },
];

/** A team in the form simulate() takes. */
export const teamSlots = (team) =>
  Object.entries(team.cells).map(([cell, id]) => ({ id, cell: Number(cell), level: team.level }));
