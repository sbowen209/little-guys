/**
 * @file ui/words.js
 * @description Turns what happened into words. `happening(beat, zone)` is a line about one thing outside a fight, `blow(beat, name)` about one in it,
 * `blows(last)` is { attack, lines, loot } for a whole round, and `question(run, page)` a question with what came just before it. What lies on the
 * tokens when chance decides, and what is said about that, is in wheels.js.
 */

import { ALLIES, POTIONS } from '../data/allies.js';
import { ASKS, TAMES, labelsOf } from '../data/asks.js';
import { FINDS } from '../data/finds.js';
import { MEETS, fishOf } from '../data/fish.js';
import { ITEMS, amount } from '../data/items.js';
import { ZONE_NAMES, nameOfZone } from '../data/swamp.js';
import { HEROES, has } from '../data/heroes.js';
import { SIGILS } from '../data/sigils.js';
import { TRADERS } from '../data/traders.js';
import { KINDS, TEMPLE, choices, levelAbove, mayAdvance, unseen } from '../rules/run.js';
import { WHAT } from './wheels.js';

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
    case 'gain': return beat.who === 'hero' ? 'You drink it in, and get a Heart.' : helpsIt[beat.why](beat.n, name);
    case 'strong': return `You drink it down: ${beat.power} more Power for this fight.`;
    case 'shell': return 'Your shell takes the blow, and breaks.';
    case 'bloom': return beat.hits ? 'The thorns go in.' : 'The blade finds nothing.';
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
/** What a chance in a fight says when it did not come up. When it did, the harm speaks for itself. */
export const missed = (why) => MISSES[why];

/** What a fight was good for comes after it, and has no round. */
export const isAfter = ({ round }) => round === undefined;
export const saysOf = ({ what, place, pick }) => FINDS[what][place][pick - 1].says ?? null;

/** One round of a fight. `attack` is the roll that counted. */
export function blows({ beats, before }) {
  const name = shortName(before.fight.enemy.name);
  const lines = once(folded(beats.filter((beat) => !isAfter(beat) || beat.type === 'meet')).filter(({ type, why }) => type !== 'clash' || why === 'lightning').map((beat) => blow(beat, name)).filter(Boolean));
  return { attack: beats.findLast(({ type }) => type === 'attack') ?? null, lines, loot: sum(beats) };
}

/** How a run was lost, in a line or two. */
export function defeat({ beats, before }) {
  // The ground can have carried you to another zone meanwhile, and to roll again is to go back. What is there is another danger.
  const where = new Map();
  beats.reduce((zone, beat) => { const now = beat.type === 'enter' ? beat.zone : zone; where.set(beat, now); return now; }, beats[0]?.type === 'reroll' ? before.undo.run.zone : before.zone);
  const harm = (list) => once(list.filter(({ type }) => type === 'hurt').map((beat) => happening(beat, where.get(beat))));
  const after = harm(beats.filter(isAfter));
  if (!before.fight || after.length) return after.join(' ');
  const { attack, lines } = blows({ beats, before });
  const name = shortName(before.fight.enemy.name);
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

/** What costs you Hearts outside a fight. */
const HARM = {
  find: 'The poison costs you ', plants: 'It costs you ', dare: 'It burns, and costs you ', seed: 'The mud bites back, and costs you ', badge: 'This costs you ',
  coin: 'It strikes, gets away, and costs you ', riddle: 'Wrong. The Sphinx strikes once, and it costs you ', bush: 'The thorns cost you ',
};
const DANGER = { A: 'The poison in the air costs you ', C: 'The bog costs you ' };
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
  // The light said it already.
  bloom: () => null,
  shell: () => null,
};
/** Nobody wants to read the same line twice. */
const once = (list) => [...new Set(list)];
const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

/** One cast, in a line. */
export function pull({ fish, theirs, beaten, hurt, fed, broke, again, end }) {
  const many = theirs.length;
  const did = `${again ? 'It made you roll again. ' : ''}You beat ${many === 1 ? (beaten ? 'its roll' : 'nothing') : beaten === many ? `all ${many} of its rolls` : beaten ? `${beaten} of its ${many} rolls` : `none of its ${many} rolls`}`;
  if (end === 'caught') return `${did}, and the ${fishOf(fish).name} is yours.`;
  if (end === 'escaped') return `${did}. Its last Break is gone, and it gets away.`;
  const costs = [...(hurt ? [`it loses ${hurt} HP`] : beaten ? ['it loses nothing'] : []), ...(fed ? [`gets ${fed} back`] : []), ...(broke ? [`${broke === 1 ? 'one Break is' : `${broke} Breaks are`} gone`] : [])];
  return `${did}: ${and(costs)}.`;
}

