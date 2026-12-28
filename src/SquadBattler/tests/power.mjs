/**
 * @file tests/power.mjs
 * @description Is every pet as strong as data/stats.js says it should be? Plays random teams that somebody would pick
 * (`sensible` in mixed.mjs), everyone at level 1, and each team seated where its pets do best (seating.mjs).
 *
 *   node src/SquadBattler/tests/power.mjs            measure, about a minute
 *   node src/SquadBattler/tests/power.mjs --tune 5   also nudge Health, Attack and both
 *                                                    defences 5 times, and print new rows
 *   node src/SquadBattler/tests/power.mjs --save     measure for 4 minutes, and save the result
 *                                                    for the tier list in data/measured.js
 *
 * --field leaves out the guests, and --guests everyone else: half the time each. --guests=foxy,cupig is only those. With --tune only
 * those that are measured are nudged.
 *
 *   power   what its results are worth out of 10, next to the target
 *   wins    how often a team with it wins
 *   dealt / soaked / helped   damage, damage taken or blocked, and healing plus shields, per fight
 *   turns   how long it lasts
 *
 * Sprinkles and the variants are guests (GUESTS in mixed.mjs): each is measured among the others in fights of its
 * own, and nobody else's result counts there. So none of them pushes the others down.
 *
 * Sprinkles hands out any buff and debuff here, to the farm pets too. In a real fight it picks from what each of them likes (`treats` in
 * data/pets.js), and the tier list is not to know about that (the owner, 2026-12-28).
 *
 * Lovey and Dovey are measured apart, so not when they are in the same team, and then as a pair.
 */

import { writeFileSync } from 'node:fs';
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { simulate, unitDef } from '../rules/simulate.js';
import { PET_STATS } from '../data/stats.js';
import { tierFingerprint } from './fingerprint.mjs';
import { VARIANT_IDS } from '../data/enemies.js';
import { SEATS } from './seats.js';
import { pairKey } from './seating.mjs';
import { ALL, FIELD, GUESTS, POINT, THREADS, mixer, runJobs } from './mixed.mjs';

/** The pet that scores this wins half its fights: the average of the targets of the field. */
const AVERAGE = FIELD.reduce((n, id) => n + PET_STATS[id].power, 0) / FIELD.length;
const powerOf = (wins) => AVERAGE + (wins - 0.5) / POINT;
/** A variant keeps this step above the pet it comes from in all four. Hellberus's own dial is Soul Toll. */
const FOLLOWS = { hellberus: { of: 'cerberus', step: 1.03 } };
/** What to nudge, and how much: attackers mostly gain Attack, tanks mostly toughness, so each stays itself. */
const DAMAGE = { hp: 0.5, atk: 1.8, physDef: 0.5, affDef: 0.5 };
const TOUGH = { hp: 1.2, atk: 0.5, physDef: 1.1, affDef: 1.1 };
const EVEN = { hp: 1, atk: 1, physDef: 1, affDef: 1 };
const NUDGE = { ATTACKER: DAMAGE, AFF_ATTACKER: DAMAGE, TANK: TOUGH, AFF_TANK: TOUGH };
const COUNTS = ['fought', 'won', 'dealt', 'soaked', 'helped', 'turns'];
/** Each of them does half its work for the other, so a team with both says little about one. */
const MATE = { lovey: 'dovey', dovey: 'lovey' };

/* ── WORK DONE IN A WORKER ───────────────────────────────────────── */

const SIZE = ALL.length;
const indexOf = Object.fromEntries(ALL.map((id, i) => [id, i]));

const JOBS = {
  /** Random teams from the field. With a `guest` that one is always in the first team, and only its own results count. */
  mixed({ fights, from, stats, guest }) {
    for (const [id, numbers] of Object.entries(stats)) Object.assign(unitDef(id), numbers);
    const { seed, drawTeams, stand } = mixer(from);
    const totals = Object.fromEntries(ALL.map((id) => [id, Object.fromEntries(COUNTS.map((k) => [k, 0]))]));
    /** For every two pets, side by side in a table: fights together and won, then fights against each other and won. */
    const pairs = Object.fromEntries(['allied', 'alliedWon', 'faced', 'facedWon'].map((k) => [k, new Float64Array(SIZE * SIZE)]));
    for (let i = 0; i < fights; i += 1) {
      const [teamA, teamB] = drawTeams(FIELD, guest ? [guest] : []).map((ids) => stand(ids));
      const fight = simulate({ teamA, teamB, seed: seed(), record: false, treats: false });
      for (const s of fight.stats) {
        const alone = !fight.stats.some((other) => other.side === s.side && other.id === MATE[s.id]);
        if (alone && (!guest || s.id === guest)) {
          const t = totals[s.id];
          t.fought += 1;
          t.won += fight.winner === s.side;
          t.dealt += s.damage;
          t.soaked += s.taken + s.blocked;
          t.helped += s.healing + s.shielding;
          t.turns += s.alive ? fight.rounds : s.fellIn;
        }
        for (const other of fight.stats) {
          // In a guest's fights only what it does next to others and against them is new.
          if (other === s || (guest && s.id !== guest && other.id !== guest)) continue;
          const at = indexOf[s.id] * SIZE + indexOf[other.id];
          const kind = other.side === s.side ? 'allied' : 'faced';
          pairs[kind][at] += 1;
          pairs[`${kind}Won`][at] += fight.winner === s.side;
        }
      }
    }
    return { totals, pairs };
  },
  /** Lovey and Dovey in one team, side by side, with three others at random. */
  pair({ fights, from, stats }) {
    for (const [id, numbers] of Object.entries(stats)) Object.assign(unitDef(id), numbers);
    const { seed, drawTeams, stand } = mixer(from);
    const close = { ...SEATS, pairs: { ...SEATS.pairs, [pairKey('lovey', 'dovey')]: 1 } };
    let won = 0;
    for (let i = 0; i < fights; i += 1) {
      const [first, second] = drawTeams(FIELD, ['lovey', 'dovey']);
      won += simulate({ teamA: stand(first, close), teamB: stand(second), seed: seed(), record: false, treats: false }).winner === 0;
    }
    return won / fights;
  },
};

