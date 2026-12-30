/**
 * @file data/teams.js
 * @description Who you fight. An easy team has 2 in it, a medium one 3 and a hard one 4, everyone is at the level of the zone, and one of them is its Ace, a
 * level higher and with the Ace's extra Health and Attack (the friend, 29 December 2026). Since his guide of 30 December every fight is put together anew, by his rules:
 *
 *   swamp      creatures by their tier. The stronger ones can be there early, but seldom, and later on no team is all weak ones
 *   outlands   only his poachers, and one Kongan pet for every Beast Tamer, who stands before it, or behind it if it can take a blow
 *   entropy    an Entropy Elemental, and small ones in all other places. Never easy
 *   Viralphages live in some of the swamp creatures as the fight starts, come on top of the team, and never in an elemental
 *
 * How often each of them comes is ours. A Bramble only comes with a Bramble Thicket, on top of these.
 *
 *   team = { name, foes: [{ id, cell, level, ace, phage }] }     cells as in src/SquadBattler/rules/grid.js: 7, 8 and 9 are the front
 */
import { ENEMIES } from '../../SquadBattler/data/enemies.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { isTank } from '../../SquadBattler/data/roles.js';
import { ELEMENT } from '../../Pets/data/constants.js';
import { CREATURES } from './creatures.js';

/** How strong the plants of an event are: "should scale higher the higher the level" (the friend). They are no fight, so they are not at the level of the zone. */
export const PLANT_LEVEL = { 1: 2, 2: 5, 3: 8, 4: 11 };
/** Somebody on a level of the swamp, and the Ace of a team there. */
export const foeOn = (level, id, cell) => ({ id, cell, level });
export const aceOn = (level, id, cell) => ({ id, cell, level: level + 1, ace: true });

/** The swamp creatures by the friend's tiers: D+ and C-, then C, then B-. That is level 1, 2 and 3. */
export const RANKS = [['bog_bug', 'corpse_flower', 'bramble_elemental', 'bog_bat'], ['mire_man', 'viralmander'], ['swamp_dragon', 'bog_bully']];
const [WEAK, FAIR, STRONG] = [0, 1, 2];
/** Which rank each place of a team has. One of a list is drawn, so a rank that is in it more often comes more often. The first is the Ace. */
const PLACES = {
  1: { easy: [[WEAK, WEAK, WEAK, FAIR], [WEAK]], medium: [[WEAK, FAIR], [WEAK], [WEAK]], hard: [[FAIR, FAIR, STRONG], [WEAK, FAIR], [WEAK], [WEAK]] },
  2: { easy: [[FAIR, FAIR, STRONG], [WEAK]], medium: [[FAIR, STRONG], [WEAK, FAIR], [WEAK]], hard: [[STRONG], [FAIR], [WEAK, FAIR], [WEAK]] },
  3: { easy: [[FAIR, STRONG, STRONG], [WEAK, FAIR]], medium: [[STRONG], [FAIR], [WEAK, FAIR]], hard: [[STRONG], [FAIR, STRONG], [FAIR], [WEAK, FAIR]] },
};
PLACES[4] = PLACES[3];
const SIZES = { easy: 2, medium: 3, hard: 4 };
/** Of so many fights, this many are against each of these. An Entropy Elemental is for level 3 and up, and never for an easy fight. */
const KINDS = { swamp: 7, outlands: 3, entropy: 2 };
const OUTLANDERS = ['poacher_bruiser', 'beast_tamer', 'sharpshooter'];
/** "B tier or below", so no Cockatrice, no Cerberus and no Royal Grouse (the friend). A is 7 and up on the tier list. */
const A_TIER = 7;
export const CATCHES = Object.values(ENEMIES).filter(({ id, region, shelved, variantOf }) => region === 'Konga' && !shelved && !variantOf && PET_STATS[id].power < A_TIER).map(({ id }) => id);
/** Whether a pet can stand before its tamer: a Tank, or somebody with a good deal of health who fights up close. Ours. */
const STURDY = 520;
export const isBulky = (id) => isTank(ENEMIES[id].role) || (ENEMIES[id].hp >= STURDY && ENEMIES[id].reach === 'melee');

