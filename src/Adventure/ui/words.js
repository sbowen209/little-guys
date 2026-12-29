/**
 * @file ui/words.js
 * @description Turns what happened into words. `story(last)` is { badge, title, lines, loot, note, cry, place } for a roll or a step, and
 * `blows(last)` is { attack, lines, loot } for a round of a fight. `last` is { choice, beats, before }, from useClimb.js.
 * `cry` is for a few words over a fight instead of a card.
 */

import { ALLIES, POTIONS } from '../data/allies.js';
import { ASKS, TAMES, labelsOf } from '../data/asks.js';
import { BADGES } from '../data/badges.js';
import { FINDS, PASSIVES } from '../data/finds.js';
import { fishOf } from '../data/fish.js';
import { amount } from '../data/items.js';
import { ZONES, ZONE_NAMES } from '../data/swamp.js';
import { HEROES, has } from '../data/heroes.js';
import { KINDS, TEMPLE, choices, levelAbove, mayAdvance, unseen } from '../rules/run.js';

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
  brambles: (n) => (n === 1 ? 'A bramble strikes back and costs you a Heart.' : `The brambles strike back and cost you ${hearts(n)}.`),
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
    case 'lose':
      if (beat.item) return `${amount(beat.item, beat.n)} ${beat.n === 1 ? 'is' : 'are'} gone.`;
      if (beat.who === 'hero') return costsYou[beat.why](beat.n);
      return `${{ gale: `The gale costs ${name} `, bloom: `The thorns cost ${name} `, lightning: `The lightning costs ${name} ` }[beat.why] ?? `${name} loses `}${hearts(beat.n)}.`;
    case 'gain': return beat.who === 'hero' ? 'You drink it in, and get a Heart back.' : helpsIt[beat.why](beat.n, name);
    case 'strong': return `You drink it down: ${beat.power} more Power for this fight.`;
    case 'shell': return 'Your shell takes the blow, and breaks.';
    case 'bloom': return `${beat.value}${beat.bloomed ? ` and ${beat.bloomed} for the flower` : ''}: ${beat.hits ? 'the thorns go in.' : 'the blade finds nothing.'}`;
    case 'revive': return `You fall, and get up again: ${beat.n} Hearts, and ${beat.power} more Power.`;
    case 'brambles': return beat.count === 1 ? 'A bramble lashes out.' : `${beat.count} brambles lash out.`;
    case 'weaken': return `You lose ${beat.power} Power ${beat.why === 'wither' ? 'for the rest of the cycle' : 'for this fight'}.`;
    case 'afflict': return beat.why === 'toxic' ? 'You are Toxic now.' : 'You are Vulnerable now.';
    case 'clash': {
      const [mine, theirs] = [beat.mine.value, beat.theirs.value];
      if (beat.why === 'lightning') return beat.lost ? `White Lightning: your ${mine} does not beat its ${theirs}.` : `White Lightning: your ${mine} beats its ${theirs}.`;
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
  leech: 'Not a drop this time.',
  gale: 'The wind does not rise.',
};
/** What a chance says when it did not come up. When it did, the harm speaks for itself. */
export const missed = (why) => MISSES[why];

/** What a fight was good for comes after it, and has no round: see `after` in moments.js. */
const isAfter = ({ round }) => round === undefined;
const saysOf = ({ what, place, pick }) => FINDS[what][place][pick - 1].says ?? null;
const aftermath = (beat, zone) => (beat.type === 'find' ? saysOf(beat) : happening(beat, zone));

/** One round of a fight. `attack` is the roll that counted. */
export function blows({ beats, before }) {
  const name = shortName(before.fight.enemy.name);
  const lines = once(folded(beats).filter(({ type, why }) => type !== 'clash' || why === 'lightning').map((beat) => blow(beat, name) ?? (isAfter(beat) ? aftermath(beat, before.zone) : null)).filter(Boolean));
  return { attack: beats.findLast(({ type }) => type === 'attack') ?? null, lines, loot: sum(beats) };
}

