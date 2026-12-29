/**
 * @file data/heroes.js
 * @description The five heroes, from Little Guys 4.0. `power` is their Power at level 1, 2 and so on, as
 * far as they have been rolled for. PASSIVES is what each can do: `sheet` is the sheet's own wording, and tests hold it there.
 */

export const HEROES = {
  marinska: { name: 'Marinska', hearts: 5, power: [180, 184, 194, 198] },
  gil: { name: 'Gil', hearts: 5, power: [200, 207, 212, 217, 222, 225, 233, 239, 244] },
  tornado_werewolf: { name: 'Tornado Werewolf', hearts: 5, power: [210, 213, 215, 221, 229] },
  crocagator: { name: 'Crocagator', hearts: 5, power: [190, 194, 201, 211, 218] },
  shiva: { name: 'Shiva', hearts: 5, power: [220, 226, 228, 230, 234, 235, 241] },
};

/** The highest level a hero has a Power for, which is where they are in the sheet. */
export const topLevel = (id) => HEROES[id].power.length;
export const powerAt = (id, level) => HEROES[id].power[level - 1];

/** `does` names it in the rules: rules/fight.js, rules/run.js and rules/events.js. */
const passive = (does, name, says, sheet) => ({ does, name, says, sheet });
export const PASSIVES = {
  marinska: [
    passive('leech', 'Blood thirst', 'When you hit, 1 time in 4 you get a Heart back.', 'When dealing dmg, has a 1/4 chance to gain 1 Heart'),
    passive('sacrifice', 'Blood price', 'Give a Heart to roll again. Never in a fight, or to get out of one.', "May lose 1 Heart to reroll a dice that isn't a combat roll or a discover roll that leads to combat"),
  ],
  gil: [
    passive('last_stand', 'Last stand', '50 more Power while you have 1 Heart left.', 'Gain +50 HP at 1 Heart left'),
    passive('cultivate', 'Cultivation', 'In every new zone, 1 time in 4 a flower blooms and gives you a Treasure. Once a run.', 'When entering a new zone, roll a Cultivation Roll. If successful, gain a Treasure from that zone. Only 1 Flower can bloom per run'),
    passive('bloom', 'Thorned blade', 'Once a run, before a fight: 1 time in 4 it costs the enemy 2 Hearts, and 2 times in 4 if a flower bloomed.', 'Once per cycle, when a Fight starts, may roll 1d4+Flowers Bloomed. On a 4+, inflict 2 dmg'),
  ],
  tornado_werewolf: [
    passive('gale', 'Gale', '1 time in 4 the enemy loses 2 Hearts before the fight begins.', 'Has a 1/4 chance to deal 2 dmg at the start of a Fight'),
    passive('whirl', 'Whirlwind', 'Once a run: every roll left in this zone is done half the time.', 'Once per cycle may roll a 50/50 for each exploration possibility (fight/explore/treasure). If passed, they are marked as complete'),
    // How strong it is, the owner said: 1d100 for every level. That it costs one Heart is what the sheet has for the Plains.
    passive('lightning', 'White Lightning', 'Before every fight, lightning rolls against your enemy: up to 100 on level 1, up to 200 on level 2, and up to 500 on level 5. If it is higher than what your enemy rolls, that costs it a Heart.', 'At the start of Combat, the opponent must take a White Lightning'),
  ],
  crocagator: [
    passive('thick_skin', 'Thick skin', 'Nothing outside a fight can cost you a Heart.', 'Cannot lose Hearts outside of combat'),
    passive('home_water', 'Home water', 'Exploring at the lake on level 3 gives all your Hearts back.', 'Recover all Hearts if exploring in the designated fishing zone'),
    passive('shell', 'Shell armor', 'Takes the first blow of a fight for you. When it is gone, clearing a zone brings it back 1 time in 4.', 'Shell Armor negates the first dmg taken in Combat. After Clearing a Zone, has a 25% chance to regain Shell Armor'),
  ],
  shiva: [
    passive('second_life', 'Second life', 'Once a run, when you fall in a fight: 3 Hearts, 30 more Power, and two stacks of your haul are gone.', 'After being defeated in Combat, lose 2 random Treasure Stacks, return to 3 Hearts, and gain +30 Power'),
    passive('proud', 'Proud', 'You only go up after winning a fight on this level. If you have none, and there is no other zone left on it, you go home with nothing.', 'Cannot Advance to a new level unless has won at least one combat on the current level'),
    passive('climber', 'Climber', '10 more Power on every new level.', 'Gain +10 Power for each Level'),
  ],
};
export const has = (hero, does) => PASSIVES[hero]?.some((one) => one.does === does) ?? false;

/**
 * EXP for the next level: 10 for the first, and 5 more for each after it (the owner, 29 December 2026). The bars on Roll20 went from 10 to 35 in
 * steps of 5, and the sheet has "10/15/20/…/50" for fishing and for mounts: docs/swamp/ROLL20-DIFFERENCES.md, part 3. What comes after 50 is open, so it goes on.
 */
export const expFor = (level) => 5 + 5 * level;
/** The Power a new level brings, as a die. The sheet has 1 to 10 between any two levels. */
export const LEVEL_DIE = 10;
