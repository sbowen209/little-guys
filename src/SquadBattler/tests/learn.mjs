/**
 * @file tests/learn.mjs
 * @description Learns where every pet does best, for seating.mjs, and checks how good the seating is.
 *
 *   node src/SquadBattler/tests/learn.mjs           where they do best, and this seating against others. About a minute
 *   node src/SquadBattler/tests/learn.mjs --save    learn it again and save it in tests/seats.js, about 4 minutes.
 *                                                   Do that after adding a pet or changing what one does
 *   node src/SquadBattler/tests/learn.mjs --save cupig   only this one, and leave everyone else's seat alone. About a minute
 *
 * After the first round most teams already stand well, so nobody learns to beat a careless one.
 */

import { writeFileSync } from 'node:fs';
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { CELLS } from '../rules/grid.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { ALL, FIELD, THREADS, mixer, runJobs } from './mixed.mjs';
import { PLACES, bestCells, describe, featuresOf, learnFrom, placeOf } from './seating.mjs';
import { SEATS } from './seats.js';

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const HEALING = ['HEALER', 'SUPPORT'];

/** Variants need a seat too. Only whoever mixes everyone up does not. */
const pool = ALL.filter((id) => FIELD.includes(id) || unitDef(id).variantOf);
const index = featuresOf(pool);
const anyhow = (ids, shuffled) => { const cells = shuffled(CELLS); return ids.map((id, i) => ({ id, level: 1, cell: cells[i] })); };
/** How it was done until 2026-12-27: melee pets in front, everyone else at the back, and any row. */
const byReach = (ids, shuffled) => {
  const free = [[7, 8, 9], [4, 5, 6], [1, 2, 3]].map((column) => shuffled(column));
  return ids.map((id) => ({ id, level: 1, cell: (unitDef(id).reach === 'melee' ? free : [...free].reverse()).find((column) => column.length).pop() }));
};

const JOBS = {
  /** `wild` is the share of teams that stand anyhow. The others stand as well as is known by now, give or take a little. */
  learn({ fights, from, seats, wild, only }) {
    const { rng, seed, shuffled, drawTeams } = mixer(from);
    const n = index.size;
    const [square, sums] = [new Float64Array(n * n), new Float64Array(n)];
    const doubt = () => (rng.float() + rng.float() + rng.float() - 1.5) * 0.06;
    const seat = (ids) => {
      if (!seats || rng.float() < wild) return anyhow(ids, shuffled);
      const cells = bestCells(ids, seats, { doubt, coin: rng.coin() });
      return ids.map((id, i) => ({ id, level: 1, cell: cells[i] }));
    };
    for (let k = 0; k < fights; k += 1) {
      const [teamA, teamB] = drawTeams(pool, only ? [only] : []).map(seat);
      const won = simulate({ teamA, teamB, seed: seed(), record: false }).winner === 0 ? 0.5 : -0.5;
      const row = [...describe(teamA, index), ...describe(teamB, index).map(([at, amount]) => [at, -amount])];
      for (const [i, x] of row) { sums[i] += x * won; for (const [j, y] of row) square[i * n + j] += x * y; }
    }
    return { square, sums };
  },
  /** The seating we have against another one, with random teams. */
  duel({ fights, from, against }) {
    const { seed, shuffled, drawTeams, stand } = mixer(from);
    const other = { byReach, anyhow }[against];
    /** For every Healer and Support: how often it was there, open to melee, alone, both, and how many rounds it was up. */
    const soft = { ours: {}, theirs: {} };
    let won = 0;
    for (let k = 0; k < fights; k += 1) {
      const [first, second] = drawTeams(FIELD);
      const [teamA, teamB] = [stand(first), other(second, shuffled)];
      const fight = simulate({ teamA, teamB, seed: seed(), record: false });
      won += fight.winner === 0;
      for (const [whose, team, side] of [['ours', teamA, 0], ['theirs', teamB, 1]]) {
        const cells = team.map(({ cell }) => cell);
        for (const { id, cell } of team) {
          if (!HEALING.includes(unitDef(id).role)) continue;
          const { open, beside } = placeOf(cell, cells);
          const its = fight.stats.find((s) => s.side === side && s.id === id);
          const row = (soft[whose][id] ??= [0, 0, 0, 0, 0]);
          [1, open, Number(!beside), Number(open && !beside), its.alive ? fight.rounds : its.fellIn].forEach((n, i) => { row[i] += n; });
        }
      }
    }
    return { won, fights, soft };
  },
};