/* ── REPORT ──────────────────────────────────────────────────────── */

const split = (job, fights, from, more) => Array.from({ length: THREADS }, (_, i) => ({ job, fights: Math.ceil(fights / THREADS), from: from + i * 7919, ...more }));
const inWorkers = (jobs) => runJobs(import.meta.url, 'power', jobs);

/** Who is measured this time. */
const asked = process.argv.find((arg) => arg.startsWith('--guests='))?.slice('--guests='.length).split(',');
const guests = process.argv.includes('--field') ? [] : asked ?? GUESTS;
const withField = !asked && !process.argv.includes('--guests');

/** `each` is how many fights every guest gets. They are noisier than the rest: one result a fight. */
const measure = async (stats, fights, each, seed) => {
  const parts = await inWorkers([...split('mixed', fights, seed, { stats }), ...(each ? guests.flatMap((guest, i) => split('mixed', each, seed + 1000 + i * 61, { stats, guest })) : [])]);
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
    // Variants are only compared with the others, not the others with them.
    const extra = ALL.filter((other) => other !== id && !VARIANT_IDS.includes(other) && !(GUESTS.includes(other) && GUESTS.includes(id))).map((other) => {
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
const [SAVED_FIGHTS, SAVED_EACH] = [95_000, 15_000];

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
  fingerprint: '${tierFingerprint()}',
  fights: ${SAVED_FIGHTS + GUESTS.length * SAVED_EACH},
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
    // The guests change nobody else, so they wait until the field has nearly settled.
    const now = await measure(stats, withField ? 21_000 : 0, !withField || round >= rounds - 2 ? 6000 : 0, 100 + round);
    for (const id of ALL) {
      if (FOLLOWS[id] || Number.isNaN(now[id].wins)) continue;
      const off = PET_STATS[id].power - powerOf(now[id].wins);
      // About 1% on all four is worth 1% more wins. Careful steps, so neighbours can settle too.
      const step = Math.max(-0.09, Math.min(0.09, off * POINT * 0.75));
      for (const [key, share] of Object.entries(NUDGE[unitDef(id).role] ?? EVEN)) stats[id][key] *= 1 + step * share;
    }
    for (const [id, { of, step }] of Object.entries(FOLLOWS)) for (const key of Object.keys(EVEN)) stats[id][key] = stats[of][key] * step;
  }
  for (const id of ALL) for (const key of Object.keys(EVEN)) stats[id][key] = Math.round(stats[id][key]);

  const now = await (saving ? measure(stats, SAVED_FIGHTS, SAVED_EACH, 9000) : measure(stats, withField ? 40_000 : 0, 6000, 9000));
  const pairs = withField ? await inWorkers(split('pair', saving ? 12_000 : 6000, 500, { stats })) : [];
  console.log(`\nPOWER  average ${AVERAGE.toFixed(1)}, one point is ${POINT * 100}% more wins`);
  console.log(`  ${''.padEnd(20)}target  power   wins    dealt  soaked  helped  turns`);
  const shown = ALL.filter((id) => !Number.isNaN(now[id].wins));
  for (const id of shown) {
    const { wins, dealt, soaked, helped, turns } = now[id];
    const off = powerOf(wins) - PET_STATS[id].power;
    const cells = [dealt, soaked, helped].map((n) => n.toFixed(0).padStart(6)).join('  ');
    console.log(`  ${unitDef(id).name.padEnd(20)}${String(PET_STATS[id].power).padStart(5)}  ${powerOf(wins).toFixed(1).padStart(5)}  ${(wins * 100).toFixed(1).padStart(5)}%  ${cells}  ${turns.toFixed(1).padStart(5)}${Math.abs(off) >= 0.5 ? `   ${off > 0 ? 'too strong' : 'too weak'}` : ''}`);
  }
  const pair = pairs.reduce((n, x) => n + x, 0) / pairs.length;
  const pairPower = AVERAGE + (pair - 0.5) / POINT / 2;
  if (withField) console.log(`\n  Lovey and Dovey side by side: their team wins ${(pair * 100).toFixed(1)}%, so each is worth ${pairPower.toFixed(1)}\n`);
  if (saving) save(now, pairPower);
  if (rounds) {
    console.log('  New rows for data/stats.js:');
    for (const id of shown) console.log(`  ${`${id}:`.padEnd(20)}pet(${[PET_STATS[id].power, ...['hp', 'atk', 'physDef', 'affDef', 'spc'].map((k) => stats[id][k]), ...(PET_STATS[id].growth === 1 ? [] : [PET_STATS[id].growth])].join(', ')}),`);
  }
}

if (isMainThread) await report();
else if (workerData === 'power') parentPort.on('message', ({ i, job, ...rest }) => parentPort.postMessage({ i, result: JOBS[job](rest) }));
