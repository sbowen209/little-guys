/**
 * @file rules/builder.js
 * @description Building a team out of any pets, for the league's teams and for a free build. No React, no storage.
 *
 *   team = { name, cells: { cell: petId }, ace, level, raised: { petId: level } }
 *     ace      a pet, not a cell: with several of that pet it is the one furthest in front (formation.js)
 *     raised   the pets that are not at the team's `level`, all of that pet
 *   lord = { name, style, colour, level, raised, teams: [first, second, tiebreaker] }
 *     its three teams share the lord's level and raised, and each has its own name, cells and ace
 *
 * Unlike your own squads, a team here can have the same pet more than once, and any pet that is in the game. Of the Little
 * Guys themselves it can only have TUNING.MAX_HEROES.
 */

import { ENEMIES } from '../data/enemies.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { PASSIVES } from '../data/passives.js';
import { PETS } from '../data/pets.js';
import { isTank } from '../data/roles.js';
import { CELLS, adjacentCells, canReach } from './grid.js';
import { isFull, sizeOf } from './formation.js';
import { unitDef } from './simulate.js';
import { TUNING } from './tuning.js';

/** Everyone a team can have: not those that are still in the works. */
export const PICKABLE = [...Object.values(PETS), ...Object.values(ENEMIES).filter(({ shelved }) => !shelved), ...Object.values(HEROES)].map(({ id }) => id);
export const MAX_LEVEL = 10;
const [LONGEST_NAME, LONGEST_STYLE] = [40, 200];

export const emptyTeam = (name = '') => ({ name, cells: {}, ace: null, level: 1, raised: {} });

/* ── CHANGES. Each returns a new team ───────────────────────────── */

/** There is always an Ace as long as there is anyone. */
const withCells = (team, cells) => {
  const ids = Object.values(cells);
  return { ...team, cells, ace: ids.includes(team.ace) ? team.ace : ids[0] ?? null };
};

const isHero = (id) => HERO_IDS.includes(id);
/** Whoever has to make room before this one can stand in that cell: there are only so many Little Guys to a team. */
const inTheWay = ({ cells }, id, cell) => {
  if (!isHero(id)) return [];
  const others = Object.keys(cells).filter((at) => Number(at) !== Number(cell) && isHero(cells[at]));
  return others.slice(0, Math.max(0, others.length + 1 - TUNING.MAX_HEROES));
};

/**
 * Who is never on a team with whom, a core passive that is on no card: Fish Sticks with Shiva. Nobody draws them together, and nobody can put them together either, in an
 * army (the friend, 31 December 2026) or on any other team you build (the owner, 1 January 2027).
 */
const APART = { fish_sticks: 'shiva' };
export const isApart = (id, other) => APART[id] === other;

/** The cells as they would be with this one in that cell. */
const cellsWith = (team, id, cell) => {
  const leaving = inTheWay(team, id, cell);
  return { ...Object.fromEntries(Object.entries(team.cells).filter(([at]) => !leaving.includes(at))), [cell]: id };
};
/** With this one in that cell, who would not go with whom: [id, other], or null. */
export const quarrelOver = (team, id, cell) => {
  const ids = Object.values(cellsWith(team, id, cell));
  const shy = ids.find((one) => ids.some((other) => isApart(one, other)));
  return shy ? [shy, ids.find((other) => isApart(shy, other))] : null;
};
/** Puts a pet in a cell, in place of whoever stands there. Null when that would be one too many, or when somebody will not go with somebody. One Little Guy takes the place of another, wherever that one stood. */
export const putIn = (team, id, cell) => {
  const cells = cellsWith(team, id, cell);
  return sizeOf(cells) > TUNING.MAX_SQUAD || quarrelOver(team, id, cell) ? null : withCells(team, cells);
};

/** Moves whoever stands in one cell to another, and swaps with whoever is there. */
export const moveTo = (team, from, to) => {
  const { [from]: moved, [to]: there, ...rest } = team.cells;
  return withCells(team, { ...rest, [to]: moved, ...(there && { [from]: there }) });
};

export const takeOff = (team, cell) => withCells(team, Object.fromEntries(Object.entries(team.cells).filter(([at]) => Number(at) !== Number(cell))));

const inRange = (level) => Math.max(1, Math.min(MAX_LEVEL, level));
/** The level of every one of this pet. */
export const setLevel = (team, id, level) => {
  const others = Object.fromEntries(Object.entries(team.raised).filter(([other]) => other !== id));
  return { ...team, raised: inRange(level) === team.level ? others : { ...others, [id]: inRange(level) } };
};
/** Everyone goes up or down together, and whoever was better trained still is. */
export const shiftLevels = (team, by) => {
  const level = inRange(team.level + by);
  return { ...team, level, raised: Object.fromEntries(Object.entries(team.raised).map(([id, own]) => [id, inRange(own + by)]).filter(([, own]) => own !== level)) };
};

/* ── WHERE PETS BELONG ──────────────────────────────────────────── */

const isSoft = ({ role }) => role === 'HEALER' || role === 'SUPPORT';
/** Where each kind of pet likes to stand, best first: Tanks in front, fighters beside them, the soft ones behind somebody. */
const SPOTS = { tank: [8, 5, 2, 7, 9, 4, 6, 1, 3], melee: [7, 9, 8, 4, 6, 5, 1, 3, 2], far: [4, 6, 5, 1, 3, 2, 7, 9, 8], soft: [5, 2, 4, 6, 1, 3, 8, 7, 9] };
/** A free cell where this pet makes sense, or null in a full team. A Little Guy goes where the one it takes the place of stood. */
export const spotFor = ({ cells }, id) => {
  const [taken] = inTheWay({ cells }, id, null);
  if (taken) return Number(taken);
  if (isFull(cells)) return null;
  const card = unitDef(id);
  return SPOTS[isTank(card.role) ? 'tank' : isSoft(card) ? 'soft' : card.reach === 'melee' ? 'melee' : 'far'].find((cell) => !cells[cell]);
};

