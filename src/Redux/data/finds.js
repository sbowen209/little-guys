/**
 * @file data/finds.js
 * @description What an Explore and a Treasure can bring: the friend's guide. Since 30 December 2026 all Explores are in one pool. `levels` says where one
 * can come up, if that is not everywhere, and PITY how much likelier some of them get the longer they stay away. The words are ours, what happens is his.
 *
 *   explore = { name, says, kind, ... }
 *     volley   plants do their thing once, and that is no fight. `who` stands there: { id: how many, or [least, most], or what makes either of those from the level }. `middle` stands in the middle
 *     event    a floating question mark that has to be pressed, large words, and a button
 *     sight    someone or something stands in the middle: `art`
 *     fight    set up as for any other fight. `mimic` looks like a chest first, and with `poachers` or `tames` you can walk past
 *     fishing, merchant
 *     asks     what you have to answer: 'ally', 'pet' (never the hero) or 'take'
 *     needs    ({ run, free, pets }) -> whether it can come up at all right now
 */
import { GOONS, SQUAD, TAMED_FROM } from './creatures.js';

export const levelOf = (zone) => Math.ceil(zone / 3);
export const ZONES = 12;
/** The last zone, where a boss waits. After it there is only the Temple. */
export const LAST = 12;
/** The zone some supports decide about. */
export const SIXTH = 6;
/** You come past a Rest before these zones. */
export const RESTS = [4, 7, 10];
/** The next Rest on the way that is still there, by the zone after it. */
export const nextRest = ({ zone, rested }) => RESTS.find((at) => at > zone && !rested.includes(at)) ?? null;
export const KINDS = ['combat', 'explore', 'treasure'];

