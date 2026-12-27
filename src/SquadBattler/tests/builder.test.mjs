/**
 * @file tests/builder.test.mjs
 * @description Building teams out of any pets, editing the lords, and what is read back from storage.
 * node --test src/SquadBattler/tests/builder.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LEVEL, PICKABLE, cleanLord, cleanTeam, emptyTeam, moveTo, problemWith, putIn, setLevel, setLevels, takeOff } from '../rules/builder.js';
import { isMatch, lineup, newMatch, opponentOf, pinTeams, readMatch } from '../rules/league.js';
import { aceCellOf } from '../rules/formation.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { DRAFT_IDS, SHELVED_IDS, teamSlots } from '../data/enemies.js';
import { LADDER, LORDS, LORD_TEAMS, ORIGINALS, applyEdits, lordOf } from '../data/lords.js';

const build = (...ids) => ids.reduce((team, id, i) => putIn(team, id, [8, 7, 9, 5, 2][i]), emptyTeam('Mine'));
const FIVE = ['honey_badger', 'cavacabra', 'cavacabra', 'balto', 'mosstiff'];
/** An edit the way the editor makes one. */
const editOf = (lord, patch = {}) => ({ name: lord.name, style: lord.style, colour: lord.colour, level: lord.level, raised: lord.raised, teams: lord.teams.map(({ name, cells, ace }) => ({ name, cells, ace })), ...patch });

test('any pet in the game can be picked, the new variants too, and none that is still in the works', () => {
  assert.equal(new Set(PICKABLE).size, PICKABLE.length);
  assert.ok(DRAFT_IDS.length === 6 && DRAFT_IDS.every((id) => PICKABLE.includes(id) && unitDef(id).variantOf));
  assert.ok(!SHELVED_IDS.some((id) => PICKABLE.includes(id)));
});

test('a team takes the same pet twice, holds five, and always has an Ace', () => {
  const team = build(...FIVE);
  assert.deepEqual([team.cells[7], team.cells[9], team.ace], ['cavacabra', 'cavacabra', 'honey_badger']);
  assert.equal(putIn(team, 'syrup', 1), null, 'a sixth');
  assert.equal(putIn(team, 'syrup', 8).cells[8], 'syrup');
  assert.ok(Object.values(team.cells).includes(putIn(team, 'syrup', 8).ace), 'the Ace was replaced, so someone else is');
  const moved = moveTo(team, 8, 7);
  assert.deepEqual([moved.cells[7], moved.cells[8], moved.ace], ['honey_badger', 'cavacabra', 'honey_badger']);
  assert.deepEqual(moveTo(team, 8, 1).cells[8], undefined);
  assert.equal(takeOff(build('syrup'), 8).ace, null);
  // One of two goes, and the other stays.
  assert.deepEqual(Object.values(takeOff(team, 7).cells).filter((id) => id === 'cavacabra'), ['cavacabra']);
});

test('levels belong to a pet, or to everyone', () => {
  const team = setLevel(build(...FIVE), 'cavacabra', 4);
  assert.deepEqual(teamSlots(team).map(({ id, level }) => (id === 'cavacabra' ? level === 4 : level === 1)), [true, true, true, true, true]);
  assert.deepEqual(setLevel(team, 'cavacabra', 1).raised, {}, 'the same as the team is nothing special');
  assert.deepEqual([setLevels(team, 3).level, setLevels(team, 3).raised], [3, {}]);
  assert.equal(setLevels(team, 99).level, MAX_LEVEL);
  assert.equal(setLevels(team, -4).level, 1);
});

test('every pet can fight in a free build, on either side and next to itself', () => {
  for (const id of PICKABLE) {
    const five = teamSlots(build(id, id, id, id, id));
    const { winner, beats } = simulate({ teamA: five, teamB: teamSlots(build(...FIVE)), seed: 3 });
    assert.ok((winner === 0 || winner === 1) && beats.at(-1).type === 'end', id);
  }
});

