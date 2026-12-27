/**
 * @file ui/describe.js
 * @description Turns move data into words, so the text on screen always matches
 * the numbers the simulator uses.
 */

import { canReach, cellsBehind, cellsInFront, SHAPES } from '../rules/grid.js';
import { ELEMENT_META } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { flat } from '../rules/levels.js';
import { chargeEdge } from '../data/roles.js';
import { RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES } from '../data/statuses.js';
import { sideOf } from './layout.js';

export const ATTACK_LABEL = { melee: 'Melee', ranged: 'Ranged', hybrid: 'Hybrid', support: 'Support', curse: 'Curse', wild: 'Anyone', storm: 'Storm' };
export const ATTACK_TEXT = {
  melee: 'Picks a unit with nobody in front of it',
  ranged: 'Picks a unit with nobody behind it',
  hybrid: 'Picks any unit',
  support: 'Helps its own squad',
  curse: 'Picks the enemy with the most Attack, wherever it stands',
  wild: 'Picks anyone in the arena at random, friend or foe',
  storm: 'Hangs over the enemy squad and strikes from above',
};
/** Who a move can pick, in words. */
export const pickText = (move) => (move.gap ? 'Lands on a free cell of the enemy grid' : move.lane ? 'Goes for enemies straight ahead of it, wherever they stand' : ATTACK_TEXT[move.attack]);
/** Is it a hit? The other specials do no damage, so their type does not matter. */
export const isHit = (move) => !['support', 'curse', 'wild', 'storm'].includes(move.attack);
/** Does this beat's move help whoever it lands on? A wild special helps its own side and harms the other. */
export const isHelp = (beat) => beat.move.attack === 'support' || (beat.move.attack === 'wild' && sideOf(beat.actor) === beat.cellSide);

const TIMES = { 2: 'Hits twice', 3: 'Hits three times' };
/** One for every key of PICKS in rules/simulate.js. */
const PICKS = {
  healthiest: 'Aims for the highest health',
  widest: 'Aims where it covers the most units',
  counted: 'Aims for the most Stun Counters',
  hurt: 'Aims for whoever was already damaged this round',
  lone: 'Aims for an enemy with nobody next to it',
  backed: 'Aims for an enemy with an ally right behind it',
  backline: 'Aims for the backline',
  forward: 'Aims for enemies outside the backline',
  accompanied: 'Aims for enemies with an ally next to them',
  honed: 'Aims for whoever its one sharp blade hurts most',
};
const SHOVES = {
  swap: 'The target trades places with an ally next to it, the one behind it first',
  drag: 'Drags the target to a free cell next to it',
  back: 'Carries the target to a free cell in its backline',
};
export const percent = (n) => `${Math.round(n * 100)}%`;

const ACE_STATS = { hp: 'Health', atk: 'Attack' };
/** For example "Ace: 15% more Health, 15% more Attack". */
export const ACE_TEXT = `Ace: ${Object.entries(TUNING.ACE).map(([key, times]) => `${percent(times - 1)} more ${ACE_STATS[key]}`).join(', ')}`;

/** Who a special calls for, by the passive that one has. */
const CALLED = { loving_wife: 'Dovey uses her special', loving_husband: 'Lovey uses his special' };

const VERBS = { stun: 'stun', curse: 'curse' };

/** How a roll with an edge is called, by its `edge` (rules/dice.js). */
export const EDGE_WORD = { 1: 'Advantage', '-1': 'Disadvantage' };

/** "2", or "1 to 3" when it is one of a list. */
export const amountText = (amount) => (Array.isArray(amount) ? `${Math.min(...amount)} to ${Math.max(...amount)}` : `${amount}`);
/** For a die with a number on more than one of its sides: ", most often 1". */
const mostOften = (amount) => {
  if (!Array.isArray(amount) || new Set(amount).size === amount.length) return '';
  const count = (n) => amount.filter((x) => x === n).length;
  return `, most often ${amount.reduce((most, n) => (count(n) > count(most) ? n : most))}`;
};