const event = (name, says, more = {}) => ({ kind: 'event', name, says, ...more });
const volley = (name, says, who, more = {}) => ({ kind: 'volley', name, says, who, ...more });
const sight = (name, says, art, more = {}) => ({ kind: 'sight', name, says, art, ...more });
/** One plant for each level, and from as many Brambles as the level up to six (the friend, 2 January 2027). */
const EACH_LEVEL = (level) => level;
const UP_TO_SIX = (level) => [level, 6];
/** A champion waits in the next fight, and that must not be the last one: a boss is enough. */
const CHAMPION_ENDS = LAST - 2;
export const EXPLORES = {
  poison_bog: volley('Poison Bog', 'Every poison plant sprays the row in front of it.', { poison_plant: EACH_LEVEL }, { ground: 'poison' }),
  toxic_swamp: volley('Toxic Swamp', 'Every toxic plant spits at three squares.', { toxic_plant: EACH_LEVEL }, { ground: 'toxic' }),
  brambles: volley('Brambles', 'Each of them attacks once.', { bramble: UP_TO_SIX }, { ground: 'bramble' }),
  pricklethorn: volley('Pricklethorn', 'It shoots a thorn at one of yours: 25% less of its stats for the rest of this run. Nothing clears that.', {}, { middle: 'pricklethorn', ground: 'bramble' }),
  poison_poppy: volley('Poison Poppy', 'A poppy, and a poison plant that guards it.', { poison_plant: 1 }, { middle: 'poison_poppy', loot: 'poison_poppy', ground: 'poison', levels: [1, 2] }),
  bramble_bush: volley('Bramble Bush', 'A bush worth taking home, and the brambles around it.', { bramble: [1, 6] }, { middle: 'bramble_bush', loot: 'bramble_bush', ground: 'bramble', levels: [1, 2] }),
  tox_spewer: volley('Tox Spewer', 'A tox spewer, and a toxic plant that guards it.', { toxic_plant: 1 }, { middle: 'tox_spewer', loot: 'tox_spewer', ground: 'toxic', levels: [1, 2] }),
  poison_thistlevine: volley('Poison Thistlevine', 'A thistlevine, and two poison plants that guard it.', { poison_plant: 2 }, { middle: 'poison_thistlevine', loot: 'poison_thistlevine', ground: 'poison', levels: [2, 3, 4] }),
  face_melter: volley('Face Melter', 'A flower that nobody should look at for long, and three poison plants that guard it.', { poison_plant: 3 }, { middle: 'face_melter', loot: 'face_melter', ground: 'poison', levels: [4] }),
  toxic_thistlevine: volley('Toxic Thistlevine', 'A thistlevine, and two toxic plants that guard it.', { toxic_plant: 2 }, { middle: 'toxic_thistlevine', loot: 'toxic_thistlevine', ground: 'toxic', levels: [2, 3, 4] }),
  purple_death: volley('Purple Death', 'It is as bad as it sounds, and three toxic plants guard it.', { toxic_plant: 3 }, { middle: 'purple_death', loot: 'purple_death', ground: 'toxic', levels: [4] }),
  poison_windfall: volley('Poison Windfall', 'One poison plant, and enough for all of you: everyone gains 4 to 8 Poison.', {}, { middle: 'windfall_plant', ground: 'poison' }),

  treasure_lost: event('A bad omen', 'A curse. Where you would find the next treasure, two plants of the swamp wait for you.'),
  treasure_doubled: event('A good omen', 'Somebody means well with you.', { emblem: 'plenty' }),
  lucky_coin: event('Lucky Coin', 'You find a Lucky Coin. Use it at a treasure chest, and all three cards are yours.'),
  usable_item: event('Something useful', 'Somebody has left something here that you can use.'),
  found_emblem: event('An emblem', 'An emblem stands in the mud, and nobody is left to carry it. Now it stands behind you.'),
  fallen_banner: sight('Banner of the Fallen Hero', 'A hero sat down here to rest, and never got up again. The banner is still in their hand. You take it along.', 'fallen_hero', { emblem: 'fallen', needs: ({ run }) => !run.emblems.includes('fallen') }),
  lost: event('Lost', 'You have been walking in circles. You go back one zone.', { needs: ({ zone }) => zone > 1 && zone < LAST }),
  skip_ahead: event('A shortcut', 'You find a shortcut, and skip the next zone.', { needs: ({ zone }) => zone < LAST - 1 }),
  immunity_plant: event('Immunity Plant', 'One of yours can eat it: that clears its Poison and Toxic, and makes it immune to both for the rest of this run. The plants of the swamp do it no damage either.', { asks: 'ally' }),
  sigil_dust: event('Sigil Dust', 'A pile of Sigil Dust, and nobody around.'),
  no_rest: event('No Rest', 'The next camp has been overrun. You cannot rest there, and you cannot turn back either.', { needs: ({ run }) => nextRest(run) !== null }),
  lost_in_woods: event('Lost in the woods', 'One of your pets has lost its way in the swamp.', { needs: ({ pets }) => pets > 0 }),
  champion_fire: sight('Champion of Fire', 'Something burns ahead. An Ace of your next fight is a champion of Fire: a level higher again, with 30% more health, and its basic attacks burn.', 'orb_fire', { champion: 'fire' }),
  champion_ice: sight('Champion of Ice', 'It grows cold ahead. An Ace of your next fight is a champion of Ice: a level higher again, with 30% more health, and its basic attacks slow you down.', 'orb_frost', { champion: 'ice' }),
  champion_storm: sight('Champion of Storms', 'Thunder ahead. An Ace of your next fight is a champion of Storms: a level higher again, with 30% more health, and its basic attacks paralyze.', 'orb_thunder', { champion: 'storm' }),
  champion_earth: sight('Champion of Earth', 'The ground shakes ahead. An Ace of your next fight is a champion of Earth: a level higher again, with 30% more health, and its basic attacks give it Block.', 'orb_earth', { champion: 'earth' }),
  champion_shadow: sight('Champion of Shadow', 'It grows dark ahead. An Ace of your next fight is a champion of Shadow: a level higher again, with 30% more health, and its basic attacks shunt your specials.', 'orb_shadow', { champion: 'shadow' }),
  champion_spirit: sight('Champion of Spirit', 'Something shines ahead. An Ace of your next fight is a champion of Spirit: a level higher again, with 30% more health, and its basic attacks distract you.', 'orb_spirit', { champion: 'spirit' }),
  poison_resistant: event('Poison Resistant', 'You find an emblem. Poison and Toxic only do half their damage to all of yours.', { emblem: 'resist' }),
  abnormality: event('Abnormality', 'Something is wrong here. The next zone is one of level 4.', { levels: [1, 2, 3], needs: ({ zone }) => zone % 3 !== 0 || zone < LAST - 3 }),
  detour: event('Detour', 'The path is gone. You have to go around, past whatever grows there.'),
  doubling_season: event('Doubling Season', 'Everything you have found doubles, or it is gone. Each stack has a roll of its own.', { levels: [2, 3, 4], needs: ({ run }) => Object.keys(run.haul).length > 0 }),
  disaster: event('Disaster', 'Your bag is torn open, and everything you have found is gone.'),

  rest_and_relax: sight('Supply Packs', 'Somebody has left their medicine here. You take it along.', 'kits'),
  healthy_herbs: sight('Healthy Herbs', 'A healthy herb. You take it along.', 'units/healthy_herb'),
  sentinel: sight('Friendly Sentinel', 'A friendly sentinel has something for you.', 'sentinel'),
  wandering_buddy: sight('Wandering Buddy', 'It would like to come along, and stays with you until it falls.', null, { needs: ({ run, free }) => free > 0 && buddiesFor(run).length > 0 }),
  turtles_blessing: sight('Turtle\'s Blessing', 'An old turtle woman gives you an emblem.', 'turtle', { emblem: 'turtle' }),
  whiteolopes_blessing: sight('Whiteolope\'s Blessing', 'An antelope with a bow gives you an emblem.', 'whiteolope', { emblem: 'antelope' }),
  battys_blessing: sight('Batty\'s Blessing', 'The Bat Bard plays you a song, and gives you an emblem.', 'batty', { emblem: 'bat' }),
  weasels_blessing: sight('Weasel\'s Blessing', 'A weasel you had not seen until now gives you an emblem.', 'weasel', { emblem: 'weasel' }),
  left_supplies: sight('Left Supplies', 'A tent and a warm fire, and nobody there. Somebody left their supplies behind.', 'camp'),
  poison_berries: sight('Poison Berries', 'A bush full of berries. Everyone ate some, and every stat is 10% lower for the rest of this run. Nothing clears that.', 'bush'),
  honey: sight('Honey', 'A pot full of honey, and nobody there to say whose it is.', 'hunny'),
  vex: sight('Vex', '"Something terrible lives at the end of this path, and I am hunting it. Take this. If you get that far, I will be there."', 'vex', { emblem: 'vex', needs: ({ run, zone }) => !run.marks.vex && zone < LAST }),
  sphinx: { kind: 'sphinx', name: 'The Sphinx\'s Riddle', says: '"Mind, body or will. Which of them shall I test?"' },
  sigil: sight('Sigil', 'A damaged Mech Mage lies here, and something falls out of it.', 'event'),
  caution_ahead: sight('Caution Ahead', 'A sign. It says what the next two zones are.', 'sign', { marks: 'any' }),
  danger_ahead: sight('Danger Ahead', 'A sign: danger ahead. The next two zones are fights.', 'sign_danger', { marks: 'combat' }),
  thicket_ahead: sight('Thicket Ahead', 'A sign: a thicket ahead. The next two zones are for exploring.', 'sign', { marks: 'explore' }),
  treasure_ahead: sight('Treasure Ahead', 'A sign: treasure ahead. There is some in both of the next two zones.', 'sign', { marks: 'treasure' }),
  goon_squad: sight('Goon Squad', 'Goose Goons with nobody to serve. They join you.', null, { needs: ({ run, free }) => free >= SQUAD[0] && !run.army.some((one) => one.alive && GOONS.includes(one.id)) }),
  secret_spring: sight('Secret Spring', 'A sacred spring. One of your pets can bathe in it: all its health back, and no more debuffs.', 'spring', { asks: 'pet', needs: ({ pets }) => pets > 0 }),
  natures_bounty: sight('Nature\'s Bounty', 'A green mote hangs in the air, and there are more where that came from.', 'mote'),
  merchant: { kind: 'merchant', name: 'Merchant', says: 'A merchant looks at what you carry.', art: 'trader' },
  merchant_two: { kind: 'merchant', name: 'Merchant', says: 'The merchant is in the mood for a gamble: all of one stack, to double another.', art: 'trader', swaps: true, needs: ({ run }) => Object.keys(run.haul).length > 1 },
  poacher_camp: { kind: 'fight', name: 'Poacher Camp', says: 'You walk right into their camp.', camp: true, needs: ({ run }) => Object.keys(run.haul).length >= CAMP.wants },
  poachers: { kind: 'fight', name: 'Poachers', says: 'Poachers, with something in a cage. You can fight them, or walk on.', poachers: true },
  mimic: { kind: 'fight', name: 'Mimic', says: 'That was no chest.', mimic: true },
  fishing_hole: { kind: 'fishing', name: 'Fishing Hole', says: 'Something moves under the water.', art: 'whirlpool', ground: 'poison' },
  taming: { kind: 'fight', name: 'Somebody wild', says: 'It is on its own, and in no hurry. Win, and it runs off, but trusts you a little more.', tames: true, needs: ({ run }) => tamable(run).length > 0 },
};
/**
 * What a detour leads past, and who stands there: one plant or up to six Brambles on any level, as the friend has it. And the chances that it is over after each of them. He wrote "20% chance to
 * advance", then "40/60, then 20/80", and the last of those is read the other way round, or it would get harder to get out the longer it goes on.
 */
