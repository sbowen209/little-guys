/**
 * @file data/things.js
 * @description What you can use, and who supports you: the friend's guide, docs/swamp-redux/GUIDE.md. Shares and stacks are his, unless it says so.
 *
 *   thing = { name, says, when, on, art, does }
 *     when   'setup' before a fight, 'rest' at a campfire, 'cards' while you choose a treasure
 *     on     'ally', 'foe', 'team' for all of yours, or null
 *     does   what rules/run.js does with it: { heal } a share of full health, { wash: true, or a list of debuffs }, { gifts } statuses for the next fight,
 *            { charge }, { poison } so many stacks at most for an enemy, { bribe }, { flee }, { foresee } so many zones, { coin }, { herring }
 */
import { ITEMS } from '../../Adventure/data/items.js';

const thing = (name, when, on, art, says, does) => ({ name, when, on, art, says, does });
export const TOXINS = ['poison', 'toxic'];
/** "Restore a small bit of hp" (Healthy Herbs). Ours. */
const LITTLE = 0.15;
const item = (id) => `/images/adventure/items/${id}.webp`;
const drawn = (id) => `icon:${id}`;

export const THINGS = {
  milk: thing('MooMooMilk', 'setup', 'ally', item('milk'), 'Heals one of yours for 50% of its full health and clears all its debuffs.', { heal: 0.5, wash: true }),
  blackthorn: thing('Blackthorn', 'setup', 'foe', '/images/redux/units/pricklethorn.webp', 'An enemy starts the fight with 1 to 5 Poison, and 10% less of every stat.', { poison: 5, gifts: { pricked: 1 } }),
  forge_hammer: thing('Forge Hammer', 'setup', 'ally', drawn('hammer'), 'One of yours has 20% more of every stat in this fight.', { gifts: { forged: 1 } }),
  bribe_bag: thing('Bribe Bag', 'setup', 'foe', item('delc'), 'An enemy may skip its first turn. It always works in zone 1, and 5% less often in every zone after that.', { bribe: true }),
  potion_strength: thing('Potion of Strength', 'setup', 'ally', item('potion_rage'), 'One of yours starts with 5 Strength.', { gifts: { strength: 5 } }),
  potion_protection: thing('Potion of Protection', 'setup', 'ally', item('potion_protection'), 'One of yours starts with 5 Block.', { gifts: { block: 5 } }),
  potion_intuition: thing('Potion of Intuition', 'setup', 'ally', item('potion_intuition'), 'Fills the special charge of one of yours.', { charge: 100 }),
  potion_concealment: thing('Potion of Concealment', 'setup', 'ally', item('potion_concealment'), 'Nothing can damage one of yours in the first two rounds.', { gifts: { concealed: 2 } }),
  potion_cleansing: thing('Potion of Cleansing', 'setup', 'ally', item('potion_sensing'), 'Clears all debuffs of one of yours, and nothing new sticks to it in this fight, Stun Counters included.', { wash: true, gifts: { pure: 1 } }),
  bandaid: thing('Band-Aid', 'setup', 'team', drawn('bandaid'), 'Heals all of yours for 15% of their full health.', { heal: 0.15 }),
  smoke_bomb: thing('Smoke Bomb', 'setup', null, drawn('smoke'), 'Get away before the fight. The run is over, and you keep everything you found.', { flee: true }),
  itinerary: thing('Itinerary', 'rest', null, drawn('scroll'), 'Shows whether the next two zones are a Fight, an Explore or a Treasure.', { foresee: 2 }),
  lucky_coin: thing('Lucky Coin', 'cards', null, '/images/adventure/badges/coin.webp', 'Take all three treasure cards.', { coin: true }),
  healthy_herb: thing('Healthy Herb', 'setup', 'ally', '/images/redux/units/healthy_herb.webp', 'Heals one of yours for 15% of its full health and clears all its debuffs.', { heal: LITTLE, wash: true }),
  healing_herbs: thing('Healing Herbs', 'setup', 'ally', '/images/adventure/items/green_flower.webp', 'Heals one of yours for 30% of its full health and clears its Poison and Toxic.', { heal: 0.3, wash: TOXINS }),
  cure_plant: thing('Cure Plant', 'setup', 'ally', '/images/adventure/items/pink_iris.webp', 'Clears the Poison and Toxic of one of yours, and makes it immune to both in this fight.', { wash: TOXINS, gifts: { cured: 1 } }),
  map: thing('Map', 'rest', null, drawn('map'), 'Shows whether the next zone is a Fight, an Explore or a Treasure.', { foresee: 1 }),
  spear: thing('Spear', 'setup', 'ally', drawn('spear'), 'One of yours does 10% more damage in this fight.', { gifts: { speared: 1 } }),
  poison_arrow: thing('Poison Arrow', 'setup', 'foe', drawn('arrow'), 'An enemy has 15% less of every stat in this fight.', { gifts: { arrowed: 1 } }),
  // The better ones, from level 2 on.
  fine_herbs: thing('Fine Healing Herbs', 'setup', 'ally', '/images/adventure/items/green_flower.webp', 'Heals one of yours for 50% of its full health and clears its Poison and Toxic.', { heal: 0.5, wash: TOXINS }),
  large_map: thing('Large Map', 'rest', null, drawn('map'), 'Shows whether the next two zones are a Fight, an Explore or a Treasure.', { foresee: 2 }),
  fine_spear: thing('Fine Spear', 'setup', 'ally', drawn('spear'), 'One of yours does 20% more damage in this fight.', { gifts: { speared_well: 1 } }),
  fine_arrow: thing('Fine Poison Arrow', 'setup', 'foe', drawn('arrow'), 'An enemy has 25% less of every stat in this fight.', { gifts: { arrowed_well: 1 } }),
  red_herring: thing('Red Herring', 'setup', null, '/images/pets/RedHerring.webp', 'Puts a Red Herring in a random free square of yours. It has 1 health, and distracts every enemy each round until somebody gets rid of it.', { herring: true }),
};
/** What a Friendly Sentinel can have for you. */
const PLAIN = ['healing_herbs', 'cure_plant', 'map', 'spear', 'poison_arrow'];
const FINE = ['fine_herbs', 'cure_plant', 'large_map', 'fine_spear', 'fine_arrow'];
/** The guide has her twice, once with weaker things and once with better ones, as it had one for level 1 and one for level 2 before there was one pool. */
export const SENTINEL = { 1: PLAIN, 2: FINE, 3: FINE, 4: FINE };
export const POTIONS = ['potion_strength', 'potion_protection', 'potion_intuition', 'potion_concealment', 'potion_cleansing'];
/** How much less often a bribe works in every zone past the first. */
export const BRIBE_FADES = 0.05;

