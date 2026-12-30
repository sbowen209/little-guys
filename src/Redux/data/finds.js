/**
 * @file data/finds.js
 * @description What an Explore and a Treasure can bring: the friend's guide. Since 30 December 2026 all Explores are in one pool. `levels` says where one
 * can come up, if that is not everywhere, and PITY how much likelier some of them get the longer they stay away. The words are ours, what happens is his.
 *
 *   explore = { name, says, kind, ... }
 *     volley   plants do their thing once, and that is no fight. `who` stands there: { id: how many, or [least, most] }. `middle` stands in the middle
 *     event    a floating question mark that has to be pressed, large words, and a button
 *     sight    someone or something stands in the middle: `art`
 *     fight    set up as for any other fight. `mimic` looks like a chest first, and with `poachers` you can walk past
 *     fishing, merchant
 *     asks     what you have to answer: 'ally', 'pet' (never the hero) or 'take'
 *     needs    ({ run, free, pets }) -> whether it can come up at all right now
 */
import { TREASURE } from '../../Adventure/data/finds.js';
import { GOONS } from './creatures.js';

export const levelOf = (zone) => Math.ceil(zone / 3);
export const ZONES = 12;
/** This beta ends at the Rest after zone 9, level 3 (the friend, 30 December 2026). */
export const LAST = 9;
/** The zone some supports decide about. */
export const SIXTH = 6;
/** You come past a Rest before these zones. */
export const RESTS = [4, 7, 10];
export const KINDS = ['combat', 'explore', 'treasure'];

