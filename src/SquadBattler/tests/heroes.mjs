/**
 * @file tests/heroes.mjs
 * @description How strong the Little Guys are (data/heroes.js): a team with one of them and four random pets against five
 * random pets, everyone at level 1, in teams and places like those of the tier list (mixed.mjs). About a quarter of a minute.
 *
 *   node src/SquadBattler/tests/heroes.mjs               each of them, against each other, and both in one team
 *   node src/SquadBattler/tests/heroes.mjs --fights 9000 more fights for each line (3000)
 *
 *   wins    the owner wants them much stronger than any pet. About 90% since the owner had both made stronger (2026-12-29), where Squash has 66%
 *   power   the same on the scale of the tier list
 *
 * Where they stand is borrowed from a pet that fights like them, and not learned.
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { simulate, unitDef } from '../rules/simulate.js';
import { HERO_IDS } from '../data/heroes.js';
import { PET_STATS } from '../data/stats.js';
import { SEATS } from './seats.js';
import { FIELD, POINT, THREADS, mixer, runJobs } from './mixed.mjs';

/** Marinska has to stand in the backline to be in the air. */
const STANDS_LIKE = { shiva: 'fruit_punch', garou: 'punchadillo_creed', renekton: 'ironback_badger', marinska: 'birthday_phoenix', remielle: 'fruit_punch' };
const AVERAGE = FIELD.reduce((n, id) => n + PET_STATS[id].power, 0) / FIELD.length;
const COUNTS = ['fights', 'won', 'rounds', 'dealt', 'soaked', 'turns', 'fell'];

/** `mates` are in the first team for sure, and `foe` in the other one. Only the first of them is measured. */
const play = ({ mates: [hero, ...others], foe, fights, from }) => {
  const seats = { ...SEATS, pets: { ...SEATS.pets, ...Object.fromEntries(HERO_IDS.map((id) => [id, SEATS.pets[STANDS_LIKE[id]]])) } };
  const { seed, drawTeams, stand } = mixer(from);
  const sum = Object.fromEntries(COUNTS.map((key) => [key, 0]));
  for (let i = 0; i < fights; i += 1) {
    const [own, enemy] = drawTeams(FIELD, [hero, ...others]);
    const fight = simulate({ teamA: stand(own, seats), teamB: stand(foe ? [foe, ...enemy.slice(1)] : enemy, seats), seed: seed(), record: false, treats: false });
    const it = fight.stats.find((s) => s.side === 0 && s.id === hero);
    const more = { fights: 1, won: fight.winner === 0, rounds: fight.rounds, dealt: it.damage, soaked: it.taken + it.blocked, turns: it.alive ? fight.rounds : it.fellIn, fell: !it.alive };
    for (const key of COUNTS) sum[key] += Number(more[key]);
  }
  return sum;
};

if (isMainThread) {
  const at = process.argv.indexOf('--fights');
  const fights = at > 0 ? Number(process.argv[at + 1]) : 3000;
  const lines = [
    ...HERO_IDS.map((id) => ({ label: unitDef(id).name, mates: [id] })),
    ...HERO_IDS.flatMap((id, i) => HERO_IDS.slice(i + 1).map((foe) => ({ label: `${unitDef(id).name} against ${unitDef(foe).name}`, mates: [id], foe }))),
    { label: 'All in one team', mates: HERO_IDS },
  ];
  const parts = await runJobs(import.meta.url, 'heroes', lines.flatMap((line, i) => Array.from({ length: THREADS }, (_, n) => ({ ...line, fights: Math.ceil(fights / THREADS), from: 7001 + i * 1009 + n * 7919 }))));
  console.log('                              wins   power  rounds  dealt  soaked  turns  knocked out');
  lines.forEach(({ label }, i) => {
    const mine = parts.slice(i * THREADS, (i + 1) * THREADS);
    const total = Object.fromEntries(COUNTS.map((key) => [key, mine.reduce((n, part) => n + part[key], 0)]));
    const each = (key) => total[key] / total.fights;
    console.log([label.padEnd(26), `${(each('won') * 100).toFixed(1)}%`.padStart(8), (AVERAGE + (each('won') - 0.5) / POINT).toFixed(1).padStart(8), each('rounds').toFixed(1).padStart(8), each('dealt').toFixed(0).padStart(7), each('soaked').toFixed(0).padStart(8), each('turns').toFixed(1).padStart(7), `${(each('fell') * 100).toFixed(0)}%`.padStart(13)].join(''));
  });
} else if (workerData === 'heroes') {
  parentPort.on('message', ({ i, ...job }) => parentPort.postMessage({ i, result: play(job) }));
}
