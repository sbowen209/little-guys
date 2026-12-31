/**
 * The balance pass of 31 December 2026 (docs/swamp-redux/BALANCE.md): the stats keep to the words of the friend's guide next to each other, they are of the same size as those of the pets of
 * Konga, and the five large ones are pets on a team and far more where you meet them. How strong everybody is takes many fights: tools/power.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENEMIES } from '../../SquadBattler/data/enemies.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { depthOf } from '../../SquadBattler/rules/grid.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { CREATURES, FIGHTERS, TAMED_FROM, farmId } from '../data/creatures.js';
import { GIANTS, aceOn, asMet, bossTeam, foeOn } from '../data/teams.js';
import { emblemsOf } from '../data/things.js';
import { fight } from '../rules/battle.js';

const KEYS = ['hp', 'atk', 'physDef', 'affDef', 'spc'];
/** The words of the guide for Health, Attack, physical and affinity defence, and Special charge. L, M and H with a V for "very". */
const WORDS = {
  corpse_flower: 'M M- M- M+ M', bog_bug: 'L+ M- L L+ L+', mire_man: 'H+ H M M L-', swamp_dragon: 'M H- M M M-', viralmander: 'H+ L+ M H- M-', bramble_elemental: 'M M+ L+ M- M-',
  bog_bat: 'M- M- M M- H', bog_bully: 'VH M+ M+ M+ L', lesser_entropy: 'L L- L L+ L+', poacher_bruiser: 'H- H L L L+', beast_tamer: 'M M- M- L+ M', sharpshooter: 'M- M+ L+ M- M',
  snapdragon: 'M H M M+ H', mire_mantis: 'M- VH M- L+ M-', paralisk: 'M+ H+ M M- M', blightmaw: 'H+ M VH+ M+ M', willow_wasp: 'M- H+ M- M- M', phage_contagion: 'L+ L L+ H+ M',
  phage_germ: 'VL- L VL L+ M', phage_scourge: 'VL- L VL L+ M', phage_pandemic: 'VL- L VL L+ M', phage_apocalypse: 'VL- L VL L+ M',
};
const worth = (word) => { const [, base, sign] = word.match(/^(VL|L|M|H|VH)([+-]*)$/); return ['VL', 'L', 'M', 'H', 'VH'].indexOf(base) * 3 + (sign[0] === '-' ? -1 : 1) * sign.length; };

test('whoever has the higher word in the guide has the higher number, in every stat', () => {
  KEYS.forEach((key, at) => {
    const rows = Object.entries(WORDS).map(([id, words]) => ({ id, word: words.split(' ')[at], n: CREATURES[id][key] }));
    // The Poacher has 5% less health than his word, because the friend wanted it (31 December 2026).
    const off = ({ id }) => key === 'hp' && id === 'poacher_bruiser';
    for (const a of rows) for (const b of rows) if (!off(a) && !off(b) && worth(a.word) > worth(b.word)) assert.ok(a.n > b.n, `${key}: ${a.id} ${a.word} has ${a.n}, ${b.id} ${b.word} has ${b.n}`);
  });
  // "Hydra and garden like the elemental, the garden less, the wurm the most": of the large ones the order of their health and defences.
  const of = (key) => Object.fromEntries(Object.keys(GIANTS).map((id) => [id, CREATURES[id][key]]));
  const [hp, phys, aff] = [of('hp'), of('physDef'), of('affDef')];
  assert.ok(hp.corpse_garden < hp.entropy_elemental && Object.keys(hp).every((id) => id === 'vile_wurm' || hp[id] < hp.vile_wurm) && hp.corpse_garden > CREATURES.bog_bully.hp);
  assert.ok(phys.hydra > phys.corpse_garden && phys.vile_wurm > phys.corpse_garden && phys.corpse_garden > phys.entropy_elemental);
  assert.ok(aff.vile_wurm > aff.hydra && aff.hydra > aff.mimic && aff.corpse_garden > aff.mimic && aff.mimic > aff.entropy_elemental);
});

test('nobody has a stat no pet of the Squad Battler could have, and what a level adds is of the same size too', () => {
  const most = Object.fromEntries(KEYS.map((key) => [key, Math.max(...Object.values(PET_STATS).map(({ stats }) => stats[key]))]));
  for (const id of FIGHTERS.filter((one) => !GIANTS[one])) {
    for (const key of KEYS) assert.ok(CREATURES[id][key] <= most[key], `${id} ${key}`);
    if (id !== 'bramble') assert.ok(CREATURES[id].growth >= 0.6 && CREATURES[id].growth <= 1.9, id);
  }
});

