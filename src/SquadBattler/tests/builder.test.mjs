/**
 * @file tests/builder.test.mjs
 * @description Building teams out of any pets, editing the lords, and what is read back from storage.
 * node --test src/SquadBattler/tests/builder.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LEVEL, PICKABLE, adviceFor, cleanLord, cleanTeam, emptyTeam, moveTo, problemWith, putIn, sameLord, setLevel, shiftLevels, spotFor, takeOff } from '../rules/builder.js';
import { isMatch, lineup, newMatch, opponentOf, pinTeams, readMatch } from '../rules/league.js';
import { aceCellOf } from '../rules/formation.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { SHELVED_IDS, VARIANT_IDS, teamSlots } from '../data/enemies.js';
import { LADDER, LORDS, LORD_TEAMS, ORIGINALS, applyEdits, lordOf } from '../data/lords.js';

const build = (...ids) => ids.reduce((team, id, i) => putIn(team, id, [8, 7, 9, 5, 2][i]), emptyTeam('Mine'));
const FIVE = ['honey_badger', 'cavacabra', 'cavacabra', 'balto', 'mosstiff'];
/** An edit the way the editor makes one. */
const editOf = (lord, patch = {}) => ({ name: lord.name, style: lord.style, colour: lord.colour, level: lord.level, raised: lord.raised, teams: lord.teams.map(({ name, cells, ace }) => ({ name, cells, ace })), ...patch });

test('any pet in the game can be picked, all ten variants too, and none that is still in the works', () => {
  assert.equal(new Set(PICKABLE).size, PICKABLE.length);
  assert.ok(VARIANT_IDS.length === 10 && VARIANT_IDS.every((id) => PICKABLE.includes(id)));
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

test('a pet that is clicked goes where one like it belongs', () => {
  const add = (team, id) => putIn(team, id, spotFor(team, id));
  const { cells } = ['balto', 'scruffy', 'mosstiff', 'watthog', 'emboar'].reduce(add, emptyTeam());
  assert.deepEqual(cells, { 8: 'scruffy', 7: 'balto', 9: 'emboar', 5: 'mosstiff', 4: 'watthog' });
  assert.deepEqual(adviceFor({ cells }), []);
  assert.equal(spotFor({ cells }, 'syrup'), null, 'a full team');
  // The same pet five times never lands on itself.
  assert.equal(Object.keys(Array(5).fill('scruffy').reduce(add, emptyTeam()).cells).length, 5);
});

test('the builder says what is wrong with how a team stands, and nothing about one that is not full', () => {
  const says = (cells) => adviceFor({ cells }).join(' ');
  assert.equal(says({ 8: 'mega_chicken' }), '');
  assert.match(says({ 7: 'balto', 8: 'emboar', 9: 'watthog', 5: 'mosstiff', 2: 'cream_hog' }), /No Tank/);
  assert.match(says({ 8: 'balto', 5: 'scruffy', 2: 'mosstiff', 7: 'emboar', 9: 'watthog' }), /Scruffy is a Tank, but stands hidden/);
  assert.match(says({ 1: 'scruffy', 7: 'balto', 5: 'emboar', 9: 'watthog', 3: 'mosstiff' }), /Scruffy is a Tank, but covers nobody/);
  assert.match(says({ 8: 'scruffy', 2: 'balto', 7: 'emboar', 4: 'mosstiff', 6: 'mega_chicken' }), /Disaster Duck is frail/);
  // Nobody can leave Cupig alone, so nobody else needs a Tank beside them.
  assert.doesNotMatch(says({ 8: 'cupig', 2: 'scruffy', 5: 'balto', 4: 'mosstiff', 6: 'mega_chicken' }), /frail/);
});

test('levels belong to a pet, or to everyone', () => {
  const team = setLevel(build(...FIVE), 'cavacabra', 4);
  assert.deepEqual(teamSlots(team).map(({ id, level }) => (id === 'cavacabra' ? level === 4 : level === 1)), [true, true, true, true, true]);
  assert.deepEqual(setLevel(team, 'cavacabra', 1).raised, {}, 'the same as the team is nothing special');
  // Together they go up and down, and whoever was better trained still is.
  assert.deepEqual([shiftLevels(team, 1).level, shiftLevels(team, 1).raised], [2, { cavacabra: 5 }]);
  assert.deepEqual(shiftLevels(shiftLevels(team, 2), -2), team);
  assert.deepEqual([shiftLevels(team, 99).level, shiftLevels(team, 99).raised], [MAX_LEVEL, {}]);
  assert.equal(shiftLevels(team, -4).level, 1);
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
  assert.ok(sameLord(whole, { ...whole, name: `${whole.name}  `, raised: Object.fromEntries(Object.entries(whole.raised).reverse()) }));
  assert.ok(!sameLord(whole, { ...whole, level: whole.level + 1 }) && !sameLord(whole, { ...whole, name: '' }));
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

test('teams you saved come back, however many there are', async () => {
  const { cleanTeams } = await import('../useWorkshop.js');
  const team = (name) => ({ name, cells: { 8: 'peanut', 7: 'fuzzy' }, ace: 'peanut', level: 2, raised: {} });
  assert.deepEqual(cleanTeams([team('One'), team('Two'), team('Three')]).map(({ name, cells }) => [name, cells]), ['One', 'Two', 'Three'].map((name) => [name, { 8: 'peanut', 7: 'fuzzy' }]));
  assert.deepEqual(cleanTeams('odd'), []);
});
