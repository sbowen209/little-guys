/**
 * @file tests/lords.mjs
 * @description How hard is each lord for you, and how do they do against each other?
 *
 *   node src/SquadBattler/tests/lords.mjs [careful matches per lord] [one lord's id]
 *   node src/SquadBattler/tests/lords.mjs --season    play the lords' season and save it in
 *                                                     data/standings.js, about a minute
 *
 * A SEASON is every lord against every other lord twice, 18 matches each: once with first team
 * against first and second against second, and once crossed over, with a decider at 1-1. Each of
 * those games is played 1200 times to find how likely either side is to win it. The record is the
 * number of matches a lord wins on average, so it is not one lucky season.
 *
 *   level       the average of their ten pets
 *   season      their record against the other lords, from data/standings.js
 *   careful     the share YOU win when you try some formations first and keep the best
 *   random      the share you win with pets chosen and placed at random
 *   by team     a careful player's chance in one game against each of their teams
 *
 * Your squads always follow the league's rules: two drawn pets each, one of them the Ace,
 * and in the tiebreaker only a drawn Ace.
 * Ace: how much one Ace is worth, from squads fighting a copy of themselves.
 */

import os from 'node:os';
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createRng } from '../../Pets/engine/rng.js';
import { CELLS } from '../rules/grid.js';
import { isDecider, isOver, lineup, newMatch, nextGame, recordGame, wonMatch } from '../rules/league.js';
import { simulate } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { PET_IDS } from '../data/pets.js';
import { levelIn, teamSlots } from '../data/enemies.js';
import { averageLevel } from '../rules/levels.js';
import { LORDS, recordOf, stableOf } from '../data/lords.js';
import { seasonFingerprint } from './fingerprint.mjs';

/** Fights for each of the five games two lords can meet in. A number after --season asks for another, for a quick look. */
const DUELS = (process.argv.includes('--season') && Number(process.argv[process.argv.indexOf('--season') + 1])) || 1200;
/** A careful player compares this many layouts of a squad, over this many practice fights each. */
const TRIES = 16;
const PRACTICE = 10;
const PARTS = 3;

const tools = (rng) => {
  const seed = () => Math.floor(rng.float() * 2 ** 32);
  const shuffled = (list) => list.map((item) => [rng.float(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  const wins = (teamA, teamB) => simulate({ teamA, teamB, seed: seed(), record: false }).winner === 0;
  const place = (squad, ids) => ({ ...squad, cells: Object.fromEntries(shuffled(CELLS).slice(0, ids.length).map((cell, i) => [cell, ids[i]])) });
  /** Keeps the drawn pets and shares the rest out at random. The tiebreaker chooses from everyone. */
  const fill = (match) => {
    const index = nextGame(match);
    const drawn = match.squads.flatMap((s) => s.fixed);
    const free = shuffled(PET_IDS.filter((id) => !(isDecider(index) ? match.squads[index].fixed : drawn).includes(id)));
    const need = TUNING.MAX_SQUAD - match.squads[index].fixed.length;
    return { ...match, squads: match.squads.map((s, i) => (i < index ? s : place(s, [...s.fixed, ...free.splice(0, need)]))) };
  };
  const chance = (match, index) => {
    const { teamA, teamB } = lineup(match, index);
    let won = 0;
    for (let i = 0; i < PRACTICE; i += 1) won += wins(teamA, teamB);
    return won;
  };
  /** Tries new layouts of the next squad, and in the tiebreaker other pets too. */
  const improve = (match) => {
    const index = nextGame(match);
    let best = { match, won: chance(match, index) };
    for (let i = 1; i < TRIES; i += 1) {
      const next = isDecider(index) ? fill(match)
        : { ...match, squads: match.squads.map((s, k) => (k === index ? place(s, Object.values(s.cells)) : s)) };
      const won = chance(next, index);
      if (won > best.won) best = { match: next, won };
    }
    return best.match;
  };
  return { seed, shuffled, wins, fill, improve };
};

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const JOBS = {
  you({ lord, matches, careful, from }) {
    const { seed, wins, fill, improve } = tools(createRng(from));
    const teams = [0, 1, 2].map(() => ({ won: 0, played: 0 }));
    let won = 0;
    for (let i = 0; i < matches; i += 1) {
      let match = fill(newMatch(LORDS[lord].id, seed()));
      while (!isOver(match)) {
        const index = nextGame(match);
        if (isDecider(index)) match = fill(match);
        if (careful) match = improve(match);
        const { teamA, teamB } = lineup(match, index);
        const win = wins(teamA, teamB);
        const team = teams[match.squads[index].team];
        team.played += 1;
        team.won += win;
        match = recordGame(match, { won: win, seed: seed() });
      }
      won += wonMatch(match);
    }
    return { lord, careful, matches, won, teams };
  },
  /** How many of their two matches the first of these lords wins, on average. */
  pair({ one, two, from, duels }) {
    const { wins } = tools(createRng(from));
    const chance = (i, k) => {
      let won = 0;
      for (let n = 0; n < duels; n += 1) won += wins(teamSlots(LORDS[one].teams[i]), teamSlots(LORDS[two].teams[k]));
      return won / duels;
    };
    const decider = chance(2, 2);
    const match = (a, b) => a * b + (a * (1 - b) + b * (1 - a)) * decider;
    return { one, two, won: match(chance(0, 0), chance(1, 1)) + match(chance(0, 1), chance(1, 0)) };
  },
  ace({ fights, from }) {
    const { shuffled, wins } = tools(createRng(from));
    const won = [0, 0];
    for (let i = 0; i < fights; i += 1) {
      const cells = shuffled(CELLS);
      const squad = shuffled(PET_IDS).slice(0, TUNING.MAX_SQUAD).map((id, k) => ({ id, cell: cells[k] }));
      won[0] += wins(squad, squad);
      won[1] += wins(squad.map((u, k) => ({ ...u, ace: k === 0 })), squad);
    }
    return { won, fights };
  },
};

/* ── REPORT ──────────────────────────────────────────────────────── */

const pct = (n) => `${(n * 100).toFixed(0)}%`.padStart(4);
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);

async function runJobs(jobs) {
  const queue = jobs.map((job, i) => ({ ...job, i }));
  const done = [];
  // Leaves a core free, so the machine stays usable while it runs.
  const threads = Math.min(queue.length, Math.max(1, os.cpus().length - 1));
  await Promise.all(Array.from({ length: threads }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: 'lords' });
    const next = () => { const job = queue.shift(); if (job) worker.postMessage(job); else worker.terminate().then(resolve); };
    worker.on('message', ({ i, result }) => { done[i] = result; next(); });
    worker.on('error', reject);
    next();
  })));
  return done;
}

