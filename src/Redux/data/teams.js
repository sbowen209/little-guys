/**
 * @file data/teams.js
 * @description Who you fight. An easy team has 2 in it, a medium one 3 and a hard one 4, everyone is at the level of the zone, and one of them is its Ace, a
 * level higher and with the Ace's extra Health and Attack (the friend, 29 December 2026). Since his guide of 30 December every fight is put together anew, by his rules:
 *
 *   swamp      creatures by their tier. The stronger ones can be there early, but seldom, and later on no team is all weak ones
 *   outlands   only his poachers, and one Kongan pet for every Beast Tamer, who stands before it, or behind it if it can take a blow. On level 4 that can be one of the
 *              three strongest, and then he is a Beast Master
 *   boss       one of the four large ones with some of its own. Only in zone 12, never in a zone on the way (the friend, 31 December 2026)
 *   Viralphages live in some of the swamp creatures as the fight starts, come on top of the team, and never in an elemental
 *
 * How often each of them comes is ours. A Bramble only comes with a Bramble Thicket, on top of these.
 *
 *   team = { name, kind, foes: [{ id, cell, level, ace, phage, boss, holds }] }     cells as in src/SquadBattler/rules/grid.js: 7, 8 and 9 are the front
 */
import { ENEMIES } from '../../SquadBattler/data/enemies.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { isTank } from '../../SquadBattler/data/roles.js';
import { ELEMENT } from '../../Pets/data/constants.js';
import { CREATURES, TAMED_FROM } from './creatures.js';

/** How strong the plants of an event are: "should scale higher the higher the level" (the friend). They are no fight, so they are not at the level of the zone. */
export const PLANT_LEVEL = { 1: 2, 2: 5, 3: 8, 4: 11 };
/**
 * The large ones where you meet them. As a pet each of them is as strong as its tier, so that a tame one can fight beside others (data/creatures.js). Here one stands
 * alone against an army, or nearly, and is meant to be hard (the friend): this much more health, and this much more from every attack. The numbers are ours, chosen so that these
 * fights are as hard as before the balance pass (docs/swamp-redux/BALANCE.md). The Entropy Elemental's basic attack is still the one the owner doubled.
 *
 * On 31 December 2026 the friend wanted three of them far worse, "ridiculous dmg and in no way balanced": the Hydra twice as hard (it was 1.33), the Garden by half (1.9), the
 * Wurm by "maybe not double, but substantial" (3.5, and 1.6 times that is ours), and its rain of Grubs by half again on top (`casts`, ours). `spc` is his "medium minus"
 * for all three of them, and `calls` is for what they call up, ours. The three Vex hunts have all of it too.
 *
 * On 2 January 2027 the owner wanted the Entropy Elemental stronger, with more health: 1.4 (it was 1.25), and 730 as a pet (645). The Wurm still has the most of all. The numbers are ours.
 */
const MEDIUM_MINUS = 25;
export const GIANTS = {
  mimic: { health: 2.2, dealt: 2.6 },
  entropy_elemental: { health: 1.4, dealt: 2.6 },
  hydra: { health: 1.25, dealt: 2.66, spc: MEDIUM_MINUS },
  vile_wurm: { health: 1.65, dealt: 5.6, casts: 1.5, calls: 1.5, spc: MEDIUM_MINUS },
  corpse_garden: { health: 1, dealt: 2.85, calls: 1.5, spc: MEDIUM_MINUS },
};
/** Somebody as you meet them in the swamp: one of the large ones, wild, tamable or hunted by Vex, has what is above, and those Vex hunts have BOSS on top. Nobody else changes. */
export function asMet(foe) {
  const hunted = LEGENDS[foe.id];
  const more = GIANTS[hunted ?? TAMED_FROM[foe.id] ?? foe.id];
  if (!more) return foe;
  const { health, dealt } = hunted ? BOSS : { health: 1, dealt: 1 };
  return { ...foe, boss: { ...more, health: more.health * health, dealt: more.dealt * dealt } };
}
/** Somebody on a level of the swamp, and the Ace of a team there. */
export const foeOn = (level, id, cell) => ({ id, cell, level });
export const aceOn = (level, id, cell) => asMet({ id, cell, level: level + 1, ace: true });