const event = (name, says, more = {}) => ({ kind: 'event', name, says, ...more });
const volley = (name, says, who, more = {}) => ({ kind: 'volley', name, says, who, ...more });
const sight = (name, says, art, more = {}) => ({ kind: 'sight', name, says, art, ...more });
export const EXPLORES = {
  poison_bog: volley('Poison Bog', 'A poison plant sprays the row in front of it.', { poison_plant: 1 }, { ground: 'poison' }),
  toxic_swamp: volley('Toxic Swamp', 'A toxic plant spits at three squares.', { toxic_plant: 1 }, { ground: 'toxic' }),
  brambles: volley('Brambles', 'Each of them attacks once.', { bramble: [1, 6] }, { ground: 'bramble' }),
  pricklethorn: volley('Pricklethorn', 'It shoots a thorn at one of yours: 25% less of its stats until it is cleansed.', {}, { middle: 'pricklethorn', ground: 'bramble' }),
  poison_poppy: volley('Poison Poppy', 'A poppy, and a poison plant that guards it.', { poison_plant: 1 }, { middle: 'poison_poppy', loot: 'poison_poppy', ground: 'poison', levels: [1, 2] }),
  bramble_bush: volley('Bramble Bush', 'A bush worth taking home, and the brambles around it.', { bramble: [1, 6] }, { middle: 'bramble_bush', loot: 'bramble_bush', ground: 'bramble', levels: [1, 2] }),
  tox_spewer: volley('Tox Spewer', 'A tox spewer, and a toxic plant that guards it.', { toxic_plant: 1 }, { middle: 'tox_spewer', loot: 'tox_spewer', ground: 'toxic', levels: [1, 2] }),
  poison_thistlevine: volley('Poison Thistlevine', 'A thistlevine, and two poison plants that guard it.', { poison_plant: 2 }, { middle: 'poison_thistlevine', loot: 'poison_thistlevine', ground: 'poison', levels: [3, 4] }),
  toxic_thistlevine: volley('Toxic Thistlevine', 'A thistlevine, and two toxic plants that guard it.', { toxic_plant: 2 }, { middle: 'toxic_thistlevine', loot: 'toxic_thistlevine', ground: 'toxic', levels: [3, 4] }),
  poison_windfall: volley('Poison Windfall', 'One poison plant, and enough for all of you: everyone gains 1 to 4 Poison.', {}, { middle: 'windfall_plant', ground: 'poison' }),

  treasure_lost: event('A bad omen', 'A curse. The next treasure chest you find is empty.'),
  treasure_doubled: event('A good omen', 'A blessing. You can take two cards from the next treasure chest you find.'),
  lucky_coin: event('Lucky Coin', 'You find a Lucky Coin. Use it at a treasure chest, and all three cards are yours.'),
  lost: event('Lost', 'You have been walking in circles. You go back one zone.', { needs: ({ zone }) => zone > 1 }),
  skip_ahead: event('A shortcut', 'You find a shortcut, and skip the next zone.'),
  immunity_plant: event('Immunity Plant', 'One of yours can eat it: that clears its Poison and Toxic, and makes it immune to both for the rest of this run. The plants of the swamp do it no damage either.', { asks: 'ally' }),
  left_supplies: event('Left Supplies', 'Somebody left their supplies behind.'),
  sigil_dust: event('Sigil Dust', 'A pile of Sigil Dust, and nobody around.', { asks: 'take' }),
  poison_berries: event('Poison Berries', 'Everyone ate some. It hurts a little, and every stat is 10% lower until it is cleansed.'),
  lost_in_woods: event('Lost in the woods', 'One of your pets has lost its way in the swamp.', { needs: ({ pets }) => pets > 0 }),
  champion_fire: event('Champion of Fire', 'Something burns ahead. The Ace of your next fight is a champion of Fire: a level higher again, with 30% more health, and its basic attacks burn.', { champion: 'fire' }),
  champion_ice: event('Champion of Ice', 'It grows cold ahead. The Ace of your next fight is a champion of Ice: a level higher again, with 30% more health, and its basic attacks slow you down.', { champion: 'ice' }),
  champion_storm: event('Champion of Storms', 'Thunder ahead. The Ace of your next fight is a champion of Storms: a level higher again, with 30% more health, and its basic attacks paralyze.', { champion: 'storm' }),
  champion_earth: event('Champion of Earth', 'The ground shakes ahead. The Ace of your next fight is a champion of Earth: a level higher again, with 30% more health, and its basic attacks give it Block.', { champion: 'earth' }),
  poison_resistant: event('Poison Resistant', 'You find an emblem. Poison and Toxic only do half their damage to all of yours.', { emblem: 'resist' }),
  abnormality: event('Abnormality', 'Something is wrong here. The next zone is one of level 4.', { levels: [1, 2, 3] }),
  detour: event('Detour', 'The path is gone. You have to go around, past whatever grows there.'),
  doubling_season: event('Doubling Season', 'Everything you have found doubles, or it is gone. Each stack has a roll of its own.', { levels: [2, 3, 4], needs: ({ run }) => Object.keys(run.haul).length > 0 }),
  disaster: event('Disaster', 'Your bag is torn open, and everything you have found is gone.'),

  rest_and_relax: sight('R and R', 'A campfire. Everyone gets some health back.', 'campfire'),
  healthy_herbs: sight('Healthy Herbs', 'A healthy herb. You take it along.', 'units/healthy_herb'),
  sentinel: sight('Friendly Sentinel', 'A friendly sentinel has something for you.', 'sentinel'),
  wandering_buddy: sight('Wandering Buddy', 'It would like to come along, and stays with you until it falls.', null, { needs: ({ run, free }) => free > 0 && buddiesFor(run).length > 0 }),
  rams_blessing: sight('Ram\'s Blessing', 'An old ram woman gives you an emblem: all of yours do 5% more damage.', 'event', { emblem: 'ram' }),
  sigil: sight('Sigil', 'A damaged Mech Mage lies here, and something falls out of it.', 'event'),
  caution_ahead: sight('Caution Ahead', 'A sign. It says what the next two zones are.', 'sign', { marks: 'any' }),
  danger_ahead: sight('Danger Ahead', 'A sign: danger ahead. The next two zones are fights.', 'sign_danger', { marks: 'combat' }),
  thicket_ahead: sight('Thicket Ahead', 'A sign: a thicket ahead. The next two zones are for exploring.', 'sign', { marks: 'explore' }),
  treasure_ahead: sight('Treasure Ahead', 'A sign: treasure ahead. There is some in both of the next two zones.', 'sign', { marks: 'treasure' }),
  goon_squad: sight('Goon Squad', 'Three Goose Goons have nobody to serve, and join you. They stand wherever they like.', null, { needs: ({ run, free }) => free >= GOONS.length && !run.army.some((one) => one.alive && GOONS.includes(one.id)) }),
  secret_spring: sight('Secret Spring', 'A sacred spring. One of your pets can bathe in it: all its health back, and no more debuffs.', 'spring', { asks: 'pet', needs: ({ pets }) => pets > 0 }),
  natures_bounty: sight('Nature\'s Bounty', 'A green mote hangs in the air, and there are more where that came from.', 'mote'),
  merchant: { kind: 'merchant', name: 'Merchant', says: 'A merchant looks at what you carry.', art: 'trader' },
  merchant_two: { kind: 'merchant', name: 'Merchant', says: 'The merchant is in the mood for a gamble: all of one stack, to double another.', art: 'trader', swaps: true, needs: ({ run }) => Object.keys(run.haul).length > 1 },
  poachers: { kind: 'fight', name: 'Poachers', says: 'Poachers, with something in a cage. You can fight them, or walk on.', poachers: true },
  mimic: { kind: 'fight', name: 'Mimic', says: 'That was no chest.', mimic: true },
  fishing_hole: { kind: 'fishing', name: 'Fishing Hole', says: 'Something moves under the water.', art: 'whirlpool', ground: 'poison' },
  ...Object.fromEntries(Object.entries({ sap_sipper: 'Sap Sipper', tame_dragon: 'Swamp Dragon', tame_mander: 'Viralmander', tame_flower: 'Corpse Flower', tame_mire: 'Mire Man' })
    .map(([id, name]) => [id, { kind: 'fight', name, says: `A lone ${name} in other colours. Win, and it runs off, but trusts you a little more.`, tames: true }])),
};
/** What a detour leads past, and the chances that it is over after each of them (the friend). */
export const DETOURS = ['poison_bog', 'toxic_swamp', 'brambles'];
export const DETOUR_ENDS = [0.25, 0.5, 0.75, 1];

