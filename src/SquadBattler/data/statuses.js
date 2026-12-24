/**
 * @file data/statuses.js
 * @description How each status looks and reads. What it does is in rules/simulate.js.
 * Names follow the Pet Battler. `counted` shows its number; `good` ones are not
 * blocked by immunity or washed off by a cleanse.
 */

import { TUNING as T } from '../rules/tuning.js';

const pct = (n) => `${Math.round(n * 100)}%`;

export const STATUSES = {
  burn:    { label: 'Burn',   icon: '🔥', hex: '#f97316', text: `Takes ${T.BURN_POWER} damage at the end of the round, for ${T.BURN_ROUNDS} rounds.` },
  poison:  { label: 'Poison', icon: '☠',  hex: '#84cc16', counted: true, text: `Takes ${T.POISON_PER_STACK} damage per stack at the end of every round. Does not wear off.` },
  sliced:  { label: 'Sliced', icon: '✂',  hex: '#22d3ee', counted: true, text: `Takes ${pct(T.SLICE_BONUS)} more damage from hits per stack, up to ${T.SLICE_MAX} stacks.` },
  rend:    { label: 'Rend',   icon: '⛨',  hex: '#f43f5e', text: 'Both defences are halved until the end of next round.' },
  counter: { label: 'Stun Counter', icon: '✶', hex: '#c084fc', counted: true, text: `At ${T.STUN_COUNTERS} counters it is stunned.` },
  stun:    { label: 'Stunned', icon: '✸', hex: '#facc15', text: 'Loses its next action, charge included. Cannot be stunned again until the end of the following round.' },
  curse:   { label: 'Cursed', icon: '☽',  hex: '#a855f7', counted: true, text: `Deals ${pct(T.CURSE_DAMAGE)} damage. One stack falls off after each of its actions.` },
  stunt:   { label: 'Stunt',  icon: '⊘',  hex: '#fb923c', text: 'Cannot use its special, even at full charge.' },
  zaptap:  { label: 'Zaptap', icon: '⚡', hex: '#fde047', good: true, text: 'Anything that hits this unit is shocked back, until the end of next round.' },
  heart:   { label: 'Heart Counter', icon: '♥', hex: '#4ade80', counted: true, good: true, text: `At ${T.HEART_COUNTERS} counters it heals the most hurt ally.` },
};
