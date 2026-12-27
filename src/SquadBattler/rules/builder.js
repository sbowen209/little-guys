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
 * Unlike your own squads, a team here can have the same pet more than once, and any pet that is in the game.
 */

import { ENEMIES } from '../data/enemies.js';
import { PETS } from '../data/pets.js';
import { CELLS } from './grid.js';
import { isFull, sizeOf } from './formation.js';
import { TUNING } from './tuning.js';

/** Everyone a team can have: not those that are still in the works. */
export const PICKABLE = [...Object.values(PETS), ...Object.values(ENEMIES).filter(({ shelved }) => !shelved)].map(({ id }) => id);
export const MAX_LEVEL = 10;
const [LONGEST_NAME, LONGEST_STYLE] = [40, 200];

export const emptyTeam = (name = '') => ({ name, cells: {}, ace: null, level: 1, raised: {} });

/* ── CHANGES. Each returns a new team ───────────────────────────── */

/** There is always an Ace as long as there is anyone. */
const withCells = (team, cells) => {
  const ids = Object.values(cells);
  return { ...team, cells, ace: ids.includes(team.ace) ? team.ace : ids[0] ?? null };
};

/** Puts a pet in a cell, in place of whoever stands there. Null when that would be one too many. */
export const putIn = (team, id, cell) => (!team.cells[cell] && isFull(team.cells) ? null : withCells(team, { ...team.cells, [cell]: id }));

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
/** The level of the whole team, whatever anyone had before. */
export const setLevels = (team, level) => ({ ...team, level: inRange(level), raised: {} });

/* ── READING WHAT WAS STORED. Trust nothing ─────────────────────── */

const object = (value) => (value && typeof value === 'object' ? value : {});
const words = (value, most) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, most) : '');
const levelOf = (value) => (Number.isInteger(value) ? inRange(value) : 1);
const cleanRaised = (raised, level) => Object.fromEntries(Object.entries(object(raised)).filter(([id, own]) => PICKABLE.includes(id) && Number.isInteger(own) && inRange(own) !== level).map(([id, own]) => [id, inRange(own)]));

/** A team this version of the game understands. Pets that have left the game leave a gap. */
export const cleanTeam = (raw) => {
  const { name, cells, ace, level, raised } = object(raw);
  const placed = CELLS.map((cell) => [cell, object(cells)[cell]]).filter(([, id]) => PICKABLE.includes(id)).slice(0, TUNING.MAX_SQUAD);
  return withCells({ name: words(name, LONGEST_NAME), ace, level: levelOf(level), raised: cleanRaised(raised, levelOf(level)) }, Object.fromEntries(placed));
};

/** What keeps a lord from being saved, in words, or null. */
export const problemWith = ({ name, teams }) => {
  if (!words(name, LONGEST_NAME)) return 'Give them a name first.';
  const short = teams.findIndex(({ cells }) => sizeOf(cells) < TUNING.MAX_SQUAD);
  if (short >= 0) return `${['The first team', 'The second team', 'The tiebreaker'][short]} needs ${TUNING.MAX_SQUAD} pets.`;
  return teams.slice(0, 2).some((team) => !words(team.name, LONGEST_NAME)) ? 'Both teams need a name.' : null;
};

/** A lord's edit, or null when it is no longer complete: then the league goes by the original. */
export const cleanLord = (raw) => {
  const { name, style, colour, level, raised, teams } = object(raw);
  if (!Array.isArray(teams) || teams.length !== 3) return null;
  const shared = { level: levelOf(level), raised: cleanRaised(raised, levelOf(level)) };
  const three = teams.map((team) => { const { name: title, cells, ace } = cleanTeam(team); return { name: title, cells, ace }; });
  const kept = new Set(three.flatMap(({ cells }) => Object.values(cells)));
  const lord = {
    name: words(name, LONGEST_NAME), style: words(style, LONGEST_STYLE), colour: /^#[0-9a-f]{6}$/i.test(colour) ? colour : '#d9a066',
    level: shared.level, raised: Object.fromEntries(Object.entries(shared.raised).filter(([id]) => kept.has(id))), teams: three,
  };
  return problemWith(lord) ? null : lord;
};
