/**
 * @file ui/words.js
 * @description Turns what happened into words. `story(last)` is { badge, title, lines, loot, note, cry, place } for a roll or a step, and
 * `blows(last)` is { attack, lines, loot } for a round of a fight. `last` is { choice, beats, before }, from useClimb.js.
 * `cry` is for a few words over a fight instead of a card.
 */

import { FINDS, PASSIVES } from '../data/finds.js';
import { ZONE_NAMES } from '../data/swamp.js';
import { TEMPLE } from '../rules/run.js';

const WHAT = { fight: 'Fight', explore: 'Explore', treasure: 'Treasure' };
const OUT = 'You are knocked out.';
const hearts = (n) => (n === 1 ? 'a Heart' : `${n} Hearts`);
/** The Viralphages have long names, and one word is enough to know them by. */
export const shortName = (name) => name.replace(/ (Strand )?Viralphage$/, '');

const costsYou = {
  attack: () => 'You lose a Heart.',
  heavy: (n) => `Its heavy blow costs you ${hearts(n)}.`,
  poison: () => 'Its poison costs you another Heart.',
  thorns: () => 'Your roll was low, so its thorns cost you a Heart.',
  acid: () => 'Its blood burns, and costs you a Heart.',
  backlash: () => 'It bursts, and costs you a Heart.',
  brambles: () => 'A bramble strikes back and costs you a Heart.',
  last_breath: (n) => `Its last breath costs you ${hearts(n)}.`,
  chaos: (n) => `Chaos costs you ${hearts(n)}.`,
  overgrowth: () => 'Its vines cost you a Heart.',
  toxic: () => 'You are Toxic, and it costs you a Heart.',
};
const helpsIt = {
  regrow: (n, name) => `${name} grows back ${hearts(n)}.`,
  rise: (n, name) => `${name} gets up again, with ${hearts(n)}.`,
  overgrowth: (n, name) => `${name} gets ${hearts(n)} back.`,
};

/** What a beat of a fight says, or null. `name` is the enemy's. */
export function blow(beat, name) {
  switch (beat.type) {
    case 'attack': return beat.winner ? null : `Both rolled ${beat.mine.value}, so you roll again.`;
    case 'lose': return beat.who === 'enemy' ? `${name} loses ${hearts(beat.n)}.` : costsYou[beat.why](beat.n);
    case 'gain': return helpsIt[beat.why](beat.n, name);
    case 'brambles': return beat.count === 1 ? 'A bramble lashes out.' : `${beat.count} brambles lash out.`;
    case 'weaken': return `You lose ${beat.power} Power ${beat.why === 'wither' ? 'for the rest of the cycle' : 'for this fight'}.`;
    case 'afflict': return beat.why === 'toxic' ? 'You are Toxic now.' : 'You are Vulnerable now.';
    case 'clash': {
      const [mine, theirs] = [beat.mine.value, beat.theirs.value];
      if (beat.why === 'rise') return beat.lost ? `${theirs} beats your ${mine}: a Heart comes back.` : `Your ${mine} holds against ${theirs}: that Heart stays down.`;
      return beat.lost ? `The bramble's ${theirs} beats your ${mine}.` : `Your ${mine} cuts down a bramble with ${theirs}.`;
    }
    case 'fall': return beat.who === 'enemy' ? `${name} falls.` : OUT;
    case 'meet': return beat.enemy === 'Poacher' ? 'But another Poacher comes!' : `But something else comes: ${shortName(beat.enemy)}!`;
    case 'clear': return 'Fight, Explore and Treasure are all done here: a full clear.';
    default: return null;
  }
}

const MISSES = {
  poison: 'The poison does not take hold.',
  acid: 'You dodge its burning blood.',
  backlash: 'It swells, but does not burst.',
  last_breath: 'Its last breath misses you.',
  rise: 'It stays down.',
  ambush: 'Nothing else comes.',
  regrow: 'It does not grow back this time.',
  chaos: 'Chaos passes you by.',
  overgrowth_heal: 'Its wounds stay open.',
  overgrowth: 'Its vines miss you.',
  toxic: 'You hold out against the toxin.',
};
/** What a chance says when it did not come up. When it did, the harm speaks for itself. */
export const missed = (why) => MISSES[why];

