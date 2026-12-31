/**
 * @file tools/tiers.mjs
 * @description Rates everyone who waits in the swamp, those that can be tamed and the five heroes as if they were pets on the Squad Battler's tier list, for
 * the home screen (ui/Tiers.jsx). It is how that list rates its own guests, the variants and Sprinkles (src/SquadBattler/tests/power.mjs): one of them at a time
 * with four random pets against five random pets, teams that somebody would pick, everyone at level 1 and standing where they do best, by the Squad Battler's
 * rules. Nobody else's result counts then, so no pet is changed by it, nor what the Squad Battler says about them.
 *
 *   node src/Redux/tools/tiers.mjs [name ...]      a quick look, 1000 fights for each: give or take 0.8. A minute and a half for everyone
 *   node src/Redux/tools/tiers.mjs --save          measure them well and save it in data/tiers.js, about a quarter of an hour. Everyone gets fights until the
 *                                                  mark is good to about 0.2, and whoever is close to the next tier gets twice as many
 *   node src/Redux/tools/tiers.mjs --seats [name ...]   learn first where they do best, as tests/learn.mjs does for a single pet, and save it in tools/seats.js.
 *                                                  Do that after adding somebody or changing what one does. About eight minutes for everyone
 *   --swamp   by the rules of the swamp instead, where poison and the like go by full health. Only to compare: it is not saved
 */
import { writeFileSync } from 'node:fs';
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PLACEMENTS } from '../data/placements.js';
import { RATED, WILD_ONE } from '../data/rated.js';
import { TIERS } from '../data/tierlines.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { CELLS } from '../../SquadBattler/rules/grid.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { VARIANT_IDS } from '../../SquadBattler/data/enemies.js';
import { MEASURED } from '../../SquadBattler/data/measured.js';
import { ALL, FIELD, POINT, THREADS, mixer, runJobs } from '../../SquadBattler/tests/mixed.mjs';
import { bestCells, describe, featuresOf, learnFrom, pairKey } from '../../SquadBattler/tests/seating.mjs';
import { SEATS } from '../../SquadBattler/tests/seats.js';
import { seated } from '../rules/battle.js';
import { OWN_SEATS } from './seats.js';
import { ratedFingerprint } from './fingerprint.mjs';

/** The average of what the pets of the field are meant to be: whoever scores this wins half the fights. The same as in power.mjs. */
const AVERAGE = FIELD.reduce((n, id) => n + PET_STATS[id].power, 0) / FIELD.length;
const powerOf = (wins) => AVERAGE + (wins - 0.5) / POINT;
const COUNTS = ['fought', 'won', 'dealt', 'soaked', 'helped', 'turns', 'rounds'];
/** Whoever can be tamed stands where its wild one does, also when it is newer than what was learned. */
const seatsWith = (own) => ({ pets: { ...SEATS.pets, ...Object.fromEntries(Object.entries(WILD_ONE).filter(([, wild]) => own.pets[wild]).map(([id, wild]) => [id, own.pets[wild]])), ...own.pets }, pairs: { ...SEATS.pairs, ...own.pairs } });
/** Each of them does half its work for the other, so a team with both says little about one (power.mjs). */
const MATE = { lovey: 'dovey', dovey: 'lovey' };

