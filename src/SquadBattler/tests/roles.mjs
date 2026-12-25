/**
 * @file tests/roles.mjs
 * @description Does each role feel like its name? Plays random squads against all
 * five teams and prints what every pet did in an average fight.
 *
 *   node src/SquadBattler/tests/roles.mjs [fights per team]
 *
 * Share columns are out of the pet's own squad, so 20% is an even split of five.
 *   dealt / soaked   share of the squad's damage dealt, and of the damage aimed at it
 *   helped           health healed plus damage blocked for the squad, per fight
 *   acts, specials, stuns   per fight.   lasts   rounds survived.   alive   still up at the end
 */

import { CELLS } from '../rules/grid.js';
import { simulate } from '../rules/simulate.js';
import { createRng } from '../../Pets/engine/rng.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { teamSlots } from '../data/enemies.js';
import { TEAMS } from './teams.mjs';
import { ROLES } from '../data/roles.js';

const FIGHTS = Number(process.argv[2]) || 1200;
const rng = createRng(99);
const take = (list, size) => {
  const pool = [...list];
  return Array.from({ length: size }, () => pool.splice(Math.floor(rng.float() * pool.length), 1)[0]);
};

const KEYS = ['fights', 'dealt', 'soaked', 'helped', 'acts', 'specials', 'stuns', 'lasts', 'alive', 'won'];
const totals = Object.fromEntries(PET_IDS.map((id) => [id, Object.fromEntries(KEYS.map((k) => [k, 0]))]));
let rounds = 0;
let fights = 0;

for (const team of TEAMS) {
  for (let i = 0; i < FIGHTS; i += 1) {
    const cells = take(CELLS, 5);
    const squad = take(PET_IDS, 5).map((id, k) => ({ id, cell: cells[k] }));
    const fight = simulate({ teamA: squad, teamB: teamSlots(team), seed: i });
    rounds += fight.rounds;
    fights += 1;
    const own = fight.stats.filter((s) => s.side === 0);
    const byUid = new Map(own.map((s) => [s.uid, totals[s.id]]));
    const dealt = own.reduce((n, s) => n + s.damage, 0) || 1;
    const soaked = own.reduce((n, s) => n + s.taken + s.blocked, 0) || 1;
    for (const s of own) {
      const t = totals[s.id];
      t.fights += 1;
      t.dealt += s.damage / dealt;
      t.soaked += (s.taken + s.blocked) / soaked;
      t.helped += s.healing + s.shielding;
      t.acts += s.actions;
      t.alive += s.alive ? 1 : 0;
      t.won += fight.winner === 0 ? 1 : 0;
      t.lasts += s.alive ? fight.rounds : s.fellIn;
    }
    for (const beat of fight.beats) {
      const mine = byUid.get(beat.actor);
      if (!mine) continue;
      if (beat.type === 'windup' && beat.special && !beat.again) mine.specials += 1;
      mine.stuns += beat.hits.filter((h) => h.uid[0] === 'b' && h.statuses.includes('stun')).length;
    }
  }
}

const show = (label, t) => {
  const per = (k, digits = 1) => (t[k] / t.fights).toFixed(digits).padStart(6);
  const pct = (k) => `${Math.round((100 * t[k]) / t.fights)}%`.padStart(6);
  console.log(`  ${label.padEnd(36)}${pct('dealt')}${pct('soaked')}${per('helped', 0)}${per('acts')}${per('specials')}${per('stuns')}${per('lasts')}${pct('alive')}${pct('won')}`);
};
console.log(`\n  ${fights} fights, ${(rounds / fights).toFixed(1)} rounds on average\n`);
console.log(`  ${''.padEnd(36)} dealt soaked helped acts  spec stuns lasts alive   won`);
for (const id of [...PET_IDS].sort((a, b) => PETS[a].role.localeCompare(PETS[b].role))) show(`${ROLES[PETS[id].role].label.padEnd(18)}${PETS[id].name}`, totals[id]);
