/**
 * @file tools/power.mjs
 * @description How strong the creatures of the swamp are next to the tiers of the friend's guide, on the scale of the pets: each of them with four random pets against five random pets, everyone at
 * level 1 and standing where they do best, as the Squad Battler measures its own (src/SquadBattler/tests/mixed.mjs). About a minute for everyone with 900 fights each, which is good to 0.4.
 *
 *   node src/Redux/tools/power.mjs [fights each, 900] [name ...]     only those, when you are fitting a few
 *   ... --pets        by the rules of the Squad Battler, where Poison and Burn are no share of full health. Everybody should come out about the same
 *   ... --level 3     them at that level among pets of level 1: what a level is worth, which should be about 1.2 a level (`growth` in data/creatures.js)
 *
 * Two of them are for others, so they are measured in company as well: a Contagion Strain with two in its team who have a Viralphage in them, and a Lesser Entropy Elemental with its large one. The mark is then how
 * they do next to a healer of tier C- in the very same place. The five large ones are measured as pets. How they are where you meet them (GIANTS in data/teams.js) is for tools/runs.mjs.
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { FIGHTERS } from '../data/creatures.js';
import { PLANNED } from '../data/rated.js';
import { seated } from '../rules/battle.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { SEATS } from '../../SquadBattler/tests/seats.js';
import { FIELD, POINT, THREADS, mixer, runJobs } from '../../SquadBattler/tests/mixed.mjs';
import { OWN_SEATS } from './seats.js';

/** What the tiers stand for on the scale of the tier list: as for the pets (docs/squad-battler-prototype/DECISIONS.md), and D-, A+, S and S+ the same way on from there. */
const WORTH = { 'D-': 2.4, 'D+': 3.6, 'C-': 4.2, C: 4.5, 'B-': 5.3, B: 5.8, A: 7.9, 'A+': 8.6, S: 9.4, 'S+': 10 };
const AVERAGE = FIELD.reduce((n, id) => n + PET_STATS[id].power, 0) / FIELD.length;
const HEALER = 'stellar_peacock';
/** Who is with them, on both sides: some have a Viralphage in them, or the last one is somebody else. */
const COMPANY = { phage_contagion: { hosts: ['phage_germ', 'phage_scourge'] }, lesser_entropy: { with: 'entropy_elemental' } };
const LIKE = { hydra: 'entropy_elemental', vile_wurm: 'entropy_elemental' };

const play = ({ id, fights, from, level, swamp, company, as = id }) => {
  const seats = { pets: { ...SEATS.pets, ...OWN_SEATS.pets }, pairs: { ...SEATS.pairs, ...OWN_SEATS.pairs } };
  if (LIKE[id]) seats.pets[id] ??= seats.pets[LIKE[id]];
  const { seed, drawTeams, stand } = mixer(from);
  let [won, rounds] = [0, 0];
  for (let i = 0; i < fights; i += 1) {
    const [own, enemy] = drawTeams(FIELD, [id]).map((ids) => seated(stand(ids, seats)));
    if (company) for (const team of [own, enemy]) {
      const others = team.filter((one) => one.id !== id);
      company.hosts?.forEach((phage, k) => { others[k].phage = phage; });
      if (company.with) others.at(-1).id = company.with;
    }
    Object.assign(own.find((one) => one.id === id), { id: as, level });
    const fight = simulate({ teamA: own, teamB: enemy, seed: seed(), record: false, treats: false, swamp });
    won += Number(fight.winner === 0);
    rounds += fight.rounds;
  }
  return { won, rounds, fights };
};

if (isMainThread) {
  const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
  const rest = process.argv.slice(2).filter((arg, i, all) => !arg.startsWith('--') && all[i - 1] !== '--level');
  const fights = Number(rest[0]) || 900;
  const names = rest.filter((arg) => FIGHTERS.includes(arg));
  const [level, swamp] = [Number(option('--level')) || 1, !process.argv.includes('--pets')];
  const alone = FIGHTERS.filter((id) => !names.length || names.includes(id)).map((id) => ({ id }));
  const WHO = [...alone, ...alone.filter(({ id }) => COMPANY[id]).flatMap(({ id }) => [{ id, company: COMPANY[id] }, { id, company: COMPANY[id], as: HEALER }])];
  const parts = await runJobs(import.meta.url, 'swamp', WHO.flatMap((one) => Array.from({ length: THREADS }, (_, n) => ({ ...one, level, swamp, fights: Math.ceil(fights / THREADS), from: 501 + FIGHTERS.indexOf(one.id) * 1009 + n * 7919 }))));
  const powers = WHO.map((_, i) => {
    const sum = parts.slice(i * THREADS, (i + 1) * THREADS).reduce((a, b) => ({ won: a.won + b.won, rounds: a.rounds + b.rounds, fights: a.fights + b.fights }));
    return { ...sum, power: AVERAGE + (sum.won / sum.fights - 0.5) / POINT };
  });
  WHO.forEach(({ id, company, as }, i) => {
    if (as) return;
    const { won, rounds, fights: of } = powers[i];
    // In company it is a tier C-, and as much better or worse as its team does with it than with that healer.
    const power = company ? WORTH['C-'] + powers[i].power - powers[i + 1].power : powers[i].power;
    const tier = PLANNED[id];
    const off = tier && !(COMPANY[id] && !company) ? power - WORTH[tier] : 0;
    console.log(`${id}${company ? ', in company' : ''}`.padEnd(30), `${((won / of) * 100).toFixed(1)}%`.padStart(7), power.toFixed(1).padStart(6), `wants ${tier ? `${WORTH[tier]} (${tier})` : '- (none)'}`.padEnd(18), `${(rounds / of).toFixed(1)} rounds`, Math.abs(off) >= 0.7 && level === 1 ? (off > 0 ? '  too strong' : '  too weak') : '');
  });
} else if (workerData === 'swamp') parentPort.on('message', ({ i, ...job }) => parentPort.postMessage({ i, result: play(job) }));