const JOBS = {
  /** With a `guest` that one is always in the first team and only its results count. Without one it is the pets themselves, to compare with. */
  measure({ guest, fights, from, swamp }) {
    const { seed, drawTeams, stand } = mixer(from);
    const seats = seatsWith(OWN_SEATS);
    const totals = {};
    const pairs = {};
    const add = (of, key, won) => { const row = ((of[key] ??= [0, 0])); row[0] += 1; row[1] += Number(won); };
    for (let i = 0; i < fights; i += 1) {
      const [teamA, teamB] = drawTeams(FIELD, guest ? [guest] : []).map((ids) => seated(stand(ids, seats)));
      const fight = simulate({ teamA, teamB, seed: seed(), record: false, treats: false, swamp });
      const real = fight.stats.filter((s) => [teamA, teamB][s.side].some(({ id }) => id === s.id));
      for (const s of real) {
        if (guest ? s.id !== guest : real.some((other) => other.side === s.side && other.id === MATE[s.id])) continue;
        const t = (totals[s.id] ??= Object.fromEntries(COUNTS.map((key) => [key, 0])));
        const isWon = fight.winner === s.side;
        const more = { fought: 1, won: isWon, dealt: s.damage, soaked: s.taken + s.blocked, helped: s.healing + s.shielding, turns: s.alive ? fight.rounds : s.fellIn, rounds: fight.rounds };
        for (const key of COUNTS) t[key] += Number(more[key]);
        if (guest) for (const other of real) if (other !== s) add(pairs, `${other.side === s.side ? 'allied' : 'faced'} ${other.id}`, isWon);
      }
    }
    return { totals, pairs };
  },
  /** As `learn` in tests/learn.mjs for `only` one: half the teams stand anyhow, and the others about as well as is known. */
  learn({ guest, fights, from }) {
    const { rng, seed, shuffled, drawTeams } = mixer(from);
    const pool = [...ALL, guest];
    const index = featuresOf(pool);
    const n = index.size;
    const [square, sums] = [new Float64Array(n * n), new Float64Array(n)];
    const doubt = () => (rng.float() + rng.float() + rng.float() - 1.5) * 0.06;
    const seat = (ids) => {
      const cells = rng.float() < 0.5 ? shuffled(CELLS) : bestCells(ids, SEATS, { doubt, coin: rng.coin() });
      return ids.map((id, i) => ({ id, level: 1, cell: cells[i] }));
    };
    for (let k = 0; k < fights; k += 1) {
      const [teamA, teamB] = drawTeams(ALL, [guest]).map(seat);
      const won = simulate({ teamA, teamB, seed: seed(), record: false, treats: false }).winner === 0 ? 0.5 : -0.5;
      const row = [...describe(teamA, index), ...describe(teamB, index).map(([at, amount]) => [at, -amount])];
      for (const [i, x] of row) { sums[i] += x * won; for (const [j, y] of row) square[i * n + j] += x * y; }
    }
    return { square, sums };
  },
};

const split = (job, fights, from, more) => Array.from({ length: THREADS }, (_, i) => ({ job, fights: Math.ceil(fights / THREADS), from: from + i * 7919, ...more }));
const inWorkers = (jobs) => runJobs(import.meta.url, 'tiers', jobs);

/* ── WHERE THEY DO BEST ──────────────────────────────────────────── */

const LEARNS = 6000;
/** Those that can be tamed stand where their wild ones do. */
const tamedToo = (own) => {
  for (const [id, wild] of Object.entries(WILD_ONE)) {
    if (!own.pets[wild]) continue;
    own.pets[id] = own.pets[wild];
    for (const key of Object.keys(own.pairs)) if (key.split('+').includes(id)) delete own.pairs[key];
    for (const [key, by] of Object.entries(own.pairs)) { const two = key.split('+'); if (two.includes(wild)) own.pairs[pairKey(id, two.find((one) => one !== wild))] = by; }
  }
};
async function learnSeats(ids) {
  const own = { pets: { ...OWN_SEATS.pets }, pairs: { ...OWN_SEATS.pairs } };
  const line = (object) => Object.entries(object).map(([key, n]) => `${key}: ${n}`).join(', ');
  for (const guest of ids.filter((id) => !WILD_ONE[id])) {
    const pool = [...ALL, guest];
    const index = featuresOf(pool);
    const [square, sums] = [new Float64Array(index.size ** 2), new Float64Array(index.size)];
    for (const part of await inWorkers(split('learn', LEARNS, 100 + RATED.indexOf(guest) * 131, { guest }))) {
      part.square.forEach((x, i) => { square[i] += x; });
      part.sums.forEach((x, i) => { sums[i] += x; });
    }
    const learned = learnFrom(pool, index, square, sums);
    own.pets[guest] = learned.pets[guest];
    for (const key of Object.keys(own.pairs)) if (key.split('+').includes(guest)) delete own.pairs[key];
    for (const [key, by] of Object.entries(learned.pairs)) if (key.split('+').includes(guest)) own.pairs[key] = by;
    tamedToo(own);
    console.log(`  ${unitDef(guest).name.padEnd(26)}${line(own.pets[guest])}`);
    // After each, so that nothing is lost when it is stopped half way.
    writeFileSync(new URL('./seats.js', import.meta.url), `/**
 * @file tools/seats.js
 * @description Where everyone who is rated on the home screen does best. Learned from fights by tools/tiers.mjs --seats, so do not edit it by hand. What each word
 * means is in src/SquadBattler/tests/seating.mjs, and where the pets do best in seats.js next to that. 0.01 is one more win in 100 fights.
 */
export const OWN_SEATS = {
  pets: {
${Object.entries(own.pets).map(([id, places]) => `    ${id}: { ${line(places)} },`).join('\n')}
  },
  pairs: {
${Object.entries(own.pairs).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([key, by]) => `    '${key}': ${by},`).join('\n')}
  },
};
`);
  }
}