/** `size` is how tall they are next to Shiva: Cherry is an otter, and Averna a giant (the owner; the numbers are ours). `looks` is 'right' for a picture that has to be turned round, so that they face your army. `knack` are the finds that are rolled twice, and the higher counts. `gives` is what you start with, or one of a list. */
const support = (name, art, says, more) => ({ name, art: `/images/adventure/folk/${art}.webp`, says, ...more });
const FLOWERS = ['red_flower', 'blue_flower', 'yellow_flower', 'green_flower', 'black_flower'];
export const SUPPORTS = {
  belle: support('Belle', 'belle', 'Taming points are rolled twice, and the higher counts. She gives you a bottle of MooMooMilk.', { size: 0.9, looks: 'right', gives: ['milk'], tames: true }),
  akiza: support('Akiza', 'akiza', 'Flowers are rolled twice, and the higher counts. She gives you a Blackthorn.', { size: 0.95, looks: 'right', gives: ['blackthorn'], knack: FLOWERS }),
  averna: support('Averna', 'averna', 'Sigils and Sigil Dust are rolled twice, and the higher counts. She gives you a Forge Hammer.', { size: 1.18, gives: ['forge_hammer'], knack: ['sigil_dust'], sigils: true }),
  castalan: support('Lady Castalan', 'castalan', 'Delc is rolled twice, and the higher counts. She gives you a Bribe Bag.', { size: 1, looks: 'right', gives: ['bribe_bag'], knack: ['delc'] }),
  jinny: support('Jinny Fey', 'jinney', 'She gives you a random potion.', { size: 0.86, gives: [POTIONS] }),
  angela: support('Angela', 'angela', 'Rests heal 30% instead of 20%. If your hero falls, you keep everything and can go again next cycle. She gives you a Band-Aid.', { size: 0.88, gives: ['bandaid'], nurse: 0.1, mends: true }),
  phaethon: support('Phaethon', 'cat_prince', 'Zone 6 is the merchant. He gives you a Smoke Bomb.', { size: 0.98, looks: 'right', gives: ['smoke_bomb'], sixth: 'merchant' }),
  joyce: support('Joyce', 'joyce', '1 more EXP for every fight you win. She gives you an Itinerary.', { size: 0.93, gives: ['itinerary'], exp: 1 }),
  cherry: support('Cherry', 'cherry', 'Zone 6 is the fishing hole, with 2 more fish and 10 more on a random rod every cast. She gives you a Red Herring.', { size: 0.6, looks: 'right', gives: ['red_herring'], sixth: 'fishing_hole', angler: { tries: 2, points: 10 } }),
};
export const SUPPORT_IDS = Object.keys(SUPPORTS);

