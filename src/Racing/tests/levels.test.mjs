/** What a level gives a mount of yours.   node --test src/Racing/tests/levels.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { diceFrom, seeded } from '../rules/dice.js';
import { ABILITY_AT, TOP_LEVEL, TOP_STAT, abilitiesAt, isChosenAt, levelUp } from '../rules/levels.js';
import { PASSIVE_IDS } from '../data/passives.js';
import { STARTERS, cleanMount, fromRecord, withRecord } from '../save/shared.js';

const STATS = ['speed', 'jump', 'turning'];
const at = (level, more = {}) => ({ ...withRecord(STARTERS.beefcake), level, speed: 25, jump: 19, turning: 13, passives: ['super_charged'], ...more });
const total = (mount) => STATS.reduce((n, stat) => n + mount[stat], 0);
const never = () => assert.fail('no dice at an odd level');

test('at an odd level you choose, and it is that one and no other', () => {
  for (const stat of STATS) {
    const { mount, stat: went } = levelUp(at(6), { dice: never, stat });
    assert.deepEqual([went, mount.level, mount[stat], total(mount)], [stat, 7, at(6)[stat] + 1, total(at(6)) + 1]);
  }
  for (const stat of [null, undefined, 'level', 'won']) assert.equal(levelUp(at(6), { dice: never, stat }), null, 'not without a choice');
});
test('at an even level the dice choose, each as often, whatever you ask for', () => {
  const dice = diceFrom(seeded(7));
  const tally = { speed: 0, jump: 0, turning: 0 };
  for (let i = 0; i < 6000; i += 1) { const { mount, stat } = levelUp(at(5), { dice, stat: 'speed' }); tally[stat] += 1; assert.equal(total(mount), total(at(5)) + 1); assert.equal(mount.level, 6); }
  for (const stat of STATS) assert.ok(Math.abs(tally[stat] - 2000) < 150, `${stat}: ${tally[stat]}`);
});
test('level 5 brings an ability that it does not have yet, and no other level does', () => {
  assert.deepEqual(levelUp(at(4), { dice: never, stat: 'jump', ability: 'headstrong' }).mount, at(5, { jump: 20, passives: ['headstrong', 'super_charged'] }), 'as the owner did for Beefcake');
  assert.ok(!abilitiesAt(ABILITY_AT, at(4)).includes('super_charged') && abilitiesAt(ABILITY_AT, at(4)).length === PASSIVE_IDS.length - 1);
  assert.deepEqual(levelUp(at(4), { dice: never, stat: 'jump' }).mount.passives, ['super_charged'], 'it can wait');
  assert.deepEqual(levelUp(at(6), { dice: never, stat: 'jump', ability: 'headstrong' }).mount.passives, ['super_charged']);
});
test('it ends at the top, and the save keeps every level as it is', () => {
  assert.equal(levelUp(at(TOP_LEVEL), { dice: () => 1, stat: 'jump' }), null);
  const full = at(7, { speed: TOP_STAT, jump: TOP_STAT });
  assert.equal(levelUp(full, { dice: () => 1 }).stat, 'turning', 'not a number that is full');
  assert.equal(levelUp(at(6, { speed: TOP_STAT }), { dice: never, stat: 'speed' }), null);
  let mount = at(1);
  const dice = diceFrom(seeded(3));
  while (mount.level < TOP_LEVEL) {
    mount = levelUp(mount, { dice, stat: 'turning', ability: 'winged' }).mount;
    assert.deepEqual(withRecord(cleanMount(JSON.parse(JSON.stringify(fromRecord(mount))))), mount);
  }
  assert.deepEqual([total(mount), isChosenAt(mount.level), mount.won], [total(at(1)) + 19, false, at(1).won]);
});