export const DETOURS = { poison_bog: { poison_plant: 1 }, toxic_swamp: { toxic_plant: 1 }, brambles: { bramble: [1, 6] } };
export const DETOUR_ENDS = [0.2, 0.4, 0.8, 1];
/** What stands where a treasure would be, once there is a curse on it: two plants of one kind, which do what they always do (the friend, 2 January 2027). */
export const CURSED = { poison_bog: { poison_plant: 2 }, toxic_swamp: { toxic_plant: 2 } };

/**
 * "Pity timers" (the friend, 30 December 2026): every time an Explore is none of these, all of them get this much likelier (`step`), up to `most` times as
 * likely as any other, and one that comes up starts over. High goes up the most and low the least, he says. The numbers are ours. They go on from run to
 * run and from cycle to cycle. `begins` is where a tier starts: there is one Explore for all that can be tamed now, where there were five.
 */
export const PITY = {
  high: { of: ['fishing_hole', 'sphinx', 'champion_fire', 'champion_ice', 'champion_storm', 'champion_earth', 'champion_shadow', 'champion_spirit'], begins: 1, step: 3.5, most: 24 },
  medium: { of: ['poison_poppy', 'bramble_bush', 'tox_spewer', 'poison_thistlevine', 'toxic_thistlevine', 'face_melter', 'purple_death', 'merchant', 'merchant_two'], begins: 1, step: 0.12, most: 2.5 },
  low: { of: ['taming'], begins: 3, step: 0.18, most: 6 },
};
export const tierOf = (id) => Object.keys(PITY).find((tier) => PITY[tier].of.includes(id)) ?? null;
/**
 * There are six champions to one fishing hole and one Sphinx, and all of them are of the same tier now (31 December 2026). With the same weight each they would crowd out the other two, so each has
 * less than half of it. That way champions come more often than before, the Sphinx far more often, and fishing about as often (measured over 990 runs; the numbers are ours).
 */
