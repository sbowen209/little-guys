/**
 * @file tests/balance.mjs
 * @description Plays many fights without a screen and prints whether the prototype
 * holds up. Work is split over worker threads, so it finishes in seconds.
 *
 *   node src/SquadBattler/tests/balance.mjs [formations per team]
 *
 *   1. Can each enemy team be beaten, and by how many formations?
 *   2. Is every pet worth picking somewhere?
 *   3. Does formation matter for the same five pets?
 *   4. How long do fights last on screen?
 */

import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { CELLS, columnOf } from '../rules/grid.js';
import { simulate } from '../rules/simulate.js';
import { createRng } from '../../Pets/engine/rng.js';
import { PETS, PET_IDS, SUGGESTED } from '../data/pets.js';
import { teamSlots } from '../data/enemies.js';
import { TEAMS } from './teams.mjs';
import { fightSeconds } from '../ui/timing.js';

const FIVES = [
  ['lovey', 'dovey', 'fuzzy', 'fluffy', 'syrup'],
  ['peanut', 'lovey', 'celery', 'fluffy', 'dovey'],
  ['peanut', 'fuzzy', 'fish_sticks', 'celery', 'syrup'],
];
/** Laid out by hand: tanks covering soft pets and the bond kept, then the reverse. */
const SENSIBLE = { 8: 'lovey', 5: 'dovey', 7: 'fuzzy', 1: 'fluffy', 2: 'syrup' };
const BAD = { 8: 'syrup', 7: 'fluffy', 1: 'fuzzy', 3: 'dovey', 5: 'lovey' };
const slots = (cells) => Object.entries(cells).map(([cell, id]) => ({ id, cell: Number(cell) }));

const winRate = (teamA, teamB, fights, from = 0) => {
  let wins = 0;
  for (let i = 0; i < fights; i += 1) wins += simulate({ teamA, teamB, seed: from + i, record: false }).winner === 0;
  return wins / fights;
};

const tools = (rng) => {
  const sample = (list, size) => {
    const pool = [...list];
    return Array.from({ length: size }, () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0]);
  };
  const randomSquad = (ids = sample(PET_IDS, 5)) => {
    const cells = sample(CELLS, ids.length);
    return ids.map((id, i) => ({ id, cell: cells[i] }));
  };
  return { randomSquad };
};

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const JOBS = {
  /** Random squads, 12 fights each; then a longer look at this batch's best. */
  search({ team, count, seed }) {
    const { randomSquad } = tools(createRng(seed));
    const foes = teamSlots(TEAMS[team]);
    const tried = Array.from({ length: count }, () => {
      const squad = randomSquad();
      return { squad, rate: winRate(squad, foes, 12) };
    }).sort((a, b) => b.rate - a.rate);
    const finalists = tried.slice(0, 25).map(({ squad }) => ({ squad, rate: winRate(squad, foes, 300, 5000) }));
    const runs = tried.filter((_, i) => i % 10 === 0).map(({ squad }, i) => {
      const fight = simulate({ teamA: squad, teamB: foes, seed: seed + i });
      const turns = fight.beats.filter((b) => (b.type === 'windup' && !b.again) || b.type === 'stunned');
      return {
        seconds: fightSeconds(fight.beats), rounds: fight.rounds, actions: fight.actions,
        first: turns.findIndex((b) => b.special) + 1 || turns.length,
        specials: turns.filter((b) => b.special).length,
      };
    });
    return { team, tried, finalists, runs };
  },
  /** Try 100 layouts of the same five pets and give the best and worst a long test. */
  formation({ five, team, seed }) {
    const { randomSquad } = tools(createRng(seed));
    const foes = teamSlots(TEAMS[team]);
    const layouts = Array.from({ length: 160 }, () => {
      const squad = randomSquad(FIVES[five]);
      return { squad, rate: winRate(squad, foes, 60) };
    }).sort((a, b) => b.rate - a.rate);
    const settle = (list, sign) => list
      .map(({ squad }) => ({ squad, rate: winRate(squad, foes, 600, 9000) }))
      .sort((a, b) => sign * (b.rate - a.rate))[0];
    return { five, team, best: settle(layouts.slice(0, 5), 1), worst: settle(layouts.slice(-5), -1), typical: layouts[80].rate };
  },
  byHand() {
    return {
      duel: winRate(slots(SENSIBLE), slots(BAD), 4000),
      teams: TEAMS.map((t) => [winRate(slots(SENSIBLE), teamSlots(t), 2000), winRate(slots(BAD), teamSlots(t), 2000), winRate(slots(SUGGESTED), teamSlots(t), 2000)]),
    };
  },
};

/* ── REPORT ──────────────────────────────────────────────────────── */

const pct = (n) => `${(n * 100).toFixed(0)}%`.padStart(4);
const show = (squad) => [...squad].sort((a, b) => b.cell - a.cell).map((u) => `${PETS[u.id].name} ${u.cell}`).join(', ');
const mean = (list, f = (x) => x) => (list.length ? list.reduce((s, x) => s + f(x), 0) / list.length : 0);

