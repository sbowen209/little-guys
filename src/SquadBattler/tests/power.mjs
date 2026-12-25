/**
 * @file tests/power.mjs
 * @description Is every pet as strong as data/stats.js says it should be? Plays mixed teams of
 * all 32 pets, everyone at level 1, melee in front and ranged behind.
 *
 *   node src/SquadBattler/tests/power.mjs            measure, about 20 seconds
 *   node src/SquadBattler/tests/power.mjs --tune 5   also nudge Health, Attack and both
 *                                                    defences 5 times, and print new rows
 *   node src/SquadBattler/tests/power.mjs --save     measure for longer, and save the result
 *                                                    for the tier list in data/measured.js
 *
 *   power   what its results are worth out of 10, next to the target
 *   wins    how often a team with it wins
 *   dealt / soaked / helped   damage, damage taken or blocked, and healing plus shields, per fight
 *   turns   how long it lasts
 *
 * Lovey and Dovey are measured apart, as they usually are in mixed teams, and then as a pair.
 */

import { writeFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createRng } from '../../Pets/engine/rng.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { PET_STATS } from '../data/stats.js';
import { fingerprint } from './fingerprint.mjs';

const ALL = [...Object.keys(PETS), ...Object.keys(ENEMIES)];
/** One point of power, in share of fights won. */
const POINT = 0.04;
/** The pet that scores this wins half its fights: the average of all targets. */
const AVERAGE = ALL.reduce((n, id) => n + PET_STATS[id].power, 0) / ALL.length;
const powerOf = (wins) => AVERAGE + (wins - 0.5) / POINT;
/** What to nudge, and how much: attackers mostly gain Attack, tanks mostly toughness, so each stays itself. */
const DAMAGE = { hp: 0.5, atk: 1.8, physDef: 0.5, affDef: 0.5 };
const TOUGH = { hp: 1.2, atk: 0.5, physDef: 1.1, affDef: 1.1 };
const EVEN = { hp: 1, atk: 1, physDef: 1, affDef: 1 };
const NUDGE = { ATTACKER: DAMAGE, AFF_ATTACKER: DAMAGE, TANK: TOUGH, AFF_TANK: TOUGH };
const COUNTS = ['fought', 'won', 'dealt', 'soaked', 'helped', 'turns'];

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const SIZE = ALL.length;
const indexOf = Object.fromEntries(ALL.map((id, i) => [id, i]));

const JOBS = {
  mixed({ fights, seed, stats }) {
    for (const [id, numbers] of Object.entries(stats)) Object.assign(unitDef(id), numbers);
    const { rng, shuffled, stand } = tools(seed);
    const totals = Object.fromEntries(ALL.map((id) => [id, Object.fromEntries(COUNTS.map((k) => [k, 0]))]));
    /** For every two pets, side by side in a table: fights together and won, then fights against each other and won. */
    const pairs = Object.fromEntries(['allied', 'alliedWon', 'faced', 'facedWon'].map((k) => [k, new Float64Array(SIZE * SIZE)]));
    for (let i = 0; i < fights; i += 1) {
      const ids = shuffled(ALL).slice(0, 10);
      const fight = simulate({ teamA: stand(ids.slice(0, 5)), teamB: stand(ids.slice(5)), seed: Math.floor(rng.float() * 2 ** 32), record: false });
      for (const s of fight.stats) {
        const t = totals[s.id];
        t.fought += 1;
        t.won += fight.winner === s.side;
        t.dealt += s.damage;
        t.soaked += s.taken + s.blocked;
        t.helped += s.healing + s.shielding;
        t.turns += s.alive ? fight.rounds : s.fellIn;
        for (const other of fight.stats) {
          if (other === s) continue;
          const at = indexOf[s.id] * SIZE + indexOf[other.id];
          const kind = other.side === s.side ? 'allied' : 'faced';
          pairs[kind][at] += 1;
          pairs[`${kind}Won`][at] += fight.winner === s.side;
        }
      }
    }
    return { totals, pairs };
  },
  /** Lovey in front of Dovey, with three others at random. */
  pair({ fights, seed, stats }) {
    for (const [id, numbers] of Object.entries(stats)) Object.assign(unitDef(id), numbers);
    const { rng, shuffled, stand } = tools(seed);
    const others = ALL.filter((id) => id !== 'lovey' && id !== 'dovey');
    let won = 0;
    for (let i = 0; i < fights; i += 1) {
      const ids = shuffled(others);
      const row = i % 3;
      const teamA = stand(['lovey', 'dovey', ...ids.slice(0, 3)], { lovey: 7 + row, dovey: 4 + row });
      won += simulate({ teamA, teamB: stand(ids.slice(3, 8)), seed: Math.floor(rng.float() * 2 ** 32), record: false }).winner === 0;
    }
    return won / fights;
  },
};