const inflictText = ({ status, amount = 1, chance = 1 }) => {
  const { label } = STATUSES[status];
  if (status === 'rend') return 'Halves both defences until the end of next round';
  if (status === 'cackled') return `${percent(1 - TUNING.CACKLED_DAMAGE)} less damage from it for the rest of the fight. Only once for each enemy`;
  if (!VERBS[status]) return `${chance < 1 ? `${percent(chance)} chance of ` : ''}+${amountText(amount)} ${label}${amount !== 1 && status === 'counter' ? 's' : ''}${mostOften(amount)}`;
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
  if (move.storm) {
    const { rounds, power, spare, inflict } = move.storm;
    out.push(`At the start of the next ${rounds} rounds, lightning strikes a random enemy, and for ${percent(spare / power)} of the damage one other cell, empty or not`);
    out.push(`Everyone struck gains ${inflict.map(({ status, amount = 1 }) => `${amount} ${STATUSES[status].label}`).join(' and ')}`);
    out.push('Used again before the storm is over, it lasts as long again and strikes all 8 other cells');
  }
  if (SHAPES[move.shape].fixed) out.push(`With nobody there it throws a fit instead: no more special charge for the rest of the fight, but it deals and takes ${percent(TUNING.TANTRUM)} more damage`);
  if (move.hits > 1) out.push(`${TIMES[move.hits]}${move.retarget ? ', with a new target each time' : ''}`);
  if (move.leap) out.push(`Can jump on: ${move.leap.chances.map(percent).join(', then ')}${move.leap.chances.length > 1 ? ' for every jump after' : ' for every jump'}. Each keeps ${percent(move.leap.keep)} of the damage`);
  if (move.drain) out.push('Rolls its special charge once and takes that much from every enemy. The more it takes, the more damage it does. Whoever is left with none gains 1 Shunt');
  if (move.sureWhenAlone) out.push('Always does double damage to an enemy with nobody next to it');
  if (move.lane) out.push('Moves within its own column first, to the row with the most enemies. With no enemy in a row it can get to, it waits');
  if (move.swell) out.push(`Everyone takes ${percent(move.swell)} more damage for every enemy it hits past the first`);
  if (move.gathers) out.push(`First takes every ${STATUSES[move.gathers.status].label} off its own team, and gains ${move.gathers.power} power for each`);
  if (move.gap) out.push(move.gap === 'widest' ? 'Lands where it hits the most enemies' : 'Which free cell it lands on is random');
  if (move.stacks) out.push(`Gains ${move.stacks.power} power for every ${STATUSES[move.stacks.status].label} it has`);
  if (move.strips) out.push('Takes one random buff off everyone it hits');
  if (move.shove) out.push(SHOVES[move.shove]);
  if (move.summon) out.push('Puts a decoy in a free cell of its own grid. It has 1 health, and every round it gives each enemy 1 Distracted. When it is knocked out, what is left of that goes, and whoever did it gains 1');
  if (move.using === 'defence') out.push('Hits with its physical defence instead of its attack');
  if (move.heal) out.push(`Heals ${move.healsOne || move.beside ? 'the most hurt ally for ' : ''}${n(move.heal)}`);
  if (move.shield) out.push(`Shields for ${n(move.shield)}`);
  if (move.knights) out.push(`Raises every stat by ${percent(TUNING.KNIGHTED)} for the rest of the fight, and heals ${n(move.knights.heal)}, or up to ${n(move.knights.hurt)} the more it is hurt`, 'With no other pet left on its side it surrenders, and the fight is over');
  if (move.fills) out.push('Fills its special charge');
  if (move.cleanse) out.push('Clears debuffs');
  if (move.beside) out.push(`Heals the others for ${n(move.beside.heal)}, and ${n(move.beside.each)} more for every kind of debuff it clears off them`);
  for (const effect of move.inflict ?? []) out.push(inflictText(effect));
  for (const { status, amount = 1 } of move.give ?? []) out.push(`${move.gain ? 'Every other ally gains' : 'All of them gain'} ${amountText(amount)} ${STATUSES[status].label}`);
  for (const { status, amount = 1 } of move.gain ?? []) {
    out.push(status === 'zaptap' ? `Until the end of next round, shocks anything that hits it for ${n(amount)}`
      : status === 'trap' ? `Whoever uses up that Block gains ${TUNING.TRAP_QUILLS} Quills` : `Gains ${amountText(amount)} ${STATUSES[status].label}`);
  }
  for (const { status, amount = 1 } of move.perStun ?? []) out.push(`Gains ${amountText(amount)} ${STATUSES[status].label} for every enemy it stuns`);
  for (const { status, amount = 1 } of move.spoils ?? []) out.push(`Gains ${amountText(amount)} ${STATUSES[status].label} for every knockout`);
  if (isHit(move) && move.shape !== 'single' && move.spill) out.push(`Others hit take ${percent(move.spill)}`);
  if (move.curtain) out.push(`Then everyone in the same column of its own squad gains ${amountText(move.curtain.amount ?? 1)} ${STATUSES[move.curtain.status].label}`);
  if (move.whiff) out.push(`If it hits nobody, it heals ${n(move.whiff.heal)} and gains ${move.whiff.gain.map(({ status, amount = 1 }) => `${amount} ${STATUSES[status].label}`).join(' and ')}`);
  if (move.calls) out.push(`${CALLED[move.calls]} at once if the two stand next to each other, without using up a turn or charge`);
  if (move.pick) out.push(PICKS[move.pick]);
  if (move.aim === 'mostHurt') out.push('Waits until someone is hurt');
  return out;
};

