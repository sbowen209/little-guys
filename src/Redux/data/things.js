/**
 * @file data/things.js
 * @description What you can use, and who supports you: the friend's guide, docs/swamp-redux/GUIDE.md. Shares and stacks are his, unless it says so.
 *
 *   thing = { name, says, when, on, art, does }
 *     when   'setup' before a fight, 'rest' at a campfire, 'cards' while you choose a treasure
 *     on     'ally', 'foe', 'team' for all of yours, or null
 *     does   what rules/run.js does with it: { heal } a share of full health, { wash: true, or a list of debuffs }, { gifts } statuses for the next fight,
 *            { charge }, { poison } so many stacks at most for an enemy, { bribe }, { flee }, { foresee } so many zones, { coin }
 */
const thing = (name, when, on, art, says, does) => ({ name, when, on, art, says, does });
export const TOXINS = ['poison', 'toxic'];
/** "Restore a small bit of hp" (Healthy Herbs). Ours. */
const LITTLE = 0.15;
const item = (id) => `/images/adventure/items/${id}.webp`;
const drawn = (id) => `icon:${id}`;

export const THINGS = {
  milk: thing('MooMooMilk', 'setup', 'ally', item('milk'), 'Heals one of yours for 35% of its full health and clears all its debuffs.', { heal: 0.35, wash: true }),
  blackthorn: thing('Blackthorn', 'setup', 'foe', '/images/redux/units/pricklethorn.webp', 'An enemy starts the fight with 1 to 5 Poison.', { poison: 5 }),
  forge_hammer: thing('Forge Hammer', 'setup', 'ally', drawn('hammer'), 'One of yours has 10% more of every stat in this fight.', { gifts: { forged: 1 } }),
  bribe_bag: thing('Bribe Bag', 'setup', 'foe', item('delc'), 'An enemy may skip its first turn. It always works in zone 1, and 8% less often in every zone after that.', { bribe: true }),
  potion_strength: thing('Potion of Strength', 'setup', 'ally', item('potion_rage'), 'One of yours starts with 3 Strength.', { gifts: { strength: 3 } }),
  potion_protection: thing('Potion of Protection', 'setup', 'ally', item('potion_protection'), 'One of yours starts with 3 Block.', { gifts: { block: 3 } }),
  potion_intuition: thing('Potion of Intuition', 'setup', 'ally', item('potion_intuition'), 'One of yours gains 50 special charge.', { charge: 50 }),
  potion_concealment: thing('Potion of Concealment', 'setup', 'ally', item('potion_concealment'), 'Nothing can damage one of yours in the first round.', { gifts: { concealed: 1 } }),
  potion_cleansing: thing('Potion of Cleansing', 'setup', 'ally', item('potion_sensing'), 'Clears all debuffs of one of yours, and nothing new sticks to it in this fight, Stun Counters included.', { wash: true, gifts: { pure: 1 } }),
  bandaid: thing('Band-Aid', 'setup', 'team', drawn('bandaid'), 'Heals all of yours for 5% of their full health.', { heal: 0.05 }),
  smoke_bomb: thing('Smoke Bomb', 'setup', null, drawn('smoke'), 'Get away before the fight. The run is over, and you keep everything you found.', { flee: true }),
  itinerary: thing('Itinerary', 'rest', null, drawn('scroll'), 'Shows whether the next two zones are a Fight, an Explore or a Treasure.', { foresee: 2 }),
  lucky_coin: thing('Lucky Coin', 'cards', null, '/images/adventure/badges/coin.webp', 'Take all three treasure cards.', { coin: true }),
  healthy_herb: thing('Healthy Herb', 'setup', 'ally', '/images/redux/units/healthy_herb.webp', 'Heals one of yours for 15% of its full health and clears all its debuffs.', { heal: LITTLE, wash: true }),
  healing_herbs: thing('Healing Herbs', 'setup', 'ally', '/images/adventure/items/green_flower.webp', 'Heals one of yours for 30% of its full health and clears its Poison and Toxic.', { heal: 0.3, wash: TOXINS }),
  cure_plant: thing('Cure Plant', 'setup', 'ally', '/images/adventure/items/pink_iris.webp', 'Clears the Poison and Toxic of one of yours, and makes it immune to both in this fight.', { wash: TOXINS, gifts: { cured: 1 } }),
  map: thing('Map', 'rest', null, drawn('map'), 'Shows whether the next zone is a Fight, an Explore or a Treasure.', { foresee: 1 }),
  spear: thing('Spear', 'setup', 'ally', drawn('spear'), 'One of yours does 10% more damage in this fight.', { gifts: { speared: 1 } }),
  poison_arrow: thing('Poison Arrow', 'setup', 'foe', drawn('arrow'), 'An enemy has 15% less of every stat in this fight.', { gifts: { arrowed: 1 } }),
};
/** What a Friendly Sentinel can have for you. */
export const SENTINEL = ['healing_herbs', 'cure_plant', 'map', 'spear', 'poison_arrow'];
export const POTIONS = ['potion_strength', 'potion_protection', 'potion_intuition', 'potion_concealment', 'potion_cleansing'];
/** How much less often a bribe works in every zone past the first. */
export const BRIBE_FADES = 0.08;

