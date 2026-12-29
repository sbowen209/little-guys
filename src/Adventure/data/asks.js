/**
 * @file data/asks.js
 * @description The questions a find can put to you, in words. What an answer does is in rules/events.js.
 *
 *   ASKS[kind] = { title, says(ask, run, open), options }     options is { id: label }, or a function of (ask, run) that gives one. `open` is what can be chosen
 *     ask    what the run keeps while you think: { kind, times, ... }
 */

import { FISH, LURES } from './fish.js';
import { nameOfZone } from './swamp.js';
import { RIDDLES } from './badges.js';
import { FINDS } from './finds.js';
import { ITEMS } from './items.js';

const nth = (times) => `${times * 20}%`;

/** A Treasure in a few words, before anybody has it. */
export const inWords = ({ does, says }) => {
  if (!does.length) return 'Nothing';
  if (does[0].hurt) return 'Poison';
  if (says) return 'Toxic in your next fight';
  return does.map(({ loot, oneOf, n, d }) => (oneOf ? oneOf.map((id) => ITEMS[id].one).join(' or ') : `${d ? `1 to ${d}` : n} ${n === 1 ? ITEMS[loot].one : ITEMS[loot].many}`)).join(' and ');
};

export const ASKS = {
  opponent: {
    title: 'Pick your opponent',
    says: () => 'You choose who you fight.',
    options: ({ who }) => Object.fromEntries(who.map((name, i) => [`enemy_${i}`, name.replace(/ (Strand )?Viralphage$/, '')])),
  },
  pick_treasure: {
    title: 'Pick a Treasure',
    says: () => 'Six of them, and one is yours.',
    options: ({ place }) => Object.fromEntries(FINDS.treasure[place].map((find, i) => [`pick_${i + 1}`, inWords(find)])),
  },
  riddle: {
    title: "The Sphinx's riddle",
    says: ({ at }) => RIDDLES[at][0],
    options: ({ at, order }) => Object.fromEntries(order.map((which, i) => [`answer_${i}`, RIDDLES[at][which + 1]])),
  },
  where: {
    title: 'Where to?',
    says: () => 'The potion shows you the way. Choose the next zone.',
    options: ({ ways }) => ({ ...Object.fromEntries(ways.map((id) => [`to_${id}`, `Level ${id[0]} - ${nameOfZone(id)}`])), leave: 'Not yet' }),
  },
  conceal: {
    title: 'It has not seen you',
    says: () => 'With the potion of Concealment you can slip away, and roll again.',
    options: { slip: 'Slip away', face: 'Fight it' },
  },
  lure: {
    title: 'Which lure?',
    says: ({ tries }) => `You will meet ${tries} fish, one after the other. The lure stays on for all of them.`,
    options: () => ({ ...Object.fromEntries(Object.entries(LURES).map(([id, { name }]) => [`lure_${id}`, name])), lure_none: 'No lure' }),
  },
  catch: {
    title: 'On the line',
    says: () => 'Cast until you have it, or until it gets away.',
    options: { cast: 'Cast' },
  },
  rod: {
    title: 'A perfect catch',
    says: ({ fish }) => `Your first perfect ${FISH.find(({ id }) => id === fish).name}. Choose a rod: it gets 1 to 4 stronger, for good.`,
    options: ({ rods }) => Object.fromEntries(rods.map((sides, i) => [`rod_${i}`, `Rod ${i + 1}: 1 to ${sides}`])),
  },
  call_fish: {
    title: 'The Koi remembers you',
    says: () => 'You choose which fish comes next.',
    options: () => Object.fromEntries(FISH.map(({ name }, i) => [`fish_${i}`, name])),
  },
  bandits: {
    title: 'Bandit outpost',
    says: ({ times }) => `Nobody home, so far. Look again? ${nth(times)} chance that a Poacher comes back.`,
    options: { search: 'Search again', leave: 'Leave' },
  },
  mote_city: {
    title: 'Mote City',
    says: ({ times }) => `Motes everywhere. Take more? ${nth(times)} chance that an Entropy Elemental minds.`,
    options: { search: 'Take more', leave: 'Leave' },
  },
  plants: {
    title: 'Toxic plants',
    says: ({ times }) => `Taste one? Half the time it gives a Heart, even past your full number. Half the time it takes one. ${3 - times} left.`,
    options: { taste: 'Taste one', leave: 'Leave them' },
  },
  poison_swamp: {
    title: 'Poison sludge',
    says: () => 'Every time you reach in you get 1 Poison Sludge, and half the time it costs a Heart.',
    options: { dare: 'Reach in', leave: 'Leave it' },
  },
  toxic_swamp: {
    title: 'Toxic sludge',
    says: () => 'Every time you reach in you get 1 Toxic Sludge, and 1 time in 4 it costs 2 Hearts.',
    options: { dare: 'Reach in', leave: 'Leave it' },
  },
  seed: {
    title: 'Swamp Seed',
    says: () => 'A seed, deep in the mud. Reach for it, and 2 times in 6 you get it. The other 4 times it costs 2 Hearts.',
    options: { dare: 'Reach for it', leave: 'Leave it' },
  },
  trader: {
    title: 'Trader',
    says: (_, __, open) => (open.includes('trade') ? 'He has looked at what you carry, and makes you an offer.' : 'You no longer have what he asked for.'),
    options: { trade: 'Trade', leave: 'No, thank you' },
  },
  fork: {
    title: 'Forking paths',
    says: (_, run, open) => (open.includes('fork_across')
      ? open.includes('fork_advance') ? 'One path stays on this level. The other goes up. You have to take one now.' : 'The path up is closed to you. The other stays on this level, and you have to take it now.'
      : open.includes('fork_advance') ? 'You know all of this level, so there is only the path up. You have to take it now.' : 'You know all of this level, and the path up is closed to you.'),
    options: { fork_across: 'Stay on this level', fork_advance: 'Go up', leave: 'Go on' },
  },
  entropy: {
    title: 'Entropy',
    says: (_, run) => `Something large feeds on the Motes here. Beat the Entropy Elemental, and all ${(run.haul.motes ?? 0).toLocaleString('en')} of your Motes double.`,
    options: { challenge: 'Fight it', leave: 'Sneak away' },
  },
  prepare: {
    title: 'A quiet place',
    says: () => 'Rest, and get all your Hearts back. But then the next roll is a Fight.',
    options: { rest: 'Rest', leave: 'Go on' },
  },
  detour: {
    title: 'A detour home',
    says: (_, run) => `Go home now with everything you found. Whoever climbs next starts with ${run.hearts} more ${run.hearts === 1 ? 'Heart' : 'Hearts'}.`,
    options: { retire: 'Take it home', leave: 'Go on' },
  },
  stash: {
    title: 'A hollow tree',
    says: () => 'Hide everything you carry at the Fishing Hole on level 3. It stays there, even if you fall, until somebody explores it again.',
    options: { hide: 'Hide it all', leave: 'Keep it' },
  },
  final_battle: {
    title: 'A challenge',
    says: () => 'One battle, against anything from any level. Win it, and the temple keeps one prize more for you.',
    options: { challenge: 'Accept', leave: 'Decline' },
  },
  season: {
    title: 'Doubling season',
    says: () => 'Half the time it doubles. Half the time it is gone.',
    options: { risk: 'Double or nothing', keep: 'Keep it', leave: 'Stop here' },
  },
  dare_drop: {
    title: 'It sinks into the bog',
    says: ({ d, dare }) => `Take 1 to ${d} Motes and go. Or reach into the bog for 1 to ${dare}: 1 time in 4 it costs 2 Hearts.`,
    options: { take: 'Take what is here', dare: 'Reach into the bog' },
  },
};

/** Young ones that can be tamed: how many points it takes, whose picture it is, and the zone where an Explore can find it. The lure is made in the same way, but is no pet. */
export const TAMES = {
  sap_sipper: { name: 'Sap Sipper', need: 10, art: 'bog_bug', place: '1A' },
  toxic_hydra: { name: 'Toxic Hydra', need: 10, art: 'hydra', place: '2C' },
  mire_mantis: { name: 'Mire Mantis', need: 12, art: 'mantis', place: '3A' },
  viralmander: { name: 'Viralmander', need: 12, art: 'viralmander', place: '4C' },
  bramble_terrorhound: { name: 'Bramble Terrorhound', need: 20, art: 'bramble_terrorhound', place: '5B' },
  lure: { name: 'Maiev Bramblelure', need: 10, art: null, place: '3B' },
};
export const PETS = Object.keys(TAMES).filter((id) => id !== 'lure');

/** What can be answered, with its words: { id: label } */
export const labelsOf = (ask, run) => { const { options } = ASKS[ask.kind]; return typeof options === 'function' ? options(ask, run) : options; };
