/**
 * @file data/statuses.js
 * @description How each status looks and reads. What it does is in rules/simulate.js.
 */

import { TUNING } from '../rules/tuning.js';

const pct = (n) => `${Math.round(n * 100)}%`;

export const STATUSES = {
  burn:   { label: 'Burn',   icon: '🔥', hex: '#f97316', text: 'Takes damage at the end of the round, for 2 rounds.' },
  poison: { label: 'Poison', icon: '☠',  hex: '#84cc16', text: `Takes ${TUNING.POISON_PER_STACK} damage per stack at the end of every round. Does not wear off.` },
  cut:    { label: 'Cut',    icon: '✂',  hex: '#fb7185', text: `Takes ${pct(TUNING.CUT_BONUS)} more damage from hits per stack, up to ${TUNING.CUT_MAX} stacks.` },
  rend:   { label: 'Rend',   icon: '⛨',  hex: '#f43f5e', text: 'Defence is halved until the end of next round.' },
  stun:   { label: 'Stun',   icon: '✸',  hex: '#facc15', text: 'Loses its next action. Cannot be stunned again until the end of the following round.' },
  static: { label: 'Static', icon: '⚡', hex: '#22d3ee', text: 'Anything that hits this unit is shocked back, until the end of next round.' },
};