test('storage is never trusted', () => {
  for (const raw of [null, 7, 'x', [], { cells: 'no' }, { cells: { 1: 'dragon_turtle', 12: 'balto', 2: 'nobody' } }]) assert.deepEqual(cleanTeam(raw).cells, {});
  const odd = cleanTeam({ name: '  A \n name ', cells: { 1: 'balto', 2: 'syrup' }, ace: 'peanut', level: 2.5, raised: { balto: 99, nobody: 3 } });
  assert.deepEqual(odd, { name: 'A name', cells: { 1: 'balto', 2: 'syrup' }, ace: 'balto', level: 1, raised: { balto: MAX_LEVEL } });
  const whole = editOf(ORIGINALS[0]);
  assert.deepEqual(cleanLord(JSON.parse(JSON.stringify(whole))), whole);
  for (const patch of [{ name: ' ' }, { teams: whole.teams.slice(1) }, { teams: whole.teams.map((team, i) => (i ? team : { ...team, cells: { 1: 'balto' } })) }]) {
    assert.equal(cleanLord({ ...whole, ...patch }), null);
  }
  assert.match(problemWith({ ...whole, teams: whole.teams.map((team, i) => (i < 2 ? team : { ...team, cells: {} })) }), /tiebreaker/);
  assert.equal(cleanLord({ ...whole, colour: 'red' }).colour.length, 7);
});

test('an edited lord takes the place of the original everywhere, and goes back again', () => {
  const [lord] = ORIGINALS;
  const before = JSON.stringify([LORDS, LADDER.map(({ id }) => id)]);
  const mine = build(...FIVE);
  const edit = editOf(lord, { name: 'Lord Test Case', level: 3, raised: { balto: 6 }, teams: lord.teams.map(({ name }, i) => ({ name: i ? name : 'Mine', cells: mine.cells, ace: 'balto' })) });
  try {
    applyEdits({ [lord.id]: cleanLord(edit) });
    assert.deepEqual([lordOf(lord.id).name, lordOf(lord.id).edited, LORDS.length, LORD_TEAMS.length, LADDER.length], ['Lord Test Case', true, 10, 30, 10]);
    const [first, , third] = LORD_TEAMS;
    assert.deepEqual([first.id, first.name, third.name, first.lord], [`${lord.id}-1`, 'Mine', "Case's Decider", lordOf(lord.id)]);
    assert.deepEqual(teamSlots(first).find(({ ace }) => ace), { id: 'balto', cell: aceCellOf(first), level: 6, ace: true });
    assert.ok(LADDER.includes(lordOf(lord.id)));
    assert.equal(lordOf(ORIGINALS[1].id), ORIGINALS[1], 'nobody else changed');
  } finally { applyEdits({}); }
  assert.equal(JSON.stringify([LORDS, LADDER.map(({ id }) => id)]), before);
});

test('an open match goes on against the teams it began with', () => {
  const [lord] = ORIGINALS;
  const match = newMatch(lord.id, 5);
  const [was, theirs] = [lineup(match, 0).teamB, opponentOf(match, 0)];
  const pinned = pinTeams(match);
  try {
    applyEdits({ [lord.id]: cleanLord(editOf(lord, { teams: lord.teams.map(({ name }) => ({ name, cells: build(...FIVE).cells, ace: 'balto' })) })) });
    assert.notDeepEqual(lineup(match, 0).teamB, was, 'a match without them would change');
    assert.deepEqual(lineup(pinned, 0).teamB, was);
    assert.equal(opponentOf(pinned, 0).name, theirs.name);
    assert.deepEqual(readMatch(JSON.parse(JSON.stringify(pinned))), JSON.parse(JSON.stringify(pinned)));
    assert.equal(isMatch({ ...pinned, teams: [{ cells: { 1: 'nobody' }, ace: 'nobody' }] }), false);
  } finally { applyEdits({}); }
});
