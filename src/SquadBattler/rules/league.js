/**
 * @file rules/league.js
 * @description How a league match goes. No React, no storage, no Math.random.
 *
 *   1. You get two squads. Each starts with two of your pets drawn at random, one of them
 *      its Ace. Those two have to play. Three more in each are your choice, and a pet can
 *      only be in one of the two.
 *   2. You choose which of the lord's two teams each squad meets, and play both games.
 *   3. Three squares of your side are special in every game, two good and one bad (home.js). Each
 *      squad has its own three, and you see them before you place anyone.
 *   4. At 1-1 there is a tiebreaker. The lord brings five from both teams. Only your Ace is
 *      drawn, and you pick the other four from all your pets.
 *
 *   match = { lord, squads: [{ cells, fixed: [id, ...], ace, team, home }], games: [{ won, seed }] }
 *     fixed     the drawn pets, which have to play: two, or only the Ace in the tiebreaker
 *     team      which of the lord's teams it meets: 0, 1, or 2 for the tiebreaker
 *     home      its special squares. A squad that played before there were any has none
 *     games[i]  is the game squads[i] played. A third squad exists only at 1-1
 *     teams     the lord's three teams, but only when they were edited after this match began: it is
 *               played to the end against the teams it began with
 */

import { createRng } from '../../Pets/engine/rng.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { ENEMIES, teamSlots } from '../data/enemies.js';
import { LORDS, lordOf } from '../data/lords.js';
import { PET_STATS } from '../data/stats.js';
import { CELLS } from './grid.js';
import { TUNING } from './tuning.js';
import { cellOf, isFull, put, sizeOf, without } from './formation.js';
import { drawHome, homeFor, isBadGround, isHome } from './home.js';

const DECIDER = 2;
/** How many pets are drawn for the squad that meets this team. The tiebreaker's one is the Ace. */
export const drawnFor = (team) => (team === DECIDER ? 1 : 2);
const WINS_NEEDED = 2;

/** Where pets are put when you have not chosen: melee in front, everyone else at the back, and nobody on bad ground. */
const [IN_FRONT, AT_THE_BACK] = [[8, 7, 9, 5, 4, 6, 2, 1, 3], [2, 1, 3, 5, 4, 6, 8, 7, 9]];
const seatOn = (home) => (cells, id) => ({ ...cells, [(PETS[id].reach === 'melee' ? IN_FRONT : AT_THE_BACK).find((cell) => !cells[cell] && !isBadGround(home, cell))]: id });

const newSquad = (fixed, team, home) => ({ cells: fixed.reduce(seatOn(home), {}), fixed, ace: fixed[0], team, home });

/** One squad for each of these teams. No pet is drawn twice, and the first drawn is the Ace. */
const drawSquads = (rng, teams) => {
  const pool = [...PET_IDS];
  const draw = () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0];
  const drawn = teams.map((team) => Array.from({ length: drawnFor(team) }, draw));
  return teams.map((team, i) => newSquad(drawn[i], team, drawHome(rng)));
};

export const newMatch = (lord, seed) => ({ lord, squads: drawSquads(createRng(seed), [0, 1]), games: [] });

/* ── WHERE THE MATCH STANDS ──────────────────────────────────────── */

export const scoreOf = ({ games }) => {
  const own = games.filter((g) => g.won).length;
  return { own, lord: games.length - own };
};
export const isOver = (match) => Math.max(...Object.values(scoreOf(match))) >= WINS_NEEDED;
export const wonMatch = (match) => scoreOf(match).own >= WINS_NEEDED;
/** The index of the game to play next. */
export const nextGame = ({ games }) => games.length;
export const isDecider = (index) => index === DECIDER;

/** How many pets each squad that has yet to play is short of, as [{ index, short }]. */
export const shortSquads = ({ squads, games }) => squads
  .map(({ cells }, index) => ({ index, short: TUNING.MAX_SQUAD - sizeOf(cells) }))
  .filter(({ index, short }) => index >= games.length && short > 0);

/** The team of the lord's that a squad meets. */
const teamsIn = ({ lord, teams }) => teams ?? lordOf(lord).teams;
export const opponentOf = (match, index) => teamsIn(match)[match.squads[index].team];
/** Keeps the lord's teams as they are now with an open match, before they are edited. */
export const pinTeams = (match) => ({ ...match, teams: teamsIn(match) });

/** Both sides of a game, in the form simulate() takes. */
export const lineup = (match, index) => ({ teamA: teamSlots(match.squads[index]), teamB: teamSlots(opponentOf(match, index)) });

/* ── CHANGES. Each returns { match } or, when it is not allowed, { notice } ── */

const withCells = (match, changes) => ({ ...match, squads: match.squads.map((s, i) => (changes[i] ? { ...s, cells: changes[i] } : s)) });
const nameOf = (id) => PETS[id].name;
const PLAYED = 'That game has been played, so this squad cannot change.';

/** The squad that keeps this pet from joining squad `index`, or -1. The tiebreaker is open to everyone. */
export const squadHolding = ({ squads }, index, id) =>
  (isDecider(index) ? -1 : squads.findIndex((s, i) => i !== index && !isDecider(i) && cellOf(s.cells, id)));

