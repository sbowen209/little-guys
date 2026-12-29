/**
 * @file data/finds.js
 * @description What an Explore and a Treasure can bring, level by level: the friend's guide. Every Explore is as likely as any other, and none comes twice on
 * one level. The words are ours, what happens is his.
 *
 *   explore = { name, says, kind, ... }
 *     volley   plants do their thing once, and that is no fight. `who` stands there: { id: how many, or [least, most] }. `middle` stands in the middle
 *     event    a floating question mark, large words, and a button
 *     sight    someone or something stands in the middle: `art`
 *     fight    set up as for any other fight
 *     fishing, merchant
 */
import { TREASURE } from '../../Adventure/data/finds.js';

export const levelOf = (zone) => Math.ceil(zone / 3);
export const ZONES = 12;
/** This beta ends at the Rest after zone 6 (the friend). */
export const LAST = 6;
/** You come past a Rest before these zones. */
export const RESTS = [4, 7, 10];
export const KINDS = ['combat', 'explore', 'treasure'];

const LEVEL_1 = ['poison_bog', 'treasure_lost', 'treasure_doubled', 'toxic_swamp', 'rest_and_relax', 'brambles', 'lucky_coin', 'lost', 'skip_ahead', 'pricklethorn', 'healthy_herbs', 'sap_sipper', 'poison_poppy', 'bramble_bush', 'tox_spewer', 'sentinel'];
const LEVEL_2 = ['poison_bog', 'toxic_swamp', 'brambles', 'merchant', 'poison_poppy', 'bramble_bush', 'tox_spewer', 'rest_and_relax', 'immunity_plant', 'left_supplies', 'sigil_dust', 'fishing_hole', 'poison_berries', 'lost_in_woods', 'wandering_buddy', 'sentinel'];
export const POOLS = { 1: LEVEL_1, 2: LEVEL_2 };
/** "Lost" can be rolled in zones 2 and 3, and never in zone 1 (the owner). */
export const barredIn = (zone) => (zone === 1 ? ['lost'] : []);

const event = (name, says, more = {}) => ({ kind: 'event', name, says, ...more });
const volley = (name, says, who, more = {}) => ({ kind: 'volley', name, says, who, ...more });
const sight = (name, says, art, more = {}) => ({ kind: 'sight', name, says, art, ...more });
export const EXPLORES = {
  poison_bog: volley('Poison Bog', 'A poison plant sprays the row in front of it.', { poison_plant: 1 }, { ground: 'poison' }),
  toxic_swamp: volley('Toxic Swamp', 'A toxic plant spits at three squares.', { toxic_plant: 1 }, { ground: 'toxic' }),
  brambles: volley('Brambles', 'Each of them attacks once.', { bramble: [1, 6] }, { ground: 'bramble' }),
  pricklethorn: volley('Pricklethorn', 'It shoots a thorn at one of yours: 25% less of its stats until it is cleansed.', {}, { middle: 'pricklethorn', ground: 'bramble' }),
  poison_poppy: volley('Poison Poppy', 'A poppy, and a poison plant that guards it.', { poison_plant: 1 }, { middle: 'poison_poppy', loot: 'poison_poppy', ground: 'poison' }),
  bramble_bush: volley('Bramble Bush', 'A bush worth taking home, and the brambles around it.', { bramble: [1, 6] }, { middle: 'bramble_bush', loot: 'bramble_bush', ground: 'bramble' }),
  tox_spewer: volley('Tox Spewer', 'A tox spewer, and a toxic plant that guards it.', { toxic_plant: 1 }, { middle: 'tox_spewer', loot: 'tox_spewer', ground: 'toxic' }),

  treasure_lost: event('A bad omen', 'A curse. The next treasure chest you find is empty.'),
  treasure_doubled: event('A good omen', 'A blessing. You can take two cards from the next treasure chest you find.'),
  lucky_coin: event('Lucky Coin', 'You find a Lucky Coin. Use it at a treasure chest, and all three cards are yours.'),
  lost: event('Lost', 'You have been walking in circles. You go back one zone.'),
  skip_ahead: event('A shortcut', 'You find a shortcut, and skip the next zone.'),
  immunity_plant: event('Immunity Plant', 'One of yours can eat it: that clears its Poison and Toxic, and makes it immune to both for the rest of this run. The plants of the swamp do it no damage either.', { asks: 'ally' }),
  left_supplies: event('Left Supplies', 'Somebody left their supplies behind.'),
  sigil_dust: event('Sigil Dust', 'A pile of Sigil Dust, and nobody around.', { asks: 'take' }),
  poison_berries: event('Poison Berries', 'Everyone ate some. It hurts a little, and every stat is 10% lower until it is cleansed.'),
  lost_in_woods: event('Lost in the woods', 'One of your pets has lost its way in the swamp.'),

  rest_and_relax: sight('R and R', 'A campfire. Everyone gets some health back.', 'campfire'),
  healthy_herbs: sight('Healthy Herbs', 'A healthy herb. You take it along.', 'units/healthy_herb'),
  sentinel: sight('Friendly Sentinel', 'A friendly sentinel has something for you.', 'sentinel'),
  wandering_buddy: sight('Wandering Buddy', 'It would like to come along, and stays with you until it falls.', null),
  merchant: { kind: 'merchant', name: 'Merchant', says: 'A merchant looks at what you carry.', art: 'trader' },
  fishing_hole: { kind: 'fishing', name: 'Fishing Hole', says: 'Something moves under the water.', art: 'whirlpool', ground: 'poison' },
  sap_sipper: { kind: 'fight', name: 'Sap Sipper', says: 'A lone Sap Sipper. Win, and it runs off, but trusts you a little more.' },
};
/** What can come along as a Wandering Buddy (the friend). */
export const BUDDIES = ['corpse_flower', 'swamp_dragon', 'bog_bug'];
export const TAMES = { sap_sipper: { name: 'Sap Sipper', need: 50, die: 10 } };

/** Shares of full health, ours: what R and R gives back on a level, and what Poison Berries take. */
export const RELAX = { 1: 0.1, 2: 0.15 };
export const BERRIES = 0.05;
/** The friend's: what a Rest gives back, and the die for Sigil Dust on level 2. */
export const REST_HEALS = 0.2;
export const DUST = 40;

/** Every Treasure of a level in one pool, as they are in the Swamp that is online, but for those that do harm. So Flowers and Motes, that all three zones have, come more often. */
const harms = ({ does }) => does.some((effect) => effect.hurt || effect.toxicNext);
export const TREASURES = Object.fromEntries([1, 2].map((level) => [level, ['A', 'B', 'C'].flatMap((zone) => TREASURE[`${level}${zone}`]).filter((find) => !harms(find)).map(({ does }) => does)]));