/** All the fish of one time at the water. */
function fished({ got, of }) {
  const n = Object.values(got).reduce((sum_, one) => sum_ + one, 0);
  return n ? `${of} fish came, and you caught ${n === of ? 'every one of them' : n}.` : `${of} fish came, and all of them got away.`;
}
/** Which Sigil it is, and how that came about. */
const sigil = ({ id, rolls, by }) => {
  const told = rolls.map((all, i) => `${i ? 'and once more ' : ''}${all.join(' or ')}`).join(', ');
  return `${by ? `${ALLIES[by].name} looks twice: ` : 'A roll of '}${told}. It is ${/^[AEIOU]/.test(SIGILS[id]) ? 'an' : 'a'} ${SIGILS[id]} Sigil.`;
};

/** What one thing outside a fight says, or null. Loot has pictures, so it says nothing. */
export function happening(beat, zone) {
  const { type, why, n } = beat;
  const passive = why === 'passive';
  switch (type) {
    case 'hurt': return `${passive ? DANGER[zone] : HARM[why]}${hearts(n)}.${beat.vulnerable ? ' Being Vulnerable made it worse.' : ''}`;
    case 'heal': {
      if (why === 'plants') return 'You get a Heart.';
      if (why === 'badge') return `You get ${hearts(n)}.`;
      if (why === 'home_water') return n ? `Home water. You get ${hearts(n)} back.` : 'Home water. Your Hearts were full.';
      if (why === 'rest') return n ? `You sleep, and get ${hearts(n)} back.` : 'You sleep, but your Hearts were full.';
      if (!n) return passive ? 'Your Hearts are full already.' : 'A safe place to rest, but your Hearts are full.';
      return passive ? 'It is calm here, and you get a Heart back.' : `A safe place to rest. You get ${hearts(n)} back.`;
    }
    case 'power': return n > 0 ? `You feel stronger: ${n} more Power for the rest of the cycle.` : `You feel weaker: ${-n} less Power for the rest of the cycle.`;
    case 'safe': return why === 'potion' ? 'The potion of Protection takes a Heart of it.' : why === 'skin' ? 'It does not get through your skin.' : passive || why === 'find' ? 'The poison cannot touch you.' : null;
    case 'lose': return `You lose ${amount(beat.item, n)}.`;
    case 'double': return `Your ${amount(beat.item, n)} ${n === 1 ? 'becomes' : 'become'} ${(n * 2).toLocaleString('en')}.`;
    case 'void': return `${amount(beat.item, n)}, but it slips through your fingers.`;
    case 'swap': return `You gave ${amount(beat.from, n)}, and have ${amount(beat.to, beat.m)}.`;
    case 'milk': return `Moo Moo Milk from ${ALLIES.belle.name}: you get ${hearts(n)} back.`;
    case 'sigil': return sigil(beat);
    case 'fished': return fished(beat);
    case 'gift': return GIFTS[beat.what](beat);
    case 'tame': {
      const { name, need } = TAMES[beat.id];
      if (beat.done) return beat.id === 'lure' ? 'That was the last part. The lure is whole.' : `It trusts you now. The ${name} is yours.`;
      return `${beat.n} ${beat.n === 1 ? 'point' : 'points'}, and now ${beat.total} of ${need}.`;
    }
    case 'foresee': return `Level ${beat.zone[0]} - ${nameOfZone(beat.zone)}: first ${beat.dice.map((die) => WHAT[KINDS[die - 1]]).join(', then ')}.`;
    case 'knack': return `${ALLIES[beat.id].name} looks twice: ${beat.rolls.join(' or ')}, so ${Math.max(...beat.rolls)}.`;
    case 'bait': return `Fish ${beat.nth} of ${beat.of}: a ${fishOf(beat.fish).name}.`;
    case 'cast': return pull(beat);
    case 'rod': return `Rod ${beat.rod + 1} goes from 1 to ${beat.from} to 1 to ${beat.from + beat.by}, for good.`;
    case 'felled': return `${shortName(beat.enemy)} falls without a fight.`;
    case 'solved': return beat.isRight ? 'Right. The Sphinx steps aside.' : null;
    case 'stuck': return { temple: 'But the temple stays shut until you win a fight up here.', haul: 'But you carry nothing it could take.', hearts: 'But you have too few Hearts left for that.' }[why] ?? 'But there is nowhere left to go.';
    case 'stash': return n ? 'Everything you carried lies hidden at the Fishing Hole.' : 'But you have nothing to hide.';
    case 'recover': return 'What was hidden here is yours again.';
    default: return null;
  }
}