test('the large ones are far more where you meet them, and pets when they are yours', () => {
  for (const id of FIGHTERS) assert.equal(Boolean(aceOn(3, id, 8).boss), Boolean(GIANTS[id]), id);
  assert.equal(foeOn(3, 'corpse_flower', 8).boss, undefined);
  // The wild ones that can be tamed are met too. On the farm they are pets.
  for (const [id, from] of Object.entries(TAMED_FROM)) {
    assert.deepEqual(asMet({ id }).boss, asMet({ id: from }).boss, id);
    assert.equal(asMet({ id: farmId(id) }).boss, undefined, id);
    for (const key of [...KEYS, 'growth']) assert.equal(CREATURES[farmId(id)][key], CREATURES[from][key], id);
  }
  // In a free battle that goes by the side.
  const side = (id) => ({ level: 1, levels: {}, cells: { 8: id }, ace: null });
  const { beats } = fight({ battle: { sides: [side('corpse_garden'), side('entropy_elemental')] } }, 1);
  const [own, foe] = [0, 1].map((of) => beats[0].units.find((unit) => unit.side === of));
  assert.deepEqual([own.maxHp, foe.maxHp], [CREATURES.corpse_garden.hp, Math.round(CREATURES.entropy_elemental.hp * GIANTS.entropy_elemental.health)]);
});

test('End Times has 2% more of every stat whenever anybody falls, on either side, and only it', () => {
  let most = 0;
  for (let seed = 1; seed < 9; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'shiva', cell: 8, level: 6, captain: true }, { id: 'fruit_punch', cell: 7, level: 4 }, { id: 'lovey', cell: 9, level: 3 }], teamB: bossTeam('end_times', 4, () => 1).foes, seed, swamp: true, emblems: [null, emblemsOf(['end_times'])] });
    let [fell, had] = [0, 0];
    for (const { hits, units } of beats) {
      const stacks = (id) => units.find((unit) => unit.id === id)?.status.dusk ?? 0;
      const now = stacks('end_times');
      fell += hits.filter(({ ko, uid }) => ko && !units.find((unit) => unit.uid === uid)?.decoy).length;
      assert.ok(now >= had || !units.find(({ id }) => id === 'end_times').alive, 'nothing takes it off');
      assert.ok(now <= fell && units.every((unit) => unit.id === 'end_times' || !unit.status.dusk));
      had = Math.max(had, now);
    }
    most = Math.max(most, had);
  }
  assert.ok(most > 4, `${most}`);
});

test('Syrup, the swamp fennec, cannot be poisoned, and Toxic still sticks', () => {
  let toxic = 0;
  for (let seed = 1; seed < 7; seed += 1) for (const swamp of [true, false]) {
    const { beats } = simulate({ teamA: [{ id: 'syrup', cell: 8, level: 3 }], teamB: [{ id: 'bog_bug', cell: 5, level: 2 }, { id: 'swamp_dragon', cell: 8, level: 2 }], seed, swamp });
    const seen = beats.flatMap(({ units }) => units.filter(({ id }) => id === 'syrup'));
    assert.ok(seen.every(({ status }) => !status.poison));
    toxic += seen.filter(({ status }) => status.toxic).length;
  }
  assert.ok(toxic > 0);
});

test('whoever came out of a cage can be shot at by the plants of an event, a Clay Pigeon too', () => {
  for (const { id } of Object.values(ENEMIES).filter(({ region, shelved }) => region === 'Konga' && !shelved)) for (const plant of ['poison_plant', 'toxic_plant', 'bramble']) for (let seed = 1; seed < 4; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'shiva', cell: 5, level: 5, captain: true }, { id, cell: 8, level: 3 }], teamB: [{ id: plant, cell: 5, level: 5 }], seed, volley: true, swamp: true });
    assert.ok(beats.length > 0, `${id} and ${plant}`);
  }
});

test('the Hydra hits the one it goes for the hardest, and everybody in that column gains Toxic', () => {
  let columns = 0;
  for (let seed = 1; seed < 12; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'hydra', cell: 8, level: 3 }], teamB: [7, 8, 9].map((cell) => ({ id: 'ironback_badger', cell, level: 3 })), seed, swamp: true });
    for (const { type, special, hits, move, cells } of beats) if (type === 'impact' && !special && move?.name === 'Attack' && cells.length === 3 && hits.length === 3) { columns += 1; assert.equal(new Set(cells.map(depthOf)).size, 1); assert.ok(hits.every(({ statuses, ko }) => ko || statuses.includes('toxic'))); }
  }
  assert.ok(columns > 5, `${columns}`);
});