/** Which strains there can be, and of a hundred teams how many have one. "Pandemic only on level 3, Apocalypse only on hard level 3 or on level 4" (the friend). The chances are ours. */
const STRAINS = {
  2: { easy: ['phage_germ'], medium: ['phage_germ'], hard: ['phage_germ', 'phage_scourge'] },
  3: { easy: ['phage_germ', 'phage_scourge', 'phage_pandemic'], medium: ['phage_germ', 'phage_scourge', 'phage_pandemic'], hard: ['phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse'] },
};
STRAINS[4] = { easy: STRAINS[3].hard, medium: STRAINS[3].hard, hard: STRAINS[3].hard };
const INFECTED = { 2: { easy: 15, medium: 25, hard: 40 }, 3: { easy: 25, medium: 40, hard: 60 }, 4: { easy: 40, medium: 60, hard: 80 } };

const pickFrom = (list, roll) => list[roll(list.length) - 1];
/** Where they like to stand, best first. Whoever fights up close is in front, and whoever shoots stands behind somebody. */
const FRONT = [8, 7, 9, 5, 4, 6];
const MIDDLE = [5, 4, 6, 2, 1, 3];
const BACK = [2, 1, 3, 5, 4, 6];
const likes = (id) => (id === 'bog_bat' ? BACK : (CREATURES[id] ?? ENEMIES[id]).reach === 'melee' || id === 'viralmander' ? FRONT : MIDDLE);
const settle = (ids) => { const taken = []; return ids.map((id) => { const cell = likes(id).find((one) => !taken.includes(one)) ?? [1, 2, 3, 4, 5, 6, 7, 8, 9].find((one) => !taken.includes(one)); taken.push(cell); return cell; }); };

const nameOf = (id) => (CREATURES[id] ?? ENEMIES[id]).name;
const titled = (ids) => (ids.length > 2 ? `${nameOf(ids[0])} and friends` : ids[0] === ids[1] ? `Two of a kind: ${nameOf(ids[0])}` : `${nameOf(ids[0])} and ${nameOf(ids[1])}`);

function swampTeam(level, grade, roll) {
  const ids = [];
  for (const ranks of PLACES[level][grade]) {
    const rank = RANKS[pickFrom(ranks, roll)];
    // Two of a kind at most.
    ids.push(pickFrom(rank.filter((id) => ids.filter((one) => one === id).length < 2), roll));
  }
  const cells = settle(ids);
  const foes = ids.map((id, i) => (i ? foeOn : aceOn)(level, id, cells[i]));
  if (roll(100) <= (INFECTED[level]?.[grade] ?? 0)) {
    const hosts = foes.filter(({ id }) => !CREATURES[id].elemental);
    // A second one in a hard fight, once in three times.
    for (let i = 0; i < (grade === 'hard' && roll(3) === 3 ? 2 : 1) && hosts.length; i += 1) hosts.splice(roll(hosts.length) - 1, 1)[0].phage = pickFrom(STRAINS[level][grade], roll);
  }
  return { name: titled(ids), foes };
}

/** So often it is the pet, when there is one. The number is ours. */
const PET_ACE = { times: 9, of: 10 };
/** Rows, as pairs of front and middle: a tamer and his pet are in one of them. */
const PAIRS = [[8, 5], [7, 4], [9, 6]];
export function outlandTeam(level, grade, roll) {
  const size = SIZES[grade];
  const pairs = [...PAIRS];
  const placed = [];
  let left = size;
  while (left > 0) {
    const id = pickFrom(left > 1 ? OUTLANDERS : OUTLANDERS.filter((one) => one !== 'beast_tamer'), roll);
    if (id === 'beast_tamer') {
      const pet = pickFrom(CATCHES.filter((one) => !placed.some((other) => other.id === one)), roll);
      const [front, middle] = pairs.shift();
      placed.push(...(isBulky(pet) ? [{ id: pet, cell: front }, { id, cell: middle }] : [{ id, cell: front }, { id: pet, cell: middle }]));
      left -= 2;
    } else { placed.push({ id }); left -= 1; }
  }
  const taken = () => placed.map(({ cell }) => cell);
  for (const one of placed) one.cell ??= likes(one.id).find((cell) => !taken().includes(cell));
  // There is always an Ace, and nearly always it is a pet somebody has tamed, the strongest one there is (the owner, 30 December 2026).
  const pets = placed.filter(({ id }) => PET_STATS[id]);
  const others = placed.filter((one) => !pets.includes(one));
  const isPet = pets.length > 0 && roll(PET_ACE.of) <= PET_ACE.times;
  const best = isPet ? pets.reduce((top, one) => (PET_STATS[one.id].power > PET_STATS[top.id].power ? one : top)) : pickFrom(others, roll);
  return { name: 'Poachers', foes: placed.map((one) => (one === best ? aceOn : foeOn)(level, one.id, one.cell)) };
}