async function runJobs(jobs) {
  const queue = jobs.map((job, i) => ({ ...job, i }));
  const done = [];
  // Leaves a core free, so the machine stays usable while it runs.
  const threads = Math.min(queue.length, Math.max(1, os.cpus().length - 1));
  await Promise.all(Array.from({ length: threads }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: 'balance' });
    const next = () => { const job = queue.shift(); if (job) worker.postMessage(job); else worker.terminate().then(resolve); };
    worker.on('message', ({ i, result }) => { done[i] = result; next(); });
    worker.on('error', reject);
    next();
  })));
  return done;
}

async function report() {
  const samples = Number(process.argv[2]) || 2000;
  const PARTS = 4;
  const jobs = [];
  TEAMS.forEach((_, team) => {
    for (let p = 0; p < PARTS; p += 1) jobs.push({ job: 'search', team, count: Math.ceil(samples / PARTS), seed: 1000 * (team + 1) + p });
    FIVES.forEach((__, five) => jobs.push({ job: 'formation', five, team, seed: 50 + five * 7 + team }));
  });
  jobs.push({ job: 'byHand' });
  const done = await runJobs(jobs);
  const pick = (name) => done.filter((_, i) => jobs[i].job === name);

  const results = TEAMS.map((team, t) => {
    const parts = pick('search').filter((r) => r.team === t);
    return {
      team,
      tried: parts.flatMap((p) => p.tried),
      finalists: parts.flatMap((p) => p.finalists).sort((a, b) => b.rate - a.rate),
      runs: parts.flatMap((p) => p.runs),
    };
  });

  console.log(`\n1. ENEMY TEAMS  ${samples} random squads and formations each`);
  for (const { team, tried, finalists } of results) {
    const over = (x) => mean(tried, (t) => (t.rate >= x ? 1 : 0));
    console.log(`  ${team.name}: a random squad wins ${pct(mean(tried, (t) => t.rate))}. ${pct(over(0.5))} of squads win half or more, ${pct(over(0.75))} win three in four`);
    for (const f of finalists.slice(0, 3)) console.log(`    ${pct(f.rate)}  ${show(f.squad)}`);
  }

  console.log('\n2. PETS  points gained by bringing it | share of the best 100 squads | best squad with it');
  console.log(`  ${''.padEnd(18)}${TEAMS.map((t) => t.name.padEnd(24)).join('')}where it wins most`);
  for (const id of PET_IDS) {
    const has = (t) => t.squad.some((u) => u.id === id);
    const cells = results.map(({ tried, finalists }) => {
      const diff = 100 * (mean(tried.filter(has), (t) => t.rate) - mean(tried.filter((t) => !has(t)), (t) => t.rate));
      const top = finalists.filter(has);
      return `${((diff >= 0 ? '+' : '') + diff.toFixed(1)).padStart(5)} |${pct(top.length / finalists.length)} |${top.length ? pct(top[0].rate) : '  --'}`.padEnd(24);
    });
    const by = ['front', 'mid', 'back'].map((col) => {
      const rates = results.flatMap(({ tried }) => tried.filter((t) => t.squad.some((u) => u.id === id && columnOf(u.cell) === col)));
      return `${col}${pct(mean(rates, (t) => t.rate))}`;
    });
    console.log(`  ${PETS[id].name.padEnd(18)}${cells.join('')}${by.join('  ')}`);
  }

  console.log('\n3. FORMATION  the same five pets in 160 layouts');
  for (let five = 0; five < FIVES.length; five += 1) {
    console.log(`  ${FIVES[five].map((id) => PETS[id].name).join(', ')}`);
    for (const r of pick('formation').filter((x) => x.five === five)) {
      console.log(`    ${TEAMS[r.team].name.padEnd(20)} best ${pct(r.best.rate)}  typical ${pct(r.typical)}  worst ${pct(r.worst.rate)}   best: ${show(r.best.squad)}   worst: ${show(r.worst.squad)}`);
    }
  }
  const [hand] = pick('byHand');
  console.log(`  By hand   sensible: ${show(slots(SENSIBLE))}   bad: ${show(slots(BAD))}`);
  console.log(`    against each other: sensible wins ${pct(hand.duel)}`);
  hand.teams.forEach(([good, bad, suggested], i) => console.log(`    ${TEAMS[i].name.padEnd(20)} sensible ${pct(good)}   bad ${pct(bad)}   suggested ${pct(suggested)}`));

  console.log('\n4. LENGTH AT 1x');
  for (const { team, runs } of results) {
    const secs = runs.map((r) => r.seconds).sort((a, b) => a - b);
    const at = (q) => secs[Math.floor((secs.length - 1) * q)].toFixed(0);
    console.log(`  ${team.name.padEnd(20)} median ${at(0.5)}s, most ${at(0.1)}-${at(0.9)}s | ${mean(runs, (r) => r.rounds).toFixed(1)} rounds, ${mean(runs, (r) => r.actions).toFixed(0)} actions | first special on action ${mean(runs, (r) => r.first).toFixed(1)}, ${mean(runs, (r) => r.specials).toFixed(1)} a fight | longest ${Math.max(...runs.map((r) => r.rounds))} rounds`);
  }
}

if (isMainThread) await report();
else if (workerData === 'balance') parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
