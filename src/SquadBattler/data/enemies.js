/**
 * @file data/enemies.js
 * @description Wild pets from the Pet Battler and the five teams they form. They
 * use the same card as Virgil's pets; see pets.js for the fields. Stats are in stats.js. Art
 * comes from src/Pets, and specials and passives keep their Pet Battler names.
 *
 * A variant is a rare version of a wild pet, named by `variantOf`. Its card is in newCards.js,
 * and only a lord's team has one.
 */

import { ROLE } from '../../Pets/data/constants.js';
import { SPECIES } from '../../Pets/data/species.js';
import { unitFromCard } from './cards.js';
import { NEW_CARDS } from './newCards.js';

const KITS = {
  /* ── The Hidden Hex ─────────────────────────────────────────────── */
  scruffy: {
    about: 'Physical tank that is immune to every debuff and takes less damage when badly hurt. Its special adds its defence to its damage.',
    reach: 'melee', passives: ['thick_fur', 'scruffy_resolve'], size: 1, look: { vfx: 'bump', tint: '#d6d3d1' },
    special: { name: 'Shed', attack: 'melee', shape: 'single', power: 40, using: 'both' },
  },
  necrodoodle: {
    about: 'Frail ranged debuffer that curses enemies, halving the damage of their next action. Its special curses a group.',
    reach: 'ranged', passives: ['hex_claws', 'vengeful_curse'], size: 1, look: { vfx: 'orb', tint: '#a855f7' },
    special: { name: 'Doom Curse', attack: 'hybrid', shape: 'splash', power: 56, spill: 0.6, pick: 'widest', inflict: [{ status: 'curse', amount: 1 }], vfx: 'rain' },
  },
  mosstiff: {
    about: 'Ranged healer that heals more often than other healers, and once more when it is knocked out. Its special heals the most hurt ally and anyone next to them.',
    reach: 'ranged', passives: ['photosynthesis', 'last_bloom'], size: 1, look: { vfx: 'orb', tint: '#4ade80' },
    special: { name: 'Verdant Bloom', attack: 'support', shape: 'splash', aim: 'mostHurt', heal: 54, vfx: 'bubble' },
  },
  bone_boar: {
    about: 'Melee attacker that starts with a shield and adds to it with every attack. Its special hits the target and the enemy behind it, and deals extra damage to tanks.',
    reach: 'melee', passives: ['ossuary_guard', 'bone_harvest'], size: 1.05, look: { vfx: 'bump', tint: '#e7e5e4' },
    special: { name: 'Bone Gore', attack: 'melee', shape: 'pierce', power: 66, spill: 0.6, versus: { roles: [ROLE.TANK, ROLE.AFF_TANK], times: 1.4 }, vfx: 'slash' },
  },

  /* ── The Storm Line ─────────────────────────────────────────────── */
  dragon_turtle: {
    about: 'Physical tank that takes less damage from Attackers and lowers the defences of anyone who hits it. Its special hits and burns a row, using its defence for damage.',
    reach: 'melee', passives: ['impenetrable', 'wear_down'], size: 1.1, look: { vfx: 'bump', tint: '#a78bfa' },
    special: { name: 'Shell Slam', attack: 'melee', shape: 'row', power: 44, spill: 0.8, using: 'defence', inflict: [{ status: 'burn' }], vfx: 'wave' },
  },
  watthog: {
    about: 'Ranged air attacker whose attacks jump to a second enemy nearby. Its special jumps through up to three.',
    reach: 'ranged', passives: ['chain_lightning', 'supercharge'], size: 1, look: { vfx: 'zap', tint: '#7dd3fc' },
    special: { name: 'Chain Shock', attack: 'ranged', shape: 'chain', power: 70, spill: 0.8, pick: 'widest' },
  },
  emboar: {
    about: 'Ranged fire attacker that burns every enemy that hits it. Its special burns a group, and it burns the enemy frontline when knocked out.',
    reach: 'ranged', passives: ['flame_aura', 'afterburn'], size: 1, look: { vfx: 'orb' },
    special: { name: 'Heat Up', attack: 'ranged', shape: 'splash', power: 62, spill: 0.7, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'rain' },
  },
  felightning: {
    about: 'Ranged support that speeds up its allies\' specials. When knocked out, it fills one ally\'s charge completely.',
    reach: 'ranged', passives: ['live_wire', 'parting_charge'], size: 0.95, look: { vfx: 'zap', tint: '#a5f3fc' },
    special: { name: 'Static Shock', attack: 'ranged', shape: 'single', power: 80, inflict: [{ status: 'counter', amount: 2 }] },
  },
  quillbacabra: {
    about: 'Ranged physical tank that damages anyone who hits it, and hurts whoever knocks it out most. Its special shields itself and allies in its column.',
    reach: 'ranged', passives: ['bristleback', 'parting_quills'], size: 1, look: { vfx: 'blade', tint: '#e7e5e4' },
    special: { name: 'Quill Guard', attack: 'support', shape: 'column', aim: 'self', shield: 36, gain: [{ status: 'zaptap', amount: 20 }], vfx: 'bubble' },
  },

  /* ── The Pack ───────────────────────────────────────────────────── */
  cerberus: {
    about: 'High-health melee attacker that takes much less damage while an ally stands next to it. It hits two enemies at once and deals more damage below half health.',
    reach: 'melee', passives: ['pack_leader', 'twin_bite'], size: 1.2, boss: true, look: { vfx: 'bite' },
    special: { name: 'Twin Fangs', attack: 'melee', shape: 'column', power: 70, spill: 0.8, pick: 'widest' },
  },
  famine_wolf: {
    about: 'Melee attacker that always targets the weakest enemy in reach and sometimes hits much harder. It gains Attack with every knockout.',
    reach: 'melee', passives: ['famine_feast', 'crunch'], size: 1, look: { vfx: 'bite' },
    special: { name: 'Ravenous Bite', attack: 'melee', shape: 'pierce', pick: 'weakest', power: 74, spill: 0.6, refund: 50 },
  },
  bellybummer: {
    about: 'Ranged support that blocks one random enemy\'s special at the start, and weakens the attacks of the enemy in front of it. Its special heals itself and steals the target\'s charge.',
    reach: 'ranged', passives: ['stage_fright', 'spooked'], size: 1, look: { vfx: 'orb', tint: '#8b5cf6' },
    special: { name: 'Lifesteal', attack: 'ranged', shape: 'single', power: 56, siphon: true, vfx: 'bolt' },
  },
  punchadillo: {
    about: 'Melee stunner whose stuns spread Stun Counters to enemies next to the target and halve the next hits against it. Its special hits the whole squad.',
    reach: 'melee', passives: ['concussive_blast', 'rolling_guard'], size: 1, look: { vfx: 'bump', tint: '#fbbf24' },
    special: { name: 'Haymaker', attack: 'melee', shape: 'all', power: 62, spill: 0.2 },
  },
  milk_truck: {
    about: 'Very high-health affinity tank that heals itself every round and charges faster when hit. Its special heals and cleanses itself and adjacent allies.',
    reach: 'ranged', passives: ['second_stomach', 'milk_shake'], size: 1.1, look: { vfx: 'orb', tint: '#f5d0fe' },
    special: { name: 'Milk', attack: 'support', shape: 'splash', aim: 'self', heal: 54, cleanse: true, vfx: 'bubble' },
  },

  /* ── The Stampede ───────────────────────────────────────────────── */
  wild_cat: {
    about: 'Melee attacker that deals more damage to enemies close to their special, and more for each enemy already knocked out. Its special halves defences and causes bleeding.',
    reach: 'melee', passives: ['ambush_instinct', 'scent_of_blood'], size: 1, look: { vfx: 'slash', tint: '#fb923c' },
    special: { name: 'Rip and Tear', attack: 'melee', shape: 'single', power: 72, inflict: [{ status: 'rend' }, { status: 'bleed', amount: 1 }] },
  },
  balto: {
    about: 'Melee attacker whose first attack does far more damage than the rest. Its special hits a whole row.',
    reach: 'melee', passives: ['first_light', 'fresh_legs'], size: 1.05, look: { vfx: 'bump', tint: '#fcd34d' },
    special: { name: 'Sled Charge', attack: 'melee', shape: 'row', power: 66, spill: 0.8, pick: 'widest', vfx: 'wave' },
  },
  gnollbacabra: {
    about: 'Melee attacker whose hits can halve an enemy\'s next action. Its special lowers the target\'s Attack for the rest of the fight.',
    reach: 'melee', passives: ['crippling_bite', 'bonecrusher'], size: 1, look: { vfx: 'bite', tint: '#d6a46a' },
    special: { name: 'Sunder', attack: 'melee', shape: 'single', power: 74, weaken: 30, vfx: 'slash' },
  },
  mega_chicken: {
    about: 'Melee attacker that causes bleeding, with a special that bleeds a whole column. It halves the defences of whoever knocks it out.',
    reach: 'melee', passives: ['raking_spurs', 'death_throes'], size: 1, look: { vfx: 'slash', tint: '#f87171' },
    special: { name: 'Talon Flurry', attack: 'melee', shape: 'column', power: 52, spill: 0.7, pick: 'widest', inflict: [{ status: 'bleed', amount: 2 }] },
  },

  /* ── The Howling ────────────────────────────────────────────────── */
  thunder_lion: {
    about: 'Melee stunner that builds up stuns quickly and can shock enemies that hit it. Its special hits the whole enemy squad.',
    reach: 'melee', passives: ['electrofang', 'electrocyclone'], size: 1.1, look: { vfx: 'zap', tint: '#7dd3fc' },
    special: { name: 'Thunderstorm', attack: 'hybrid', shape: 'all', power: 34, gain: [{ status: 'zaptap', amount: 20 }] },
  },
  hellhound_affinity: {
    about: 'A weaker version of Fluffy: a ranged fire attacker that burns enemies. Its special hits and burns a group.',
    name: 'Affinity Hellhound', reach: 'ranged', passives: ['wild_hellfire', 'wild_hell_flames'], size: 1.05, look: { vfx: 'orb' },
    special: { name: 'Hellfire Bolt', attack: 'hybrid', shape: 'splash', power: 52, spill: 0.4, pick: 'widest', inflict: [{ status: 'burn' }], vfx: 'bolt' },
  },
  hellhound_physical: {
    about: 'A weaker version of Fuzzy: a melee attacker with bonus damage against very healthy or badly hurt enemies. Its special halves the target\'s defences.',
    name: 'Physical Hellhound', reach: 'melee', passives: ['wild_intimidating', 'wild_relentless'], size: 1.05, look: { vfx: 'bite' },
    special: { name: 'Rending Bite', attack: 'melee', shape: 'single', power: 90, pick: 'healthiest', inflict: [{ status: 'rend' }] },
  },
  terror_terrier: {
    about: 'Melee stunner that often halves the next hit against it. Enemies it stuns also take damage and lose special charge.',
    reach: 'melee', passives: ['ghostly_blur', 'capitalize'], size: 0.95, look: { vfx: 'bite', tint: '#c4b5fd' },
    special: { name: 'Terrorize', attack: 'melee', shape: 'splash', power: 46, spill: 0.6, pick: 'widest', inflict: [{ status: 'counter', amount: 2, targetOnly: true }], gain: [{ status: 'fade', amount: 2 }], vfx: 'ring' },
  },

  /* ── Variants ───────────────────────────────────────────────────── */
  hellberus: {
    variantOf: 'cerberus',
    about: 'Everything Cerberus can do, with slightly better stats. Every time anyone in the arena is knocked out, it deals more damage for the rest of the fight.',
    reach: 'melee', passives: ['soul_toll', 'pack_leader', 'twin_bite'], size: 1.25, boss: true, look: { vfx: 'bite', tint: '#f87171' },
    special: { name: 'Hellfangs', attack: 'melee', shape: 'column', power: 70, spill: 0.8, pick: 'widest' },
  },
};