function tools(seed) {
  const rng = createRng(seed);
  const shuffled = (list) => list.map((item) => [rng.float(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  const stand = (ids, fixed = {}) => {
    const taken = Object.values(fixed);
    const free = [[7, 8, 9], [4, 5, 6], [1, 2, 3]].map((column) => shuffled(column).filter((cell) => !taken.includes(cell)));
    return ids.map((id) => {
      const columns = unitDef(id).reach === 'melee' ? free : [...free].reverse();
      return { id, level: 1, cell: fixed[id] ?? columns.find((c) => c.length).pop() };
    });
  };
  return { rng, shuffled, stand };
}

/* ── REPORT ──────────────────────────────────────────────────────── */

/** Leaves a core free, so the machine stays usable while it runs. */
const THREADS = Math.max(1, os.cpus().length - 1);
const inWorkers = (job, fights, seed, stats) => Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((resolve, reject) => {
  const worker = new Worker(new URL(import.meta.url), { workerData: { suite: 'power', job, fights: Math.ceil(fights / THREADS), seed: seed + i * 7919, stats } });
  worker.on('message', resolve);
  worker.on('error', reject);
})));

const measure = async (stats, fights, seed) => {
  const parts = await inWorkers('mixed', fights, seed, stats);
  const now = Object.fromEntries(ALL.map((id) => {
    const sum = Object.fromEntries(COUNTS.map((k) => [k, parts.reduce((n, p) => n + p.totals[id][k], 0)]));
    return [id, { wins: sum.won / sum.fought, ...Object.fromEntries(['dealt', 'soaked', 'helped', 'turns'].map((k) => [k, sum[k] / sum.fought])) }];
  }));
  const add = (key) => parts[0].pairs[key].map((_, at) => parts.reduce((n, p) => n + p.pairs[key][at], 0));
  const [allied, alliedWon, faced, facedWon] = ['allied', 'alliedWon', 'faced', 'facedWon'].map(add);
  /**
   * How much better a pet does next to, or against, each other pet than both their own
   * strengths explain. That leaves only what is special about the two of them.
   */
  const beyond = (id, won, count, expected) => {
    const extra = ALL.filter((other) => other !== id).map((other) => {
      const at = indexOf[id] * SIZE + indexOf[other];
      return { other, by: won[at] / count[at] - expected(now[id].wins, now[other].wins) };
    });
    const usual = extra.reduce((n, e) => n + e.by, 0) / extra.length;
    return extra.map((e) => ({ ...e, by: e.by - usual })).sort((a, b) => b.by - a.by);
  };
  for (const id of ALL) {
    const allies = beyond(id, alliedWon, allied, (a, b) => a + b - 0.5);
    const foes = beyond(id, facedWon, faced, (a, b) => 0.5 + a - b);
    Object.assign(now[id], { partner: allies[0], beats: foes[0], fears: foes.at(-1) });
  }
  return now;
};

/** A partner or matchup is only worth telling when it is this far beyond chance. */
const NOTABLE = 0.02;
const SAVED_FIGHTS = 250_000;

/** The numbers behind the tier list, strongest first. */
const save = (now, pair) => {
  const rows = [...ALL].sort((a, b) => now[b].wins - now[a].wins)
    .map((id) => {
      const { wins, dealt, soaked, helped, turns } = now[id];
      const cells = Object.entries({ power: powerOf(wins).toFixed(1), wins: (wins * 100).toFixed(1), dealt: dealt.toFixed(0), soaked: soaked.toFixed(0), helped: helped.toFixed(0), turns: turns.toFixed(1) });
      for (const key of ['partner', 'beats', 'fears']) if (Math.abs(now[id][key].by) >= NOTABLE) cells.push([key, `['${now[id][key].other}', ${(now[id][key].by * 100).toFixed(1)}]`]);
      return `    ${`${id}:`.padEnd(20)}{ ${cells.map(([key, value]) => `${key}: ${value}`).join(', ')} },`;
    });
  writeFileSync(new URL('../data/measured.js', import.meta.url), `/**
 * @file data/measured.js
 * @description How strong every pet turned out to be, for the tier list. Written by
 * tests/power.mjs --save, so do not edit it by hand. The targets are in stats.js.
 *
 *   power    out of 10, when every pet is level 1.   wins   % of fights won by teams with it
 *   dealt, soaked, helped   damage dealt, damage taken or blocked, healing plus shields, per fight
 *   turns    how long it lasts
 *   partner, beats, fears   the pet it does best next to, best against and worst against, with
 *            how many % more or less it wins than the strength of both explains. Left out when
 *            that is too small to matter
 *   pair     Lovey and Dovey's power while they stand side by side
 */

export const MEASURED = {
  fingerprint: '${fingerprint()}',
  fights: ${SAVED_FIGHTS},
  pair: ${pair.toFixed(1)},
  pets: {
${rows.join('\n')}
  },
};
`);
  console.log('  Saved to data/measured.js\n');
};

async function report() {
  const saving = process.argv.includes('--save');
  const rounds = process.argv.includes('--tune') ? Number(process.argv[process.argv.indexOf('--tune') + 1]) || 5 : 0;
  const stats = Object.fromEntries(ALL.map((id) => [id, { ...PET_STATS[id].stats }]));

  for (let round = 0; round < rounds; round += 1) {
    const now = await measure(stats, 26_000, 100 + round);
    for (const id of ALL) {
      const off = PET_STATS[id].power - powerOf(now[id].wins);
      // About 1% on all four is worth 1% more wins. Careful steps, so neighbours can settle too.
      const step = Math.max(-0.09, Math.min(0.09, off * POINT * 0.75));
      for (const [key, share] of Object.entries(NUDGE[unitDef(id).role] ?? EVEN)) stats[id][key] *= 1 + step * share;
    }
  }
  for (const id of ALL) for (const key of Object.keys(EVEN)) stats[id][key] = Math.round(stats[id][key]);

  const [now, pairs] = [await measure(stats, saving ? SAVED_FIGHTS : 60_000, 9000), await inWorkers('pair', saving ? 24_000 : 9000, 500, stats)];
  console.log(`\nPOWER  average ${AVERAGE.toFixed(1)}, one point is ${POINT * 100}% more wins`);
  console.log(`  ${''.padEnd(20)}target  power   wins    dealt  soaked  helped  turns`);
  for (const id of ALL) {
    const { wins, dealt, soaked, helped, turns } = now[id];
    const off = powerOf(wins) - PET_STATS[id].power;
    const cells = [dealt, soaked, helped].map((n) => n.toFixed(0).padStart(6)).join('  ');
    console.log(`  ${unitDef(id).name.padEnd(20)}${String(PET_STATS[id].power).padStart(5)}  ${powerOf(wins).toFixed(1).padStart(5)}  ${(wins * 100).toFixed(1).padStart(5)}%  ${cells}  ${turns.toFixed(1).padStart(5)}${Math.abs(off) >= 0.5 ? `   ${off > 0 ? 'too strong' : 'too weak'}` : ''}`);
  }
  const pair = pairs.reduce((n, x) => n + x, 0) / pairs.length;
  const pairPower = AVERAGE + (pair - 0.5) / POINT / 2;
  console.log(`\n  Lovey and Dovey side by side: their team wins ${(pair * 100).toFixed(1)}%, so each is worth ${pairPower.toFixed(1)}\n`);
  if (saving) save(now, pairPower);
  if (rounds) {
    console.log('  New rows for data/stats.js:');
    for (const id of ALL) console.log(`  ${`${id}:`.padEnd(20)}pet(${[PET_STATS[id].power, ...['hp', 'atk', 'physDef', 'affDef', 'spc'].map((k) => stats[id][k])].join(', ')}),`);
  }
}

if (isMainThread) await report();
else if (workerData.suite === 'power') parentPort.postMessage(JOBS[workerData.job](workerData));