export function entropyTeam(level, grade) {
  const cells = [8, 5, 4, 6];
  return { name: 'Entropy Elemental', foes: cells.slice(0, SIZES[grade]).map((cell, i) => (i ? foeOn(level, 'lesser_entropy', cell) : aceOn(level, 'entropy_elemental', cell))) };
}

export function teamFor(level, grade, roll) {
  const kinds = Object.entries(KINDS).filter(([kind]) => kind !== 'entropy' || (level > 2 && grade !== 'easy'));
  let value = roll(kinds.reduce((n, [, of]) => n + of, 0));
  const [kind] = kinds.find(([, of]) => (value -= of) <= 0);
  return { swamp: swampTeam, outlands: outlandTeam, entropy: entropyTeam }[kind](level, grade, roll);
}

/** The champions of an event: the type of all they do and are, what their basic attacks add, and what beating one brings (the friend). */
export const CHAMPIONS = {
  fire: { name: 'Fire', type: ELEMENT.FIRE, brands: [{ status: 'burn' }], orb: 'orb_fire', emblem: 'fire' },
  ice: { name: 'Ice', type: ELEMENT.WATER, brands: [{ status: 'slow' }], orb: 'orb_frost', emblem: 'frost' },
  storm: { name: 'Storms', type: ELEMENT.AIR, brands: [{ status: 'paralyzed' }], orb: 'orb_thunder', emblem: 'thunder' },
  earth: { name: 'Earth', type: ELEMENT.EARTH, brands: [{ status: 'block', own: true }], orb: 'orb_earth', emblem: 'earth' },
};
/** The Ace of a team, promoted: a level higher once more, and a champion of this. */
export const promote = (foes, champion) => foes.map((foe) => (foe.ace ? { ...foe, level: foe.level + 1, champion: { type: CHAMPIONS[champion].type, brands: CHAMPIONS[champion].brands } } : foe));

/** Of six fights, so many are easy, medium and hard (the friend). */
export const GRADES = [['easy', 3], ['medium', 2], ['hard', 1]];
export const GRADE_DIE = 6;
/** The rolls that are an easy fight. Anything above this is not. */
export const NOT_EASY = GRADES[0][1];
export const gradeOf = (value) => { let left = value; return GRADES.find(([, of]) => (left -= of) <= 0)[0]; };

/** Where a fight takes place, and what that brings: up to as many puddles or Brambles as the level, by a roll (the friend). `back` is which of his backdrops. */
export const GROUNDS = {
  poison: { name: 'Poison Swamp', back: 'a', puddle: 'poison', says: 'Poison puddles on your side. Whoever moves into one takes damage and gains Poison.' },
  toxic: { name: 'Toxic Bog', back: 'c', puddle: 'toxic', says: 'Toxic puddles on your side. Whoever moves into one takes damage and gains Toxic.' },
  bramble: { name: 'Bramble Thicket', back: 'b', says: 'Brambles fight on their side.' },
};
export const GROUND_IDS = Object.keys(GROUNDS);
/** What a puddle there does, on a level. Ours: "moderate dmg" and "a random amount" of stacks. */
export const PUDDLES = Object.fromEntries([45, 65, 85, 105].map((harm, i) => [i + 1, { harm, stacks: [1, 2, 3] }]));