/**
 * "Pity timers" (the friend, 30 December 2026): every time an Explore is none of these, all of them get this much likelier (`step`), up to `most` times as
 * likely as any other, and one that comes up starts over. High goes up the most and low the least, he says. The numbers are ours. They go on from run to
 * run and from cycle to cycle. The Sphinx's Riddle is on his list too, but he has not written yet what it is.
 */
export const PITY = {
  high: { of: ['fishing_hole'], step: 0.6, most: 10 },
  medium: { of: ['poison_poppy', 'bramble_bush', 'tox_spewer', 'poison_thistlevine', 'toxic_thistlevine', 'champion_fire', 'champion_ice', 'champion_storm', 'champion_earth', 'merchant'], step: 0.12, most: 2.5 },
  low: { of: ['sap_sipper', 'tame_dragon', 'tame_mander', 'tame_flower', 'tame_mire'], step: 0.06, most: 1.8 },
};
export const tierOf = (id) => Object.keys(PITY).find((tier) => PITY[tier].of.includes(id)) ?? null;
/** How likely an Explore is next to others: 1, or more the longer its tier has not come up. */
export const weightOf = (id, pity = {}) => { const tier = tierOf(id); return tier ? Math.min(PITY[tier].most, 1 + PITY[tier].step * (pity[tier] ?? 0)) : 1; };
/** Everything that can come up in a zone of this level right now. */
export const poolFor = (level, what) => Object.keys(EXPLORES).filter((id) => { const { levels, needs } = EXPLORES[id]; return (!levels || levels.includes(level)) && (!needs || needs(what)); });

/** What can come along as a Wandering Buddy (the friend). Nobody can be in an army twice. */
export const BUDDIES = ['corpse_flower', 'swamp_dragon', 'bog_bug', 'viralmander', 'mire_man'];
const newTo = (run, ids) => ids.filter((id) => !run.army.some((one) => one.alive && one.id === id));
export const buddiesFor = (run) => newTo(run, BUDDIES);
export const TAMES = Object.fromEntries(Object.entries(EXPLORES).filter(([, { tames }]) => tames).map(([id, { name }]) => [id, { name, need: 50, die: 10 }]));
/** Whoever may sit in the poachers' cage. */
export const cagedFor = (run) => newTo(run, Object.keys(TAMES));

/** Shares of full health: what R and R gives back (30% from level 2 on is the friend's, "a bit" on level 1 is ours), and what Poison Berries take, ours. */
export const RELAX = { 1: 0.1, 2: 0.3, 3: 0.3, 4: 0.3 };
export const BERRIES = 0.05;
/** The friend's: what a Rest gives back, the die for Sigil Dust and the Motes of Nature's Bounty for each zone you have come, and how many treasures somebody left behind. */
export const REST_HEALS = 0.2;
export const DUST_EACH = 10;
export const BOUNTY_EACH = 50;
export const LEFT_BEHIND = [3, 5];
/** What flies out of a chest: up to so many red and blue orbs, the health and the charge in each. */
export const ORBS = { die: 10, heals: 0.02, charges: 5 };

/** Every Treasure of a level in one pool. A card has two of them (rules/run.js). They are as in the Swamp that is online, but for those that do harm. So Flowers and Motes, that all three zones have, come more often. */
const harms = ({ does }) => does.some((effect) => effect.hurt || effect.toxicNext);
export const TREASURES = Object.fromEntries([1, 2, 3, 4].map((level) => [level, ['A', 'B', 'C'].flatMap((zone) => TREASURE[`${level}${zone}`]).filter((find) => !harms(find)).map(({ does }) => does)]));
