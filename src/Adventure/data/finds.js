/**
 * @file data/finds.js
 * @description What Explore and Treasure can turn up, from Little Guys 4.0: six of each in every zone, in the sheet's order,
 * so a roll of 1d6 picks one. tests/swamp.test.mjs holds them against docs/swamp/RULES.md.
 *
 *   find = { does: [effect, ...] }                  what the sheet says in so many words
 *          { does, says, sheet }                    something of its own. `says` is for the player, `sheet` the sheet's own wording
 *   effect, one of these. An `ask`, a fight or a way out is always the last of its list. rules/events.js does them
 *     { loot, n } or { loot, d }     n of it, or a roll of 1d(d)          { oneOf: [item, item] }   one of the two
 *     { hurt, chance? }              Hearts lost, 1 time in `chance`      { heal }  { power }       for the rest of the cycle
 *     { passive: true }              the zone's own danger, once more     { luck: 1 }               a reroll, for anything but a fight
 *     { nextTreasure: 'double' }     or 'lost'                            { toxicNext: true }       Toxic in the next fight
 *     { immune: true }               to poison and toxic, all run         { vaccine: true }         50 more Power against Viralphages
 *     { tame, d }                    points towards taming                { wax: 4 }                for fishing
 *     { bushes, sides }              so many brambles roll against you    { foresee: true }         three rolls of a zone above
 *     { shuffle: true }              the next zone here gets other rolls  { abnormal: true }        the next zone is one of level 5
 *     { unclear: true }              everything here starts over          { move: true }            to another zone on this level
 *     { perWin }  { perFull }  { perClear }                               for every fight won, full clear or clear so far
 *     { stack: 'lose' }              a random stack. Or 'double', 'shake' { windfall: 'A' }         a Treasure of every such zone below
 *     { encounter: true }            a fight, or a Treasure if you fought { ask }                   a question, see data/asks.js
 *     { fish: true }                 the fishing hole                     { finish: true }          the run is over, without your haul
 *     { temple: true }               straight to the temple
 */

/** What happens every time you Explore in a zone, by column. */
export const PASSIVES = {
  A: { name: 'Poison Swamp', does: [{ hurt: 1, chance: 2 }], says: 'Exploring here costs a Heart half the time.' },
  B: { name: 'Rest and Relaxation', does: [{ heal: 1, chance: 4 }], says: 'Exploring here gives a Heart back 1 time in 4.' },
  C: { name: 'Toxic Bog', does: [{ hurt: 2, chance: 4 }], says: 'Exploring here costs 2 Hearts 1 time in 4.' },
};

const does = (...effects) => ({ does: effects });
/** Something the sheet only names. */
const event = (sheet, says, ...effects) => ({ says, sheet, does: effects });
const loot = (item, d) => does({ loot: item, d });
const some = (item, n = 1) => does({ loot: item, n });
const poisoned = does({ hurt: 1, chance: 2 });
const nothing = does();
const power = (n) => does({ power: n });
const heal = (n) => does({ heal: n });
const seed = does({ oneOf: ['red_seed', 'blue_seed'] });

const toxicNext = event('Gain Toxic next Battle', 'A foul mist clings to you. You will be Toxic in your next fight.', { toxicNext: true });
const reroll = event('Gain 1 OOC Reroll', 'You feel lucky: one reroll, for anything but a fight.', { luck: 1 });
const trader = event('Trader', 'A trader has set up between the trees, and looks at your bag.', { ask: 'trader' });
const moveOn = event('Immediately Advance to a different Zone in this level', 'The ground gives way and carries you off.', { move: true });
const fishing = event('Fishing', 'Something large moves under the water. Time to fish.', { fish: true });
const surprise = event('Unexpected Encounter', 'You are not alone here.', { encounter: true });
const flower = (sheet, item, says, ...effects) => event(`Zone Flower (${sheet}`, says, ...effects, { loot: item, n: 1 });
/** Picking it stirs up the zone: its own danger comes once more, and only then the flower is yours. */
const stirs = { passive: true };
const poppy = flower('Poison Poppy) - Proc Passive', 'poison_poppy', 'A Poison Poppy. Picking it stirs up the swamp.', stirs);
const bush = flower('Bramble Bush) - Fight 6d80', 'bramble_bush', 'A Bramble Bush, and six thorny branches that fight back.', { bushes: 6, sides: 80 });
const spewer = flower('Tox Spewer) - Proc Passive', 'tox_spewer', 'A Tox Spewer. Picking it stirs up the bog.', stirs);
const thistle = flower('Poison Thistlevine) - Proc Passive', 'poison_thistlevine', 'Poison Thistlevine. Picking it stirs up the swamp.', stirs);
const toxicThistle = flower('Toxic Thistlevine) - Proc Passive', 'toxic_thistlevine', 'Toxic Thistlevine. Picking it stirs up the bog.', stirs);
const iris = flower('Pink Iris)', 'pink_iris', 'A Pink Iris, all on its own.');
/** The zone's own event. What it does is in the notes beside each level of RULES.md. */
const special = (says, ...effects) => event('Zone Specific', says, ...effects);