/**
 * Emblems stand behind your army like flags, and nobody can touch them (the friend, 30 December 2026). `dealt` is more damage for everyone, `eases` what is left
 * of the damage of Poison and Toxic, and `brand` what the basic attacks of your hero add. Two of one kind count twice, but for the one that eases.
 */
export const EMBLEMS = {
  ram: { name: 'Emblem of the Ram', says: 'All of yours do 5% more damage.', hex: '#d9c39a', dealt: 0.05 },
  resist: { name: 'Emblem of Resistance', says: 'Poison and Toxic only do half their damage to all of yours.', hex: '#7bbf4a', eases: { poison: 0.5, toxic: 0.5 } },
  fire: { name: 'Emblem of Fire', says: 'Your hero\'s basic attacks add 1 Burn.', hex: '#f2662b', brand: { status: 'burn' } },
  frost: { name: 'Emblem of Frost', says: 'Your hero\'s basic attacks add 1 Slow.', hex: '#58b8ea', brand: { status: 'slow' } },
  thunder: { name: 'Emblem of Thunder', says: 'Your hero\'s basic attacks add 1 Paralyze.', hex: '#efc52e', brand: { status: 'paralyzed' } },
  earth: { name: 'Emblem of Earth', says: 'Your hero\'s basic attacks give your hero 1 Block.', hex: '#b08146', brand: { status: 'block', own: true } },
};
/** All of them together, as simulate() has them. */
export const emblemsOf = (list) => {
  if (!list?.length) return null;
  const all = list.map((id) => EMBLEMS[id]);
  const brands = new Map();
  for (const { brand } of all) if (brand) brands.set(brand.status, { ...brand, amount: (brands.get(brand.status)?.amount ?? 0) + 1 });
  return { dealt: 1 + all.reduce((n, { dealt = 0 }) => n + dealt, 0), eases: all.find(({ eases }) => eases)?.eases ?? null, brands: [...brands.values()] };
};

/** What a beaten champion leaves. The Swamp that is online does not know them, so they are put with the other items here. */
for (const [id, name] of Object.entries({ orb_fire: 'Orb of Fire', orb_frost: 'Orb of Frost', orb_thunder: 'Orb of Thunder', orb_earth: 'Orb of Earth' })) ITEMS[id] = { one: name, many: name.replace('Orb', 'Orbs'), art: id };