const KINSHIP = 2.4;
/** How likely an Explore is next to others: 1, or more the longer its tier has not come up. */
export const weightOf = (id, pity = {}) => { const tier = tierOf(id); return tier ? Math.min(PITY[tier].most, PITY[tier].begins + PITY[tier].step * (pity[tier] ?? 0)) / (EXPLORES[id].champion ? KINSHIP : 1) : 1; };
/** Everything that can come up in a zone of this level right now. */
export const poolFor = (level, what) => Object.keys(EXPLORES).filter((id) => { const { levels, needs, champion } = EXPLORES[id]; return (!levels || levels.includes(level)) && (!needs || needs(what)) && (!champion || what.zone < CHAMPION_ENDS); });

/** What can come along as a Wandering Buddy (the friend). Nobody can be in an army twice. */
export const BUDDIES = ['corpse_flower', 'swamp_dragon', 'bog_bug', 'viralmander', 'mire_man'];
const newTo = (run, ids) => ids.filter((id) => !run.army.some((one) => one.alive && one.id === id));
export const buddiesFor = (run) => newTo(run, BUDDIES);
/**
 * Who can be tamed, in four tiers, and how many points each needs (the friend: "as law"). One of a tier only comes up once everybody in the tier before it is
 * tame. A won fight is worth 1d10 points, and nothing is lost if you walk on.
 */
