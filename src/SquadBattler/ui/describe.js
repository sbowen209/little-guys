/**
 * @file ui/describe.js
 * @description Turns move data into words, so the text on screen always matches
 * the numbers the simulator uses.
 */

import { canReach, cellsBehind, cellsInFront, SHAPES } from '../rules/grid.js';
import { ELEMENT_META } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { STATUSES } from '../data/statuses.js';

export const ATTACK_LABEL = { melee: 'Melee', ranged: 'Ranged', hybrid: 'Hybrid', support: 'Support' };
export const ATTACK_TEXT = {
  melee: 'Picks a unit with nobody in front of it',
  ranged: 'Picks a unit with nobody behind it',
  hybrid: 'Picks any unit',
  support: 'Helps its own squad',
};

const TIMES = { 2: 'Hits twice', 3: 'Hits three times' };
const PICKS = {
  weakest: 'Aims for the lowest health',
  healthiest: 'Aims for the highest health',
  widest: 'Aims where it covers the most units',
};
export const percent = (n) => `${Math.round(n * 100)}%`;

const ACE_STATS = { hp: 'Health', atk: 'Attack' };
/** For example "Ace: 15% more Health, 15% more Attack". */
export const ACE_TEXT = `Ace: ${Object.entries(TUNING.ACE).map(([key, times]) => `${percent(times - 1)} more ${ACE_STATS[key]}`).join(', ')}`;

const VERBS = { burn: 'burn', stun: 'stun', curse: 'curse' };

const inflictText = ({ status, amount = 1, chance = 1 }) => {
  const { label } = STATUSES[status];
  if (status === 'rend') return 'Halves both defences until the end of next round';
  if (!VERBS[status]) return `+${amount} ${label}${amount > 1 && status === 'counter' ? 's' : ''}`;
  const verb = VERBS[status];
  return chance < 1 ? `${percent(chance)} chance to ${verb}` : `${verb[0].toUpperCase()}${verb.slice(1)}s`;
};

/** Short phrases for everything a special does beyond its power, type and shape. */
export const moveEffects = (move) => {
  const out = [];
  if (move.hits > 1) out.push(TIMES[move.hits]);
  if (move.using === 'defence') out.push('Hits with its physical defence instead of its attack');
  if (move.using === 'both') out.push('Adds its physical defence to its attack');
  if (move.versus) out.push(`${percent(move.versus.times - 1)} more damage to tanks`);
  if (move.siphon) out.push('Heals for half the damage and steals special charge');
  if (move.gamble) out.push(`Power is a surprise: ${move.gamble.slice(0, -1).join(', ')} or ${move.gamble.at(-1)}`);
  if (move.randomStatus) out.push('Adds one random debuff');
  if (move.weaken) out.push(`Takes ${move.weaken} Attack off the enemy for the rest of the fight`);
  if (move.refund) out.push(`Regains ${move.refund} charge`);
  if (move.heal) out.push(`Heals ${move.heal}`);
  if (move.shield) out.push(`Shields for ${move.shield}`);
  if (move.cleanse) out.push('Clears debuffs');
  for (const effect of move.inflict ?? []) out.push(inflictText(effect));
  if (move.selfShield) out.push(`Shields itself for ${move.selfShield}`);
  for (const { status, amount } of move.gain ?? []) {
    out.push(status === 'zaptap' ? `Until the end of next round, shocks anything that hits it for ${amount}` : `Gains ${amount} ${STATUSES[status].label}`);
  }
  if (move.attack !== 'support' && move.shape !== 'single' && move.spill) out.push(`Others hit take ${percent(move.spill)}`);
  if (move.pick) out.push(PICKS[move.pick]);
  if (move.aim === 'mostHurt') out.push('Waits until someone is hurt');
  return out;
};

export const powerText = (move) => (move.gamble ? `${move.gamble[0]} to ${move.gamble.at(-1)} power` : move.power ? `${move.power} power` : null);

export const shapeText = (move) => {
  if (move.shape === 'single' && move.attack !== 'support') return 'Single target';
  if (move.attack !== 'support') return `${SHAPES[move.shape].label}: ${SHAPES[move.shape].text}`;
  if (move.aim === 'mostHurt') return move.shape === 'single' ? 'The most hurt ally' : 'The most hurt ally and those next to it';
  return { row: 'Itself and allies in the same row', column: 'Itself and allies in the same column', splash: 'Itself and allies in adjacent cells' }[move.shape];
};

export const typeMeta = (type) => ELEMENT_META[type];
/** The colour a move is drawn in: its own tint, or its type's. */
export const moveColour = (move) => move.tint ?? typeMeta(move.type).hex;

/**
 * Can enemy melee and ranged attacks pick the unit in this cell? `named` maps
 * cells to names, so the answer can say who is doing the covering.
 */
export const exposure = (cell, named) => {
  const occupied = new Set(Object.keys(named).map(Number));
  const nearest = (cells) => cells.filter((c) => occupied.has(c)).map((c) => named[c]);
  return {
    melee: canReach('melee', cell, occupied),
    ranged: canReach('ranged', cell, occupied),
    front: nearest(cellsInFront(cell)),
    behind: nearest(cellsBehind(cell)),
  };
};

/** Things that happen to a unit without leaving a status on it. */
export const EVENT_WORDS = { dud: 'No damage', shocked: 'Shocked', cleansed: 'Cleansed', immune: 'Immune', charged: 'Full charge' };

export const effectWord = (effect) => (effect > 1 ? 'Super effective' : effect < 1 ? 'Resisted' : null);

/** What Stagnation does right now, as [what, how much]. In `brief` for the bars. */
export const stagnationEffects = ({ fade, hits, drain }, brief) => [
  [brief ? 'Healing, shields' : 'Healing and shields', `−${percent(fade)}`],
  ['Hits', `+${percent(hits - 1)}`],
  brief ? ['Health', `−${percent(drain)}`] : ['Everyone loses', `${percent(drain)} health a round`],
];

/** The games of a league match, and your squads in them. */
export const gameTitle = (index) => ['Game 1', 'Game 2', 'Tiebreaker'][index];
export const squadTitle = (index) => `Squad ${index + 1}`;

/** How a fight went, in one line. */
export const recapLine = ({ stats, rounds, won }, foe) => {
  const left = stats.filter((s) => s.side === (won ? 0 : 1));
  return `${left.filter((s) => s.alive).length} of ${left.length} ${won ? 'pets' : 'enemies'} left standing after ${rounds} turns against ${foe}.`;
};
