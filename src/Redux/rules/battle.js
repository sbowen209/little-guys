/**
 * @file rules/battle.js
 * @description A free battle, from the camp: anybody on either side, at any level, and nothing of it counts (the owner, 30 December 2026: "make our team and
 * chose enemies"). Fights go as in a run: by the swamp's rules, and yours is lost when your hero falls. Pure: no React, no Math.random.
 *
 *   book.battle = { sides: [yours, theirs] }     each a team as in src/SquadBattler/rules/builder.js: { name, cells, ace, level, raised }
 *
 * What comes from there: five at most, one of the Little Guys, levels 1 to 10, and the same pet can be there more than once. Here a hero is never the Ace, and one of the others always is. In a run nobody of yours is one any more.
 */
import { PICKABLE, cleanTeam, emptyTeam, isApart, putIn, setLevel, spotFor } from '../../SquadBattler/rules/builder.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { CELLS, depthOf, footprint, rowOf } from '../../SquadBattler/rules/grid.js';
import { sizeOf } from '../../SquadBattler/rules/formation.js';
import { teamSlots } from '../../SquadBattler/data/enemies.js';
import { PETS, PET_IDS } from '../../SquadBattler/data/pets.js';
import { FIGHTERS, LEGENDS } from '../data/creatures.js';
import { TAMES } from '../data/finds.js';
import { HEROES, READY } from '../data/heroes.js';
import { BOSS, BOSSES, aceOn, asMet, bossTeam, entropyTeam, outlandTeam, teamFor } from '../data/teams.js';
import { emblemsOf } from '../data/things.js';
import { draw, withMate } from './army.js';

const POACHERS = ['poacher_bruiser', 'beast_tamer', 'beast_master', 'sharpshooter'];
const TAME = Object.keys(TAMES);
/** Which list somebody is in. */
export const kindOf = ({ id }) => (HEROES[id] ? 'hero' : PETS[id] ? 'farm' : TAME.includes(id) ? 'tame' : POACHERS.includes(id) ? 'poacher' : FIGHTERS.includes(id) || LEGENDS.includes(id) ? 'swamp' : 'kongan');
const ORDER = ['hero', 'farm', 'swamp', 'poacher', 'tame', 'kongan'];
/** Everybody who can fight, in the order of the lists. A hero who is not ready yet cannot. */
export const FIGHT_IDS = [...new Set([...READY, ...PET_IDS, ...LEGENDS, ...FIGHTERS.toReversed(), ...TAME, ...PICKABLE])].filter((id) => !unitDef(id).hero || READY.includes(id))
  .toSorted((a, b) => ORDER.indexOf(kindOf({ id: a })) - ORDER.indexOf(kindOf({ id: b })));

/** The levels both sides begin at, which is where the farm pets are, and the middle of the three levels of the swamp. */
const [OWN_LEVEL, THEIR_LEVEL] = [1, 2];
export const newBattle = () => ({ sides: [{ ...emptyTeam(), level: OWN_LEVEL }, { ...emptyTeam(), level: THEIR_LEVEL }] });
/** One from before, or from who knows where. Whoever is not in the game any more leaves a gap. */
export const cleanBattle = (raw) => (Array.isArray(raw?.sides) && raw.sides.length === 2 ? { sides: raw.sides.map((team) => led(cleanTeam(team, FIGHT_IDS))) } : newBattle());

/** A hero leads, but the Ace is one of the others. */
export const canLead = (id) => !HEROES[id];
const led = (team) => (team.ace && canLead(team.ace) ? team : { ...team, ace: Object.values(team.cells).find(canLead) ?? null });

/** A hero comes at the level they have by now, and your own farm pets at theirs. Everybody else is at the level of the team. */
const startsAt = (book, side, id, { level }) => (HEROES[id] ? book.heroes[id].level : side === 0 && PETS[id] ? unitDef(id).level + (book.pets?.[id]?.gained ?? 0) : level);
const withSide = (book, side, team) => ({ ...book, battle: { sides: book.battle.sides.map((old, i) => (i === side ? team : old)) } });
/** A team as it was left on the page. Whoever is new in it gets a level to begin with. */
export function change(book, side, next) {
  const had = Object.values(book.battle.sides[side].cells);
  const fresh = [...new Set(Object.values(next.cells))].filter((id) => !had.includes(id) && !Object.hasOwn(next.raised, id));
  return withSide(book, side, led(fresh.reduce((team, id) => setLevel(team, id, startsAt(book, side, id, team)), next)));
}
export const clear = (book, side) => withSide(book, side, newBattle().sides[side]);

/* ── TEAMS OUT OF NOWHERE ────────────────────────────────────────── */