/** The swamp creatures by the friend's tiers: D+ and C-, then C, then B- and B, then A. */
export const RANKS = [['bog_bug', 'corpse_flower', 'bramble_elemental', 'bog_bat'], ['mire_man', 'viralmander'], ['swamp_dragon', 'bog_bully', 'mire_mantis', 'willow_wasp', 'snapdragon'], ['paralisk', 'blightmaw']];
const [WEAK, FAIR, STRONG, ELITE] = [0, 1, 2, 3];
/** "Bugs tend to group with bugs, and lizards with lizards" (the friend). Everybody else goes with either. */
export const THEMES = { bugs: ['bog_bug', 'mire_mantis', 'willow_wasp', 'blightmaw'], lizards: ['swamp_dragon', 'viralmander', 'snapdragon', 'paralisk'] };
/** Of a hundred teams so many keep to a theme, and in one of those so many of its places. Ours. */
const [THEMED, KEEPS] = [60, 75];
/** Which rank each place of a team has. One of a list is drawn, so a rank that is in it more often comes more often. The first is the Ace. Those of tier A are only on levels 3 and 4 (the friend). */
const PLACES = {
  1: { easy: [[WEAK, WEAK, WEAK, FAIR], [WEAK]], medium: [[WEAK, FAIR], [WEAK], [WEAK]], hard: [[FAIR, FAIR, STRONG], [WEAK, FAIR], [WEAK], [WEAK]] },
  2: { easy: [[FAIR, FAIR, STRONG], [WEAK]], medium: [[FAIR, STRONG], [WEAK, FAIR], [WEAK]], hard: [[STRONG], [FAIR], [WEAK, FAIR], [WEAK]] },
  3: { easy: [[FAIR, STRONG, STRONG], [WEAK, FAIR]], medium: [[STRONG, STRONG, ELITE], [FAIR, STRONG], [WEAK, FAIR]], hard: [[STRONG, ELITE], [STRONG], [FAIR], [WEAK, FAIR]] },
  4: { medium: [[STRONG, ELITE], [STRONG], [FAIR]], hard: [[ELITE], [STRONG, STRONG, ELITE], [STRONG, FAIR], [WEAK, FAIR]] },
};
PLACES[4].easy = PLACES[4].medium;
/** "Some units that if encountered late should be scaled higher level wise" (the friend): the weakest rank is a level higher from here on. */
const GROWN = 3;
const SIZES = { easy: 2, medium: 3, hard: 4 };
/** Of so many fights, this many are against each of these. The four bosses are never among them (the friend, 31 December 2026). */
const KINDS = { swamp: 7, outlands: 3 };
const OUTLANDERS = ['poacher_bruiser', 'beast_tamer', 'sharpshooter'];
/** "B tier or below", so no Cockatrice, no Cerberus and no Royal Grouse (the friend). A is 7 and up on the tier list. */
const A_TIER = 7;
export const CATCHES = Object.values(ENEMIES).filter(({ id, region, shelved, variantOf }) => region === 'Konga' && !shelved && !variantOf && PET_STATS[id].power < A_TIER).map(({ id }) => id);
/** What only a tamer on level 4 can have, and he is a Beast Master then (the friend). Of a hundred tamers there so many have one: ours. */
export const TROPHIES = ['royal_grouse', 'cockatrice', 'cerberus'];
const [MASTERS_FROM, MASTERS] = [4, 40];
/** Whether a pet can stand before its tamer: a Tank, or somebody with a good deal of health who fights up close. Ours. */
const STURDY = 520;
export const isBulky = (id) => isTank(ENEMIES[id].role) || (ENEMIES[id].hp >= STURDY && ENEMIES[id].reach === 'melee');

/** Which strains there can be, how many teams of a hundred have any, and how many of them live in it at most. "Pandemic only on level 3, Apocalypse only on hard level 3 or on level 4", "don't be afraid to make several units incubated" (the friend). The chances are ours. */
const STRAINS = {
  2: { easy: ['phage_germ'], medium: ['phage_germ'], hard: ['phage_germ', 'phage_scourge'] },
  3: { easy: ['phage_germ', 'phage_scourge', 'phage_pandemic'], medium: ['phage_germ', 'phage_scourge', 'phage_pandemic'], hard: ['phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse'] },
};
STRAINS[4] = { easy: STRAINS[3].hard, medium: STRAINS[3].hard, hard: STRAINS[3].hard };
const INFECTED = { 2: { easy: 15, medium: 25, hard: 40 }, 3: { easy: 25, medium: 40, hard: 60 }, 4: { easy: 40, medium: 60, hard: 75 } };
const HOSTS = { easy: 1, medium: 2, hard: 3 };
/** Of a hundred medium and hard teams on levels 3 and 4 so many have a Contagion Strain among them, and always two others that live in somebody. */
const CONTAGIOUS = 18;