/** Matches each lord wins in a season, on average. */
const seasonOf = (pairs) => LORDS.map((_, i) => sum(pairs, ({ one, two, won }) => (one === i ? won : two === i ? 2 - won : 0)));

/** Whole matches that still add up: everyone rounded down, and what is left goes to those who lost most by it. */
const whole = (wins) => {
  const down = wins.map(Math.floor);
  const left = Math.round(sum(wins, (n) => n)) - sum(down, (n) => n);
  const next = wins.map((n, i) => [n - down[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).map(([, i]) => i);
  return down.map((n, i) => n + (next.includes(i) ? 1 : 0));
};

async function season() {
  const jobs = LORDS.flatMap((_, one) => LORDS.slice(one + 1).map((__, k) => ({ job: 'pair', one, two: one + 1 + k, from: 9000 + one * 100 + k, duels: DUELS })));
  const wins = seasonOf(await runJobs(jobs));
  const matches = (LORDS.length - 1) * 2;
  const won = whole(wins);
  const order = LORDS.map((_, i) => i).sort((a, b) => wins[b] - wins[a]);
  console.log(`\nSEASON  every lord against every other lord twice, ${matches} matches each`);
  for (const i of order) console.log(`  ${LORDS[i].name.padEnd(24)}${String(won[i]).padStart(3)}–${String(matches - won[i]).padEnd(3)}  ${wins[i].toFixed(1).padStart(5)} on average`);
  writeFileSync(new URL('../data/standings.js', import.meta.url), `/**
 * @file data/standings.js
 * @description The lords' season: how each does when every lord fights every other lord twice.
 * Written by tests/lords.mjs --season, so do not edit it by hand. Best record first.
 */

export const STANDINGS = {
  fingerprint: '${seasonFingerprint()}',
  matches: ${matches},
  lords: {
${order.map((i) => `    ${`${LORDS[i].id}:`.padEnd(13)}{ won: ${won[i]}, lost: ${matches - won[i]} },`).join('\n')}
  },
};
`);
  console.log('\n  Saved to data/standings.js\n');
}

async function report() {
  const matches = Number(process.argv[2]) || 240;
  const only = process.argv[3];
  const chosen = LORDS.map((_, i) => i).filter((i) => !only || LORDS[i].id === only);
  const jobs = [];
  for (let part = 0; part < PARTS; part += 1) {
    chosen.forEach((lord) => {
      jobs.push({ job: 'you', lord, careful: true, matches: Math.ceil(matches / PARTS), from: 1000 * (part + 1) + lord });
      jobs.push({ job: 'you', lord, careful: false, matches: 200, from: 5000 * (part + 1) + lord });
    });
    jobs.push({ job: 'ace', fights: 5000, from: 77 + part });
  }
  const done = await runJobs(jobs);
  const pick = (name) => done.filter((_, i) => jobs[i].job === name);

  console.log('\nLORDS'.padEnd(27) + 'level   season   careful   random   by team: first, second, tiebreaker');
  chosen.forEach((i) => {
    const lord = LORDS[i];
    const { won, lost } = recordOf(lord);
    const you = (careful) => pick('you').filter((r) => r.lord === i && r.careful === careful);
    const share = (runs) => sum(runs, (r) => r.won) / sum(runs, (r) => r.matches);
    const teams = [0, 1, 2].map((t) => sum(you(true), (r) => r.teams[t].won) / Math.max(1, sum(you(true), (r) => r.teams[t].played)));
    console.log(`  ${lord.name.padEnd(24)}${averageLevel(stableOf(lord), (id) => levelIn(lord, id)).padStart(3)}   ${`${won}-${lost}`.padStart(6)}      ${pct(share(you(true)))}     ${pct(share(you(false)))}    ${teams.map(pct).join('  ')}`);
  });

  const aces = pick('ace');
  const [without, withOne] = [0, 1].map((k) => sum(aces, (r) => r.won[k]) / sum(aces, (r) => r.fights));
  console.log(`\nACE  a squad against a copy of itself wins ${pct(without)}, and ${pct(withOne)} when one of its pets is an Ace\n`);
}

if (isMainThread) await (process.argv.includes('--season') ? season() : report());
else if (workerData === 'lords') parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