/** The die it rolls for special charge every turn, in words. `sides` is its Special charge stat, with any bond counted in. */
export const chargeText = (role, sides) => (chargeEdge(role) > 0 ? `Rolls 1 to ${sides} charge twice every turn and keeps the higher` : `Rolls 1 to ${sides} charge every turn`);

export const powerText = (move) => (move.attack === 'wild' ? 'No damage' : move.storm ? `${move.storm.power} power a strike` : move.power ? `${move.power} power${move.hits > 1 ? ' a hit' : ''}` : null);

export const shapeText = (move) => {
  if (move.attack === 'wild') return 'One pet, which can be itself';
  if (move.summon) return 'A free cell of its own grid';
  if (move.shapes) return 'The target\'s row, then its column';
  if (move.storm) return 'Cells of the enemy grid, at random';
  if (move.gap) return 'A free cell, and everyone next to it';
  if (move.aim === 'mate') return 'One random ally, never itself';
  if (move.aim === 'two') return 'Two random allies, the second can be itself';
  if (move.aim === 'owner') return 'Whoever it serves';
  if (move.lane) return 'Row: everyone in the row it stands in itself, front to back';
  if (SHAPES[move.shape].fixed) return `${SHAPES[move.shape].label}: ${SHAPES[move.shape].text}`;
  if (move.shape === 'single' && move.attack !== 'support') return 'Single target';
  if (move.attack !== 'support') return `${SHAPES[move.shape].label}: ${SHAPES[move.shape].text}`;
  if (move.aim === 'mostHurt') return move.shape === 'single' ? 'The most hurt ally' : 'The most hurt ally and those next to it';
  return { single: 'Itself', all: 'Itself and every ally', row: 'Itself and allies in the same row', column: 'Itself and allies in the same column', splash: 'Itself and allies in adjacent cells' }[move.shape];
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

/** The most pressing status first. */
export const STATUS_ORDER = [
  'stun', 'tantrum', 'shunt', 'stunt', 'cackled', 'slice', 'dice', 'mortal', 'curse', 'blind', 'weaken', 'distracted', 'paralyzed', 'slow', 'disoriented', 'vulnerable', 'burn', 'poison', 'bleed', 'quills', 'rend', 'sliced', 'damp', 'disadvantage', 'counter',
  'keen_both', 'keen_slice', 'keen_dice', 'block', 'trap', 'strength', 'fade', 'zaptap', 'lifebloom', 'powerful', 'advantage', 'energized', 'knighted', 'soul', 'heart', 'punch_drunk',
];

/** A name for a small space: one too long for it goes by its last word. The two hellhounds do not look alike. */
export const briefName = (name) => (name.length > 13 ? name.split(' ').at(-1) : name);

/** 'dud' is only in fights recorded when Birthday Beam still did damage. */
export const EVENT_WORDS = {
  dud: 'No damage', shocked: 'Shocked', cleansed: 'Cleansed', immune: 'Immune', charged: 'Charged', drained: 'Charge lost',
  dodged: 'Dodged', crit: 'Double damage', guarded: 'Block', moved: 'Moved', summoned: 'Decoy',
  sharp: 'Sharp blade', reopened: 'Wound reopens', refocused: 'Focused',
  sheltered: 'Sheltered', doused: 'Burn put out', joined: 'Joins in', surrendered: 'Surrenders',
  stepped_in: 'Steps in', relieved: 'Counters gone',
  braced: 'Impenetrable', softened: 'Protected', returned: 'Sent back', sprung: 'Trap!',
};

/** A type matchup as a number: 2 and -2 for an affinity attack, 1 and -1 for a physical one, which matters less. */
export const matchupOf = (effect) => Math.sign(effect - 1) * (Math.abs(effect - 1) > 0.15 ? 2 : 1);
/** The same words for both. In a fight the size of the number says which of the two it was. */
export const effectWord = (effect) => ({ 1: 'Super effective', '-1': 'Resisted' })[Math.sign(matchupOf(effect))] ?? null;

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
