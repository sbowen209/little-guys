/**
 * @file data/finds.js
 * @description What Explore and Treasure can turn up, from Little Guys 4.0: six of each in every zone, in the sheet's order,
 * so a roll of 1d6 picks one. tests/swamp.test.mjs holds them against docs/swamp/RULES.md.
 *
 *   find = { does: [effect, ...] }          happens by itself
 *          { says, sheet, later: true }     not in the game yet: step 4 of docs/swamp/PLAN.md. `sheet` is the sheet's own wording
 *   effect = { loot, n } or { loot, d }     n of it, or a roll of 1d(d)
 *            { oneOf: [item, item] }        one of the two
 *            { hurt, chance? }              Hearts lost, 1 time in `chance` if it has one
 *            { heal }  { power }            Hearts back, and Power for the rest of the cycle
 */

/** What happens every time you Explore in a zone, by column. */
export const PASSIVES = {
  A: { name: 'Poison Swamp', does: [{ hurt: 1, chance: 2 }], says: 'Exploring here costs a Heart half the time.' },
  B: { name: 'Rest and Relaxation', does: [{ heal: 1, chance: 4 }], says: 'Exploring here gives a Heart back 1 time in 4.' },
  C: { name: 'Toxic Bog', does: [{ hurt: 2, chance: 4 }], says: 'Exploring here costs 2 Hearts 1 time in 4.' },
};

const does = (...effects) => ({ does: effects });
const later = (sheet, says) => ({ says, sheet, later: true });
const loot = (item, d) => does({ loot: item, d });
const some = (item, n = 1) => does({ loot: item, n });
const poisoned = does({ hurt: 1, chance: 2 });
const nothing = does();
const power = (n) => does({ power: n });
const heal = (n) => does({ heal: n });
const seed = does({ oneOf: ['red_seed', 'blue_seed'] });

const toxicNext = later('Gain Toxic next Battle', 'A foul mist clings to you. It will make you Toxic in your next fight.');
const reroll = later('Gain 1 OOC Reroll', 'You feel lucky: one reroll, for anything but a fight.');
const trader = later('Trader', 'A trader has set up between the trees.');
const moveOn = later('Immediately Advance to a different Zone in this level', 'The ground gives way and carries you to another zone.');
const fishing = later('Fishing', 'Something large moves under the water. A place to fish.');
const surprise = later('Unexpected Encounter', 'You are not alone here.');
const flower = (sheet, says) => later(`Zone Flower (${sheet}`, says);
const poppy = flower('Poison Poppy) - Proc Passive', 'Poison Poppies grow here, and picking them stirs up the swamp.');
const bush = flower('Bramble Bush) - Fight 6d80', 'A Bramble Bush, with six thorny branches that fight back.');
const spewer = flower('Tox Spewer) - Proc Passive', 'A Tox Spewer. Picking it stirs up the bog.');
const thistle = flower('Poison Thistlevine) - Proc Passive', 'Poison Thistlevine. Picking it stirs up the swamp.');
const toxicThistle = flower('Toxic Thistlevine) - Proc Passive', 'Toxic Thistlevine. Picking it stirs up the bog.');
const iris = flower('Pink Iris)', 'A Pink Iris, all on its own.');
/** The zone's own event. What it does is in the notes beside each level of RULES.md. */
const special = (says) => later('Zone Specific', says);