export const TAME_TIERS = [
  { name: 'Low', need: 25, of: ['tame_mire', 'sap_sipper', 'tame_flower', 'tame_bat'] },
  { name: 'Medium', need: 30, of: ['tame_bully', 'tame_dragon', 'tame_mander', 'tame_mantis', 'tame_snap', 'tame_wasp'] },
  { name: 'High', need: 50, of: ['tame_blight', 'tame_para'] },
  { name: 'Legendary', need: 100, of: ['tame_hydra', 'tame_wurm', 'tame_garden'] },
];
const NAMES = { tame_mire: 'Mire Man', sap_sipper: 'Sap Sipper', tame_flower: 'Corpse Flower', tame_bat: 'Bog Bat', tame_bully: 'Bog Bully', tame_dragon: 'Swamp Dragon', tame_mander: 'Viralmander', tame_mantis: 'Mire Mantis', tame_snap: 'Toxic Snapdragon', tame_wasp: 'Willow Wasp', tame_blight: 'Blightmaw', tame_para: 'Paralisk', tame_hydra: 'Hemotoxic Hydra', tame_wurm: 'Vile Wurm', tame_garden: 'Corpse Garden' };
export const TAMES = Object.fromEntries(TAME_TIERS.flatMap(({ need, of }) => of.map((id) => [id, { name: NAMES[id], need, die: 10, from: TAMED_FROM[id] }])));
export const isTame = (taming, id) => (taming?.[id] ?? 0) >= TAMES[id].need;
/** Whoever is left in the lowest tier that is not all tame yet. */
export const tamable = ({ taming }) => (TAME_TIERS.find(({ of }) => of.some((id) => !isTame(taming, id)))?.of ?? []).filter((id) => !isTame(taming, id));
/** Two more bars that fill up from run to run (the friend): what is in the first when it is full is not up to the game, and the second one is the Bramblelure. */
export const SPHINX = { need: 50, die: 10 };
/** A point for every fish you catch at a fishing hole, and two for a perfect one (the friend, 31 December 2026). */
export const LURE_BAR = { need: 50, each: 1, perfect: 2 };
/** So many fish come at a fishing hole, with Cherry twice as many (the friend, 31 December 2026). In the Swamp that is online it is still one more. */
export const MEETS = 3;
/** Of a hundred times that something bites, so often it is a treasure and no fish, and so often the emblem of the fish. "A rare chance", "an even rarer chance" (the friend), and the numbers are ours. */
export const HOOKED = { treasure: 6, emblem: 2 };
/** What the poachers in their camp ask for, and for how many stacks they throw in the pet from their cage (the friend). */
export const CAMP = { wants: 2, sells: 3 };
/** Whoever may sit in the poachers' cage: somebody you could tame by now. */
export const cagedFor = (run) => newTo(run, tamable(run));

/** So many med kits lie about, each in a colour of its own (the friend, 2 January 2027: in the place of the campfire of R and R), and so many pictures of them there are. */
export const KITS = { many: [2, 4], colours: 4 };
/** So many trades the merchant offers at once when he swaps one stack to double another, and you can take one of them (the friend). */
export const SWAPS = 3;
/** The friend's: what a Rest gives back, the die for Sigil Dust and the Motes of Nature's Bounty for each zone you have come, and how many treasures somebody left behind. */
export const REST_HEALS = 0.2;
export const DUST_EACH = 10;
/** Of a hundred piles of Sigil Dust so many bring a Mech Mage with an emblem (the friend), and how many finds of a hundred in a chest are Sigil Dust instead once you have it (ours: "greatly increases"). */
export const MAGE = 25;
export const DUSTY = 35;
/** Honey for everybody, or all of it for the bear (the friend). */
export const HONEY = { all: 2, bear: 10, eats: 'honey_buddy_bear' };
/**
 * The Sphinx: how close a guess for her Mind has to be, how large the meter can be, and how many `seconds` there are for it (the friend). Her Will is an hourglass of `counts` seconds, and it has to
 * be pressed `within` so much of its end (the friend, 2 January 2027). It goes on below nothing, so that somebody can also press too late, and is over by itself when it `ends` (the owner).
 */
export const RIDDLE = { near: 0.03, most: 2000, seconds: 30, counts: 10, within: 0.25, ends: 60 };
/** What the hourglass stands at, so many seconds after it began, as it is shown: in hundredths, and below nothing once it is late. */
export const leftAt = (seconds) => Math.round((RIDDLE.counts - seconds) * 100) / 100;
/** Whether it was pressed in time. What is shown is what counts. */
export const isInTime = (left) => Math.abs(left) <= RIDDLE.within;
export const BOUNTY_EACH = 50;
export const LEFT_BEHIND = [3, 5];
/** What flies out of a chest: up to so many red and blue orbs, the health and the charge in each. */
export const ORBS = { die: 10, heals: 0.02, charges: 5 };

/**
 * What can be on a treasure card (the friend's own lists of 30 December 2026). Every die is half as large again on level 2, twice as large on level 3 and four times
 * on level 4, rounded up, and each level adds something. A card has two of these, and nothing at all if the first is nothing (rules/run.js).
 */
