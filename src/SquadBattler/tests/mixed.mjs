/**
 * @file tests/mixed.mjs
 * @description What the measuring tools share: who is measured with whom, teams seated the way
 * somebody who knows the pets would (seating.mjs), and a way to split the work over every core but one.
 */

import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { createRng } from '../../Pets/engine/rng.js';
import { unitDef } from '../rules/simulate.js';
import { PET_IDS } from '../data/pets.js';
import { VARIANT_IDS, WILD_IDS } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { SEATS } from './seats.js';
import { bestCells } from './seating.mjs';

/** Everyone in play. Shelved pets are not measured, and nobody is measured with them. */
export const ALL = [...PET_IDS, ...WILD_IDS, ...VARIANT_IDS];
/** Whoever mixes up both squads at the start. How anybody stands means nothing in a fight with it. */
const shuffles = (id) => unitDef(id).passives.some((key) => PASSIVES[key].shuffles);
/**
 * GUESTS are measured one at a time, among the pets of the FIELD, and nobody else's result counts then: Sprinkles, because she
 * undoes every placement, and the variants, which are on a list of their own and which few teams have.
 */
export const GUESTS = ALL.filter((id) => VARIANT_IDS.includes(id) || shuffles(id));
export const FIELD = ALL.filter((id) => !GUESTS.includes(id));

/** At most this many of a role in a team. */
const MOST = [[['HEALER'], 1], [['SUPPORT'], 2], [['TANK', 'AFF_TANK'], 2]];
const [ATTACKERS, FIGHTERS] = [['ATTACKER', 'AFF_ATTACKER'], ['ATTACKER', 'AFF_ATTACKER', 'STUNNER']];
/**
 * Would somebody pick these five? One Healer, two Supports and two Tanks at most, and two pets that fight, at least one of them an Attacker.
 * That is 9 in 10 random teams. The others, such as four Healers, only made Tanks and Healers look weaker than they are.
 */
export const sensible = (ids) => {
  const count = (roles) => ids.filter((id) => roles.includes(unitDef(id).role)).length;
  return MOST.every(([roles, most]) => count(roles) <= most) && count(ATTACKERS) >= 1 && count(FIGHTERS) >= 2;
};
/** One point of power, in share of fights won. */
export const POINT = 0.04;

export const mixer = (seed) => {
  const rng = createRng(seed);
  const shuffled = (list) => list.map((item) => [rng.float(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  /** Two sensible teams of five from a pool, all different. `first` are in the first team for sure. */
  const drawTeams = (pool, first = []) => {
    const others = pool.filter((id) => !first.includes(id));
    for (;;) {
      const ids = [...first, ...shuffled(others).slice(0, 10 - first.length)];
      const teams = [ids.slice(0, 5), ids.slice(5)];
      if (teams.every(sensible)) return teams;
    }
  };
  /** Seats five pets at level 1 where they do best together, without a look at the other squad. */
  const stand = (ids, seats = SEATS) => {
    const cells = bestCells(ids, seats, { coin: rng.coin() });
    return ids.map((id, i) => ({ id, level: 1, cell: cells[i] }));
  };
  return { rng, seed: () => Math.floor(rng.float() * 2 ** 32), shuffled, drawTeams, stand };
};

/** Leaves a core free, so the machine stays usable while it runs. */
export const THREADS = Math.max(1, os.cpus().length - 1);

/** Runs a queue of jobs in workers of the file at `url`, and returns their results in order. */
export async function runJobs(url, suite, jobs) {
  const queue = jobs.map((job, i) => ({ ...job, i }));
  const done = [];
  await Promise.all(Array.from({ length: Math.min(queue.length, THREADS) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(url), { workerData: suite });
    const next = () => { const job = queue.shift(); if (job) worker.postMessage(job); else worker.terminate().then(resolve); };
    worker.on('message', ({ i, result }) => { done[i] = result; next(); });
    worker.on('error', reject);
    next();
  })));
  return done;
}
