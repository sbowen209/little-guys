/**
 * @file tools/power.mjs
 * @description How strong the creatures of the swamp are next to the tiers of the friend's guide: each of them with four random pets against five
 * random pets, everyone at level 1, as the Squad Battler measures its pets (src/SquadBattler/tests/mixed.mjs). About a quarter of a minute.
 *
 *   node src/Redux/tools/power.mjs [fights each, 1200] [name ...]     only those, when you are fitting a few
 *
 * A Viralphage and a Lesser Entropy Elemental are measured without what they are for, so they stay under their tier. The Mimic fights alone: see tools/runs.mjs.
 */

import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { FIGHTERS } from '../data/creatures.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { SEATS } from '../../SquadBattler/tests/seats.js';
import { FIELD, POINT, THREADS, mixer, runJobs } from '../../SquadBattler/tests/mixed.mjs';

/** What the tiers stand for on the scale of the tier list. A Bramble has none: "dont place". */
const TIERS = { bog_bug: ['D+', 3.6], corpse_flower: ['C-', 4.2], bramble_elemental: ['C-', 4.2], mire_man: ['C', 4.5], viralmander: ['C', 4.5], swamp_dragon: ['B-', 5.3], bog_bat: ['C-', 4.2], poacher_bruiser: ['C-', 4.2], beast_tamer: ['C-', 4.2], sharpshooter: ['C-', 4.2], bog_bully: ['B-', 5.3], entropy_elemental: ['S', 9.4], mimic: ['A+', 8.7], ...Object.fromEntries(['phage_germ', 'phage_scourge', 'phage_pandemic', 'phage_apocalypse', 'lesser_entropy'].map((id) => [id, ['D-', 2.4]])) };
/** Where they stand is borrowed from a pet that fights like them. */
const LIKE = { bog_bug: 'mosstiff', corpse_flower: 'mosstiff', bramble_elemental: 'wild_cat', mire_man: 'punchadillo', viralmander: 'scruffy', swamp_dragon: 'punchadillo', bramble: 'quillbacabra', bog_bat: 'mosstiff', poacher_bruiser: 'wild_cat', beast_tamer: 'quillbacabra', sharpshooter: 'mosstiff', bog_bully: 'punchadillo', entropy_elemental: 'punchadillo', mimic: 'punchadillo', lesser_entropy: 'mosstiff', phage_germ: 'mosstiff', phage_scourge: 'mosstiff', phage_pandemic: 'mosstiff', phage_apocalypse: 'mosstiff' };
const AVERAGE = FIELD.reduce((n, id) => n + PET_STATS[id].power, 0) / FIELD.length;

const play = ({ id, fights, from }) => {
  const seats = { ...SEATS, pets: { ...SEATS.pets, [id]: SEATS.pets[LIKE[id]] } };
  const { seed, drawTeams, stand } = mixer(from);
  let [won, rounds] = [0, 0];
  for (let i = 0; i < fights; i += 1) {
    const [own, enemy] = drawTeams(FIELD, [id]);
    const fight = simulate({ teamA: stand(own, seats), teamB: stand(enemy, seats), seed: seed(), record: false, treats: false, swamp: true });
    won += Number(fight.winner === 0);
    rounds += fight.rounds;
  }
  return { won, rounds, fights };
};

if (isMainThread) {
  const fights = Number(process.argv[2]) || 1200;
  const names = process.argv.slice(3);
  const WHO = names.length ? FIGHTERS.filter((id) => names.includes(id)) : FIGHTERS;
  const parts = await runJobs(import.meta.url, 'swamp', WHO.flatMap((id, i) => Array.from({ length: THREADS }, (_, n) => ({ id, fights: Math.ceil(fights / THREADS), from: 501 + i * 1009 + n * 7919 }))));
  WHO.forEach((id, i) => {
    const sum = parts.slice(i * THREADS, (i + 1) * THREADS).reduce((a, b) => ({ won: a.won + b.won, rounds: a.rounds + b.rounds, fights: a.fights + b.fights }));
    const [tier, wants] = TIERS[id] ?? ['none', null];
    const power = AVERAGE + (sum.won / sum.fights - 0.5) / POINT;
    console.log(id.padEnd(20), `${((sum.won / sum.fights) * 100).toFixed(1)}%`.padStart(7), power.toFixed(1).padStart(6), `wants ${wants ?? '-'} (${tier})`, `${(sum.rounds / sum.fights).toFixed(1)} rounds`);
  });
} else if (workerData === 'swamp') parentPort.on('message', ({ i, ...job }) => parentPort.postMessage({ i, result: play(job) }));