const DICE = { poison_sludge: 4, toxic_sludge: 4, red_flower: 10, blue_flower: 10, motes: 100, delc: 50, pet_food: 10, mount_food: 10, sigil_dust: 20 };
const TIMES = { 1: 1, 2: 1.5, 3: 2, 4: 4 };
export const dieOn = (level, item) => Math.ceil(DICE[item] * TIMES[level]);
const one = (loot) => [{ loot, n: 1 }];
/** For everybody in the army who is still up as it is found. */
const LEARNS = [{ loot: 'exp', n: 2 }];
const ADDS = { 2: [one('red_seed'), one('blue_seed')], 3: [one('sigil')], 4: [one('high_sigil'), one('mount_food_seed'), one('pet_food_seed')] };
export const TREASURES = Object.fromEntries([1, 2, 3, 4].map((level) => [level, [
  ...Object.keys(DICE).map((item) => [{ loot: item, d: dieOn(level, item) }]), [], LEARNS,
  ...[2, 3, 4].filter((from) => from <= level).flatMap((from) => ADDS[from]),
]]));
/**
 * How often each of these comes: as often as any other, but whole Sigils are rarer, and high ones "remarkably rare" (the friend, 31 December 2026). How much is ours.
 */
const [USUAL, SCARCE] = [20, { sigil: 5, high_sigil: 1 }];
const oddsOf = (does) => SCARCE[does[0]?.loot] ?? USUAL;
export function treasureOn(level, roll) {
  const all = TREASURES[level];
  let value = roll(all.reduce((n, does) => n + oddsOf(does), 0));
  return all.find((does) => (value -= oddsOf(does)) <= 0);
}

/** How many chests there are: of a hundred zones with treasure so many have this many, and all others one (the friend). */
const CHESTS = { 1: [], 2: [[10, 2]], 3: [[1, 3], [15, 2]], 4: [[1, 5], [10, 3], [30, 2]] };
export const chestsOn = (level, roll) => { let value = roll(100); return CHESTS[level].find(([of]) => (value -= of) <= 0)?.[1] ?? 1; };

/** What whoever you beat leaves behind (the friend). `low` ones a die as large as their level, `mid` ones half of that, `large` ones one each. */
const PARTS = { low: ['mire_man', 'bog_bug', 'bramble_elemental', 'corpse_flower', 'bog_bat'], mid: ['bog_bully', 'swamp_dragon', 'viralmander', 'mire_mantis', 'snapdragon', 'willow_wasp'], large: ['blightmaw', 'paralisk'] };
/** He names the Hydra and the Wurm. That the Corpse Garden leaves one too is ours. */
const LEGENDARY = ['hydra', 'vile_wurm', 'corpse_garden', 'red_death', 'end_times'];
/** The level of the chest their sludge is rolled as, three times, and the lowest counts. */
const STRAINS = { phage_germ: 1, phage_scourge: 2, phage_pandemic: 2, phage_contagion: 2, phage_apocalypse: 3 };
const OUTLANDERS = ['poacher_bruiser', 'beast_tamer', 'beast_master', 'sharpshooter'];
export function dropsOf({ id, level, phage }) {
  const sludge = (strain) => ['poison_sludge', 'toxic_sludge'].map((loot) => ({ loot, d: dieOn(STRAINS[strain], loot), low: 3 }));
  return [
    ...(PARTS.low.includes(id) ? [{ loot: 'part_small', d: level }] : []),
    ...(PARTS.mid.includes(id) && level > 1 ? [{ loot: 'part_medium', d: Math.floor(level / 2) }] : []),
    ...(PARTS.large.includes(id) ? [{ loot: 'part_large', n: 1 }] : []),
    ...(LEGENDARY.includes(id) ? [{ loot: 'part_legendary', n: 1 }] : []),
    ...(OUTLANDERS.includes(id) ? Array.from({ length: level }, () => ({ loot: 'delc', d: 10 })) : []),
    ...(id === 'lesser_entropy' ? [{ loot: 'motes', d: 20 }] : ['entropy_elemental', 'decay'].includes(id) ? [{ loot: 'motes', d: 500 }] : []),
    ...(STRAINS[id] ? sludge(id) : []), ...(phage ? sludge(phage) : []),
  ];
}

/** The four cards of the temple, face down, of which you turn over two (the friend). */
export const TEMPLE = [[{ loot: 'high_sigil', n: 1 }], [{ loot: 'exp', d: 50 }], [{ loot: 'delc', d: 500 }], [{ loot: 'motes', d: 1000 }]];
export const TEMPLE_PICKS = 2;
/** How likely there is a cage in a fight with poachers, and how much likelier it gets every time there was none, of a hundred. "Use it a bit sparingly, but give it a pity timer" (the friend); the numbers are ours. */
export const CAGE = { begins: 12, step: 12 };