/** One round of a fight. `attack` is the roll that counted. */
export function blows({ beats, before }) {
  const name = shortName(before.fight.enemy.name);
  const lines = beats.filter(({ type }) => type !== 'clash').map((beat) => blow(beat, name)).filter(Boolean);
  return { attack: beats.findLast(({ type }) => type === 'attack'), lines, loot: beats.filter(({ type }) => type === 'loot') };
}

/** The round that won a fight, told once it is over: the roll, and only what is worth knowing afterwards. */
export function victory(last) {
  const { attack, lines, loot } = blows(last);
  const name = shortName(last.before.fight.enemy.name);
  const [falls, loses] = [`${name} falls.`, `${name} loses `];
  return { title: `${name} falls`, lines: [`${attack.mine.value} beats ${attack.theirs.value}.`, ...lines.filter((line) => line !== falls && !line.startsWith(loses))], loot };
}

/** How a run was lost, in a line or two. */
export function defeat(last) {
  if (last.choice !== 'attack') return story(last).lines.filter((line) => line !== OUT).join(' ');
  const { attack, lines } = blows(last);
  const name = shortName(last.before.fight.enemy.name);
  return [`${name} rolled ${attack.theirs.value} against your ${attack.mine.value}.`, ...lines.filter((line) => line !== OUT && !line.startsWith(name))].join(' ');
}

/** For people who listen instead of look. */
export const aloud = ({ title, lines }) => [/[.!?]$/.test(title) ? title : `${title}.`, ...lines].join(' ');

const PASSIVE_LINES = {
  A: { hit: () => 'The poison in the air costs you ', miss: 'The poison in the air passes you by.' },
  C: { hit: () => 'The bog costs you ', miss: 'The bog lets you pass.' },
};

/** What a hurt, a heal, a change of Power or a chance that passed says. Loot has pictures, so it says nothing. */
function effect(beat, zone) {
  const passive = beat.why === 'passive';
  if (beat.type === 'chance') {
    if (beat.value === 1) return null;
    if (passive) return PASSIVE_LINES[zone]?.miss ?? null;
    return 'You walk into poison, but shake it off.';
  }
  if (beat.type === 'hurt') {
    const worse = beat.vulnerable ? ' Being Vulnerable made it worse.' : '';
    return `${passive ? PASSIVE_LINES[zone].hit() : 'Then you walk straight into poison, and it costs you '}${hearts(beat.n)}.${worse}`;
  }
  if (beat.type === 'heal') {
    if (!beat.n) return passive ? null : 'A safe place to rest, but your Hearts are full.';
    return passive ? 'It is calm here, and you get a Heart back.' : `A safe place to rest. You get ${hearts(beat.n)} back.`;
  }
  if (beat.type === 'power') return beat.n > 0 ? `You feel stronger: ${beat.n} more Power for the rest of the cycle.` : `You feel weaker: ${-beat.n} less Power for the rest of the cycle.`;
  return null;
}

/** Everything but a round of a fight. */
export function story({ beats, before }) {
  const entered = beats.find(({ type }) => type === 'enter');
  if (entered) {
    if (entered.level === TEMPLE) return { title: 'The temple', lines: [], loot: beats.filter(({ type }) => type === 'loot') };
    return { place: true, title: `${ZONE_NAMES[entered.zone]}, level ${entered.level}`, lines: [PASSIVES[entered.zone].says], loot: [] };
  }
  const land = beats.find(({ type }) => type === 'land');
  if (!land) return null;
  const { zone, level } = before;
  const met = beats.find(({ type }) => type === 'meet');
  if (met) return { cry: true, title: `${shortName(met.enemy)} attacks!`, lines: [], loot: [] };

  const found = beats.find(({ type }) => type === 'find');
  const cleared = beats.find(({ type }) => type === 'clear');
  if (cleared && !found) return { badge: 'clear', place: true, title: 'Zone clear', lines: [`You rolled ${WHAT[land.what]} again, so there is nothing new here.`], loot: [] };

  const loot = beats.filter(({ type }) => type === 'loot');
  const lines = beats.map((beat) => effect(beat, zone)).filter(Boolean);
  const find = found && FINDS[land.what][`${level}${zone}`][found.pick - 1];
  if (find?.later) lines.push(find.says);
  if (find && !find.later && !find.does.length) lines.push('There is nothing here.');
  if (beats.at(-1).type === 'end') lines.push(OUT);
  if (cleared) lines.push('That was all three: a full clear.');
  return { badge: land.what, title: WHAT[land.what], lines, loot, note: find?.later ? 'This does nothing yet.' : null };
}
