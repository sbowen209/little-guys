/**
 * @file data/asks.js
 * @description The questions a find can put to you, in words. What an answer does is in rules/events.js.
 *
 *   ASKS[kind] = { title, says(ask, run), options: { id: { label, hint(ask, run)? } } }
 *     ask    what the run keeps while you think: { kind, times, ... }
 */

const nth = (times) => `${times * 20}%`;

export const ASKS = {
  bandits: {
    title: 'Bandit outpost',
    says: ({ times }) => `Nobody home, so far. Look again? ${nth(times)} chance that a Poacher comes back.`,
    options: { search: { label: 'Search again' }, leave: { label: 'Leave' } },
  },
  mote_city: {
    title: 'Mote City',
    says: ({ times }) => `Motes everywhere. Take more? ${nth(times)} chance that an Entropy Elemental minds.`,
    options: { search: { label: 'Take more' }, leave: { label: 'Leave' } },
  },
  plants: {
    title: 'Toxic plants',
    says: ({ times }) => `Taste one? Half the time it gives a Heart, even past your full number. Half the time it takes one. ${3 - times} left.`,
    options: { taste: { label: 'Taste one' }, leave: { label: 'Leave them' } },
  },
  poison_swamp: {
    title: 'Poison Swamp',
    says: () => 'Every time you reach in you get 1 Poison Sludge, and half the time it costs a Heart.',
    options: { dare: { label: 'Reach in' }, leave: { label: 'Leave it' } },
  },
  toxic_swamp: {
    title: 'Toxic Swamp',
    says: () => 'Every time you reach in you get 1 Toxic Sludge, and 1 time in 4 it costs 2 Hearts.',
    options: { dare: { label: 'Reach in' }, leave: { label: 'Leave it' } },
  },
  seed: {
    title: 'Swamp Seed',
    says: () => 'A seed, deep in the mud. Roll 1d6: a 5 or 6 gets it, anything lower costs 2 Hearts.',
    options: { dare: { label: 'Reach for it' }, leave: { label: 'Leave it' } },
  },
  trader: {
    title: 'Trader',
    says: () => 'He swaps flowers for flowers and food for food, one for one. For 50 Delc he lets you draw a Treasure of this zone.',
    options: {
      buy: { label: 'Treasure, 50 Delc' }, red_to_blue: { label: 'Red to Blue' }, blue_to_red: { label: 'Blue to Red' },
      mount_to_pet: { label: 'Mount to Pet Food' }, pet_to_mount: { label: 'Pet to Mount Food' }, leave: { label: 'Move on' },
    },
  },
  fork: {
    title: 'Forking paths',
    says: () => 'One path stays on this level. The other goes up. You have to take one now.',
    options: { fork_across: { label: 'Stay on this level' }, fork_advance: { label: 'Go up' } },
  },
  entropy: {
    title: 'Entropy',
    says: (_, run) => `Something large feeds on the Motes here. Beat the Entropy Elemental, and all ${(run.haul.motes ?? 0).toLocaleString('en')} of your Motes double.`,
    options: { challenge: { label: 'Fight it' }, leave: { label: 'Sneak away' } },
  },
  prepare: {
    title: 'A quiet place',
    says: () => 'Rest, and get all your Hearts back. But then the next roll is a Fight.',
    options: { rest: { label: 'Rest' }, leave: { label: 'Go on' } },
  },
  detour: {
    title: 'A detour home',
    says: (_, run) => `Go home now with everything you found. Next cycle, somebody starts with ${run.hearts} more ${run.hearts === 1 ? 'Heart' : 'Hearts'}.`,
    options: { retire: { label: 'Take it home' }, leave: { label: 'Go on' } },
  },
  stash: {
    title: 'A hollow tree',
    says: () => 'Hide everything you carry at the lake on level 3. It stays there, even if you fall, until somebody explores the lake again.',
    options: { hide: { label: 'Hide it all' }, leave: { label: 'Keep it' } },
  },
  final_battle: {
    title: 'A challenge',
    says: () => 'One battle, against anything from any level. Win it, and the temple keeps one prize more for you.',
    options: { challenge: { label: 'Accept' }, leave: { label: 'Decline' } },
  },
  season: {
    title: 'Doubling season',
    says: () => 'Half the time it doubles. Half the time it is gone.',
    options: { risk: { label: 'Double or nothing' }, keep: { label: 'Keep it' }, leave: { label: 'Stop here' } },
  },
  dare_drop: {
    title: 'It sinks into the bog',
    says: ({ d, dare }) => `Take 1d${d} Motes and go. Or reach into the bog for 1d${dare}: 1 time in 4 it costs 2 Hearts.`,
    options: { take: { label: 'Take what is here' }, dare: { label: 'Reach into the bog' } },
  },
};

/** Young ones that can be tamed: how many points it takes, and whose picture it is. */
export const TAMES = {
  sap_sipper: { name: 'Sap Sipper', need: 10, art: 'bog_bug' },
  toxic_hydra: { name: 'Toxic Hydra', need: 10, art: 'hydra' },
  mire_mantis: { name: 'Mire Mantis', need: 12, art: 'mantis' },
  viralmander: { name: 'Viralmander', need: 12, art: 'viralmander' },
  bramble_terrorhound: { name: 'Bramble Terrorhound', need: 20, art: 'bramble_terrorhound' },
  lure: { name: 'Fishing Lure', need: 10, art: null },
};
