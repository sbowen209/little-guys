/**
 * @file tests/mvp.mjs
 * @description Does the most valuable pet deserve it? Scores every pet with rules/mvp.js, and holds that
 * against how strong it really is (data/measured.js). Then it plays league matches with squads at random.
 *
 *   node src/SquadBattler/tests/mvp.mjs          about half a minute
 *
 *   points   what a pet gets for a game on average, when everyone is level 1
 *   best     how often it has the most points of all ten. One in ten would be average
 *
 * Both should climb with power. They need not match it exactly: a pet that wins fights in a way nobody
 * can see in the recording, like Fruit Punch, is a little better than its points.
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { simulate, unitDef } from '../rules/simulate.js';
import { gamePoints, matchMvp } from '../rules/mvp.js';
import { fillSquads, isOver, lineup, newMatch, placePet, recordGame, wonMatch } from '../rules/league.js';
import { CELLS } from '../rules/grid.js';
import { PET_IDS } from '../data/pets.js';
import { LORDS } from '../data/lords.js';
import { MEASURED } from '../data/measured.js';
import { ALL, THREADS, mixer, runJobs } from './mixed.mjs';

const FIGHTS = 4200;
const MATCHES = 840;

const JOBS = {
  fights({ count, from }) {
    const { seed, shuffled, stand } = mixer(from);
    const totals = Object.fromEntries(ALL.map((id) => [id, { fought: 0, points: 0, best: 0 }]));
    for (let i = 0; i < count; i += 1) {
      const ids = shuffled(ALL).slice(0, 10);
      const rows = gamePoints(simulate({ teamA: stand(ids.slice(0, 5)), teamB: stand(ids.slice(5)), seed: seed() }));
      const most = Math.max(...rows.map((r) => r.points));
      for (const { id, points } of rows) {
        totals[id].fought += 1;
        totals[id].points += points;
        totals[id].best += points === most;
      }
    }
    return totals;
  },
  matches({ count, from }) {
    const { rng, seed, shuffled } = mixer(from);
    return Array.from({ length: count }, (_, i) => {
      let match = newMatch(LORDS[i % LORDS.length].id, seed());
      for (let game = 0; !isOver(match); game += 1) {
        // Your three or four free places go to anyone, anywhere.
        for (const id of shuffled(PET_IDS)) {
          const { cells } = match.squads[game];
          if (Object.keys(cells).length < 5 && !Object.values(cells).includes(id)) match = placePet(match, game, id, rng.pick(CELLS.filter((c) => !cells[c]))).match ?? match;
        }
        match = fillSquads(match);
        const at = seed();
        match = recordGame(match, { won: simulate({ ...lineup(match, game), seed: at, record: false }).winner === 0, seed: at });
      }
      const [best, second] = matchMvp(match).ranking;
      return { role: unitDef(best.id).role, winner: (best.side === 0) === wonMatch(match), long: match.games.length === 3, twice: best.games.length === 2, points: best.points, ahead: best.points - second.points };
    });
  },
};

const mean = (list, value) => list.reduce((n, item) => n + value(item), 0) / list.length;
/** How closely two lists go together: 1 is perfectly, 0 not at all. */
const correlation = (list, a, b) => {
  const [ma, mb] = [mean(list, a), mean(list, b)];
  return mean(list, (x) => (a(x) - ma) * (b(x) - mb)) / Math.sqrt(mean(list, (x) => (a(x) - ma) ** 2) * mean(list, (x) => (b(x) - mb) ** 2));
};

if (isMainThread) {
  const each = (job, count, from) => Array.from({ length: THREADS }, (_, i) => ({ job, count: Math.ceil(count / THREADS), from: from + i * 7919 }));
  const parts = await runJobs(import.meta.url, 'mvp', each('fights', FIGHTS, 5000));
  const matches = (await runJobs(import.meta.url, 'mvp', each('matches', MATCHES, 60000))).flat();

  const pets = ALL.map((id) => {
    const sum = (key) => parts.reduce((n, p) => n + p[id][key], 0);
    return { id, power: MEASURED.pets[id].power, points: sum('points') / sum('fought'), best: sum('best') / sum('fought') };
  }).sort((a, b) => b.points - a.points);
  const pct = (n) => `${Math.round(n * 100)}%`;
  console.log(`${'pet'.padEnd(18)}points  best  power`);
  for (const { id, power, points, best } of pets) console.log(`${id.padEnd(18)}${points.toFixed(0).padStart(6)}${pct(best).padStart(6)}${power.toFixed(1).padStart(7)}  ${unitDef(id).role}`);
  console.log(`\ncorrelation with power: points ${correlation(pets, (p) => p.points, (p) => p.power).toFixed(2)}, best ${correlation(pets, (p) => p.best, (p) => p.power).toFixed(2)}`);

  const long = matches.filter((m) => m.long);
  console.log(`\n${matches.length} league matches: the MVP has ${mean(matches, (m) => m.points).toFixed(0)} points, ${mean(matches, (m) => m.ahead).toFixed(0)} ahead of the next`);
  console.log(`  from the side that won        ${pct(mean(matches, (m) => (m.winner ? 1 : 0)))}`);
  console.log(`  played twice, with 3 games    ${pct(mean(long, (m) => (m.twice ? 1 : 0)))}`);
  for (const role of new Set(matches.map((m) => m.role))) console.log(`  ${role.padEnd(30)}${pct(matches.filter((m) => m.role === role).length / matches.length)}`);
} else if (workerData === 'mvp') {
  parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
}