/** The six bushes in one line. */
export function bushes(beats) {
  const all = beats.filter(({ type, why }) => type === 'clash' && why === 'bush');
  if (!all.length) return null;
  const lost = beats.filter(({ type, why }) => type === 'hurt' && why === 'bush').reduce((sum, { n }) => sum + n, 0);
  return lost ? `You cut your way through, and it costs you ${hearts(lost)}.` : 'You cut your way through without a scratch.';
}

/** Up to four brambles strike back: that is told once, with all the Hearts they cost. */
const isBramble = ({ type, who, why }) => type === 'lose' && who === 'hero' && why === 'brambles';
function folded(beats) {
  const cost = beats.filter(isBramble).reduce((sum_, { n }) => sum_ + n, 0);
  const first = beats.find(isBramble);
  return beats.flatMap((beat) => (!isBramble(beat) ? [beat] : beat === first ? [{ ...beat, n: cost }] : []));
}

/** The same thing twice is one thing. */
const sum = (beats) => { const all = []; for (const { type, item, n } of beats) if (type === 'loot') { const had = all.find((one) => one.item === item); if (had) had.n += n; else all.push({ item, n }); } return all; };

export const titleOfAsk = (ask) => (ask.kind === 'trader' ? TRADERS[ask.offer.who].name : ASKS[ask.kind].title);