export const EXPLORE = {
  '1A': [later('Next Treasure found is doubled', 'A good sign: the next Treasure will be doubled.'), poisoned, reroll, power(-10), poppy, special('A Sap Sipper watches you. It might be tamed.')],
  '1B': [later('Pre-determine rolls for a random zone next level', 'From a tall tree you can see what waits on the next level.'), later('Fight 6d80 Bramble Bushes', 'Six Bramble Bushes close in.'), heal(1), loot('sigil_dust', 20), bush, special('A bandit outpost, and nobody seems to be home.')],
  '1C': [later('Next Treasure found is lost', 'A bad sign: the next Treasure will be lost.'), later('Unclear all cleared rolls in this zone, including Explore', 'You walk in circles. Everything here starts over.'), moveOn, toxicNext, spewer, special('Toxic plants. They might heal you, or not.')],
  '2A': [poisoned, later('Poison Swamp', 'Deep poison, with sludge for whoever dares.'), power(-20), trader, poppy, special('A spring that protects from all poison.')],
  '2B': [heal(1), reroll, loot('sigil_dust', 40), power(10), bush, special('The paths ahead shift and change.')],
  '2C': [does({ hurt: 2, chance: 4 }), later('Toxic Swamp', 'Deep toxic water, with sludge for whoever dares.'), moveOn, trader, spewer, special('A young Toxic Hydra. It might be tamed.')],
  '3A': [trader, later('Forking Paths', 'The path forks. You could go on, or go up.'), power(-20), later('Entropy', 'The air crackles with Motes, and something else.'), thistle, special('A Mire Mantis keeps its distance. It might be tamed.')],
  '3B': [fishing, fishing, fishing, fishing, fishing, special('Part of an old fishing lure.')],
  '3C': [later('Proc Toxic, then gain Toxic next Battle', 'The bog reaches for you, and follows you into your next fight.'), heal(2), later('Abnormality', 'Something is wrong here. The next zone will be like level 5.'), later('Swamp Seed', 'A seed in the mud, just out of reach.'), toxicThistle, special('A plant that protects from every Viralphage.')],
  '4A': [loot('sigil_dust', 30), later('Misplaced - Lose a random stack of resources', 'Your bag has a hole in it.'), later('Preparation', 'A quiet place to rest, before a fight.'), later('Mount Food Seed', 'A seed that grows Mount Food.'), thistle, special('A detour that leads home.')],
  '4B': [later('1 EXP for each battle won this cycle', 'You think back on the fights you have won.'), later('Windfall - Double a random stack of resources', 'A windfall: more of something you have.'), loot('sigil_dust', 100), trader, iris, special('A hollow tree, good for hiding a haul.')],
  '4C': [loot('sigil_dust', 30), later('Mote City', 'Motes everywhere, and something that guards them.'), later('Shakeup', 'Everything in your bag is thrown about.'), later('Pet Food Seed', 'A seed that grows Pet Food.'), toxicThistle, special('A Viralmander looks up. It might be tamed.')],
  '5A': [surprise, later('50 Motes for each full clear', 'Motes for every zone you cleared in full.'), later('Poison Catastrophe - End Run', 'The poison rises, too fast to outrun.'), later('Poison Windfall', 'Treasure from every Poison Swamp below.'), flower('Face Melter)', 'A Face Melter. Best not to smell it.'), special('A challenge: one more battle, for a greater prize.')],
  '5B': [some('sigil'), later('Pass Go - Go to final treasure', 'A straight path to the temple.'), later('Pole Wax - +1d4 to a fishing roll', 'Wax for a fishing rod.'), trader, iris, special('A Bramble Terrorhound lies in wait. It might be tamed.')],
  '5C': [surprise, later('Lose 50 Motes for each clear', 'The bog wants Motes for every zone you cleared.'), later('Toxic Catastrophe - End Run', 'The bog rises, too fast to outrun.'), later('Toxic Windfall', 'Treasure from every Toxic Bog below.'), flower('Purple Death)', 'A Purple Death. The name says enough.'), special('Double or nothing, for everything in your bag.')],
};

const flowers = (d) => [loot('red_flower', d), loot('blue_flower', d)];
const bothFlowers = (d) => does({ loot: 'red_flower', d }, { loot: 'blue_flower', d });

export const TREASURE = {
  '1A': [poisoned, loot('poison_sludge', 4), ...flowers(10), loot('motes', 100), loot('mount_food', 10)],
  '1B': [nothing, some('exp', 2), ...flowers(10), loot('motes', 100), loot('delc', 50)],
  '1C': [toxicNext, loot('toxic_sludge', 4), ...flowers(10), loot('motes', 100), loot('pet_food', 10)],
  '2A': [poisoned, loot('poison_sludge', 8), ...flowers(20), loot('motes', 200), loot('mount_food', 20)],
  '2B': [nothing, bothFlowers(10), loot('motes', 200), loot('delc', 100), some('exp', 4), seed],
  '2C': [toxicNext, loot('toxic_sludge', 8), ...flowers(20), loot('motes', 200), loot('pet_food', 20)],
  '3A': [poisoned, ...flowers(30), loot('poison_sludge', 12), loot('motes', 300), loot('mount_food', 30)],
  '3B': [nothing, bothFlowers(20), loot('motes', 300), loot('delc', 150), some('exp', 6), seed],
  '3C': [toxicNext, ...flowers(30), loot('toxic_sludge', 12), loot('motes', 300), loot('pet_food', 30)],
  '4A': [poisoned, ...flowers(50), loot('poison_sludge', 16), loot('motes', 500), loot('mount_food', 50)],
  '4B': [nothing, loot('yellow_flower', 10), loot('motes', 500), loot('delc', 250), does({ loot: 'red_seed', n: 1 }, { loot: 'blue_seed', n: 1 }), some('yellow_seed')],
  '4C': [toxicNext, ...flowers(50), loot('toxic_sludge', 16), loot('motes', 500), loot('pet_food', 50)],
  '5A': [poisoned, ...flowers(100), loot('yellow_flower', 20), loot('motes', 1000), loot('mount_food', 100)],
  '5B': [loot('motes', 1000), loot('delc', 500), seed, some('yellow_seed'), some('exp', 15), loot('green_flower', 10)],
  '5C': [toxicNext, ...flowers(100), loot('yellow_flower', 20), loot('motes', 1000), loot('pet_food', 100)],
};

/** In the temple: all of these, and one of the prizes by a roll of 1d6. */
export const TEMPLE_CHEST = [{ loot: 'black_flower', n: 1 }, { loot: 'sigil', n: 1 }, { loot: 'exp', d: 50 }, { loot: 'delc', d: 500 }, { loot: 'motes', d: 1000 }];
export const PRIZES = ['toxic_tauros', 'swamp_eevee', 'potion_plant', 'blessed_item', 'maiev_statue', 'rare_pet'];

export const FINDS = { explore: EXPLORE, treasure: TREASURE };
