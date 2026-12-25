/**
 * @file data/statuses.js
 * @description How each status looks and reads. What it does is in rules/simulate.js.
 * Names follow the Pet Battler. `counted` shows its number; `good` ones are not
 * blocked by immunity or washed off by a cleanse.
 */

import { TUNING as T } from '../rules/tuning.js';

const pct = (n) => `${Math.round(n * 100)}%`;

export const STATUSES = {
  burn:    { label: 'Burn',   icon: '🔥', hex: '#f97316', text: `Takes ${T.BURN_POWER} damage at the end of the round, for ${T.BURN_ROUNDS} rounds. More from a stronger pet.` },
  poison:  { label: 'Poison', icon: '☠',  hex: '#84cc16', counted: true, text: `Takes ${T.POISON_PER_STACK} damage per stack at the end of every round, up to ${T.POISON_MAX} stacks. Does not wear off. More from a stronger pet.` },
  bleed:   { label: 'Bleed',  icon: '🩸', hex: '#ef4444', counted: true, text: `Takes ${T.BLEED_PER_STACK} damage per stack at the end of the round, then loses one stack. More from a stronger pet.` },
  sliced:  { label: 'Sliced', icon: '✂',  hex: '#22d3ee', counted: true, text: `Takes ${pct(T.SLICE_BONUS)} more damage from hits per stack, up to ${T.SLICE_MAX} stacks.` },
  rend:    { label: 'Rend',   icon: '⛨',  hex: '#f43f5e', text: 'Both defences are halved until the end of next round.' },
  counter: { label: 'Stun Counter', icon: '✶', hex: '#c084fc', counted: true, text: `At ${T.STUN_COUNTERS} counters it is stunned.` },
  stun:    { label: 'Stunned', icon: '✸', hex: '#facc15', text: 'Loses its next action, charge included. Cannot be stunned again until the end of the following round.' },
  curse:   { label: 'Cursed', icon: '☽',  hex: '#a855f7', counted: true, text: `Deals ${pct(T.CURSE_DAMAGE)} damage. One stack falls off after each of its actions.` },
  paralyzed: { label: 'Paralyzed', icon: 'ϟ', hex: '#fde047', text: `Has a ${pct(T.PARALYZE_CHANCE)} chance to lose each action. Does not wear off.` },
  disadvantage: { label: 'Disadvantage', icon: '▼', hex: '#fb7185', counted: true, text: `Its next attack deals ${pct(1 - T.DISADVANTAGE)} less damage. Each attack uses up one stack.` },
  damp:    { label: 'Damp',   icon: '💧', hex: '#60a5fa', counted: true, text: `Both defences are ${T.DAMP_DEFENCE} lower per stack. Does not wear off.` },
  stunt:   { label: 'Stunt',  icon: '⊘',  hex: '#fb923c', text: 'Cannot use its special, even at full charge.' },
  fade:    { label: 'Fade',   icon: '≋',  hex: '#d6d3d1', counted: true, good: true, text: `The next hit against it does ${pct(T.FADE_DAMAGE)} damage. Each hit uses up one stack.` },
  zaptap:  { label: 'Zaptap', icon: '⚡', hex: '#fde047', good: true, text: 'Anything that hits this unit is shocked back, until the end of next round.' },
  advantage: { label: 'Advantage', icon: '▲', hex: '#4ade80', counted: true, good: true, text: `Its next attack deals ${pct(T.ADVANTAGE - 1)} more damage. Each attack uses up one stack.` },
  powerful: { label: 'Powerful', icon: '✹', hex: '#f59e0b', counted: true, good: true, text: `Its next attack deals ${pct(T.POWERFUL - 1)} more damage. Each attack uses up one stack.` },
  energized: { label: 'Energized', icon: '⌁', hex: '#22d3ee', counted: true, good: true, text: 'Gains double special charge on its next action. Each action uses up one stack.' },
  punch_drunk: { label: 'Punch Drunk', icon: '🥊', hex: '#f43f5e', counted: true, good: true, text: `Deals and takes ${pct(T.PUNCH_DRUNK)} more damage from hits per stack. Does not wear off.` },
  soul:    { label: 'Soul', icon: '👻', hex: '#e11d48', counted: true, good: true, text: `Deals ${pct(T.SOUL_POWER)} more damage per stack. Does not wear off.` },
  heart:   { label: 'Heart Counter', icon: '♥', hex: '#4ade80', counted: true, good: true, text: `At ${T.HEART_COUNTERS} counters it heals the most hurt ally.` },
};

/** What Sprinkles and Fruit Punch can hand out. Bone Shield is a shield, not a status. */
export const RANDOM_BUFFS = ['fade', 'zaptap', 'advantage', 'energized', 'powerful', 'bone_shield'];
export const RANDOM_DEBUFFS = ['burn', 'rend', 'curse', 'paralyzed', 'disadvantage', 'stunt', 'bleed', 'damp', 'sliced', 'poison', 'stun'];
/** Stacks when it is not simply 1: shock damage for Zaptap, rounds for Stunt. */
export const RANDOM_AMOUNT = { zaptap: 20, stunt: 2 };