export const ENEMIES = Object.fromEntries(Object.entries(KITS).map(([id, kit]) => [id, unitFromCard(SPECIES[id] ?? NEW_CARDS[id], kit)]));
export const VARIANT_IDS = Object.keys(ENEMIES).filter((id) => ENEMIES[id].variantOf);

/** Difficulty runs 1 to 5. `cells` maps a cell number to a wild pet; `level` is for the whole team, but for those it has `raised`. */
export const TEAMS = [
  {
    id: 'hidden_hex', name: 'The Hidden Hex', difficulty: 1, level: 3, raised: { necrodoodle: 4, bone_boar: 4 }, label: 'Warm-up',
    cells: { 7: 'bone_boar', 8: 'scruffy', 5: 'necrodoodle', 2: 'mosstiff' },
    lesson: 'Necrodoodle sits in the middle of a full row, where melee and ranged attacks cannot pick it.',
    tip: 'Break the row from either end, or bring specials whose shape reaches the middle.',
  },
  {
    id: 'stampede', name: 'The Stampede', difficulty: 2, level: 4, raised: { balto: 5 }, label: 'Steady',
    cells: { 7: 'wild_cat', 8: 'balto', 9: 'mega_chicken', 5: 'gnollbacabra' },
    lesson: 'Four melee attackers, all physical. They hit whoever stands first in each row, and hardest in the first round.',
    tip: 'High physical defence in front stops most of it. Anyone standing behind a tank is safe until it falls.',
  },
  {
    id: 'storm_line', name: 'The Storm Line', difficulty: 3, level: 1, raised: { watthog: 2, emboar: 2, dragon_turtle: 2, felightning: 2 }, label: 'Tricky',
    cells: { 1: 'watthog', 3: 'emboar', 4: 'felightning', 6: 'quillbacabra', 8: 'dragon_turtle' },
    lesson: 'Four ranged attackers, three of them affinity. They hit whoever stands last in each row, so a soft backline goes down first.',
    tip: 'Put something tough at the back of each row. High affinity defence is worth most here.',
  },
  {
    id: 'the_howling', name: 'The Howling', difficulty: 4, level: 4, raised: { thunder_lion: 5, hellhound_affinity: 5, hellhound_physical: 5 }, label: 'Tough',
    cells: { 8: 'thunder_lion', 7: 'hellhound_physical', 4: 'terror_terrier', 2: 'hellhound_affinity' },
    lesson: 'Splashes, fire and stuns that hit everyone standing close together.',
    tip: 'Spread out. Leave gaps between your pets so a splash catches fewer of them.',
  },
  {
    id: 'the_pack', name: 'The Pack', difficulty: 5, level: 4, label: 'Hard',
    cells: { 5: 'cerberus', 8: 'famine_wolf', 2: 'bellybummer', 4: 'punchadillo', 6: 'milk_truck' },
    lesson: 'Cerberus takes far less damage while a packmate stands in an adjacent cell, and hits harder below half health.',
    tip: 'All four packmates stand next to Cerberus. A splash on the middle hits everyone; otherwise break the pack first.',
  },
];

/** A pet's level in a team: its own when the team has `raised` it, or else the team's. */
export const levelIn = ({ level, raised }, id) => raised?.[id] ?? level;

/** A team, or one of your own squads, in the form simulate() takes. Only league teams have an `ace`. */
export const teamSlots = (team) =>
  Object.entries(team.cells).map(([cell, id]) => ({ id, cell: Number(cell), level: levelIn(team, id), ace: id === team.ace }));