/** The round that won a fight, told once it is over: the roll, and only what is worth knowing afterwards. */
export function victory(last) {
  const { attack, lines, loot } = blows(last);
  const name = shortName(last.before.fight.enemy.name);
  const [falls, loses] = [`${name} falls.`, `${name} loses `];
  return { title: `${name} falls`, lines: [...(attack ? [`${attack.mine.value} beats ${attack.theirs.value}.`] : []), ...lines.filter((line) => line !== falls && !line.startsWith(loses))], loot };
}

/** How a run was lost, in a line or two. */
export function defeat(last) {
  if (!last.before.fight) return story(last).lines.filter((line) => line !== OUT).join(' ');
  const { attack, lines } = blows(last);
  const name = shortName(last.before.fight.enemy.name);
  // You won, and what it left behind was poison.
  if (last.beats.some((beat) => beat.type === 'hurt' && isAfter(beat))) return [`${name} falls.`, ...folded(last.beats).filter(isAfter).map((beat) => aftermath(beat, last.before.zone)).filter(Boolean)].join(' ');
  return [...(attack ? [`${name} rolled ${attack.theirs.value} against your ${attack.mine.value}.`] : []), ...lines.filter((line) => line !== OUT && !line.startsWith(name))].join(' ');
}

/** Why a zone that is clear does not let you go up, or null if it does. Without it the missing button looks broken. */
export function whyNotUp(run) {
  if (!run.clear || run.end || mayAdvance(run)) return null;
  const isLast = !unseen(run).length;
  if (has(run.hero, 'proud') && !run.won.includes(run.level)) return `${HEROES[run.hero].name} does not go up without winning a fight on this level${isLast ? ', and there is no other zone here. That leaves the way home, with nothing.' : '.'}`;
  return levelAbove(run) === TEMPLE ? `The temple is shut. It opens after a fight won on level 4 or 5${isLast ? ', and there is no other zone here.' : '.'}` : null;
}

/** For people who listen instead of look. */
export const aloud = ({ title, lines }) => [/[.!?]$/.test(title) ? title : `${title}.`, ...lines].join(' ');

