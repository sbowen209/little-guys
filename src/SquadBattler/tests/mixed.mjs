/**
 * @file tests/mixed.mjs
 * @description What the measuring tools share: teams the way people build them, melee in front
 * and ranged behind, and a way to split the work over every core but one.
 */

import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { createRng } from '../../Pets/engine/rng.js';
import { unitDef } from '../rules/simulate.js';
import { PET_IDS } from '../data/pets.js';
import { VARIANT_IDS, WILD_IDS } from '../data/enemies.js';

/** Everyone in play. Shelved pets are not measured, and nobody is measured with them. */
export const ALL = [...PET_IDS, ...WILD_IDS, ...VARIANT_IDS];
/** One point of power, in share of fights won. */
export const POINT = 0.04;

export const mixer = (seed) => {
  const rng = createRng(seed);
  const shuffled = (list) => list.map((item) => [rng.float(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  /** Seats pets at level 1. `fixed` says where some of them have to stand. */
  const stand = (ids, fixed = {}) => {
    const taken = Object.values(fixed);
    const free = [[7, 8, 9], [4, 5, 6], [1, 2, 3]].map((column) => shuffled(column).filter((cell) => !taken.includes(cell)));
    return ids.map((id) => {
      const columns = unitDef(id).reach === 'melee' ? free : [...free].reverse();
      return { id, level: 1, cell: fixed[id] ?? columns.find((c) => c.length).pop() };
    });
  };
  return { rng, seed: () => Math.floor(rng.float() * 2 ** 32), shuffled, stand };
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