const pickFrom = (list, roll) => list[roll(list.length) - 1];
/** Where they like to stand, best first. Whoever fights up close is in front, and whoever shoots stands behind somebody. */
const FRONT = [8, 7, 9, 5, 4, 6];
const MIDDLE = [5, 4, 6, 2, 1, 3];
const BACK = [2, 1, 3, 5, 4, 6];
const likes = (id) => (['bog_bat', 'phage_contagion'].includes(id) ? BACK : (CREATURES[id] ?? ENEMIES[id]).reach === 'melee' || id === 'viralmander' ? FRONT : MIDDLE);
const settle = (ids) => { const taken = []; return ids.map((id) => { const cell = likes(id).find((one) => !taken.includes(one)) ?? [1, 2, 3, 4, 5, 6, 7, 8, 9].find((one) => !taken.includes(one)); taken.push(cell); return cell; }); };

const nameOf = (id) => (CREATURES[id] ?? ENEMIES[id]).name;
const titled = (ids) => (ids.length > 2 ? `${nameOf(ids[0])} and friends` : ids[0] === ids[1] ? `Two of a kind: ${nameOf(ids[0])}` : `${nameOf(ids[0])} and ${nameOf(ids[1])}`);

/** The ranks of each place. With `more` of them than usual the others are as strong as the weakest place. */
const placesFor = (level, grade, more) => { const places = PLACES[level][grade]; return [...places, ...Array.from({ length: more }, () => places.at(-1))]; };

function swampTeam(level, grade, roll, more) {
  const theme = roll(100) <= THEMED ? THEMES[pickFrom(Object.keys(THEMES), roll)] : null;
  const isContagious = level > 2 && grade !== 'easy' && roll(100) <= CONTAGIOUS;
  const hosts = isContagious ? 2 : roll(100) <= (INFECTED[level]?.[grade] ?? 0) ? roll(HOSTS[grade]) : 0;
  const ids = [];
  const places = placesFor(level, grade, more);
  // The one that lives in nobody has the last place.
  if (isContagious) places.pop();
  for (const [i, ranks] of places.entries()) {
    // With several of them about, the others are now and then a rank weaker (the friend).
    const rank = Math.max(WEAK, pickFrom(ranks, roll) - (i && hosts > 1 && roll(2) === 1 ? 1 : 0));
    // Two of a kind at most.
    // A Contagion Strain always comes with two that live in somebody (the friend), and none of them lives in an elemental.
    const free = RANKS[rank].filter((id) => ids.filter((one) => one === id).length < 2 && !(isContagious && CREATURES[id].elemental));
    const kin = theme && roll(100) <= KEEPS ? free.filter((id) => theme.includes(id)) : [];
    ids.push(pickFrom(kin.length ? kin : free, roll));
  }
  if (isContagious) ids.push('phage_contagion');
  const cells = settle(ids);
  const foes = ids.map((id, i) => (i ? foeOn(level + Number(level >= GROWN && RANKS[WEAK].includes(id)), id, cells[i]) : aceOn(level, id, cells[i])));
  const open = foes.filter(({ id }) => !CREATURES[id].elemental && !CREATURES[id].host);
  for (let i = 0; i < hosts && open.length; i += 1) open.splice(roll(open.length) - 1, 1)[0].phage = pickFrom(STRAINS[level][grade], roll);
  return { name: titled(ids), foes };
}