const PASSIVE_HARM = { A: 'The poison in the air costs you ', C: 'The bog costs you ' };
const costs = (sides) => (sides === 2 ? 'a 1 costs you a Heart' : 'a 1 costs you 2 Hearts');
/** Every die outside a fight: whose it is, what its sides mean, and what is said if it comes up and if it does not. Coins are dice with two sides. */
const ROLLS = {
  A: () => [PASSIVES.A.name, 'a 1 costs you a Heart', 'The poison gets you.', 'The poison in the air passes you by.'],
  B: () => [PASSIVES.B.name, 'a 1 gives you a Heart', 'It is calm here.', 'No rest for you this time.'],
  C: () => [PASSIVES.C.name, 'a 1 costs you 2 Hearts', 'The bog gets you.', 'The bog lets you pass.'],
  find: ({ sides }) => ['Poison', costs(sides), 'It gets you.', 'You walk into it, but shake it off.'],
  plants: () => ['Toxic plant', 'a 1 costs you a Heart, a 2 gives you one', 'That one was poison.', 'That one was sweet.'],
  dare: ({ sides }) => [sides === 2 ? 'Poison Swamp' : 'Toxic Swamp', costs(sides), 'It burns.', 'This time it does not burn.'],
  seed: () => ['Swamp Seed', 'a 5 or 6 gets the seed, anything lower costs you 2 Hearts', 'The mud bites back.', 'You have it.'],
  poacher: ({ need }) => ['Bandit outpost', `${need} or less, and a Poacher comes back`, 'Somebody is home.', 'Nobody comes back yet.'],
  elemental: ({ need }) => ['Mote City', `${need} or less, and an Entropy Elemental comes`, 'Something minds.', 'Nothing minds yet.'],
  season: () => ['Doubling season', 'with a 1 it is gone, with a 2 it doubles', 'It is gone.', 'It doubles.'],
  coin: () => ['50/50 Combat', 'with a 1 your enemy falls, a 2 costs you 2 Hearts', 'It falls.', 'It gets away.'],
  cultivate: () => ['Cultivation', 'with a 1 a flower blooms, and brings a Treasure', 'A flower blooms where you stand, and brings a Treasure.', 'No flower this time.'],
  whirl: ({ what }) => [`Whirlwind: ${WHAT[what]}`, 'with a 1 it is done', 'Done.', 'It stays.'],
  shell: () => ['Shell armor', 'with a 1 your shell grows back', 'It grows back.', 'It does not grow back yet.'],
};
/** One of those dice, in words, for while it rolls: { name, rule, value, isHit, verdict }. */
export function rolled(beat, zone) {
  const [name, rule, hit, miss] = ROLLS[beat.why === 'passive' ? zone : beat.why](beat);
  const isHit = beat.value <= beat.need;
  return { name, rule: `Rolling 1d${beat.sides}: ${rule}.`, value: beat.value, isHit, verdict: isHit ? hit : miss };
}
/** And once it lies there. What a harm costs has a line of its own, and so has what a coin or the wind did. */
const lay = (beat, zone) => {
  const { name, value, isHit, verdict } = rolled(beat, zone);
  if (beat.why === 'whirl') return null;
  return `${name}: a ${value} on 1d${beat.sides}.${isHit && beat.why !== 'cultivate' ? '' : ` ${verdict}`}`;
};
const HARM = {
  find: 'You walk straight into poison, and it costs you ',
  plants: 'That one was poison. It costs you ',
  dare: 'It burns, and costs you ',
  seed: 'The mud bites back, and costs you ',
  badge: 'It is as good as its word, and costs you ',
  coin: 'The coin falls against you, and it costs you ',
  riddle: 'Wrong. The Sphinx strikes once, and it costs you ',
};
const GIFTS = {
  luck: () => 'You can roll once more whenever you like, but never to get out of a fight.',
  nextTreasure: () => null,
  toxicNext: () => null,
  immune: () => 'Poison and toxic cannot hurt you for the rest of this run.',
  vaccine: () => 'You have 50 more Power against every Viralphage in this run.',
  shuffle: () => 'The next zone on this level has three rolls you cannot know.',
  abnormal: () => null,
  wax: ({ n }) => `It adds ${n} the next time you fish.`,
  mustFight: () => 'You are rested. The next roll is a Fight.',
  prize: () => 'The temple keeps one prize more for you.',
  // The die said it already.
  bloom: () => null,
  ally: ({ id }) => `${ALLIES[id].name} supports you from the home base.`,
  potion: ({ id }) => `A potion of ${POTIONS[id].name}. ${POTIONS[id].says}`,
  shell: () => 'Your shell has grown back.',
};
/** Nobody wants to read the same line twice. */
const once = (list) => [...new Set(list)];
const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

/** One cast, in a line. */
function pull({ fish, theirs, beaten, hurt, fed, broke, again, end }) {
  const many = theirs.length;
  const did = `${again ? 'It tangles your line, so you roll again. ' : ''}You beat ${many === 1 ? (beaten ? 'its die' : 'nothing') : beaten === many ? `all ${many} of its dice` : beaten ? `${beaten} of its ${many} dice` : `none of its ${many} dice`}`;
  if (end === 'caught') return `${did}, and the ${fishOf(fish).name} is yours.`;
  if (end === 'snapped') return `${did}. The line snaps, and it is gone.`;
  const costs = [...(hurt ? [`it loses ${hurt} HP`] : beaten ? ['it does not tire'] : []), ...(fed ? [`gets ${fed} back`] : []), ...(broke ? [`the line takes ${broke === 1 ? 'a Break' : `${broke} Breaks`}`] : [])];
  return `${did}: ${and(costs)}.`;
}