/** What a find is called: over the map, and in the list of what a zone can have. */
export function titleOfFind({ what, place, pick }) {
  if (what === 'treasure') return 'Treasure';
  const { does, sheet } = FINDS.explore[place][pick - 1];
  if (/^Zone Flower/.test(sheet ?? '')) return ITEMS[does.at(-1).loot].one;
  const asked = does.find(({ ask }) => ask);
  if (asked) return ASKS[asked.ask].title;
  for (const effect of does) for (const [key, title] of Object.entries(NAMES)) if (effect[key]) return typeof title === 'function' ? title(effect[key], place) : title;
  return 'Explore';
}
const NAMES = {
  tame: (id) => TAMES[id].name, hurt: (n) => (n > 1 ? 'Toxic' : 'Poison'), power: (n) => (n > 0 ? 'Stronger' : 'Weaker'), vaccine: 'Vaccine Plant', toxicNext: 'Toxic', immune: 'Clear Spring',
  heal: 'A safe place', luck: 'Luck', nextTreasure: (how) => (how === 'double' ? 'A good sign' : 'A bad sign'), foresee: 'A tall tree', bushes: 'Bramble Bushes', unclear: 'Walking in circles', move: 'Carried off',
  shuffle: 'Shifting paths', fish: 'Fishing', abnormal: 'Abnormality', stack: (how) => ({ lose: 'Misplaced', double: 'Windfall', shake: 'Shakeup' }[how]), perWin: 'Looking back', perFull: 'Motes', perClear: 'Lost Motes',
  encounter: 'Unexpected Encounter', finish: 'Catastrophe', windfall: 'Windfall', temple: 'A straight path', wax: 'Pole Wax', loot: (id) => ITEMS[id].one,
};
/** What each effect of an Explore does, before anybody has found it: in the list of what a zone can have the player has to be able to decide by it. */
const ASKED = {
  bandits: 'More of it if you dare, but a Poacher may come.', mote_city: 'More of them if you dare, but an Entropy Elemental may come.', plants: 'Up to 3 times: half the time a Heart more, half the time one less.',
  poison_swamp: 'Take it as often as you dare: half the time it costs a Heart.', toxic_swamp: 'Take it as often as you dare: 1 time in 4 it costs 2 Hearts.', trader: 'He picks one kind of thing you have, and offers more of something else.',
  fork: 'Straight to another zone, or to the next level.', entropy: 'And a fight, if you like, that doubles all your Motes.', seed: '2 times in 6 a Red or Blue Seed. If not, it costs 2 Hearts.', prepare: 'All your Hearts back, but the next roll is a Fight.',
  detour: 'Go home with everything, and the next one starts with your Hearts on top.', stash: 'Hide everything at the Fishing Hole, for later.', final_battle: 'A fight against anybody, for one prize more at the temple.', season: 'Double or nothing, for each thing you have.',
};
const TELLS = {
  tame: (id, { d }) => `1 to ${d} points towards ${id === 'lure' ? 'a lure of your own' : 'taming it'}. It takes ${TAMES[id].need}.`,
  ask: (kind) => ASKED[kind], hurt: (n, { chance }) => `${chance === 2 ? 'Half the time' : `1 time in ${chance}`} it costs you ${hearts(n)}.`, power: (n) => `${n > 0 ? 'Gain' : 'Lose'} ${Math.abs(n)} Power for the rest of the cycle.`, heal: (n) => `Get ${hearts(n)} back.`,
  passive: () => 'The danger of this zone comes once more.', toxicNext: () => 'You will be Toxic in your next fight.', immune: () => 'Poison and toxic cannot hurt you in this climb.', vaccine: () => '50 more Power against every Viralphage in this climb.',
  luck: () => 'One reroll, for anything but a fight.', nextTreasure: (how) => `The next Treasure is ${how === 'double' ? 'doubled' : 'lost'}.`, foresee: () => 'You see all three rolls of a zone on the next level.',
  bushes: (n, { sides }) => `You roll against ${n} of them, one by one, with ${sides} Power each. Each one you lose costs a Heart.`, unclear: () => 'Everything in this zone starts over.', move: () => 'Straight to another zone of this level.',
  shuffle: () => 'The next zone on this level has three rolls you cannot know.', fish: () => `${MEETS} fish, one after the other.`, abnormal: () => 'The next zone is like one of level 5.',
  stack: (how) => ({ lose: 'You lose one kind of thing you have.', double: 'One kind of thing you have doubles.', shake: 'One kind of thing you have doubles, and another is gone.' }[how]),
  perWin: () => '1 EXP for every fight you won.', perFull: (n) => `${n} Motes for every full clear.`, perClear: (n) => `${-n} Motes less for every zone you cleared.`, encounter: () => 'A fight, or a Treasure if you have fought on level 4 or 5.',
  finish: () => 'The climb is over, and everything you found is gone.', windfall: (zone) => `One Treasure from every ${ZONE_NAMES[zone]} below.`, temple: () => 'Straight to the temple.', wax: () => 'It helps the next time you fish.',
  loot: (id, { d, n }) => (d ? `1 to ${d} ${ITEMS[id].many}.` : `${amount(id, n)}.`),
};
export const sayFind = ({ does }) => does.map((effect) => { const [key, value] = Object.entries(effect).find(([one]) => TELLS[one]); return TELLS[key](value, effect); }).join(' ');

/** What your support still has for you, or null if there is nothing to keep count of. */
export function supportLeft({ ally, used, potion }) {
  const it = ALLIES[ally];
  if (it.potion) return potion ? `You have a potion of ${POTIONS[potion].name}. ${POTIONS[potion].says}` : 'The potion is used up.';
  if (it.fences || it.foresees) return used.fence || used.tell ? 'Used in this climb.' : 'Not used yet.';
  return null;
}

/** A question that waits for an answer, on the map. `page` is what came of the answer before it: { lines, loot }, see moments.js. */
export function question(run, page) {
  const { ask } = run;
  const labels = labelsOf(ask, run);
  const says = ask.kind === 'season' ? [`${amount(ask.stacks[ask.at], run.haul[ask.stacks[ask.at]])}: double or nothing?`, ...(ask.at ? [] : [ASKS.season.says()])] : [ASKS[ask.kind].says(ask, run, choices(run))].flat();
  return { title: titleOfAsk(ask), just: page?.lines ?? [], lines: says, loot: page?.loot ?? [], labelOf: (id) => labels[id] };
}
