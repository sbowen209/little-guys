/**
 * @file codex/entries.js
 * @description What the Codex keeps about a league match or a single fight. An entry copies
 * everything it needs, so changing a lord or a pet later does not rewrite history.
 *
 *   entry = { id, at, kind: 'league' | 'single', lord, name, games: [game], mvp }
 *     mvp     a league match's most valuable pets (rules/mvp.js). Matches saved before 2026-12-27 have none
 *   game  = { won, rounds, odds, squad: { cells, ace, home }, foe: { name, level, raised, cells, ace }, stats }
 *     home    the special squares of your side (rules/home.js). Fights saved before 2026-12-27 have none
 *     odds    share of Umbra timelines won, at the time
 *     stats   one row per unit for the recap board. Entries from before the Codex have none
 */

import { unitDef } from '../rules/simulate.js';
import { lineup, opponentOf } from '../rules/league.js';
import { matchMvp } from '../rules/mvp.js';
import { replay } from '../rules/replay.js';
import { umbraOdds } from '../rules/odds.js';
import { lordOf } from '../data/lords.js';

const teamOf = ({ name, level, raised, cells, ace }) => ({ name, level, raised, cells, ace });
const squadOf = ({ cells, ace, home }) => ({ cells, ace, ...(home && { home }) });
const newEntry = (entry) => ({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now(), ...entry });
const gameOf = (fight, sides, squad, foe) => ({
  won: fight.winner === 0, rounds: fight.rounds, odds: umbraOdds(sides),
  squad: squadOf(squad), foe: teamOf(foe), stats: fight.stats,
});

/** Each of these returns the entry, and the beats of each of its games to record. */
export const singleEntry = (fight, cells) => ({
  entry: newEntry({ kind: 'single', name: fight.team.name, games: [gameOf(fight, fight.sides, { cells, home: fight.home }, fight.team)] }),
  beats: [fight.beats],
});

export const matchEntry = (match) => {
  const fights = replay(match);
  const games = fights.map((fight, i) => {
    const [squad, foe] = [match.squads[i], opponentOf(match, i)];
    // Without a fight to show for it, keep the result.
    return fight ? gameOf(fight, lineup(match, i), squad, foe) : { won: match.games[i].won, squad: squadOf(squad), foe: teamOf(foe) };
  });
  const mvp = matchMvp(match, fights);
  return {
    entry: newEntry({ kind: 'league', lord: match.lord, name: lordOf(match.lord).name, games, ...(mvp && { mvp }) }),
    beats: fights.map((fight) => fight?.beats ?? null),
  };
};

/** Matches saved before there was a Codex, from the league's old log. */
export const fromOldLog = (log) => log.map((old) => ({ ...old, id: `old${old.at}`, kind: 'league' }));

const isGame = (game) => Object.values(game.squad.cells).every(unitDef) && Object.values(game.foe.cells).every(unitDef)
  && (!game.stats || game.stats.every((row) => unitDef(row.id)));
const isMvp = ({ ranking, own }) => ranking.length > 0 && [...ranking, ...(own ? [own] : [])].every((row) => unitDef(row.id) && row.parts && row.did && row.led && row.games);
/** Drops entries that are damaged, or about pets that have left the game. */
export const cleanEntries = (raw) => (Array.isArray(raw) ? raw : []).filter((entry) => {
  try { return Boolean(entry.id && entry.name && entry.games.length) && entry.games.every(isGame) && (!entry.mvp || isMvp(entry.mvp)); } catch { return false; }
});

export const scoreOfEntry = ({ games }) => {
  const own = games.filter((g) => g.won).length;
  return { own, lost: games.length - own, won: own > games.length - own };
};

/** How often each of your own pets was the MVP of a match in these entries, as [id, times], the most first. */
export const mvpAwards = (entries) => {
  const times = {};
  for (const { mvp } of entries) if (mvp?.ranking[0].side === 0) times[mvp.ranking[0].id] = (times[mvp.ranking[0].id] ?? 0) + 1;
  return Object.entries(times).sort((a, b) => b[1] - a[1]);
};
