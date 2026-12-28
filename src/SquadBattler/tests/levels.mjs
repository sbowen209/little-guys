/**
 * @file tests/levels.mjs
 * @description What is a level worth, to every pet and to a whole team?
 *
 *   node src/SquadBattler/tests/levels.mjs             measure, about 8 minutes
 *   node src/SquadBattler/tests/levels.mjs --tune 4    also nudge every pet's growth 4 times, and print it, about 12 minutes
 *   node src/SquadBattler/tests/levels.mjs --teams     only the second table, about a minute
 *   node src/SquadBattler/tests/levels.mjs --pets      only the first
 *   ... --fights 1400                                  as many for every pet each time, instead of 1400 while tuning and 5000 at the end
 *
 *   1. PETS   one pet raised to level 2, 3 and 4 while the other nine stay at level 1, in the same
 *             fights each time. `a level` is what one is worth in points of power (4% more wins)
 *   2. TEAMS  a lord's first two teams, everyone in them at one level and no Ace, against five
 *             random farm pets at their own levels, seated where they do best (seating.mjs). The lord's share of fights won
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { simulate, unitDef } from '../rules/simulate.js';
import { PET_IDS } from '../data/pets.js';
import { teamSlots } from '../data/enemies.js';
import { LORDS } from '../data/lords.js';
import { PET_STATS } from '../data/stats.js';
import { ALL, FIELD, POINT, mixer, runJobs } from './mixed.mjs';

const LEVELS = [1, 2, 3, 4];
const TEAM_LEVELS = [1, 2, 3, 4, 5, 6];
/** These two are meant to gain about half as much again as the rest (the owner). Everyone else, within 20% of the average. */
const FAST = { birthday_phoenix: 1.5, fruit_punch: 1.5 };
const SPREAD = 0.2;
/** The four lords whose teams should be close to the farm pets' at level 3. */
const LOWEST = 4;

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const JOBS = {
  /** How many fights this pet's team wins with it at each level. */
  raise({ id, fights, from, growth }) {
    for (const [pet, by] of Object.entries(growth)) unitDef(pet).growth = by;
    const { seed, drawTeams, stand } = mixer(from);
    const won = LEVELS.map(() => 0);
    for (let i = 0; i < fights; i += 1) {
      const [first, second] = drawTeams(FIELD, [id]);
      const [teamA, teamB, fightSeed] = [stand(first), stand(second), seed()];
      LEVELS.forEach((level, k) => {
        teamA[0].level = level;
        won[k] += simulate({ teamA, teamB, seed: fightSeed, record: false, treats: false }).winner === 0;
      });
    }
    return { id, won, fights };
  },
  team({ lord, level, fights, from }) {
    const { seed, shuffled, stand } = mixer(from);
    let won = 0;
    for (let i = 0; i < fights; i += 1) {
      const own = stand(shuffled(PET_IDS).slice(0, 5)).map((slot) => ({ ...slot, level: unitDef(slot.id).level }));
      const teamB = teamSlots({ ...LORDS[lord].teams[i % 2], level, raised: {}, ace: null });
      won += simulate({ teamA: own, teamB, seed: seed(), record: false }).winner === 1;
    }
    return won / fights;
  },
};

/* ── REPORT ──────────────────────────────────────────────────────── */

const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
const option = (name, usual) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) || usual : 0);
const pct = (n) => `${(n * 100).toFixed(0)}%`.padStart(5);

/** Every pet's wins at each level, and the points a level adds: the slope of the line through them. */
const measurePets = async (growth, fights, from) => {
  const PARTS = 4;
  const jobs = ALL.flatMap((id, i) => Array.from({ length: PARTS }, (_, part) => ({ job: 'raise', id, fights: Math.ceil(fights / PARTS), from: from + i * 101 + part * 7919, growth })));
  const done = await runJobs(import.meta.url, 'levels', jobs);
  return Object.fromEntries(ALL.map((id) => {
    const parts = done.filter((r) => r.id === id);
    const wins = LEVELS.map((_, k) => parts.reduce((n, p) => n + p.won[k], 0) / parts.reduce((n, p) => n + p.fights, 0));
    return [id, { wins, gain: (3 * (wins[3] - wins[0]) + wins[2] - wins[1]) / 10 / POINT }];
  }));
};

