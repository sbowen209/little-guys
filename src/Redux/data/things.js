/**
 * @file data/things.js
 * @description What you can use, and who supports you: the friend's guide, docs/swamp-redux/GUIDE.md. Shares and stacks are his, unless it says so.
 *
 *   thing = { name, says, when, on, art, does }
 *     when   'setup' before a fight, 'rest' at a campfire, 'cards' while you choose a treasure
 *     on     'ally', 'pet' for any of yours but the hero, 'foe', 'team' for all of yours, or null
 *     does   what rules/run.js does with it: { heal } a share of full health, { wash: true, or a list of debuffs }, { gifts } statuses for the next fight,
 * *            { charge }, { poison } so many stacks at most for an enemy, { bribe }, { flee }, { foresee } so many zones, { coin }, { herring },
 *            { shield } a share of full health, { sweet } so many times 2% more of every stat until the next campfire
 */
import { ITEMS } from '../../Adventure/data/items.js';
import { FISH } from '../../Adventure/data/fish.js';
import { MEETS } from './finds.js';

const thing = (name, when, on, art, says, does) => ({ name, when, on, art, says, does });
export const TOXINS = ['poison', 'toxic'];
/** What one of the med kits gives back (the friend). */
const KIT = 0.2;
/** "Restore a small bit of hp" (Healthy Herbs). Ours. */
const LITTLE = 0.15;
const item = (id) => `/images/adventure/items/${id}.webp`;
const drawn = (id) => `icon:${id}`;
/** The friend's own icons of 31 December 2026. */
const icon = (id) => `/images/redux/items/${id}.webp`;

