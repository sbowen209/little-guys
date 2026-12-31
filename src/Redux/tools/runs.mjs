/**
 * @file tools/runs.mjs
 * @description How hard it is, before anybody plays it. How each hero does, and two tables: how often a fresh army wins each kind of fight and what it costs, and how whole runs
 * end when a simple bot plays them. About half a minute.
 *
 *   node src/Redux/tools/runs.mjs [runs, 1500] [solo]     `solo` is only those who fight with nobody of their own size: the Mimic, the Entropy Elemental and whoever can be tamed
 */
import { isMainThread, parentPort, workerData, Worker } from 'node:worker_threads';
import os from 'node:os';
import { createRng } from '../../Pets/engine/rng.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { HEROES, READY } from '../data/heroes.js';
import { aceOn, foeOn, teamFor } from '../data/teams.js';
import { comeOut, dealArmies, draw, fullOf, healthOf, join, benchOf, muster, slotOf } from '../rules/army.js';
import { captainOf } from '../rules/run.js';
import { beginCycle, confirmArmies, sendOff } from '../rules/book.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { anyBook, play, rollFrom } from './bot.mjs';

/** Two armies as large as they can be, with everyone where the builder would put them. */
const armiesOf = (rng) => {
  const roll = rollFrom(rng);
  let armies = dealArmies([], roll);
  for (const id of draw(benchOf(armies), PET_IDS.length, roll)) for (const hero of READY.toSorted((a, b) => Object.keys(armies[a].cells).length - Object.keys(armies[b].cells).length)) { const done = join(armies, id, hero); if (done.armies) { armies = done.armies; break; } }
  return armies;
};
const add = (table, key, more) => { const row = table[key] ??= { n: 0 }; row.n += 1; for (const [k, v] of Object.entries(more)) row[k] = (row[k] ?? 0) + Number(v); };

/** Who fights alone, or as good as alone. */
const SOLO = {
  ...Object.fromEntries([1, 2, 3].map((level) => [`mimic ${level}`, [aceOn(level, 'mimic', 5)]])),
  ...Object.fromEntries([1, 2, 3].map((level) => [`tame_dragon ${level}`, [aceOn(level, 'tame_dragon', 8)]])),
  'entropy 3 medium': [aceOn(3, 'entropy_elemental', 8), foeOn(3, 'lesser_entropy', 5), foeOn(3, 'lesser_entropy', 4)],
  'entropy 3 hard': [aceOn(3, 'entropy_elemental', 8), foeOn(3, 'lesser_entropy', 5), foeOn(3, 'lesser_entropy', 4), foeOn(3, 'lesser_entropy', 6)],
};

function work({ from, runs, solo }) {
  const rng = createRng(from);
  const roll = rollFrom(rng);
  const table = {};
  for (let i = 0; i < runs; i += 1) {
    const armies = armiesOf(rng);
    for (const hero of READY) {
      const army = muster(armies[hero].cells, hero, HEROES[hero].level, armies[hero].ace);
      for (const [name, foes] of Object.entries(solo ? SOLO : {})) { const fight = simulate({ teamA: army.map((one) => slotOf(one)), teamB: foes, seed: roll(2 ** 31), record: false, swamp: true }); add(table, `solo ${name}`, { won: fight.winner === 0, pets: comeOut(army, fight.after).filter((one) => !one.alive).length, rounds: fight.rounds }); }
      if (solo) continue;
      const level = 1 + (i % 3);
      for (const grade of ['easy', 'medium', 'hard']) {
        const { name, foes } = teamFor(level, grade, roll);
        const kind = ['Poachers', 'Entropy Elemental'].includes(name) ? name.split(' ')[0].toLowerCase() : 'swamp';
        const fight = simulate({ teamA: army.map((one) => slotOf(one)), teamB: foes, seed: roll(2 ** 31), record: false, swamp: true });
        const after = comeOut(army, fight.after);
        const sum = (of) => after.reduce((n, one) => n + of(one), 0);
        add(table, `hero ${hero} ${grade} ${level}`, { won: fight.winner === 0, hero: healthOf(after.find((one) => one.captain)) / fullOf({ ...after.find((one) => one.captain), falls: 0, raised: [] }), rounds: fight.rounds });
        add(table, `team ${level} ${grade} ${kind}`, { won: fight.winner === 0, rounds: fight.rounds });
        add(table, `fight ${level} ${grade}`, { won: fight.winner === 0, health: sum(healthOf) / sum((one) => fullOf({ ...one, falls: 0, raised: [] })), pets: after.filter((one) => !one.alive).length, rounds: fight.rounds });
      }
    }
    if (solo) continue;
    let { book, run } = sendOff({ ...confirmArmies({ ...beginCycle(anyBook(roll), roll), armies }) }, roll);
    const met = { fights: 0 };
    run = play(run, rng, { onAct: ({ what }) => { if (what === 'fight') met.fights += 1; } });
    add(table, `run ${book && run.hero}`, { clear: Boolean(run.isClear), early: run.end === 'home' && !run.isClear, lost: run.end === 'lost', zone: run.zone, fights: met.fights, pets: run.army.filter((one) => !one.alive && !one.captain).length, hero: healthOf(captainOf(run)) / fullOf(captainOf(run)) });
    if (run.end === 'lost') add(table, `fell in zone ${run.zone}`, { byFight: run.here.kind === 'combat' });
  }
  return table;
}

if (isMainThread) {
  const all = Number(process.argv[2]) || 1500;
  const threads = Math.max(1, os.cpus().length - 1);
  const parts = await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((resolve, reject) => { const worker = new Worker(new URL(import.meta.url), { workerData: { from: 77 + i * 7919, runs: Math.ceil(all / threads), solo: process.argv.includes('solo') } }); worker.on('message', resolve); worker.on('error', reject); })));
  const table = {};
  for (const part of parts) for (const [key, row] of Object.entries(part)) for (const [k, v] of Object.entries(row)) (table[key] ??= {})[k] = (table[key][k] ?? 0) + v;
  for (const key of Object.keys(table).sort()) { const { n, ...rest } = table[key]; console.log(key.padEnd(24), String(n).padStart(5), Object.entries(rest).map(([k, v]) => `${k} ${(v / n).toFixed(2)}`).join('  ')); }
} else if (workerData) parentPort.postMessage(work(workerData));