async function reportPets() {
  const growth = Object.fromEntries(ALL.map((id) => [id, PET_STATS[id].growth]));
  const usualOf = (now) => mean(ALL.filter((id) => !FAST[id]).map((id) => now[id].gain));
  const rounds = option('--tune', 4);
  for (let round = 0; round < rounds; round += 1) {
    const now = await measurePets(growth, option('--fights', 1400) || 1400, 100 + round * 31);
    const usual = usualOf(now);
    for (const id of ALL) growth[id] *= Math.max(0.6, Math.min(1.7, ((FAST[id] ?? 1) * usual) / now[id].gain)) ** 0.8;
    // The usual pet stays at 1: how much a level is worth to everyone is set in tuning.js.
    const middle = mean(Object.values(growth));
    for (const id of ALL) growth[id] /= middle;
  }
  for (const id of ALL) growth[id] = Math.round(growth[id] * 100) / 100;

  const now = await measurePets(growth, option('--fights', 0) || (rounds ? 2400 : 5000), 9000);
  const usual = usualOf(now);
  console.log(`\nPETS  a level is worth ${usual.toFixed(2)} points of power to the usual pet`);
  console.log(`  ${''.padEnd(20)}a level   next to the usual   growth   team wins at level 1, 2, 3, 4`);
  for (const id of [...ALL].sort((a, b) => now[b].gain - now[a].gain)) {
    const { wins, gain } = now[id];
    const share = gain / usual;
    const [low, high] = FAST[id] ? [1.35, 1.65] : [1 - SPREAD, 1 + SPREAD];
    const verdict = share < low ? 'too little' : share > high ? 'too much' : FAST[id] ? 'meant to gain more' : '';
    console.log(`  ${unitDef(id).name.padEnd(20)}${gain.toFixed(2).padStart(6)}   ${`${share >= 1 ? '+' : '−'}${Math.abs((share - 1) * 100).toFixed(0)}%`.padStart(9)}          ${growth[id].toFixed(2).padStart(5)}   ${wins.map(pct).join(' ')}   ${verdict}`);
  }
  if (rounds) console.log(`\n  growth for data/stats.js: ${JSON.stringify(growth)}`);
}

async function reportTeams() {
  const PARTS = 2;
  const jobs = LORDS.flatMap((_, lord) => TEAM_LEVELS.flatMap((level) => Array.from({ length: PARTS }, (__, part) => ({ job: 'team', lord, level, fights: 1200, from: 400 + part * 97 + lord }))));
  const done = await runJobs(import.meta.url, 'levels', jobs);
  const share = LORDS.map((_, lord) => TEAM_LEVELS.map((level) => mean(done.filter((__, i) => jobs[i].lord === lord && jobs[i].level === level))));
  console.log('\nTEAMS  how often a lord beats five random farm pets, with the whole team at one level');
  console.log(`  ${''.padEnd(24)}${TEAM_LEVELS.map((level) => `L${level}`.padStart(5)).join(' ')}`);
  LORDS.forEach((lord, i) => console.log(`  ${lord.name.padEnd(24)}${share[i].map(pct).join(' ')}`));
  console.log(`  ${'The lowest four'.padEnd(24)}${TEAM_LEVELS.map((_, k) => pct(mean(share.slice(0, LOWEST).map((row) => row[k])))).join(' ')}   meant to be 45 to 50% at level 3\n`);
}

if (isMainThread) {
  if (!process.argv.includes('--teams')) await reportPets();
  if (!process.argv.includes('--pets')) await reportTeams();
} else if (workerData === 'levels') {
  parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
}
