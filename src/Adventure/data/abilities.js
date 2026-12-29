/**
 * @file data/abilities.js
 * @description What each enemy's ability is called and does, in words for the player. What it does in a fight is in
 * rules/fight.js. The numbers come from data/swamp.js. The sheet has no names for abilities: these are ours, not confirmed.
 */

const NAMES = {
  poison: 'Poison', first_strike: 'First Strike', wither: 'Wither', vulnerable: 'Expose', rage: 'Rage', ambush: 'Not Alone', toxic: 'Toxic', regrow: 'Regrowth',
  heavy: 'Crushing Blow', thorns: 'Thorns', acid: 'Burning Blood', backlash: 'Burst', brambles: 'Brambles', sap: 'Power Drain', last_breath: 'Last Breath',
  rise: 'Rise Again', plague: 'Plague', chaos: 'Chaos', overgrowth: 'Overgrowth', none: 'No Tricks',
};

const SAYS = {
  poison: () => 'When it hits you, half the time you lose another Heart.',
  first_strike: () => 'Rolls twice on its first attack and keeps the higher one.',
  wither: ({ power }) => `Each hit costs you ${power} Power for the rest of the cycle.`,
  vulnerable: () => 'If it hits you, the next harm outside a fight costs 1 more Heart.',
  rage: ({ power }) => `Has ${power} more Power when it is down to 1 Heart.`,
  ambush: () => 'When it falls, 1 time in 4 another Level 1 fight starts.',
  toxic: () => 'Its hits make you Toxic: after each round, 1 time in 4 you lose a Heart.',
  regrow: ({ hearts }) => `After each round, 1 time in 4 it grows back ${hearts === 1 ? 'a Heart' : `${hearts} Hearts`}.`,
  heavy: ({ from }) => `A roll of ${from} or more always wins, and costs you 2 Hearts.`,
  thorns: ({ upTo }) => `Hit it with a roll of ${upTo} or less and you lose a Heart too.`,
  acid: () => 'When you hit it, 1 time in 4 you lose a Heart.',
  backlash: () => 'When you hit it, it rolls once for each Heart it has lost. A 1 in 4 on any of them costs you a Heart.',
  brambles: ({ upTo, power }) => `When you hit it, up to ${upTo} brambles with ${power} Power strike back, one by one.`,
  sap: ({ power }) => `Each hit you land costs you ${power} Power for this fight.`,
  last_breath: () => 'When it falls, each Heart you have left is lost half the time.',
  rise: ({ power }) => (power
    ? `The first time it falls, you roll against ${power} Power for each of its Hearts. It gets back every one you lose.`
    : 'The first time it falls, each of its Hearts comes back 1 time in 4.'),
  plague: () => 'When it falls you turn Toxic, and a Viralphage from the level below attacks.',
  chaos: () => 'After each round, each of your Hearts is lost 1 time in 8.',
  overgrowth: () => 'After each round, 1 time in 4 it gets a Heart back, and 1 time in 4 you lose one.',
  none: () => 'Only a great many teeth.',
};

/** All that do something. */
export const ABILITY_IDS = Object.keys(SAYS).filter((id) => id !== 'none');
export const says = (ability) => SAYS[ability.id](ability);
export const nameOf = (id) => NAMES[id];