/** What one thing outside a fight says, or null. Loot has pictures, so it says nothing. */
export function happening(beat, zone) {
  const { type, why, n } = beat;
  const passive = why === 'passive';
  switch (type) {
    case 'chance': return lay(beat, zone);
    case 'hurt': {
      if (why === 'bush') return null;
      const worse = beat.vulnerable ? ' Being Vulnerable made it worse.' : '';
      return `${passive ? PASSIVE_HARM[zone] : HARM[why]}${hearts(n)}.${worse}`;
    }
    case 'heal': {
      if (why === 'plants') return 'You get a Heart.';
      if (why === 'badge') return `You get ${hearts(n)}.`;
      if (why === 'milk') return `Cold, and a little sweet. You get ${hearts(n)} back.`;
      if (why === 'home_water') return n ? `Home water. You get ${hearts(n)} back.` : 'Home water. Your Hearts were full.';
      if (why === 'rest') return n ? `You sleep, and get ${hearts(n)} back.` : 'You sleep, but your Hearts were full.';
      if (!n) return passive ? null : 'A safe place to rest, but your Hearts are full.';
      return passive ? 'It is calm here, and you get a Heart back.' : `A safe place to rest. You get ${hearts(n)} back.`;
    }
    case 'power': return n > 0 ? `You feel stronger: ${n} more Power for the rest of the cycle.` : `You feel weaker: ${-n} less Power for the rest of the cycle.`;
    case 'safe': return why === 'potion' ? 'The potion of Protection takes a Heart of it.' : why === 'skin' ? 'It does not get through your skin.' : passive || why === 'find' ? 'The poison cannot touch you.' : null;
    case 'lose': return `You lose ${amount(beat.item, n)}.`;
    case 'double': return `Your ${amount(beat.item, n)} ${n === 1 ? 'becomes' : 'become'} ${(n * 2).toLocaleString('en')}.`;
    case 'void': return `${amount(beat.item, n)}, but it slips through your fingers.`;
    case 'swap': return `${amount(beat.from, n)} for ${amount(beat.to, n)}.`;
    case 'gift': return GIFTS[beat.what](beat);
    case 'tame': {
      const { name, need } = TAMES[beat.id];
      if (beat.done) return beat.id === 'lure' ? 'That was the last part. The lure is whole.' : `It trusts you now. The ${name} is yours.`;
      return `${beat.n} ${beat.n === 1 ? 'point' : 'points'}, and now ${beat.total} of ${need}.`;
    }
    case 'foresee': return `${ZONE_NAMES[beat.zone[1]]}, level ${beat.zone[0]}: first ${beat.dice.map((die) => WHAT[KINDS[die - 1]]).join(', then ')}.`;
    case 'knack': return `${ALLIES[beat.id].name} looks twice: ${beat.rolls.join(' or ')}, so ${Math.max(...beat.rolls)}.`;
    case 'bait': return `${beat.value}${beat.wax ? ` and ${beat.wax} for the wax` : ''}: ${/^[AEIOU]/.test(fishOf(beat.fish).name) ? 'an' : 'a'} ${fishOf(beat.fish).name} bites.`;
    case 'cast': return pull(beat);
    case 'felled': return `${shortName(beat.enemy)} falls without a fight.`;
    case 'solved': return beat.isRight ? 'Right. The Sphinx steps aside.' : null;
    case 'badge': return beat.away ? `On this level, ${BADGES[beat.id].name} lies in ${ZONE_NAMES[beat.place[1]]}.` : `${BADGES[beat.id].name}. ${BADGES[beat.id].says}`;
    case 'instead': return `The badge takes its place: ${BADGES[beat.id].name}.`;
    case 'stuck': return { temple: 'But the temple stays shut until you win a fight up here.', haul: 'But you carry nothing it could take.', hearts: 'But you have too few Hearts left for that.' }[why] ?? 'But there is nowhere left to go.';
    case 'stash': return n ? 'Everything you carried lies hidden at the lake.' : 'But you have nothing to hide.';
    case 'recover': return 'What was hidden at the lake is yours again.';
    default: return null;
  }
}

/** The six bushes in one line. */
function bushes(beats) {
  const all = beats.filter(({ type, why }) => type === 'clash' && why === 'bush');
  if (!all.length) return null;
  const lost = beats.filter(({ type, why }) => type === 'hurt' && why === 'bush').reduce((sum, { n }) => sum + n, 0);
  return lost ? `You cut your way through, and it costs you ${hearts(lost)}.` : 'You cut your way through without a scratch.';
}

/**
 * Harm that comes twice for one reason is told once, with all the Hearts it cost, and nobody hears that the other half of it missed. The danger
 * of a zone comes twice from difficulty 2 on, and when a flower is picked. Up to four brambles strike back.
 */