/** Below this much health, counting both defences, a pet goes down fast. */
const FRAIL = 400;
/** Not a Little Guy: Shiva gets up again. */
const isFrail = ({ hp, physDef, affDef, hero }) => !hero && (hp * Math.sqrt(physDef * affDef)) / 100 < FRAIL;
/** What somebody who knows the rules would say about how a full team stands, the most important first. Empty when it is fine. */
export const adviceFor = ({ cells }) => {
  if (!isFull(cells)) return [];
  const taken = new Set(Object.keys(cells).map(Number));
  const units = [...taken].map((cell) => ({ cell, card: unitDef(cells[cell]) }));
  const tanks = units.filter(({ card }) => isTank(card.role));
  const [open, rear] = ['melee', 'ranged'].map((reach) => (cell) => canReach(reach, cell, taken));
  /** Whoever nobody can leave alone draws attacks from the whole team, wherever it stands. */
  const lure = units.some(({ card }) => card.passives.some((key) => PASSIVES[key].lures));
  const beside = (cell, others) => others.some((other) => adjacentCells(cell).includes(other.cell));
  return [
    ...(tanks.length ? [] : ['No Tank, so nobody covers the others.']),
    ...tanks.filter(({ cell }) => !open(cell) && !rear(cell)).map(({ card }) => `${card.name} is a Tank, but stands hidden behind others.`),
    ...tanks.filter(({ cell }) => !beside(cell, units)).map(({ card }) => `${card.name} is a Tank, but covers nobody: nobody stands next to it.`),
    ...(lure ? [] : units).filter(({ cell, card }) => !isTank(card.role) && isFrail(card) && open(cell) && !beside(cell, tanks.filter((tank) => open(tank.cell)))).map(({ card }) => `${card.name} is frail, and open to melee with no Tank beside it.`),
  ];
};

/* ── READING WHAT WAS STORED. Trust nothing ─────────────────────── */

const object = (value) => (value && typeof value === 'object' ? value : {});
const words = (value, most) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, most) : '');
const levelOf = (value) => (Number.isInteger(value) ? inRange(value) : 1);
const cleanRaised = (raised, level, known = PICKABLE) => Object.fromEntries(Object.entries(object(raised)).filter(([id, own]) => known.includes(id) && Number.isInteger(own) && inRange(own) !== level).map(([id, own]) => [id, inRange(own)]));

/** A team this version of the game understands. Pets that have left the game leave a gap, and so does whoever will not go with somebody there. `known` is everyone there is, where that is not the Squad Battler (src/Redux). */
export const cleanTeam = (raw, known = PICKABLE, { parts = true } = {}) => {
  const { name, cells, ace, level, raised } = object(raw);
  let heroes = 0;
  const placed = CELLS.map((cell) => [cell, object(cells)[cell]]).filter(([, id]) => known.includes(id) && (!isHero(id) || (heroes += 1) <= TUNING.MAX_HEROES))
    .filter(([, id], i, all) => !parts || !all.some(([, other]) => isApart(id, other))).slice(0, TUNING.MAX_SQUAD);
  return withCells({ name: words(name, LONGEST_NAME), ace, level: levelOf(level), raised: cleanRaised(raised, levelOf(level), known) }, Object.fromEntries(placed));
};

/** What keeps a lord from being saved, in words, or null. */
export const problemWith = ({ name, teams }) => {
  if (!words(name, LONGEST_NAME)) return 'Give them a name first.';
  const short = teams.findIndex(({ cells }) => sizeOf(cells) < TUNING.MAX_SQUAD);
  if (short >= 0) return `${['The first team', 'The second team', 'The tiebreaker'][short]} needs ${TUNING.MAX_SQUAD} pets.`;
  return teams.slice(0, 2).some((team) => !words(team.name, LONGEST_NAME)) ? 'Both teams need a name.' : null;
};

/** Do these two come to the same lord? */
export const sameLord = (a, b) => {
  const plain = (lord) => { const clean = cleanLord(lord); return clean && JSON.stringify({ ...clean, raised: Object.entries(clean.raised).sort() }); };
  return plain(a) !== null && plain(a) === plain(b);
};

/** A lord's edit, or null when it is no longer complete: then the league goes by the original. */
export const cleanLord = (raw) => {
  const { name, style, colour, level, raised, teams } = object(raw);
  if (!Array.isArray(teams) || teams.length !== 3) return null;
  const shared = { level: levelOf(level), raised: cleanRaised(raised, levelOf(level)) };
  // A lord with a gap would be no lord any more, and all that was changed on them lost. So a pair from before that does not go together stays until somebody changes it.
  const three = teams.map((team) => { const { name: title, cells, ace } = cleanTeam(team, PICKABLE, { parts: false }); return { name: title, cells, ace }; });
  const kept = new Set(three.flatMap(({ cells }) => Object.values(cells)));
  const lord = {
    name: words(name, LONGEST_NAME), style: words(style, LONGEST_STYLE), colour: /^#[0-9a-f]{6}$/i.test(colour) ? colour : '#d9a066',
    level: shared.level, raised: Object.fromEntries(Object.entries(shared.raised).filter(([id]) => kept.has(id))), teams: three,
  };
  return problemWith(lord) ? null : lord;
};