/** So often it is the pet, when there is one. The number is ours. */
const PET_ACE = { times: 9, of: 10 };
/** Rows, as pairs of front and middle: a tamer and his pet are in one of them. */
const PAIRS = [[8, 5], [7, 4], [9, 6]];
/** With a `caged` pet there is a cage as well, in any free square: whoever breaks it has that pet on their side (the friend). */
export function outlandTeam(level, grade, roll, caged = null, more = 0) {
  const usual = SIZES[grade] + more;
  let size = usual;
  const pairs = [...PAIRS];
  const placed = [];
  let left = size;
  while (left > 0) {
    const id = pickFrom(left > 1 ? OUTLANDERS : OUTLANDERS.filter((one) => one !== 'beast_tamer'), roll);
    if (id === 'beast_tamer') {
      const fresh = (list) => list.filter((one) => !placed.some((other) => other.id === one));
      const isMaster = level >= MASTERS_FROM && roll(100) <= MASTERS;
      const pet = pickFrom(fresh(isMaster ? TROPHIES : CATCHES), roll);
      const tamer = { id: isMaster ? 'beast_master' : id };
      const [front, middle] = pairs.shift();
      placed.push(...(isBulky(pet) ? [{ id: pet, cell: front }, { ...tamer, cell: middle }] : [{ ...tamer, cell: front }, { id: pet, cell: middle }]));
      left -= 2;
      // With a tamer in an easy fight there is one more of them (the friend).
      if (grade === 'easy' && size === usual) { size += 1; left += 1; }
    } else { placed.push({ id }); left -= 1; }
  }
  const taken = () => placed.map(({ cell }) => cell);
  for (const one of placed) one.cell ??= likes(one.id).find((cell) => !taken().includes(cell));
  // There is always an Ace, and nearly always it is a pet somebody has tamed, the strongest one there is (the owner, 30 December 2026).
  const pets = placed.filter(({ id }) => PET_STATS[id]);
  const others = placed.filter((one) => !pets.includes(one));
  const isPet = pets.length > 0 && roll(PET_ACE.of) <= PET_ACE.times;
  const best = isPet ? pets.reduce((top, one) => (PET_STATS[one.id].power > PET_STATS[top.id].power ? one : top)) : pickFrom(others, roll);
  const foes = placed.map((one) => (one === best ? aceOn : foeOn)(level, one.id, one.cell));
  if (caged) { const free = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((cell) => !taken().includes(cell)); foes.push({ ...foeOn(level, 'cage', pickFrom(free, roll)), holds: { id: caged, level } }); }
  return { name: 'Poachers', foes };
}

/** Who comes with each of the four bosses, and where everybody stands. "Hydra should have lizards, entropy his lesser and brambles, corpse garden nothing but corpse flowers, and vile wurm insects" (the friend). */
const LIZARDS = ['swamp_dragon', 'viralmander', 'snapdragon'];
const INSECTS = ['bog_bug', 'mire_mantis', 'willow_wasp'];
const COURTS = {
  hydra: { cell: 8, with: [[LIZARDS, 5], [LIZARDS, 9], [LIZARDS, 4]] },
  entropy_elemental: { cell: 8, with: [[['lesser_entropy'], 5], [['bramble'], 9], [['bramble'], 6], [['lesser_entropy'], 4]] },
  corpse_garden: { cell: 5, with: [[['corpse_flower'], 8], [['corpse_flower'], 7], [['corpse_flower'], 9]] },
  vile_wurm: { cell: 8, with: [[INSECTS, 7], [INSECTS, 9], [INSECTS, 4]] },
};
export const BOSSES = Object.keys(COURTS);
/** The three that Vex hunts, and whose kit each has: 30% more health and 15% more damage than that one has where you meet it, and an emblem of their own (the friend). */
export const LEGENDS = { red_death: 'hydra', end_times: 'vile_wurm', decay: 'entropy_elemental' };
export const BOSS = { health: 1.3, dealt: 1.15 };
/** A boss with as many others as the fight is hard, or with all of them. */
export function bossTeam(id, level, roll, grade = 'hard') {
  const { cell, with: others } = COURTS[LEGENDS[id] ?? id];
  const most = grade === 'hard' ? others.length : SIZES[grade] - 1;
  return { name: nameOf(id), foes: [aceOn(level, id, cell), ...others.slice(0, most).map(([ids, at]) => foeOn(level, pickFrom(ids, roll), at))] };
}
/** The one with small ones in all other places, as in a free battle. */
export function entropyTeam(level, grade) {
  const cells = [8, 5, 4, 6];
  return { name: 'Entropy Elemental', foes: cells.slice(0, SIZES[grade]).map((cell, i) => (i ? foeOn(level, 'lesser_entropy', cell) : aceOn(level, 'entropy_elemental', cell))) };
}