/** A hero, and as many pets as an army has when all five heroes go. */
const PETS_EACH = 3;
/** One of the heroes with some of your farm pets. Lovey and Dovey come together or not at all, as in a run. */
export function drawOwn(book, roll) {
  const [hero] = draw(READY, 1, roll);
  const pets = [];
  for (const id of draw(PET_IDS.filter((one) => !isApart(one, hero)), PET_IDS.length, roll)) { const both = withMate(id).filter((one) => !pets.includes(one)); if (pets.length + both.length <= PETS_EACH) pets.push(...both); }
  const empty = { ...newBattle().sides[0], cells: { [HEROES[hero].stands]: hero } };
  const team = pets.reduce((now, id) => putIn(now, id, spotFor(now, id)), empty);
  return change(clear(book, 0), 0, { ...team, ace: pets[0] });
}

const LEVELS = { 1: 'Zones 1 to 3', 2: 'Zones 4 to 6', 3: 'Zones 7 to 9', 4: 'Zones 10 to 12' };
/** What you can meet in the swamp. Each is drawn as in a run, but nobody has a Viralphage in them. */
export const ENCOUNTERS = [
  ...Object.entries(LEVELS).flatMap(([level, group]) => ['easy', 'medium', 'hard'].filter((grade) => level < 4 || grade !== 'easy').map((grade) => ({ id: `${level}-${grade}`, group, name: `Level ${level}, ${grade}`, make: (roll) => teamFor(Number(level), grade, roll).foes }))),
  { id: 'poachers', group: 'Somebody you know', name: 'Poachers', make: (roll) => outlandTeam(2, 'medium', roll).foes },
  { id: 'mimic', group: 'Somebody you know', name: 'The Mimic', make: () => [aceOn(2, 'mimic', 5)] },
  { id: 'entropy', group: 'Somebody you know', name: 'The Entropy Elemental', make: () => entropyTeam(3, 'medium').foes },
  ...[...BOSSES, ...LEGENDS].map((id) => ({ id: `boss-${id}`, group: LEGENDS.includes(id) ? 'Those Vex hunts' : 'The end of the path', name: unitDef(id).name, make: (roll) => bossTeam(id, 4, roll).foes })),
];
/** On a team everybody of a kind has the same level, so an Ace, who is a level higher, is the only one of its kind. */
const isAlone = (foes) => { const ace = foes.find((foe) => foe.ace); return foes.filter(({ id }) => id === ace.id).length === 1; };
export function drawFoes(book, id, roll) {
  const { make } = ENCOUNTERS.find((one) => one.id === id);
  let foes = make(roll);
  while (!isAlone(foes)) foes = make(roll);
  const ace = foes.find((foe) => foe.ace);
  const level = foes.length > 1 ? ace.level - 1 : ace.level;
  const team = { ...emptyTeam(), level, cells: Object.fromEntries(foes.map((foe) => [foe.cell, foe.id])), ace: ace.id };
  return withSide(book, 1, setLevel(team, ace.id, ace.level));
}

/* ── THE FIGHT ───────────────────────────────────────────────────── */

export const isReady = ({ battle: { sides } }) => sides.every(({ cells }) => sizeOf(cells) > 0 && sizeOf(cells) <= T.MAX_SQUAD);
/** Somebody who needs two squares gets the nearest place with room for both, and whoever stood there the nearest free one. */
export function seated(team) {
  const far = (a, b) => Math.abs(depthOf(a) - depthOf(b)) + Math.abs(rowOf(a) - rowOf(b));
  const taken = new Set();
  const put = (one) => {
    const { spans } = unitDef(one.id);
    const free = CELLS.filter((cell) => footprint(spans, cell).every((at) => at && !taken.has(at))).toSorted((a, b) => far(a, one.cell) - far(b, one.cell));
    if (!free.length) return null;
    footprint(spans, free[0]).forEach((at) => taken.add(at));
    return { ...one, cell: free[0] };
  };
  const large = team.filter(({ id }) => unitDef(id).spans);
  if (!large.length) return team;
  return [...large, ...team.filter((one) => !large.includes(one))].map(put).filter(Boolean);
}
export function fight({ battle: { sides } }, seed) {
  // The large ones are as you meet them in the swamp when they are your enemies, and as large as a tame one on your own side. Those Vex hunts bring what makes them worse than the others on either.
  const [teamA, teamB] = sides.map(teamSlots).map((team, side) => seated(team).map((one) => (side === 1 ? asMet(one) : LEGENDS.includes(one.id) ? { ...one, boss: BOSS } : one)));
  const emblems = [teamA, teamB].map((team) => { const flags = team.map(({ id }) => id).filter((id) => LEGENDS.includes(id)); return flags.length ? emblemsOf(flags) : null; });
  return simulate({ teamA: teamA.map((one) => (HEROES[one.id] ? { ...one, captain: true } : one)), teamB, seed, swamp: true, ...(emblems.some(Boolean) && { emblems }) });
}
