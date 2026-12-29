/**
 * @file data/asks.js
 * @description The questions a find can put to you, in words. What an answer does is in rules/events.js.
 *
 *   ASKS[kind] = { title, says(ask, run, open), options }     options is { id: label }, or a function of (ask, run) that gives one. `open` is what can be chosen
 *     ask    what the run keeps while you think: { kind, times, ... }
 */

import { ALLIES } from './allies.js';
import { FISH, fishOf } from './fish.js';
import { ZONE_NAMES } from './swamp.js';
import { RIDDLES } from './badges.js';
import { FINDS } from './finds.js';
import { ITEMS } from './items.js';

const nth = (times) => `${times * 20}%`;

/** A Treasure in a few words, before it is rolled. */
const inWords = ({ does, says }) => {
  if (!does.length) return 'Nothing';
  if (does[0].hurt) return 'Poison';
  if (says) return 'A foul mist';
  return does.map(({ loot, oneOf, n, d }) => (oneOf ? oneOf.map((id) => ITEMS[id].one).join(' or ') : `${d ? `1d${d}` : n} ${n === 1 ? ITEMS[loot].one : ITEMS[loot].many}`)).join(' and ');
};

export const ASKS = {
  ally: {
    title: 'Rolling for support',
    says: ({ who }) => who.map((id) => `${ALLIES[id].name}: ${ALLIES[id].says}`),
    options: ({ who }) => ({ ...Object.fromEntries(who.map((id) => [id, ALLIES[id].name])), leave: 'No support' }),
  },
  opponent: {
    title: 'Pick your opponent',
    says: () => 'They stand beside the zone, and wait for you to point.',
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
  steer: {
    title: 'You have a say',
    says: ({ what }, { ally }) => `${ALLIES[ally].name} can decide what this ${what === 'treasure' ? 'Treasure' : 'Explore'} is, once in this run. Or let the die decide.`,
    options: ({ what, place, picks }) => ({ ...Object.fromEntries(picks.map((at) => [`steer_${at}`, inWords(FINDS[what][place][at - 1])])), steer_0: 'Roll for it' }),
  },
  where: {
    title: 'Where to?',
    says: ({ by }) => (by === 'potion' ? 'The potion shows you the way. Choose the next zone.' : 'The Explorer knows every path. Choose the next zone, once in this run.'),
    options: ({ ways }) => ({ ...Object.fromEntries(ways.map((id) => [`to_${id}`, `${ZONE_NAMES[id[1]]} ${id[0]}`])), leave: 'Not yet' }),
  },
  conceal: {
    title: 'It has not seen you',
    says: () => 'With the potion of Concealment you can slip away, and roll again.',
    options: { slip: 'Slip away', face: 'Fight it' },
  },
  catch: {
    title: 'On the line',
    says: ({ on }) => fishOf(on.fish).says,
    options: { cast: 'Pull', let_go: 'Let it go' },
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
    title: 'Poison Swamp',
    says: () => 'Every time you reach in you get 1 Poison Sludge, and half the time it costs a Heart.',
    options: { dare: 'Reach in', leave: 'Leave it' },
  },
  toxic_swamp: {
    title: 'Toxic Swamp',
    says: () => 'Every time you reach in you get 1 Toxic Sludge, and 1 time in 4 it costs 2 Hearts.',
    options: { dare: 'Reach in', leave: 'Leave it' },
  },
  seed: {
    title: 'Swamp Seed',
    says: () => 'A seed, deep in the mud. Roll 1d6: a 5 or 6 gets it, anything lower costs 2 Hearts.',
    options: { dare: 'Reach for it', leave: 'Leave it' },
  },
  trader: {
    title: 'Trader',
    says: () => 'He swaps flowers for flowers and food for food, one for one. For 50 Delc he lets you draw a Treasure of this zone.',
    options: {
      buy: 'Treasure, 50 Delc', red_to_blue: 'Red to Blue', blue_to_red: 'Blue to Red',
      mount_to_pet: 'Mount to Pet Food', pet_to_mount: 'Pet to Mount Food', leave: 'Move on',
    },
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
    says: () => 'Hide everything you carry at the lake on level 3. It stays there, even if you fall, until somebody explores the lake again.',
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
    says: ({ d, dare }) => `Take 1d${d} Motes and go. Or reach into the bog for 1d${dare}: 1 time in 4 it costs 2 Hearts.`,
    options: { take: 'Take what is here', dare: 'Reach into the bog' },
  },
};

/** Young ones that can be tamed: how many points it takes, and whose picture it is. */
export const TAMES = {
  sap_sipper: { name: 'Sap Sipper', need: 10, art: 'bog_bug' },
  toxic_hydra: { name: 'Toxic Hydra', need: 10, art: 'hydra' },
  mire_mantis: { name: 'Mire Mantis', need: 12, art: 'mantis' },
  viralmander: { name: 'Viralmander', need: 12, art: 'viralmander' },
  bramble_terrorhound: { name: 'Bramble Terrorhound', need: 20, art: 'bramble_terrorhound' },
  lure: { name: 'Maiev Bramblelure', need: 10, art: null },
};

/** What can be answered, with its words: { id: label } */
export const labelsOf = (ask, run) => { const { options } = ASKS[ask.kind]; return typeof options === 'function' ? options(ask, run) : options; };