/* ── REPORT ──────────────────────────────────────────────────────── */

const pct = (n) => `${(n * 100).toFixed(1)}`.padStart(6);

/** How many fights, and which share of teams stands anyhow, each round. */
const ROUNDS = [[45_000, 1], [35_000, 0.35], [35_000, 0.25]];
/** For a single pet that is in every fight, so it takes far fewer. */
const ONE = [[28_000, 0.5]];

async function report() {
  const inWorkers = (job, fights, from, more) => runJobs(import.meta.url, 'learn', Array.from({ length: THREADS }, (_, i) => ({ job, fights: Math.ceil(fights / THREADS), from: from + i * 7919, ...more })));
  if (process.argv.includes('--save')) {
    const [square, sums] = [new Float64Array(index.size ** 2), new Float64Array(index.size)];
    const only = pool.find((id) => id === process.argv[process.argv.indexOf('--save') + 1]);
    let seats = only ? SEATS : null;
    for (const [round, [fights, wild]] of (only ? ONE : ROUNDS).entries()) {
      for (const part of await inWorkers('learn', fights, 100 + round * 13, { seats, wild, only })) {
        part.square.forEach((x, i) => { square[i] += x; });
        part.sums.forEach((x, i) => { sums[i] += x; });
      }
      seats = learnFrom(pool, index, square, sums);
      console.log(`  learned from ${fights} fights`);
    }
    if (only) {
      const its = (pairs, own) => Object.fromEntries(Object.entries(pairs).filter(([key]) => key.split('+').includes(only) === own));
      seats = { pets: { ...SEATS.pets, [only]: seats.pets[only] }, pairs: { ...its(SEATS.pairs, false), ...its(seats.pairs, true) } };
    }
    const line = (object) => Object.entries(object).map(([key, n]) => `${key}: ${n}`).join(', ');
    writeFileSync(new URL('./seats.js', import.meta.url), `/**
 * @file tests/seats.js
 * @description Where every pet does best, for the tools that measure them. Learned from fights by
 * tests/learn.mjs --save, and seating.mjs says what each word means, so do not edit it by hand. 0.01 is one more win in 100 fights.
 */

export const SEATS = {
  pets: {
${Object.entries(seats.pets).map(([id, places]) => `    ${`${id}:`.padEnd(18)}{ ${line(places)} },`).join('\n')}
  },
  pairs: {
${Object.entries(seats.pairs).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([key, n]) => `    '${key}': ${n},`).join('\n')}
  },
};
`);
    console.log('  Saved to tests/seats.js. Now measure everyone again: power.mjs --save\n');
    return;
  }

  console.log('\nWHERE THEY DO BEST  how many more fights in 100 a team wins with this pet there');
  console.log(`  ${''.padEnd(20)}${PLACES.map((place) => place.padStart(8)).join('')}`);
  for (const id of pool) console.log(`  ${unitDef(id).name.padEnd(20)}${PLACES.map((place) => pct(SEATS.pets[id]?.[place] ?? 0).padStart(8)).join('')}`);
  console.log(`\n  Best side by side: ${Object.entries(SEATS.pairs).filter(([, n]) => n > 0).slice(0, 8).map(([key, n]) => `${key} ${pct(n).trim()}`).join(', ')}`);

  for (const [against, says] of [['byReach', 'melee in front, the rest behind, any row'], ['anyhow', 'any cell at all']]) {
    const parts = await inWorkers('duel', 14_000, 777, { against });
    const total = (f) => parts.reduce((n, p) => n + f(p), 0);
    console.log(`\nAGAINST ${says}: this seating wins ${pct(total((p) => p.won) / total((p) => p.fights)).trim()}%`);
    if (against !== 'byReach') continue;
    console.log(`  ${'Healers and Supports'.padEnd(20)}  open to melee   nobody beside it   both at once   rounds it is up`);
    for (const id of FIELD.filter((each) => HEALING.includes(unitDef(each).role))) {
      const cells = [1, 2, 3, 4].map((i) => ['ours', 'theirs'].map((whose) => {
        const share = total((p) => p.soft[whose][id][i]) / total((p) => p.soft[whose][id][0]);
        return i === 4 ? share.toFixed(1) : `${(share * 100).toFixed(0)}%`;
      }));
      console.log(`  ${unitDef(id).name.padEnd(20)}${cells.map(([here, there]) => `${here} (was ${there})`.padStart(16)).join('')}`);
    }
  }
  console.log('');
}

if (isMainThread) await report();
else if (workerData === 'learn') parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