/** `size` is how tall they are next to a grown woman: Cherry is an otter, and Averna a giant (the owner; the numbers are ours). `looks` is 'right' for a picture that has to be turned round, so that they face your army. `knack` are the finds that are rolled twice, and the higher counts. `gives` is what you start with, or one of a list. */
const support = (name, art, says, more) => ({ name, art: `/images/adventure/folk/${art}.webp`, says, ...more });
const FLOWERS = ['red_flower', 'blue_flower', 'yellow_flower', 'green_flower', 'black_flower'];
export const SUPPORTS = {
  belle: support('Belle', 'belle', 'Taming points are rolled twice, and the higher counts. She gives you a bottle of MooMooMilk.', { size: 0.94, looks: 'right', gives: ['milk'], tames: true }),
  akiza: support('Akiza', 'akiza', 'Flowers are rolled twice, and the higher counts. She gives you a Blackthorn.', { size: 1.02, looks: 'right', gives: ['blackthorn'], knack: FLOWERS }),
  averna: support('Averna', 'averna', 'Sigils and Sigil Dust are rolled twice, and the higher counts. She gives you a Forge Hammer.', { size: 1.2, gives: ['forge_hammer'], knack: ['sigil_dust'], sigils: true }),
  castalan: support('Lady Castalan', 'castalan', 'Delc is rolled twice, and the higher counts. She gives you a Bribe Bag.', { size: 1.08, looks: 'right', gives: ['bribe_bag'], knack: ['delc'] }),
  jinny: support('Jinny Fey', 'jinney', 'She gives you a random potion.', { size: 0.9, gives: [POTIONS] }),
  angela: support('Angela', 'angela', 'Rests heal 30% instead of 20%. If your hero falls, you keep everything and can go again next cycle. She gives you a Band-Aid.', { size: 0.92, gives: ['bandaid'], nurse: 0.1, mends: true }),
  phaethon: support('Phaethon', 'cat_prince', 'Zone 6 is the merchant. He gives you a Smoke Bomb.', { size: 1.05, looks: 'right', gives: ['smoke_bomb'], sixth: 'merchant' }),
  joyce: support('Joyce', 'joyce', '1 more EXP for every fight you win. She gives you an Itinerary.', { size: 0.98, gives: ['itinerary'], exp: 1 }),
  cherry: support('Cherry', 'cherry', 'Zone 6 is the fishing hole, with 2 more fish and 10 more on a random rod every cast.', { size: 0.62, looks: 'right', gives: [], sixth: 'fishing_hole', angler: { tries: 2, points: 10 } }),
};
export const SUPPORT_IDS = Object.keys(SUPPORTS);
