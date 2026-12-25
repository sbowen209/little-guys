/**
 * @file codex/entries.js
 * @description What the Codex keeps about a league match or a single fight. An entry copies
 * everything it needs, so changing a lord or a pet later does not rewrite history.
 *
 *   entry = { id, at, kind: 'league' | 'single', lord, name, games: [game] }
 *   game  = { won, rounds, odds, squad: { cells, ace }, foe: { name, level, raised, cells, ace }, stats }
 *     odds    share of Umbra timelines won, at the time
 *     stats   one row per unit for the recap board. Entries from before the Codex have none
 */

import { simulate, unitDef } from '../rules/simulate.js';
import { lineup, opponentOf } from '../rules/league.js';
import { umbraOdds } from '../rules/odds.js';
import { lordOf } from '../data/lords.js';

const teamOf = ({ name, level, raised, cells, ace }) => ({ name, level, raised, cells, ace });
const newEntry = (entry) => ({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now(), ...entry });
const gameOf = (fight, sides, squad, foe) => ({
  won: fight.winner === 0, rounds: fight.rounds, odds: umbraOdds(sides),
  squad: { cells: squad.cells, ace: squad.ace }, foe: teamOf(foe), stats: fight.stats,
});

/** Each of these returns the entry, and the beats of each of its games to record. */
export const singleEntry = (fight, cells) => ({
  entry: newEntry({ kind: 'single', name: fight.team.name, games: [gameOf(fight, fight.sides, { cells }, fight.team)] }),
  beats: [fight.beats],
});

/** Every game of a match can be worked out again from its seed. */
export const matchEntry = (match) => {
  const games = match.games.map(({ won, seed }, i) => {
    const sides = lineup(match, i);
    const fight = simulate({ ...sides, seed });
    const foe = opponentOf(match, i);
    // The rules changed while this match was open. Keep the result, not a fight that ends differently.
    if ((fight.winner === 0) !== won) return { game: { won, squad: { cells: match.squads[i].cells, ace: match.squads[i].ace }, foe: teamOf(foe) }, beats: null };
    return { game: gameOf(fight, sides, match.squads[i], foe), beats: fight.beats };
  });
  return {
    entry: newEntry({ kind: 'league', lord: match.lord, name: lordOf(match.lord).name, games: games.map((g) => g.game) }),
    beats: games.map((g) => g.beats),
  };
};

/** Matches saved before there was a Codex, from the league's old log. */
export const fromOldLog = (log) => log.map((old) => ({ ...old, id: `old${old.at}`, kind: 'league' }));

const isGame = (game) => Object.values(game.squad.cells).every(unitDef) && Object.values(game.foe.cells).every(unitDef)
  && (!game.stats || game.stats.every((row) => unitDef(row.id)));
/** Drops entries that are damaged, or about pets that have left the game. */
export const cleanEntries = (raw) => (Array.isArray(raw) ? raw : []).filter((entry) => {
  try { return Boolean(entry.id && entry.name && entry.games.length) && entry.games.every(isGame); } catch { return false; }
});

export const scoreOfEntry = ({ games }) => {
  const own = games.filter((g) => g.won).length;
  return { own, lost: games.length - own, won: own > games.length - own };
};