export const EXPLORE = {
  '1A': [event('Next Treasure found is doubled', 'A good sign: the next Treasure will be doubled.', { nextTreasure: 'double' }), poisoned, reroll, power(-10), poppy, special('A young Sap Sipper watches you.', { tame: 'sap_sipper', d: 4 })],
  '1B': [event('Pre-determine rolls for a random zone next level', 'From a tall tree you see what waits on the next level.', { foresee: true }), event('Fight 6d80 Bramble Bushes', 'Six Bramble Bushes close in.', { bushes: 6, sides: 80 }), heal(1), loot('sigil_dust', 20), bush, special('A bandit outpost, and nobody seems to be home.', { loot: 'delc', d: 50 }, { ask: 'bandits' })],
  '1C': [event('Next Treasure found is lost', 'A bad sign: the next Treasure will be lost.', { nextTreasure: 'lost' }), event('Unclear all cleared rolls in this zone, including Explore', 'You walk in circles. Everything here starts over.', { unclear: true }), moveOn, toxicNext, spewer, special('Toxic plants. They might heal you, or not.', { ask: 'plants' })],
  '2A': [poisoned, event('Poison Swamp', 'Deep poison, with sludge for whoever dares.', { ask: 'poison_swamp' }), power(-20), trader, poppy, special('A spring that protects from all poison.', { immune: true })],
  '2B': [heal(1), reroll, loot('sigil_dust', 40), power(10), bush, special('The paths ahead shift and change. You have to see where they lead.', { shuffle: true })],
  '2C': [does({ hurt: 2, chance: 4 }), event('Toxic Swamp', 'Deep toxic water, with sludge for whoever dares.', { ask: 'toxic_swamp' }), moveOn, trader, spewer, special('A young Toxic Hydra.', { tame: 'toxic_hydra', d: 4 })],
  '3A': [trader, event('Forking Paths', 'The path forks.', { ask: 'fork' }), power(-20), event('Entropy', 'The air crackles with Motes, and something else.', { loot: 'motes', d: 300 }, { ask: 'entropy' }), thistle, special('A Mire Mantis keeps its distance.', { tame: 'mire_mantis', d: 4 })],
  '3B': [fishing, fishing, fishing, fishing, fishing, special('Part of an old fishing lure.', { tame: 'lure', d: 4 })],
  '3C': [event('Proc Toxic, then gain Toxic next Battle', 'The bog reaches for you, and follows you into your next fight.', stirs, { toxicNext: true }), heal(2), event('Abnormality', 'Something is wrong here. The next zone will be like level 5.', { abnormal: true }), event('Swamp Seed', 'A seed in the mud, just out of reach.', { ask: 'seed' }), toxicThistle, special('A plant that protects from every Viralphage.', stirs, { vaccine: true })],
  '4A': [loot('sigil_dust', 30), event('Misplaced - Lose a random stack of resources', 'Your bag has a hole in it.', { stack: 'lose' }), event('Preparation', 'A quiet place to rest, before a fight.', { ask: 'prepare' }), event('Mount Food Seed', 'A seed that grows Mount Food.', { loot: 'mount_food_seed', n: 1 }), thistle, special('A detour that leads home.', { ask: 'detour' })],
  '4B': [event('1 EXP for each battle won this cycle', 'You think back on the fights you have won.', { perWin: 'exp' }), event('Windfall - Double a random stack of resources', 'A windfall: more of something you have.', { stack: 'double' }), loot('sigil_dust', 100), trader, iris, special('A hollow tree, good for hiding a haul.', { ask: 'stash' })],
  '4C': [loot('sigil_dust', 30), event('Mote City', 'Motes everywhere, and something that guards them.', { loot: 'motes', d: 100 }, { ask: 'mote_city' }), event('Shakeup', 'Everything in your bag is thrown about.', { stack: 'shake' }), event('Pet Food Seed', 'A seed that grows Pet Food.', { loot: 'pet_food_seed', n: 1 }), toxicThistle, special('A Viralmander looks up.', { tame: 'viralmander', d: 4 })],
  '5A': [surprise, event('50 Motes for each full clear', 'Motes, for every zone you cleared in full.', { perFull: 50 }), event('Poison Catastrophe - End Run', 'The poison rises, too fast to outrun. It carries you home, and takes everything you carry.', { finish: true }), event('Poison Windfall', 'Treasure from every Poison Swamp below.', { windfall: 'A' }), flower('Face Melter)', 'face_melter', 'A Face Melter. Best not to smell it.'), special('Something calls you out.', { ask: 'final_battle' })],
  '5B': [some('sigil'), event('Pass Go - Go to final treasure', 'A straight path to the temple.', { temple: true }), event('Pole Wax - +1d4 to a fishing roll', 'Wax for a fishing rod.', { wax: 4 }), trader, iris, special('A young Bramble Terrorhound lies in wait.', { tame: 'bramble_terrorhound', d: 4 })],
  '5C': [surprise, event('Lose 50 Motes for each clear', 'The bog wants Motes, for every zone you cleared.', { perClear: -50 }), event('Toxic Catastrophe - End Run', 'The bog rises, too fast to outrun. It carries you home, and takes everything you carry.', { finish: true }), event('Toxic Windfall', 'Treasure from every Toxic Bog below.', { windfall: 'C' }), flower('Purple Death)', 'purple_death', 'A Purple Death. The name says enough.'), special('Double or nothing, for everything in your bag.', { ask: 'season' })],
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