const isHarm = ({ type, who, why }) => type === 'hurt' || (type === 'lose' && who === 'hero' && why === 'brambles');
function folded(beats) {
  const costs = {};
  for (const beat of beats) if (isHarm(beat)) { const { why, n, vulnerable = false } = beat; costs[why] ??= { n: 0, vulnerable: false, told: false }; costs[why].n += n; costs[why].vulnerable ||= vulnerable; }
  return beats.flatMap((beat) => {
    const cost = costs[beat.why];
    if (!cost || !(isHarm(beat) || beat.type === 'chance')) return [beat];
    if (beat.type === 'chance') return beat.value <= beat.need ? [beat] : [];
    if (cost.told) return [];
    cost.told = true;
    return [{ ...beat, n: cost.n, vulnerable: cost.vulnerable }];
  });
}

/** The same thing twice is one thing. */
const sum = (beats) => { const all = []; for (const { type, item, n } of beats) if (type === 'loot') { const had = all.find((one) => one.item === item); if (had) had.n += n; else all.push({ item, n }); } return all; };

const titleOf = (ask) => (ask.kind === 'catch' ? fishOf(ask.on.fish).name : ASKS[ask.kind].title);
const BY_ALLY = { milk: 'Moo Moo Milk', tell: 'Joyce knows', fence: 'Another Treasure', sense: 'Another Treasure', sense_more: 'Treasure' };

/** Everything but a round of a fight. */
export function story({ choice, beats: all, before: was }) {
  if (choice === 'reroll' || choice === 'sacrifice') { const told = story({ choice: all[0].choice, beats: all.slice(1), before: was.undo.run }); return told && { ...told, lines: told.place ? told.lines : [choice === 'reroll' ? 'You try your luck once more.' : 'You pay with a Heart, and roll again.', ...told.lines] }; }
  if (choice === 'whirl') {
    const done = all.filter(({ type, value }) => type === 'chance' && value === 1).map(({ what }) => WHAT[what]);
    return { title: 'Whirlwind', lines: [done.length ? `${and(done)} ${done.length === 1 ? 'is' : 'are'} done.` : 'It blows over, and nothing is done.', ...(all.some(({ type }) => type === 'clear') ? ['That was all three: a full clear.'] : [])], loot: [] };
  }
  const beats = folded(all);
  const before = was;
  const entered = beats.findLast(({ type }) => type === 'enter');
  /** What carried you here, if you did not walk. */
  const why = entered && beats.slice(0, beats.indexOf(entered)).find(({ type, how }) => type === 'find' && !how);
  if (entered) {
    if (entered.level === TEMPLE) return { title: 'The temple', lines: [], loot: sum(beats) };
    const led = beats.slice(0, beats.indexOf(entered)).find(({ type }) => type === 'instead');
    const carried = [...(why ? [saysOf(why)] : []), ...(led ? [`${BADGES[led.id].name}: the path led back down.`] : [])];
    const odd = entered.as ? ['Something is wrong here. This is no place for this level.'] : entered.slots?.some((what, i) => what !== ['fight', 'explore', 'treasure'][i]) ? [`Three rolls here: ${and(entered.slots.map((what) => WHAT[what]))}.`] : [];
    const met = beats.find(({ type }) => type === 'meet');
    if (met) return { cry: true, title: `${shortName(met.enemy)} attacks!`, lines: [], loot: [] };
    // Whoever may be sent home with nothing hears it while there is still a fight to win.
    const known = [...before.seen, ...beats.filter(({ type }) => type === 'enter').map(({ level, zone }) => `${level}${zone}`)];
    const isLastChance = has(before.hero, 'proud') && !before.won.includes(entered.level) && ZONES.every((zone) => known.includes(`${entered.level}${zone}`));
    const warning = isLastChance ? [`The last zone of this level, and ${HEROES[before.hero].name} has won no fight on it. Without one it is home, with nothing.`] : [];
    return { place: true, title: `${ZONE_NAMES[entered.zone]}, level ${entered.level}`, lines: once([...carried, ...(odd.length ? odd : [PASSIVES[entered.zone].says]), ...(entered.known ? [`You know what comes: ${entered.known.map((what) => WHAT[what]).join(', then ')}.`] : []), ...beats.slice(beats.indexOf(entered) + 1).filter(({ type }) => type !== 'find').map((beat) => happening(beat, entered.zone)).filter(Boolean), ...warning]), loot: sum(beats) };
  }
  const { zone } = before;
  const land = beats.find(({ type }) => type === 'land');
  const met = beats.find(({ type }) => type === 'meet');
  if (met) return { cry: true, title: `${shortName(met.enemy)} attacks!`, lines: [], loot: [] };

  const cleared = beats.find(({ type }) => type === 'clear');
  // A badge that ends the third roll clears the zone too, and there is no find then either.
  if (cleared?.how === 'clear' && land) return { badge: 'clear', place: true, title: 'Zone clear', lines: [`You rolled ${WHAT[land.what]} again, so there is nothing new here.`], loot: [] };

  const loot = sum(beats);
  const lines = choice === 'let_go' ? ['You let it go.'] : [];
  for (const beat of beats) {
    if (beat.type === 'find' && beat.what === 'explore') { const says = saysOf(beat); if (says) lines.push(says); }
    if (beat.type === 'find' && beat.what === 'treasure') { const { says, does } = FINDS.treasure[beat.place][beat.pick - 1]; if (says) lines.push(says); else if (!does.length) lines.push(beat.how ? 'Nothing at all.' : 'There is nothing here.'); }
    const line = happening(beat, zone);
    if (line) lines.push(line);
    if (beat.type === 'clash' && beat.why === 'bush' && beat.i === 0) lines.push(bushes(beats));
  }
  if (beats.at(-1)?.type === 'end') { const { how, why: reason } = beats.at(-1); if (how === 'lost') lines.push(OUT); else if (reason === 'detour') lines.push('You take the long way home, with everything you found.'); }
  if (cleared) lines.push('That was all three: a full clear.');
  const title = land ? WHAT[land.what] : before.ask ? (before.ask.kind === 'ally' ? 'The clearing' : titleOf(before.ask)) : BY_ALLY[choice] ?? 'Trader';
  return { badge: land?.what, title, lines: once(lines), loot };
}

