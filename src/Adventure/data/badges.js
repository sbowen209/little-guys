/**
 * @file data/badges.js
 * @description The 27 special badges of the friend's Roll20 board, his affixes: one lies on every level, in the corner of a zone, and all five are
 * known from the start. Levels 1, 2 and 3 have one of each colour, in any order, and levels 4 and 5 any of them (the friend, 29 December 2026). It belongs to one kind of
 * roll, by its colour: red to Fight, blue to Explore, green to Treasure. **It takes the place of what that roll usually brings in its zone, and does
 * nothing by itself** (the owner, 29 December 2026). The zone's own danger still comes first when you Explore. What each of them does in that place
 * is mostly a guess from its name, all but the Mimic, which is the sheet's: see docs/swamp/PLAN.md, question 1. To change one, change its line here.
 *
 *   badge = { kind, name, says, ...what it does when that kind is rolled }
 *     does      effects, like those in data/finds.js, and nothing else is found
 *     Fight     level: an enemy from so many levels up or down     enemy: { power?, hearts? } more for it     power: more for you     fight: 'pick', 'coin' or 'won'
 *     Treasure  treasure: 'double', 'pick', 'any' or 'mimic'
 *     slots     what the three rolls of the zone are. These three badges are the only ones that count from the start
 */

const badge = (kind, name, says, what) => ({ kind, name, says, ...what });
const now = (...does) => ({ does });

export const BADGES = {
  all_fight: badge('fight', 'Full Zone Combat', 'All three rolls here are Fights.', { slots: ['fight', 'fight', 'fight'] }),
  more_difficult: badge('fight', '+1 Difficulty', 'The Fight here is against an enemy from one level up.', { level: 1 }),
  less_difficult: badge('fight', '-1 Difficulty', 'The Fight here is against an enemy from one level down.', { level: -1 }),
  enemy_power: badge('fight', '+30 Enemy Power', 'In the Fight here your enemy has 30 more Power.', { enemy: { power: 30 } }),
  player_power: badge('fight', '+50 Player Power', 'In the Fight here you have 50 more Power.', { power: 50 }),
  enemy_heart: badge('fight', '+1 Enemy Heart', 'In the Fight here your enemy has 1 more Heart.', { enemy: { hearts: 1 } }),
  pick_opponent: badge('fight', 'Pick Opponent', 'In the Fight here you choose who you face.', { fight: 'pick' }),
  coin_combat: badge('fight', '50/50 Combat', 'Chance decides the Fight here. Half the time your enemy falls at once, and half the time it costs you 2 Hearts and gets away.', { fight: 'coin' }),
  auto_victory: badge('fight', 'Auto Victory', 'You win the Fight here without a blow.', { fight: 'won' }),

  all_explore: badge('explore', 'Full Zone Explore', 'All three rolls here are Explores.', { slots: ['explore', 'explore', 'explore'] }),
  more_power: badge('explore', '+30 Power', 'Instead of a find, Explore gives you 30 Power for the rest of the run.', now({ power: 30 })),
  less_power: badge('explore', '-30 Power', 'Instead of a find, Explore costs you 30 Power for the rest of the run.', now({ power: -30 })),
  more_hearts: badge('explore', '+2 Hearts', 'Instead of a find, Explore gives you 2 Hearts, even past your full number.', now({ heal: 2, over: true })),
  less_hearts: badge('explore', '-2 Hearts', 'Instead of a find, Explore costs you 2 Hearts, but never your last one.', now({ drain: 2 })),
  luck: badge('explore', '+1 Luck', 'Instead of a find, Explore gives you one reroll, for anything but a fight.', now({ luck: 1 })),
  fishing: badge('explore', 'Fishing', 'Instead of a find, Explore leads you to water with something in it.', now({ fish: true })),
  previous_level: badge('explore', 'Previous Level', 'Instead of a find, Explore leads you back down a level, if there is a zone there that you have not seen.', now({ back: true })),
  riddle: badge('explore', "Sphinx's Riddle", 'Instead of a find, Explore leads you to the Sphinx. A right answer is worth a Treasure and a reroll, a wrong one costs a Heart.', now({ ask: 'riddle' })),

  all_treasure: badge('treasure', 'Full Zone Treasure', 'All three rolls here are Treasures.', { slots: ['treasure', 'treasure', 'treasure'] }),
  sigil: badge('treasure', '1 Sigil', 'The Treasure here is a Sigil.', now({ loot: 'sigil', n: 1 })),
  double_treasure: badge('treasure', 'x2 Treasure', 'The Treasure here counts double.', { treasure: 'double' }),
  trove: badge('treasure', 'Treasure Trove', 'The Treasure here is three Treasures at once.', now({ trove: 3 })),
  pick_treasure: badge('treasure', 'Pick Treasure', 'You choose the Treasure here instead of rolling for it.', { treasure: 'pick' }),
  random_zone: badge('treasure', 'Random Zone', 'The Treasure here can come from any zone in the Swamp.', { treasure: 'any' }),
  lose_random: badge('treasure', 'Lose Random', 'There is no Treasure here. The roll for it costs you one stack of your haul.', now({ stack: 'lose' })),
  lose_every: badge('treasure', 'Lose Every', 'There is no Treasure here. The roll for it costs you your whole haul.', now({ stack: 'all' })),
  mimic: badge('treasure', 'Mimic', 'The chest here fights back: 500 Power, but only one Heart. Beat it, and it holds three Treasures.', { treasure: 'mimic' }),
};
export const BADGE_IDS = Object.keys(BADGES);
/** There is no level below the first and none above the last, so these would do nothing there. */
const IDLE = { 1: ['less_difficult', 'previous_level'], 5: ['more_difficult'] };
export const badgesFor = (level, kind = null) => BADGE_IDS.filter((id) => !IDLE[level]?.includes(id) && (!kind || BADGES[id].kind === kind));

/** From the sheet: it stands at the foot of the tab with the fights, see docs/swamp/RULES.md. It leaves three Treasures of its zone, and nothing else. */
export const mimicOn = (level) => ({ name: 'Mimic', power: 500, hearts: 1, ability: { id: 'none' }, drop: null, level });

/** What the Sphinx asks. The first answer is the right one: they are shuffled before you see them. */
export const RIDDLES = [
  ['I have a hundred arms and no hands. Cut me, and I hold you.', 'A bramble', 'A river', 'A Poacher'],
  ['The more of me you leave behind, the more you have made.', 'Footsteps', 'Hearts', 'Motes'],
  ['I come up violet, I sit in your chest, and I have no weight.', 'Smoke', 'A Sigil', 'A lotus'],
  ['Two look at each other across the dark. The larger number goes on. What are they?', 'Rolls', 'Lamps', 'Eyes'],
  ['I am full of holes, and still I hold water.', 'The grass of the Swamp', 'A chest', 'A shell'],
  ['It falls all day on level 3, and is never hurt.', 'The waterfall', 'The great fish', 'A hero'],
  ['Feed me and I live. Give me drink and I die.', 'Fire', 'A Sap Sipper', 'Moss'],
  ['You can hold it without hands, and lose it without falling.', 'Your breath', 'Your sword', 'Your haul'],
];