/** `cagedBy` is asked for a pet when it is poachers: whoever is in their cage this time, or null. `more` is how many there are on top of the usual number (the Void Level). */
export function teamFor(level, grade, roll, cagedBy = () => null, more = 0) {
  const kinds = Object.entries(KINDS);
  let value = roll(kinds.reduce((n, [, of]) => n + of, 0));
  const [kind] = kinds.find(([, of]) => (value -= of) <= 0);
  return { ...(kind === 'swamp' ? swampTeam(level, grade, roll, more) : outlandTeam(level, grade, roll, cagedBy(), more)), kind };
}

/** The champions of an event: the type of all they do and are, what their basic attacks add, and what beating one brings (the friend). */
export const CHAMPIONS = {
  fire: { name: 'Fire', type: ELEMENT.FIRE, brands: [{ status: 'burn' }], orb: 'orb_fire', emblem: 'fire' },
  ice: { name: 'Ice', type: ELEMENT.WATER, brands: [{ status: 'slow' }], orb: 'orb_frost', emblem: 'frost' },
  storm: { name: 'Storms', type: ELEMENT.AIR, brands: [{ status: 'paralyzed' }], orb: 'orb_thunder', emblem: 'thunder' },
  earth: { name: 'Earth', type: ELEMENT.EARTH, brands: [{ status: 'block', own: true }], orb: 'orb_earth', emblem: 'earth' },
  shadow: { name: 'Shadow', type: ELEMENT.SHADOW, brands: [{ status: 'shunt', once: true }], orb: 'orb_shadow', emblem: 'shadow' },
  spirit: { name: 'Spirit', type: ELEMENT.SPIRIT, brands: [{ status: 'distracted' }], orb: 'orb_spirit', emblem: 'spirit' },
};
/** The champions of a zone or a fight, as it is kept in a run. Until 1 January 2027 there was only one. */
export const championsOf = ({ champions, champion }) => champions ?? (champion ? [champion] : []);
/**
 * One champion for every event there has been since the last fight, each of them an Ace with an orb of its own (the owner, 1 January 2027). The Ace of the team is the first, and the
 * others are made one, in the order they have in the team: no cage, and nobody who only lives in others. A champion is a level higher than an Ace. Returns { foes, champions, later }:
 * with more champions than there are enemies, the `later` ones wait for the next fight.
 */
export function promote(foes, waiting) {
  const ace = foes.find((foe) => foe.ace);
  const line = [ace, ...foes.filter((foe) => foe !== ace && foe.id !== 'cage' && !CREATURES[foe.id]?.host)].slice(0, waiting.length);
  return {
    foes: foes.map((foe) => { const one = CHAMPIONS[waiting[line.indexOf(foe)]]; return one ? { ...foe, ace: true, level: ace.level + 1, champion: { type: one.type, brands: one.brands } } : foe; }),
    champions: waiting.slice(0, line.length), later: waiting.slice(line.length),
  };
}

/**
 * How hard a fight is. Three in six are easy, two medium and one hard, and every easy fight there has been in a run makes the next one a sixth less likely, until there
 * are none. Never two easy ones in a row, and none on level 4 (the friend). The sixths that are gone go to the others, two to one. `harder` is how many sides of the die fewer are
 * easy (the Void Level).
 */
export const GRADE_DIE = 150;
export const gradeFor = ({ easies = 0, wasEasy = false, level, trouble = false, harder = 0 }, roll) => {
  const easy = wasEasy || trouble || level > 3 ? 0 : Math.max(0, (GRADE_DIE / 6) * (3 - easies) - harder);
  return roll(GRADE_DIE) <= easy ? 'easy' : roll(3) <= 2 ? 'medium' : 'hard';
};

/** Where a fight takes place, and what that brings: up to as many puddles or Brambles as the level, by a roll (the friend). `back` is which of his backdrops. */
export const GROUNDS = {
  poison: { name: 'Poison Swamp', back: 'a', puddle: 'poison', says: 'Poison puddles on your side. Whoever moves into one takes damage and gains Poison.' },
  toxic: { name: 'Toxic Bog', back: 'c', puddle: 'toxic', says: 'Toxic puddles on your side. Whoever moves into one takes damage and gains Toxic.' },
  bramble: { name: 'Bramble Thicket', back: 'b', says: 'Brambles fight on their side.' },
};
export const GROUND_IDS = Object.keys(GROUNDS);
/** What a puddle there does, on a level. Ours: "moderate dmg" and "a random amount" of stacks. */
export const PUDDLES = Object.fromEntries([45, 65, 85, 105].map((harm, i) => [i + 1, { harm, stacks: [1, 2, 3] }]));