/** Moves a pet to a cell. One from your other squad comes across, and swaps with whoever stands there. */
export const placePet = (match, index, id, cell) => {
  const { cells, fixed } = match.squads[index];
  const there = cells[cell];
  if (index < match.games.length) return { notice: PLAYED };
  if (!cellOf(cells, id)) {
    if (fixed.includes(there)) return { notice: `${nameOf(there)} was drawn for this squad and has to play. You can move it to another cell.` };
    const holder = squadHolding(match, index, id);
    if (holder >= 0) {
      const other = match.squads[holder];
      if (holder < match.games.length) return { notice: `${nameOf(id)} has already played in squad ${holder + 1}.` };
      if (other.fixed.includes(id)) return { notice: `${nameOf(id)} was drawn for squad ${holder + 1} and has to play there.` };
      const left = without(other.cells, id);
      const joined = put(cells, id, cell);
      if (joined) return { match: withCells(match, { [index]: joined, [holder]: there ? { ...left, [cellOf(other.cells, id)]: there } : left }) };
    }
  }
  const next = put(cells, id, cell);
  return next ? { match: withCells(match, { [index]: next }) } : { notice: 'Five is the most. Place it on another pet to swap them.' };
};

export const benchPet = (match, index, id) => {
  const { cells, fixed } = match.squads[index];
  if (index < match.games.length) return { notice: PLAYED };
  if (fixed.includes(id)) return { notice: `${nameOf(id)} was drawn for this squad and has to play.` };
  return { match: withCells(match, { [index]: without(cells, id) }) };
};

/** There is one farm pet more than two squads need, so the strongest go first. */
const BEST_FIRST = [...PET_IDS].sort((a, b) => PET_STATS[b].power - PET_STATS[a].power);
/** Fills the empty places of every squad still to play with pets from the bench. */
export const fillSquads = (match) => match.squads.reduce((now, _, index) => {
  if (index < now.games.length) return now;
  const free = BEST_FIRST.filter((id) => !cellOf(now.squads[index].cells, id) && squadHolding(now, index, id) < 0);
  const seat = seatOn(now.squads[index].home);
  const cells = free.reduce((filled, id) => (isFull(filled) ? filled : seat(filled, id)), now.squads[index].cells);
  return withCells(now, { [index]: cells });
}, match);

/** Your two squads trade opponents. Only before the first game. */
export const swapOpponents = (match) => (match.games.length ? match : { ...match, squads: match.squads.map((s) => ({ ...s, team: 1 - s.team })) });

/** Adds the result of the next game. At 1-1 it also draws your tiebreaker squad. */
export const recordGame = (match, { won, seed }) => {
  const next = { ...match, games: [...match.games, { won, seed }] };
  const { own, lord } = scoreOf(next);
  return own === 1 && lord === 1 ? { ...next, squads: [...match.squads, ...drawSquads(createRng(seed), [DECIDER])] } : next;
};

/** Is this a match that today's pets, lords and rules still understand? */
export const isMatch = (match) => {
  const goodSquad = ({ cells, fixed, ace, team, home }, i) => {
    const ids = Object.values(cells);
    return ids.every((id) => Object.hasOwn(PETS, id)) && new Set(ids).size === ids.length && ids.length <= TUNING.MAX_SQUAD
      && Object.keys(cells).every((cell) => CELLS.includes(Number(cell)))
      && (home ? isHome(home) : i < match.games.length)
      && fixed.length === drawnFor(i) && fixed.every((id) => ids.includes(id)) && fixed.includes(ace)
      && (isDecider(i) ? team === DECIDER : team === 0 || team === 1);
  };
  try {
    const { squads, games, lord } = match;
    const wentToDecider = games.length === 3 || (games.length === 2 && scoreOf(match).own === 1);
    const known = ({ cells, ace }) => Object.values(cells).length > 0 && [ace, ...Object.values(cells)].every((id) => Object.hasOwn(PETS, id) || Object.hasOwn(ENEMIES, id));
    if (match.teams && !(match.teams.length === 3 && match.teams.every(known))) return false;
    return Boolean(lordOf(lord)) && games.length <= 3 && squads.length === (wentToDecider ? 3 : 2) && squads.every(goodSquad) && squads[0].team !== squads[1].team;
  } catch {
    return false;
  }
};

/**
 * A match read from storage, or null when it no longer makes sense. The tiebreaker used to be
 * drawn two pets: in one still open from then, only the Ace has to stay. A squad from before there were
 * special squares gets some, unless it has played.
 */
export const readMatch = (stored) => {
  try {
    const match = {
      ...stored,
      squads: stored.squads.map((s, i) => ({
        ...s,
        ...(isDecider(i) && { fixed: [s.ace] }),
        ...(!s.home && i >= stored.games.length && { home: homeFor(`${stored.lord}${i}${s.ace}`) }),
      })),
    };
    return isMatch(match) ? match : null;
  } catch {
    return null;
  }
};

/** Who to play next: a match you have begun, or else the weakest lord you have not beaten yet. */
export const nextChallenge = (open, results) => {
  const begun = Object.values(open).sort((a, b) => b.games.length - a.games.length)[0];
  const lord = begun ? lordOf(begun.lord) : LORDS.find(({ id }) => !results[id]?.won) ?? LORDS.at(-1);
  return { lord, match: open[lord.id] };
};
