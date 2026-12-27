/**
 * @file tests/layouts.mjs
 * @description The best way for a lord's team to stand that also looks good: the same on both sides of the middle row, with
 * the pets that belong together facing each other across it.
 *
 *   node src/SquadBattler/tests/layouts.mjs           every team, a few seconds each
 *   node src/SquadBattler/tests/layouts.mjs hollow    one lord's
 *
 * A team stands in pairs, one above and one below the middle row, and the rest are in the middle row. Pets that face each other
 * now still do in every layout that is tried, and only those are played that adviceFor (rules/builder.js) has the least to say about.
 * Each meets the same random teams that somebody would pick (mixed.mjs), everyone at level 1, and the best ones play again for longer.
 * It prints the best five, and how the team does as it stands now.
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { adviceFor } from '../rules/builder.js';
import { rowOf } from '../rules/grid.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { teamSlots } from '../data/enemies.js';
import { LORDS } from '../data/lords.js';
import { FIELD, THREADS, mixer, runJobs } from './mixed.mjs';

const PAIRS = [[1, 3], [4, 6], [7, 9]];
const MIDDLE = [2, 5, 8];
/** Fights for every layout, and then for the best of them. */
const [FIRST, THEN, FINALISTS] = [112, 700, 6];

if (!isMainThread && workerData === 'layouts') {
  parentPort.on('message', ({ i, layouts, ace, fights, from }) => {
    const { seed, drawTeams, stand } = mixer(from);
    /** Everybody meets the same opponents. */
    const foes = Array.from({ length: fights }, () => { const [ids] = drawTeams(FIELD); return { team: stand(ids), seed: seed() }; });
    parentPort.postMessage({ i, result: layouts.map((cells) => { const teamB = teamSlots({ cells, ace, level: 1 }); return foes.reduce((n, { team, seed: roll }) => n + (simulate({ teamA: team, teamB, seed: roll, record: false }).winner === 1), 0); }) });
  });
}

const permutations = (list) => (list.length < 2 ? [list] : list.flatMap((item, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [item, ...rest])));
const keyOf = (cells) => JSON.stringify(cells);
const mirrored = (cells) => Object.fromEntries(Object.entries(cells).map(([cell, id]) => [Number(cell) + 2 - 2 * rowOf(Number(cell)), id]));

/** Every layout in which `pairs` face each other. Whoever else there is stands in the middle row, or two of them make a pair too. */
export const symmetric = (ids, pairs) => {
  const found = new Map();
  for (const order of permutations(ids)) {
    for (const [count, spots] of [[1, PAIRS.map((pair) => [...pair, ...MIDDLE])], [2, PAIRS.flatMap((a, i) => PAIRS.slice(i + 1).flatMap((b) => MIDDLE.map((cell) => [...a, ...b, cell])))]]) {
      const facing = Array.from({ length: count }, (_, i) => [order[2 * i], order[2 * i + 1]].sort().join());
      if (!pairs.every((pair) => facing.includes([...pair].sort().join()))) continue;
      for (const spot of spots) {
        const cells = Object.fromEntries(spot.map((cell, i) => [cell, order[i]]));
        if (!found.has(keyOf(cells)) && !found.has(keyOf(mirrored(cells)))) found.set(keyOf(cells), cells);
      }
    }
  }
  return [...found.values()];
};

const score = async (layouts, ace, fights, from) => {
  const parts = await runJobs(import.meta.url, 'layouts', Array.from({ length: THREADS }, (_, i) => ({ layouts, ace, fights: Math.ceil(fights / THREADS), from: from + i * 7919 })));
  const each = Math.ceil(fights / THREADS) * THREADS;
  return layouts.map((cells, at) => ({ cells, wins: parts.reduce((n, part) => n + part[at], 0) / each })).sort((a, b) => b.wins - a.wins);
};
/** As it stands on the screen, seen from the enemy: the frontline on the left. */
const draw = (cells) => [[7, 4, 1], [8, 5, 2], [9, 6, 3]].map((row) => row.map((cell) => (cells[cell] ? unitDef(cells[cell]).name : '·').padEnd(18)).join(' ')).join('\n      ');

export const bestLayouts = async (ids, pairs, ace) => {
  // Only those with the least to complain about: Tanks where they cover somebody, and nobody frail left in the open.
  const all = symmetric(ids, pairs).map((cells) => ({ cells, faults: adviceFor({ cells }).length }));
  const least = Math.min(...all.map(({ faults }) => faults));
  const first = await score(all.filter(({ faults }) => faults === least).map(({ cells }) => cells), ace, FIRST, 11);
  return score(first.slice(0, FINALISTS).map(({ cells }) => cells), ace, THEN, 5000);
};
export const show = (list) => { for (const { cells, wins } of list) console.log(`  ${(wins * 100).toFixed(1)}%  ${adviceFor({ cells }).join(' ') || 'nothing to say'}  ${keyOf(cells)}\n      ${draw(cells)}`); };

if (isMainThread && process.argv[1].endsWith('layouts.mjs')) {
  for (const lord of LORDS.filter(({ id }) => !process.argv[2] || id === process.argv[2])) {
    for (const { name, cells, ace } of lord.teams) {
      const pairs = PAIRS.map((pair) => pair.map((cell) => cells[cell])).filter(([a, b]) => a && b);
      const [now] = await score([cells], ace, THEN, 5000);
      console.log(`\n${lord.name}, ${name}: ${(now.wins * 100).toFixed(1)}% as it stands`);
      show((await bestLayouts(Object.values(cells), pairs, ace)).slice(0, 5));
    }
  }
}
