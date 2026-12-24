/**
 * @file data/enemies.js
 * @description Wild pets from the Pet Battler and the three teams they form. They
 * use the same card as Virgil's pets; see pets.js for the fields. Stats and art come
 * from src/Pets, and specials and passives keep their Pet Battler names.
 */

import { ROLE } from '../../Pets/data/constants.js';
import { SPECIES } from '../../Pets/data/species.js';
import { unitFromCard } from './cards.js';

const KITS = {
  /* ── The Hidden Hex ─────────────────────────────────────────────── */
  scruffy: {
    reach: 'melee', passives: ['thick_fur'], size: 1, look: { vfx: 'bump', tint: '#d6d3d1' },
    special: { name: 'Shed', attack: 'melee', shape: 'single', power: 40, using: 'both' },
  },
  necrodoodle: {
    reach: 'ranged', passives: ['hex_claws', 'vengeful_curse'], size: 1, look: { vfx: 'orb', tint: '#a855f7' },
    special: { name: 'Doom Curse', attack: 'hybrid', shape: 'splash', power: 68, spill: 0.6, pick: 'widest', inflict: [{ status: 'curse', amount: 1 }], vfx: 'rain' },
  },
  mosstiff: {
    reach: 'ranged', passives: ['photosynthesis'], size: 1, look: { vfx: 'orb', tint: '#4ade80' },
    special: { name: 'Verdant Bloom', attack: 'support', shape: 'splash', aim: 'mostHurt', heal: 40, vfx: 'bubble' },
  },
  bone_boar: {
    reach: 'melee', passives: ['ossuary_guard'], size: 1.05, look: { vfx: 'bump', tint: '#e7e5e4' },
    special: { name: 'Bone Gore', attack: 'melee', shape: 'pierce', power: 66, spill: 0.6, versus: { roles: [ROLE.TANK, ROLE.AFF_TANK], times: 1.4 }, vfx: 'slash' },
  },

  /* ── The Storm Line ─────────────────────────────────────────────── */
  dragon_turtle: {
    reach: 'melee', passives: ['impenetrable'], size: 1.1, look: { vfx: 'bump', tint: '#a78bfa' },
    special: { name: 'Shell Slam', attack: 'melee', shape: 'row', power: 44, spill: 0.8, using: 'defence', inflict: [{ status: 'burn' }], vfx: 'wave' },
  },
  watthog: {
    reach: 'ranged', passives: ['chain_lightning', 'supercharge'], size: 1, look: { vfx: 'zap', tint: '#7dd3fc' },
    special: { name: 'Chain Shock', attack: 'ranged', shape: 'chain', power: 58, spill: 0.8, pick: 'widest' },
  },
  emboar: {
    reach: 'ranged', passives: ['flame_aura', 'afterburn'], size: 1, look: { vfx: 'orb' },
    special: { name: 'Heat Up', attack: 'ranged', shape: 'splash', power: 52, spill: 0.7, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'rain' },
  },
  felightning: {
    reach: 'ranged', passives: ['parting_charge'], size: 0.95, look: { vfx: 'zap', tint: '#a5f3fc' },
    special: { name: 'Static Shock', attack: 'ranged', shape: 'single', power: 80, inflict: [{ status: 'counter', amount: 2 }] },
  },
  quillbacabra: {
    reach: 'ranged', passives: ['bristleback'], size: 1, look: { vfx: 'blade', tint: '#e7e5e4' },
    special: { name: 'Quill Guard', attack: 'support', shape: 'column', aim: 'self', shield: 30, gain: [{ status: 'zaptap', amount: 14 }], vfx: 'bubble' },
  },

  /* ── The Pack ───────────────────────────────────────────────────── */
  cerberus: {
    reach: 'melee', passives: ['pack_leader', 'twin_bite'], size: 1.2, boss: 1.8, look: { vfx: 'bite' },
    special: { name: 'Twin Fangs', attack: 'melee', shape: 'column', power: 70, spill: 0.8, pick: 'widest' },
  },
  famine_wolf: {
    reach: 'melee', passives: ['famine_feast'], size: 1, look: { vfx: 'bite' },
    special: { name: 'Ravenous Bite', attack: 'melee', shape: 'pierce', power: 74, spill: 0.6, refund: 50 },
  },
  bellybummer: {
    reach: 'ranged', passives: ['stage_fright'], size: 1, look: { vfx: 'orb', tint: '#8b5cf6' },
    special: { name: 'Lifesteal', attack: 'ranged', shape: 'single', power: 76, siphon: true, vfx: 'bolt' },
  },
  punchadillo: {
    reach: 'melee', passives: ['concussive_blast'], size: 1, look: { vfx: 'bump', tint: '#fbbf24' },
    special: { name: 'Haymaker', attack: 'melee', shape: 'all', power: 62, spill: 0.2 },
  },
  milk_truck: {
    reach: 'ranged', passives: ['second_stomach'], size: 1.1, look: { vfx: 'orb', tint: '#f5d0fe' },
    special: { name: 'Milk', attack: 'support', shape: 'splash', aim: 'self', heal: 34, cleanse: true, vfx: 'bubble' },
  },
};

export const ENEMIES = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(SPECIES[id], kit)]));

/** Difficulty runs 1 to 3. `cells` maps a cell number to a wild pet; `level` raises the whole team. */
export const TEAMS = [
  {
    id: 'hidden_hex', name: 'The Hidden Hex', difficulty: 1, level: 3, label: 'Warm-up',
    cells: { 7: 'bone_boar', 8: 'scruffy', 5: 'necrodoodle', 2: 'mosstiff' },
    lesson: 'Necrodoodle sits in the middle of a full row, where melee and ranged attacks cannot pick it.',
    tip: 'Break the row from either end, or bring specials whose shape reaches the middle.',
  },
  {
    id: 'storm_line', name: 'The Storm Line', difficulty: 2, level: 3, label: 'Tricky',
    cells: { 1: 'watthog', 3: 'emboar', 4: 'felightning', 6: 'quillbacabra', 8: 'dragon_turtle' },
    lesson: 'Four ranged attackers, three of them affinity. They hit whoever stands last in each row, so a soft backline goes down first.',
    tip: 'Put something tough at the back of each row. High affinity defence is worth most here.',
  },
  {
    id: 'the_pack', name: 'The Pack', difficulty: 3, level: 3, label: 'Hard',
    cells: { 5: 'cerberus', 8: 'famine_wolf', 2: 'bellybummer', 4: 'punchadillo', 6: 'milk_truck' },
    lesson: 'Cerberus takes far less damage while a packmate stands in an adjacent cell, and hits harder below half health.',
    tip: 'All four packmates stand next to Cerberus. A splash on the middle hits everyone; otherwise break the pack first.',
  },
];

/** A team in the form simulate() takes. */
export const teamSlots = (team) =>
  Object.entries(team.cells).map(([cell, id]) => ({ id, cell: Number(cell), level: team.level }));