/** What your support still has for you, or null if there is nothing to keep count of. */
export function supportLeft({ ally, used, potion, milk }) {
  const it = ALLIES[ally];
  if (it.potion) return potion ? `You have a potion of ${POTIONS[potion].name}. ${POTIONS[potion].says}` : 'The potion is used up.';
  if (it.milk) return milk ? 'The bottle is still full.' : 'The bottle is empty.';
  if (it.steer) return `${used.knack ? 'The first amount was rolled twice.' : 'The first amount is still to come.'} ${used.steer ? 'Your choice is used.' : 'Your choice is still to come.'}`;
  if (it.fences || it.guides || it.foresees) return used.fence || used.guide || used.tell ? 'Used in this climb.' : 'Not used yet.';
  return null;
}

/** A question that waits for an answer. `last` tells what happened just before it. */
export function question(run, last) {
  const { says } = ASKS[run.ask.kind];
  const labels = labelsOf(run.ask, run);
  const told = last && !last.before.fight ? story(last) : null;
  // The question says what this is. From before it, only harm and gain are worth a line.
  const quiet = (last?.beats ?? []).filter(({ type, why }) => type === 'find' || type === 'instead' || why === 'passive').map((beat) => (beat.type === 'find' ? saysOf(beat) : beat.type === 'hurt' || beat.type === 'heal' ? null : happening(beat, last.before.zone)));
  const just = told && !told.place && !told.cry ? told.lines.filter((line) => !quiet.includes(line)).slice(-1) : [];
  const stack = run.ask.kind === 'season' ? [`${amount(run.ask.stacks[run.ask.at], run.haul[run.ask.stacks[run.ask.at]])}: double or nothing?`] : [];
  return { title: titleOf(run.ask), lines: [...just, ...stack, ...(run.ask.kind === 'season' && last?.before.ask ? [] : [says(run.ask, run, choices(run))].flat())], loot: told?.loot ?? [], labelOf: (id) => labels[id] };
}
