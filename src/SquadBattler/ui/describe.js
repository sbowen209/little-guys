/**
 * @file ui/describe.js
 * @description Turns move data into words, so the text on screen always matches
 * the numbers the simulator uses.
 */

import { canReach, cellsBehind, cellsInFront, SHAPES } from '../rules/grid.js';
import { ELEMENT_META } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { flat } from '../rules/levels.js';
import { RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES } from '../data/statuses.js';
import { sideOf } from './layout.js';

export const ATTACK_LABEL = { melee: 'Melee', ranged: 'Ranged', hybrid: 'Hybrid', support: 'Support', wild: 'Anyone' };
export const ATTACK_TEXT = {
  melee: 'Picks a unit with nobody in front of it',
  ranged: 'Picks a unit with nobody behind it',
  hybrid: 'Picks any unit',
  support: 'Helps its own squad',
  wild: 'Picks anyone in the arena at random, friend or foe',
};
/** Is it a hit? Support and wild specials do no damage, so their type does not matter. */
export const isHit = (move) => move.attack !== 'support' && move.attack !== 'wild';
/** Does this beat's move help whoever it lands on? A wild special helps its own side and harms the other. */
export const isHelp = (beat) => beat.move.attack === 'support' || (beat.move.attack === 'wild' && sideOf(beat.actor) === beat.cellSide);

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

const NOT_STATUSES = { bone_shield: 'Bone Shield' };
/** "Fade, Zaptap or Bone Shield" */
const anyOf = (keys) => {
  const labels = keys.map((key) => NOT_STATUSES[key] ?? STATUSES[key].label);
  return `${labels.slice(0, -1).join(', ')} or ${labels.at(-1)}`;
};

/**
 * Short phrases for everything a special does beyond its power, type and shape. `might` is how
 * many times larger its flat amounts are at the unit's level (levels.js).
 */
export const moveEffects = (move, might = 1) => {
  const out = [];
  const n = (amount) => flat({ might }, amount);
  if (move.buffs) out.push(`An ally gains ${move.buffs} different random buffs: ${anyOf(RANDOM_BUFFS)}`);
  if (move.debuffs) out.push(`An enemy gains ${move.debuffs} different random debuffs: ${anyOf(RANDOM_DEBUFFS)}`);
  if (move.hits > 1) out.push(TIMES[move.hits]);
  if (move.using === 'defence') out.push('Hits with its physical defence instead of its attack');
  if (move.using === 'both') out.push('Adds its physical defence to its attack');
  if (move.versus) out.push(`${percent(move.versus.times - 1)} more damage to tanks`);
  if (move.siphon) out.push('Heals for half the damage and steals special charge');
  if (move.weaken) out.push(`Takes ${n(move.weaken)} Attack off the enemy for the rest of the fight`);
  if (move.refund) out.push(`Regains ${move.refund} charge`);
  if (move.heal) out.push(`Heals ${n(move.heal)}`);
  if (move.shield) out.push(`Shields for ${n(move.shield)}`);
  if (move.cleanse) out.push('Clears debuffs');
  for (const effect of move.inflict ?? []) out.push(inflictText(effect));
  if (move.selfShield) out.push(`Shields itself for ${move.selfShield}`);
  for (const { status, amount } of move.gain ?? []) {
    out.push(status === 'zaptap' ? `Until the end of next round, shocks anything that hits it for ${n(amount)}` : `Gains ${amount} ${STATUSES[status].label}`);
  }
  if (isHit(move) && move.shape !== 'single' && move.spill) out.push(`Others hit take ${percent(move.spill)}`);
  if (move.pick) out.push(PICKS[move.pick]);
  if (move.aim === 'mostHurt') out.push('Waits until someone is hurt');
  return out;
};

export const powerText = (move) => (move.attack === 'wild' ? 'No damage' : move.power ? `${move.power} power` : null);

export const shapeText = (move) => {
  if (move.attack === 'wild') return 'One pet, which can be itself';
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
/** The most pressing status first. */
export const STATUS_ORDER = ['stun', 'stunt', 'curse', 'paralyzed', 'burn', 'poison', 'bleed', 'rend', 'sliced', 'damp', 'disadvantage', 'counter', 'fade', 'zaptap', 'powerful', 'advantage', 'energized', 'soul', 'heart', 'punch_drunk'];

/** A name for a small space: one too long for it goes by its last word. The two hellhounds do not look alike. */
export const briefName = (name) => (name.length > 14 ? name.split(' ').at(-1) : name);

/** 'dud' is only in fights recorded when Birthday Beam still did damage. */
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
