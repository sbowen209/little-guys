/**
 * @file data/badges.js
 * @description The 27 special badges of the friend's Roll20 board: one lies on every level, in the corner of a zone. **What they do is a
 * guess**, all but the Mimic: they are not in the sheet (docs/swamp/PLAN.md, question 1). To change one, change its line here.
 *
 *   badge = { kind, name, says, ...what it does }
 *     here, for as long as you are in the zone
 *       slots     what the three rolls are          level       enemies from so many levels up or down
 *       enemy     { power?, hearts? } more          power       more Power for you in its fights
 *       fight     'pick', 'coin' or 'won'           treasure    'double', 'pick', 'any' or 'mimic'
 *     at once, when you come in
 *       does      effects, like those in data/finds.js
 */

const badge = (kind, name, says, what) => ({ kind, name, says, ...what });
const now = (...does) => ({ does });

export const BADGES = {
  all_fight: badge('fight', 'Full Zone Combat', 'All three rolls here are Fights.', { slots: ['fight', 'fight', 'fight'] }),
  more_difficult: badge('fight', '+1 Difficulty', 'The enemies here are those of one level up.', { level: 1 }),
  less_difficult: badge('fight', '-1 Difficulty', 'The enemies here are those of one level down.', { level: -1 }),
  enemy_power: badge('fight', '+30 Enemy Power', 'Every enemy here has 30 more Power.', { enemy: { power: 30 } }),
  player_power: badge('fight', '+50 Player Power', 'You have 50 more Power in every fight here.', { power: 50 }),
  enemy_heart: badge('fight', '+1 Enemy Heart', 'Every enemy here has 1 more Heart.', { enemy: { hearts: 1 } }),
  pick_opponent: badge('fight', 'Pick Opponent', 'You choose who you fight here.', { fight: 'pick' }),
  coin_combat: badge('fight', '50/50 Combat', 'A coin decides the fight here. Half the time it falls at once, half the time it costs you 2 Hearts and gets away.', { fight: 'coin' }),
  auto_victory: badge('fight', 'Auto Victory', 'You win the fight here without a roll.', { fight: 'won' }),

  all_explore: badge('explore', 'Full Zone Explore', 'All three rolls here are Explores.', { slots: ['explore', 'explore', 'explore'] }),
  more_power: badge('explore', '+30 Power', '30 more Power for the rest of the run.', now({ power: 30 })),
  less_power: badge('explore', '-30 Power', '30 less Power for the rest of the run.', now({ power: -30 })),
  more_hearts: badge('explore', '+2 Hearts', '2 Hearts, even past your full number.', now({ heal: 2, over: true })),
  less_hearts: badge('explore', '-2 Hearts', 'It costs 2 Hearts, but never your last one.', now({ drain: 2 })),
  luck: badge('explore', '+1 Luck', 'One reroll, for anything but a fight.', now({ luck: 1 })),
  fishing: badge('explore', 'Fishing', 'There is water here, and something in it.', now({ fish: true })),
  previous_level: badge('explore', 'Previous Level', 'The path leads back down, if there is a zone you have not seen.', now({ back: true })),
  riddle: badge('explore', "Sphinx's Riddle", 'The Sphinx has a question. The right answer is worth a Treasure and a reroll, a wrong one costs a Heart.', now({ ask: 'riddle' })),

  all_treasure: badge('treasure', 'Full Zone Treasure', 'All three rolls here are Treasures.', { slots: ['treasure', 'treasure', 'treasure'] }),
  sigil: badge('treasure', '1 Sigil', 'A Sigil, just lying there.', now({ loot: 'sigil', n: 1 })),
  double_treasure: badge('treasure', 'x2 Treasure', 'Every Treasure here counts double.', { treasure: 'double' }),
  trove: badge('treasure', 'Treasure Trove', 'Three Treasures at once.', now({ trove: 3 })),
  pick_treasure: badge('treasure', 'Pick Treasure', 'You choose your Treasure here instead of rolling for it.', { treasure: 'pick' }),
  random_zone: badge('treasure', 'Random Zone', 'The Treasure here can come from any zone in the Swamp.', { treasure: 'any' }),
  lose_random: badge('treasure', 'Lose Random', 'One stack of your haul is gone.', now({ stack: 'lose' })),
  lose_every: badge('treasure', 'Lose Every', 'Your whole haul is gone.', now({ stack: 'all' })),
  mimic: badge('treasure', 'Mimic', 'The chest here fights back: 500 Power, but only one Heart. Beat it, and it holds three Treasures.', { treasure: 'mimic' }),
};
export const BADGE_IDS = Object.keys(BADGES);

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