export const THINGS = {
  milk: thing('MooMooMilk', 'setup', 'ally', item('milk'), 'Heals one of yours for 50% of its full health and clears all its debuffs.', { heal: 0.5, wash: true }),
  blackthorn: thing('Blackthorn', 'setup', 'foe', '/images/redux/units/pricklethorn.webp', 'An enemy starts the fight with 1 to 5 Poison, and 10% less of every stat.', { poison: 5, gifts: { pricked: 1 } }),
  forge_hammer: thing('Forge Hammer', 'setup', 'ally', icon('forge_hammer'), 'One of yours has 20% more of every stat in this fight.', { gifts: { forged: 1 } }),
  bribe_bag: thing('Bribe Bag', 'setup', 'foe', icon('bribe_bag'), 'An enemy may skip its first turn. It always works in zone 1, and 5% less often in every zone after that.', { bribe: true }),
  potion_strength: thing('Potion of Strength', 'setup', 'ally', item('potion_rage'), 'One of yours starts with 5 Strength.', { gifts: { strength: 5 } }),
  potion_protection: thing('Potion of Protection', 'setup', 'ally', item('potion_protection'), 'One of yours starts with 5 Block.', { gifts: { block: 5 } }),
  potion_intuition: thing('Potion of Intuition', 'setup', 'ally', item('potion_intuition'), 'Fills the special charge of one of yours.', { charge: 100 }),
  potion_concealment: thing('Potion of Concealment', 'setup', 'ally', item('potion_concealment'), 'Nothing can damage one of yours in the first two rounds.', { gifts: { concealed: 2 } }),
  potion_cleansing: thing('Potion of Cleansing', 'setup', 'ally', item('potion_sensing'), 'Clears all debuffs of one of yours, and nothing new sticks to it in this fight, Stun Counters included.', { wash: true, gifts: { pure: 1 } }),
  bandaid: thing('Band-Aid', 'setup', 'team', icon('bandaid'), 'Heals all of yours for 15% of their full health.', { heal: 0.15 }),
  med_kit: thing('Med Kit', 'setup', 'pet', '/images/redux/kit_1.webp', `Heals one of your pets for ${KIT * 100}% of its full health. Not for the hero.`, { heal: KIT }),
  smoke_bomb: thing('Smoke Bomb', 'setup', null, icon('smoke_bomb'), 'Get away before the fight. The run is over, and you keep everything you found.', { flee: true }),
  itinerary: thing('Itinerary', 'rest', null, icon('itinerary'), 'Shows whether the next two zones are a Fight, an Explore or a Treasure.', { foresee: 2 }),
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
/**
 * "Come up with a usable item. Scale the power with some variance, but consider the level" (the friend, 30 December 2026). All of these are ours, eight
 * things in four strengths each, and none of them is confirmed. `INVENTED` has their names, without the strength.
 */
const SIZES = ['Small ', '', 'Fine ', 'Grand '];
const some = (n) => (n === 1 ? '1' : `${n}`);
const pct = (n) => `${Math.round(n * 1000) / 10}%`;
const MADE_UP = {
  war_drum: ['War Drum', 'team', 'drum', [1, 2, 3, 4], (n) => [`All of yours start the fight with ${some(n)} Strength.`, { gifts: { strength: n } }]],
  iron_bark: ['Iron Bark', 'ally', 'bark', [0.15, 0.25, 0.35, 0.5], (n) => [`One of yours gets a shield of ${pct(n)} of its full health.`, { shield: n }]],
  thunder_jar: ['Thunder Jar', 'foe', 'jar_thunder', [1, 2, 3, 4], (n) => [`An enemy starts the fight with ${some(n)} Paralyze.`, { gifts: { paralyzed: n } }]],
  fire_jar: ['Fire Jar', 'foe', 'jar_fire', [2, 3, 4, 6], (n) => [`An enemy starts the fight with ${some(n)} Burn.`, { gifts: { burn: n } }]],
  honey_cake: ['Honey Cake', 'ally', 'cake', [1, 2, 3, 5], (n) => [`One of yours has ${n * 2}% more of every stat until the next campfire.`, { sweet: n }]],
  smelling_salts: ['Smelling Salts', 'team', 'salts', [0.05, 0.08, 0.11, 0.15], (n) => [`Clears all debuffs of all of yours, and heals them for ${pct(n)} of their full health.`, { heal: n, wash: true }]],
  spark_bottle: ['Spark Bottle', 'team', 'jar_spark', [10, 20, 30, 45], (n) => [`All of yours gain ${n} special charge.`, { charge: n }]],
  fog_cloak: ['Cloak of Fog', 'ally', 'cloak', [1, 1, 2, 3], (n) => [`One of yours starts the fight with ${some(n)} Concealment: no attack can damage it until it has had ${n === 1 ? 'a turn' : `${n} turns`}.`, { gifts: { stealth: n } }]],
};
for (const [id, [name, on, art, sizes, make]] of Object.entries(MADE_UP)) sizes.forEach((n, i) => { const [says, does] = make(n); THINGS[`${id}_${i + 1}`] = thing(`${SIZES[i]}${name}`, 'setup', on, drawn(art), says, does); });
export const INVENTED = Object.keys(MADE_UP);
/** How strong something made up is: as strong as the level, and now and then one more or less. Strength 4 is the most there is. */
export const strengthOn = (level, roll) => Math.max(1, Math.min(4, level + [-1, 0, 0, 0, 1][roll(5) - 1]));

/** What a Friendly Sentinel can have for you. */
const PLAIN = ['healing_herbs', 'cure_plant', 'map', 'spear', 'poison_arrow'];
const FINE = ['fine_herbs', 'cure_plant', 'large_map', 'fine_spear', 'fine_arrow'];
/** The guide has her twice, once with weaker things and once with better ones, as it had one for level 1 and one for level 2 before there was one pool. */
export const SENTINEL = { 1: PLAIN, 2: FINE, 3: FINE, 4: FINE };
export const POTIONS = ['potion_strength', 'potion_protection', 'potion_intuition', 'potion_concealment', 'potion_cleansing'];
/** How much less often a bribe works in every zone past the first. */
export const BRIBE_FADES = 0.05;

/** `size` is how tall they are next to Shiva: Cherry is an otter, and Averna a giant (the owner; the numbers are ours). `wide` how much wider than her picture somebody is drawn (the owner: "make jinny fae wider but at her current height"). `looks` is 'right' for a picture that has to be turned round, so that they face your army. `knack` are the finds that are rolled twice, and the higher counts. `gives` is what you start with, or one of a list. */
const support = (name, art, says, more) => ({ name, art: `/images/adventure/folk/${art}.webp`, says, ...more });
const FLOWERS = ['red_flower', 'blue_flower', 'yellow_flower', 'green_flower', 'black_flower'];
export const SUPPORTS = {
  belle: support('Belle', 'belle', 'Taming points are rolled twice, and the higher counts. She gives you a bottle of MooMooMilk.', { size: 0.9, looks: 'right', gives: ['milk'], tames: true }),
  akiza: support('Akiza', 'akiza', 'Flowers are rolled twice, and the higher counts. She gives you a Blackthorn.', { size: 0.95, looks: 'right', gives: ['blackthorn'], knack: FLOWERS }),
  averna: support('Averna', 'averna', 'Sigils and Sigil Dust are rolled twice, and the higher counts. She gives you a Forge Hammer.', { size: 1.18, gives: ['forge_hammer'], knack: ['sigil_dust'], sigils: true }),
  castalan: support('Lady Castalan', 'castalan', 'Delc is rolled twice, and the higher counts. She gives you a Bribe Bag.', { size: 1, looks: 'right', gives: ['bribe_bag'], knack: ['delc'] }),
  jinny: support('Jinny Fey', 'jinney', 'She gives you a random potion.', { size: 0.86, wide: 1.22, gives: [POTIONS] }),
  angela: support('Angela', 'angela', 'Rests heal 30% instead of 20%. If your hero falls, you keep everything and can go again next cycle. She gives you a Band-Aid.', { size: 0.88, gives: ['bandaid'], nurse: 0.1, mends: true }),
  phaethon: support('Phaethon', 'cat_prince', 'Zone 6 is the merchant. He gives you a Smoke Bomb.', { size: 0.98, looks: 'right', gives: ['smoke_bomb'], sixth: 'merchant' }),
  joyce: support('Joyce', 'joyce', '1 more EXP for every fight you win. She gives you an Itinerary.', { size: 0.93, gives: ['itinerary'], exp: 1 }),
  cherry: support('Cherry', 'cherry', `Zone 6 is the fishing hole, with ${MEETS} more fish and 10 more on a random rod every cast. She gives you a Red Herring.`, { size: 0.6, looks: 'right', gives: ['red_herring'], sixth: 'fishing_hole', angler: { tries: MEETS, points: 10 } }),
};
export const SUPPORT_IDS = Object.keys(SUPPORTS);

/**
 * Emblems stand behind an army like flags, and nobody can touch them (the friend, 30 December 2026). What each of these does is in simulate.js, under
 * `emblems`: `dealt` is more damage, `guards` more of both defences, `lifts` more special charge, `crits` and `evades` chances of a basic attack, `eases` what is left of
 * the damage of Poison and Toxic, and `brand` what the basic attacks of your hero add. `only` in that zone, and `dust` is for chests. Two of one kind count twice, but for the one that eases and the banner.
 * `flings` is what leaps out of it every round. `sign` is the picture on it (src/SquadBattler/ui/StatusIcon.jsx, and SIGNS in ui/Emblems.jsx for some of its own).
 */
const emblem = (name, sign, hex, says, does) => ({ name, sign, hex, says, ...does });
export const EMBLEMS = {
  ram: emblem('Emblem of the Ram', null, '#d9c39a', 'All of yours do 5% more damage.', { dealt: 0.05 }),
  turtle: emblem('Emblem of the Turtle', 'guard', '#7f9a52', 'Your pets have 5% more of both defences.', { guards: 0.05, pets: true }),
  antelope: emblem('Emblem of the Whiteolope', 'arrowed', '#e3d3a8', 'Every basic attack of your pets has a 5% chance to do double damage.', { crits: 0.05, pets: true }),
  bat: emblem('Emblem of the Bat Bard', 'note', '#c25ec4', 'Your pets gain 5% more special charge.', { lifts: 0.05, pets: true }),
  weasel: emblem('Emblem of the Weasel', 'stealth', '#8d7a94', 'Every basic attack on one of your pets has a 5% chance to do nothing at all.', { evades: 0.05, pets: true }),
  resist: emblem('Emblem of Resistance', 'cured', '#7bbf4a', 'Poison and Toxic only do half their damage to all of yours.', { eases: { poison: 0.5, toxic: 0.5 } }),
  fire: emblem('Emblem of Fire', 'burn', '#f2662b', 'Your hero\'s basic attacks add 1 Burn.', { brand: { status: 'burn' } }),
  frost: emblem('Emblem of Frost', 'slow', '#58b8ea', 'Your hero\'s basic attacks add 1 Slow.', { brand: { status: 'slow' } }),
  thunder: emblem('Emblem of Thunder', 'paralyzed', '#efc52e', 'Your hero\'s basic attacks add 1 Paralyze, unless the target has some already.', { brand: { status: 'paralyzed', unless: 'paralyzed' } }),
  earth: emblem('Emblem of Earth', 'block', '#b08146', 'Your hero gains 1 Block with every basic attack, unless there is one already.', { brand: { status: 'block', own: true, unless: 'block' } }),
  shadow: emblem('Emblem of Shadow', 'shunt', '#5b3a8c', 'Your hero\'s basic attacks add 1 Shunt, but not to somebody who has lost a special to it in that fight.', { brand: { status: 'shunt', once: true } }),
  // Its sign was that of Distracted, a question mark, and that looked as if something was missing (the friend, 31 December 2026).
  spirit: emblem('Emblem of Spirit', 'own:halo', '#c9982e', 'Your hero\'s basic attacks add 1 Distracted.', { brand: { status: 'distracted' } }),
  fallen: emblem('Banner of the Fallen Hero', 'heart', '#c02a2a', 'The first pet of yours that falls gets up again with full health, and without any buffs, debuffs or special charge. Then the banner is gone. It does nothing for a hero.', { banner: true }),
  vex: emblem('Vex\'s Emblem', 'marked', '#3b6ea8', 'All of yours do 10% more damage in zone 12.', { dealt: 0.1, only: 12 }),
  mech: emblem('Emblem of the Mech Mage', 'forged', '#5fb7c9', 'There is a good deal more Sigil Dust in the chests you find.', { dust: true }),
  fish: emblem('Emblem of the Fish', 'own:fish', '#3aa7a0', 'Every round a fish leaps out of it at a random enemy square, and hurts whoever stands there a little.', { flings: FISH.map(({ id }) => id) }),
  /** It breaks at the next treasure, for one more chest (the friend, 2 January 2027). The name is ours. */
  plenty: emblem('Emblem of Plenty', 'own:chest', '#b9852a', 'There is one more chest at the next treasure you come to, with orbs of its own. Then the emblem is gone.', {}),
  mind: emblem('The Sphinx\'s Mind', 'special', '#7c6cf0', 'All of yours gain 10% more special charge.', { lifts: 0.1 }),
  body: emblem('The Sphinx\'s Body', 'strength', '#d8703a', 'All of yours do 10% more damage.', { dealt: 0.1 }),
  will: emblem('The Sphinx\'s Will', 'shield', '#3f9f8c', 'All of yours have 10% more of both defences.', { guards: 0.1 }),
  /** It stands behind the enemies in every fight from Void Level 1 on, once, with the level on it (the owner, 2 January 2027). Each of them in the list is one level. */
  void: emblem('Emblem of the Void', 'void', '#2c1152', 'As every fight starts, a random one of theirs is a level higher, once for each Void Level.', { voids: 1 }),
  /* What stands behind the three that Vex hunts (the friend). */
  red_death: emblem('Red Death', 'toxic', '#d11f2f', 'Toxic does three times its damage to your army.', { worsens: { toxic: 3 } }),
  end_times: emblem('End Times', 'curse', '#e9e2f5', 'Whenever anybody falls, on either side, End Times has 2% more of every stat for the rest of the fight. Grubs count too, but not those it squashes.', { feasts: { id: 'end_times', status: 'dusk', share: 0.02 } }),
  decay: emblem('Decay', 'blind', '#3a3530', 'Its beams are black, and everyone they hit gains a random debuff.', {}),
};
/** "Give the player an emblem of your own creation" (the friend): eight of them in four strengths each, all ours. */
const OWN_EMBLEMS = {
  lion: ['Lion', 'strength', '#e2a33a', [0.03, 0.05, 0.07, 0.1], (n) => [`All of yours do ${pct(n)} more damage.`, { dealt: n }]],
  oak: ['Oak', 'guard', '#6f8f3c', [0.04, 0.06, 0.09, 0.12], (n) => [`All of yours have ${pct(n)} more of both defences.`, { guards: n }]],
  hourglass: ['Hourglass', 'special', '#c9a45a', [10, 15, 20, 30], (n) => [`All of yours start every fight with ${n} more special charge.`, { starts: n }]],
  briar: ['Briar', 'quills', '#8a5a34', [0.02, 0.03, 0.04, 0.06], (n) => [`Whoever hits one of yours with a melee attack loses ${pct(n)} of their full health.`, { thorns: n }]],
  leech: ['Leech', 'bleed', '#a02846', [0.04, 0.06, 0.08, 0.12], (n) => [`Every basic attack heals whoever makes it for ${pct(n)} of the damage.`, { leech: n }]],
  moss: ['Moss', 'ingrain', '#5d9a4f', [0.01, 0.015, 0.02, 0.03], (n) => [`All of yours heal ${pct(n)} of their full health at the end of every round.`, { mends: n }]],
  wall: ['Wall', 'block', '#7d8fa6', [1, 1, 2, 3], (n) => [`All of yours start every fight with ${n} Block.`, { blocks: n }]],
  clover: ['Clover', 'lifebloom', '#4fae6d', [0.04, 0.06, 0.08, 0.12], (n) => [`Every basic attack of yours has a ${pct(n)} chance to do double damage.`, { crits: n }]],
};
for (const [id, [name, sign, hex, sizes, make]] of Object.entries(OWN_EMBLEMS)) sizes.forEach((n, i) => { const [says, does] = make(n); EMBLEMS[`${id}_${i + 1}`] = emblem(`${SIZES[i]}Emblem of the ${name}`, sign, hex, says, does); });
export const INVENTED_EMBLEMS = Object.keys(OWN_EMBLEMS);
/** All of them together, as simulate() has them. `zone` for those that only do something in one of them. */
export const emblemsOf = (list, zone = 0) => {
  const all = (list ?? []).map((id) => EMBLEMS[id]).filter((one) => one && (!one.only || one.only === zone));
  if (!all.length) return null;
  const brands = new Map();
  for (const { brand } of all) if (brand) brands.set(brand.status, { ...brand, amount: (brands.get(brand.status)?.amount ?? 0) + 1 });
  const sum = (key, of = all) => of.reduce((n, one) => n + (one[key] ?? 0), 0);
  // What a hero gets of it: nothing of the emblems that are for the pets alone.
  const forAll = all.filter((one) => !one.pets);
  const hero = { guards: 1 + sum('guards', forAll), lifts: sum('lifts', forAll), crits: sum('crits', forAll), evades: sum('evades', forAll) };
  const first = (key) => all.find((one) => one[key])?.[key] ?? null;
  return { dealt: 1 + sum('dealt'), guards: 1 + sum('guards'), lifts: sum('lifts'), crits: sum('crits'), evades: sum('evades'), starts: sum('starts'), thorns: sum('thorns'), leech: sum('leech'), mends: sum('mends'), blocks: sum('blocks'), voids: sum('voids'), eases: first('eases'), worsens: first('worsens'), feasts: first('feasts'), banner: Boolean(first('banner')), flings: all.filter((one) => one.flings).map((one) => one.flings), brands: [...brands.values()], ...(forAll.length < all.length && { hero }) };
};

/** What a beaten champion leaves. The Swamp that is online does not know them, so they are put with the other items here. */
for (const [id, name] of Object.entries({ orb_fire: 'Orb of Fire', orb_frost: 'Orb of Frost', orb_thunder: 'Orb of Thunder', orb_earth: 'Orb of Earth', orb_shadow: 'Orb of Shadow', orb_spirit: 'Orb of Spirit' })) ITEMS[id] = { one: name, many: name.replace('Orb', 'Orbs'), art: id };
/** The t-rex skull, painted gold (the friend). */
ITEMS.part_legendary = { one: 'legendary Monster Part', many: 'legendary Monster Parts', art: 'part_legendary' };
/** What the game is called, and the heroes in it (the owner, 31 December 2026: "instead of little guys call it dark stalkers"). */
export const GAME = 'Dark Stalkers';
/** What the wheel of the temple can stop at. What you get for it is not up to the game (the friend). */
export const PRIZES = ['Mount', 'Pet', 'Potion', 'Blessed Item', 'Statue', 'Passive'];
/** So many circles next to each support on the page of upgrades (the friend). What they do comes later. */
export const UPGRADES = 10;