/* ── HOW STRONG THEY ARE ─────────────────────────────────────────── */

/** A partner or matchup is only worth telling when it is this far beyond chance: as in power.mjs, and at least this many times what luck alone does. */
const NOTABLE = 0.02;
const LUCK = 3;
/** And only of somebody who wins about as often as not. What two of them should win together is a plain sum, which says nothing about a hero who wins nearly always. */
const isEven = (wins) => wins > 0.35 && wins < 0.65;
const QUICK = 1000;
/** Saved marks are good to about this many points, and nobody gets fewer fights than that. */
const [GOOD_TO, LEAST] = [0.2, 3000];
/** Whoever is this close to a line between two tiers gets more. */
const CLOSE = 0.35;
const PETS = 20_000;

async function report() {
  const names = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  // Whoever can be tamed is its wild one in everything but the stuns, so only those with a place on the page are measured too.
  const ids = names.length ? RATED.filter((id) => names.includes(id)) : RATED.filter((id) => !WILD_ONE[id] || PLACEMENTS[id]);
  if (process.argv.includes('--seats')) { await learnSeats(ids); return; }
  const isSaving = process.argv.includes('--save');
  const swamp = process.argv.includes('--swamp');
  if (isSaving && (swamp || names.length)) throw new Error('Only everyone, by the rules of the Squad Battler, is saved');
  const own = await inWorkers(split('measure', PETS, 9000, { swamp }));
  const parts = Object.fromEntries(ids.map((id) => [id, []]));
  /** More fights for these, each time with other seeds. */
  const more = async (some, round) => {
    const jobs = some.flatMap(([guest, fights]) => split('measure', fights, 10_000 + RATED.indexOf(guest) * 61 + round * 104_729, { guest, swamp }));
    for (const [i, part] of (await inWorkers(jobs)).entries()) parts[jobs[i].guest].push(part);
  };
  const sumOf = (some, id) => Object.fromEntries(COUNTS.map((key) => [key, some.reduce((n, { totals }) => n + (totals[id]?.[key] ?? 0), 0)]));
  const winsOf = Object.fromEntries(FIELD.map((id) => { const { won, fought } = sumOf(own, id); return [id, won / fought]; }));
  // The pets come out as on their own tier list, or this is not the same scale.
  const off = FIELD.map((id) => powerOf(winsOf[id]) - MEASURED.pets[id].power);
  console.log(`\nThe pets themselves, in ${PETS} fights: ${(off.reduce((n, x) => n + Math.abs(x), 0) / off.length).toFixed(2)} from their place on the tier list on average, ${Math.max(...off.map(Math.abs)).toFixed(2)} at most (${FIELD[off.findIndex((x) => Math.abs(x) === Math.max(...off.map(Math.abs)))]})\n`);
  const fightsOf = (id) => sumOf(parts[id], id).fought;
  const shareOf = (id) => { const { won, fought } = sumOf(parts[id], id); return won / fought; };
  await more(ids.map((id) => [id, QUICK]), 0);
  if (isSaving) {
    // What a share of fights won is good to goes by how even they are, so a hero who wins nearly all of them takes far fewer.
    await more(ids.map((id) => { const p = shareOf(id); return [id, Math.max(LEAST, (p * (1 - p)) / (GOOD_TO * POINT) ** 2) - fightsOf(id)]; }), 1);
    const close = ids.filter((id) => TIERS.some(({ from }) => Math.abs(powerOf(shareOf(id)) - from) < CLOSE && from > 0));
    console.log(`Close to a line, so twice as many fights: ${close.map((id) => `${id} ${powerOf(shareOf(id)).toFixed(2)}`).join(', ')}\n`);
    await more(close.map((id) => [id, fightsOf(id)]), 2);
  }
  console.log(`${''.padEnd(22)} power   good to   wins   dealt soaked helped  turns  rounds`);
  const rows = ids.map((id) => {
    const mine = parts[id];
    const { fought, won, ...sum } = sumOf(mine, id);
    const wins = won / fought;
    const [dealt, soaked, helped, turns, rounds] = ['dealt', 'soaked', 'helped', 'turns', 'rounds'].map((key) => sum[key] / fought);
    /** How much better it does next to a pet, or against one, than how strong both are explains (power.mjs). */
    const beyond = (kind, expected) => {
      const extra = FIELD.filter((other) => !VARIANT_IDS.includes(other)).map((other) => {
        const [met, beaten] = mine.reduce(([n, w], { pairs }) => { const [a, b] = pairs[`${kind} ${other}`] ?? [0, 0]; return [n + a, w + b]; }, [0, 0]);
        return { other, met, by: beaten / met - expected(winsOf[other]) };
        // A Healer never has another one next to it.
      }).filter(({ met }) => met > 0);
      const usual = extra.reduce((n, { by }) => n + by, 0) / extra.length;
      return extra.map((one) => ({ other: one.other, by: one.by - usual, isReal: isEven(wins) && Math.abs(one.by - usual) >= Math.max(NOTABLE, LUCK * Math.sqrt(Math.max(wins * (1 - wins), 0.02) / one.met)) })).sort((a, b) => b.by - a.by);
    };
    const allies = beyond('allied', (other) => wins + other - 0.5);
    const foes = beyond('faced', (other) => 0.5 + wins - other);
    console.log(id.padEnd(22), powerOf(wins).toFixed(2).padStart(5), (Math.sqrt((wins * (1 - wins)) / fought) / POINT).toFixed(2).padStart(8), `${(wins * 100).toFixed(1)}%`.padStart(7), ...[dealt, soaked, helped].map((n) => n.toFixed(0).padStart(6)), turns.toFixed(1).padStart(6), rounds.toFixed(1).padStart(6),
      `  ${[['next to', allies[0]], ['good against', foes[0]], ['bad against', foes.at(-1)]].filter(([, { isReal }]) => isReal).map(([says, { other, by }]) => `${says} ${other} ${(by * 100).toFixed(1)}`).join(', ')}`);
    return { id, wins, fought, dealt, soaked, helped, turns, partner: allies[0], beats: foes[0], fears: foes.at(-1) };
  });
  if (!isSaving) return;
  const lines = rows.sort((a, b) => b.wins - a.wins).map(({ id, wins, fought, dealt, soaked, helped, turns, ...pairs }) => {
    const cells = Object.entries({ power: powerOf(wins).toFixed(1), wins: (wins * 100).toFixed(1), dealt: dealt.toFixed(0), soaked: soaked.toFixed(0), helped: helped.toFixed(0), turns: turns.toFixed(1), fights: fought });
    for (const [key, { other, by, isReal }] of Object.entries(pairs)) if (isReal && (key === 'fears' ? by < 0 : by > 0)) cells.push([key, `['${other}', ${(by * 100).toFixed(1)}]`]);
    return `    ${`${id}:`.padEnd(20)}{ ${cells.map(([key, value]) => `${key}: ${value}`).join(', ')} },`;
  });
  writeFileSync(new URL('../data/tiers.js', import.meta.url), `/**
 * @file data/tiers.js
 * @description How strong everyone in the swamp and the five heroes would be as pets on the Squad Battler's tier list. Written by tools/tiers.mjs --save, so do
 * not edit it by hand. What the words mean is in src/SquadBattler/data/measured.js, which has the pets, on the same scale. "fights" is how many each of them got, and "average" the mark of whoever wins half of them.
 */
export const TIERS_MEASURED = {
  fingerprint: '${ratedFingerprint()}',
  fights: ${rows.reduce((n, { fought }) => n + fought, 0)},
  average: ${AVERAGE.toFixed(1)},
  units: {
${lines.join('\n')}
  },
};
`);
  console.log('\nSaved in data/tiers.js. Do the words in data/placements.js still fit?');
}

if (isMainThread) await report();
else if (workerData === 'tiers') parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
