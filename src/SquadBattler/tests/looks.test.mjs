/**
 * @file tests/looks.test.mjs
 * @description Everything a fight can show has a picture: every move, every status and everything a
 * passive counts. And what is counted is what happened.
 * node --test src/SquadBattler/tests/looks.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simulate, unitDef } from '../rules/simulate.js';
import { flat } from '../rules/levels.js';
import { CELLS } from '../rules/grid.js';
import { createRng } from '../../Pets/engine/rng.js';
import { PETS } from '../data/pets.js';
import { ENEMIES } from '../data/enemies.js';
import { MINIONS } from '../data/minions.js';
import { regionOf } from '../data/regions.js';
import { PASSIVES } from '../data/passives.js';
import { STATUSES, kindOf } from '../data/statuses.js';
import { STATUS_ORDER } from '../ui/describe.js';
import { LOOKS } from '../ui/looks.js';
import { countsOf, furyOf, isEndless, shownAs, wornBy } from '../ui/poses.js';

const UNITS = { ...PETS, ...ENEMIES };
/** On Windows, Git can check a file out with other line endings. */
const read = (file) => readFileSync(new URL(`../ui/${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
/** The names in a table of a component file, which Node cannot load: `const NAME = {` down to `};`. */
const namesIn = (file, table) => {
  const [, body] = read(file).split(`const ${table} = {\n`);
  assert.ok(body, `${file} has no ${table}`);
  return [...body.split('\n};')[0].matchAll(/^ {2}(?:'([^']+)'|(\w+)):/gm)].map(([, quoted, plain]) => quoted ?? plain);
};

test('every move has a look, and everything a look names is drawn', () => {
  for (const [id, { attack, special }] of Object.entries({ ...UNITS, ...MINIONS })) {
    for (const move of [attack, special]) assert.ok(LOOKS[move.vfx], `${id} has no look for ${move.name}: ${move.vfx}`);
  }
  const drawn = {
    strike: namesIn('Strikes.jsx', 'MARKS'), behind: namesIn('Behind.jsx', 'GROUNDS'), mark: namesIn('Fx.jsx', 'MARKS'),
    // Those of the swamp creatures of the Redux are in a file of their own.
    passage: ['Strikes.jsx', 'Swamp.jsx'].flatMap((file) => [...read(file).split('const PASSAGES = {')[1].split('};')[0].matchAll(/(\w+): /g)].map(([, name]) => name)),
  };
  for (const [vfx, look] of Object.entries(LOOKS)) {
    for (const [part, names] of Object.entries(drawn)) assert.ok(!look[part] || names.includes(look[part]), `${vfx}: ${part} ${look[part]} is not drawn`);
  }
  // Nothing is drawn that no move uses.
  for (const part of ['strike', 'behind', 'passage']) {
    for (const name of drawn[part]) assert.ok(Object.values(LOOKS).some((look) => look[part] === name), `no look uses the ${part} ${name}`);
  }
});

test('no two pets of Konga fight alike, and no special looks like a basic attack', () => {
  // A variant fights like the pet it comes from: Hellberus bites like Cerberus.
  const konga = Object.keys(UNITS).filter((id) => regionOf(id) === 'Konga' && !UNITS[id].variantOf);
  assert.equal(konga.length, 27);
  const basics = konga.map((id) => UNITS[id].attack.vfx);
  const specials = konga.map((id) => UNITS[id].special.vfx);
  assert.equal(new Set(basics).size, 27, `basic attacks: ${basics}`);
  assert.equal(new Set(specials).size, 27, `specials: ${specials}`);
  // Watthog's special is its lightning again, only longer.
  assert.deepEqual(specials.filter((vfx) => basics.includes(vfx)), ['zap']);
});

test('no two farm pets fight alike either, but for Lovey and Dovey, who blow the same bubbles', () => {
  const farm = Object.values(PETS);
  const basics = farm.map(({ attack }) => attack.vfx);
  assert.deepEqual(basics.filter((vfx, i) => basics.indexOf(vfx) !== i), ['bubbles']);
  assert.equal(new Set(farm.map(({ special }) => special.vfx)).size, farm.length);
  assert.ok(!farm.some(({ special }) => basics.includes(special.vfx)));
});

test('a special that hits nobody has a picture of its own', () => {
  const casts = namesIn('Moments.jsx', 'CASTS');
  for (const [id, { special }] of Object.entries(UNITS)) {
    if (regionOf(id) !== 'Konga' || !['support', 'curse'].includes(special.attack)) continue;
    assert.ok(casts.includes(special.vfx) || LOOKS[special.vfx].behind, `${id}: ${special.vfx}`);
  }
});

test('every status has a kind, an icon and a place among the badges', () => {
  const icons = [...namesIn('StatusIcon.jsx', 'FILLED'), ...namesIn('StatusIcon.jsx', 'LINES')];
  for (const [key, { label, hex }] of Object.entries(STATUSES)) {
    assert.ok(['good', 'turn', 'harm', 'weak'].includes(kindOf(key)), key);
    assert.equal(kindOf(key) === 'good', Boolean(STATUSES[key].good), key);
    assert.ok(icons.includes(key), `${label} has no icon`);
    assert.match(hex, /^#[0-9a-f]{6}$/, key);
    assert.ok(STATUS_ORDER.includes(key), `${label} is not in STATUS_ORDER`);
  }
  for (const [id, { tally, tag }] of Object.entries(PASSIVES)) {
    for (const badge of [tally, tag]) if (badge) assert.ok(icons.includes(badge.icon), `${id}: ${badge.icon} is not an icon`);
  }
});

test('a unit wears at most four things for its statuses, one in each place, and all of them are drawn', () => {
  const pieces = read('Worn.jsx').split('const PIECES = {')[1].split('\n};')[0];
  const live = Object.keys(STATUSES).filter((key) => !STATUSES[key].retired);
  const all = Object.fromEntries(live.filter((key) => key !== 'tantrum').map((key) => [key, 1]));
  assert.equal(wornBy({ alive: true, status: all }).split(' ').length, 4);
  assert.equal(wornBy({ alive: false, status: all }), '');
  for (const key of live) {
    const worn = wornBy({ alive: true, status: { [key]: 1 } });
    if (worn && key !== 'tantrum') { assert.equal(worn, `${key}1`); assert.match(pieces, new RegExp(`\\b${key}: `), `${key} is worn but not drawn`); }
  }
  // The same place on the body: the more important one is worn.
  assert.equal(wornBy({ alive: true, status: { curse: 1, stun: 1 } }), 'stun1');
  assert.equal(wornBy({ alive: true, status: { damp: 2, burn: 5 } }), 'burn3');
});

/** Fights with one pet in them for sure, and nine others at random. */
const fightsWith = (id, count) => {
  const rng = createRng(77);
  const pick = (list) => list.splice(Math.floor(rng.float() * list.length), 1)[0];
  return Array.from({ length: count }, (_, i) => {
    const pool = Object.keys(UNITS).filter((other) => other !== id);
    const team = (size) => { const cells = [...CELLS]; return Array.from({ length: size }, () => ({ id: pick(pool), cell: pick(cells), level: 3 })); };
    const mates = team(4);
    const cell = CELLS.find((n) => !mates.some((mate) => mate.cell === n));
    return simulate({ teamA: [{ id, cell, level: 3 }, ...mates], teamB: team(5), seed: i + 1 });
  });
};
/** Visits every beat with the pet as it was before and as it is after. */
const follow = (id, count, visit) => {
  for (const { beats } of fightsWith(id, count)) {
    const { uid } = beats[0].units.find((u) => u.id === id);
    const at = (beat) => beat.units.find((u) => u.uid === uid);
    for (let i = 1; i < beats.length; i++) visit({ beat: beats[i], was: at(beats[i - 1]), now: at(beats[i]), uid, hit: beats[i].hits.find((h) => h.uid === uid) });
  }
};

test('Squash looks as angry as the debuffs on it make it, and golden once it is a Super Simian', () => {
  let [angry, golden] = [0, 0];
  follow('fruit_punch', 40, ({ now }) => {
    if (!now.alive) { assert.equal(furyOf(now), 0); return; }
    const peeved = now.tallies.peeved_off ?? 0;
    assert.equal(furyOf(now) > 0, peeved > 0);
    if (peeved) angry += 1;
    assert.equal(shownAs(now).art, now.status.simian ? PETS.fruit_punch.forms.simian.art : PETS.fruit_punch.art);
    if (now.status.simian) { golden += 1; assert.equal(shownAs(now).name, 'Squash'); }
  });
  assert.ok(angry > 100 && golden > 100, `${angry} and ${golden}`);
  assert.deepEqual([0, 4, 16, 30, 60].map((n) => furyOf({ alive: true, tallies: { peeved_off: n } })), [0, 1, 2, 3, 3]);
  const [squash, balto] = ['fruit_punch', 'balto'].map((id) => ({ id, alive: true }));
  assert.deepEqual([isEndless([squash, balto]), isEndless([balto]), isEndless([{ ...squash, alive: false }]), isEndless([{ ...squash, alive: false, fading: true }])], [true, false, false, true]);
});

test('Night of the Chupacabra counts its own knockouts', () => {
  let feasts = 0;
  follow('famine_wolf', 60, ({ beat, was, now, uid }) => {
    // It shows nothing while it waits for a last turn.
    if (!now.alive || !was.tallies) return;
    const gained = (now.tallies.night_of_the_chupacabra ?? 0) - (was.tallies?.night_of_the_chupacabra ?? 0);
    const felled = beat.type === 'impact' && beat.actor === uid ? beat.hits.filter((h) => (h.ko || h.statuses.includes('last_stand')) && h.uid[0] !== uid[0] && !['decoy', 'minion'].some((kind) => beat.units.find((u) => u.uid === h.uid)[kind])).length : 0;
    assert.equal(gained, felled, beat.type);
    feasts += gained;
  });
  assert.ok(feasts > 10);
});

test('Shunting Swipe counts to its third basic attack, which adds Shunt', () => {
  let shunts = 0;
  follow('bellybummer', 60, ({ beat, was, now, uid }) => {
    if (!now.alive || !was.tallies) return;
    const [before, after] = [was.tallies?.shunting_swipe ?? 0, now.tallies.shunting_swipe ?? 0];
    if (after === before) return;
    assert.ok(beat.type === 'impact' && beat.actor === uid && !beat.special, `${beat.type} ${beat.name ?? ''}`);
    assert.equal(after, (before + 1) % PASSIVES.shunting_swipe.tally.most);
    if (after !== 0) return;
    const target = beat.hits.find((h) => h.uid === beat.target);
    assert.ok(target.ko || target.statuses.some((s) => ['shunt', 'immune'].includes(s)), JSON.stringify(target.statuses));
    shunts += 1;
  });
  assert.ok(shunts > 20);
});

test('a fight recorded before a passive was changed can still be shown', () => {
  // Squash was Fruit Punch, with Spiked and Punch Drunk.
  const old = { id: 'fruit_punch', alive: true, status: { punch_drunk: 3 }, tallies: { spiked: 4, rough_and_tumble: 2 } };
  assert.deepEqual(countsOf(old), []);
  assert.deepEqual([wornBy(old), furyOf(old), shownAs(old).name], ['', 0, 'Squash']);
  assert.deepEqual(countsOf({ tallies: { nine_lives: 5 } }).map(({ id, count }) => [id, count]), [['nine_lives', 5]]);
  // What it did is still drawn.
  for (const vfx of ['fist', 'quake', 'bolt', 'bite', 'orb', 'rain', 'beam']) assert.ok(LOOKS[vfx], vfx);
  assert.ok(STATUSES.punch_drunk.retired);
});

test('what a count says is what the passive does', () => {
  const amount = (might) => (n) => flat({ might }, n);
  const said = (id, n, might = 1) => PASSIVES[id].tally.say(n, amount(might));
  const self = { memo: {}, might: 1.3, status: { stun: { amount: 1 }, poison: { amount: 3 } } };
  const more = PASSIVES.peeved_off.tally.count(self);
  assert.equal(PASSIVES.peeved_off.dealt({ self }).toFixed(2), (1 + more / 100).toFixed(2));
  assert.match(said('peeved_off', more), new RegExp(`^Does ${more}% more`));
  assert.equal(said('shunting_swipe', 2), 'Its next basic attack adds Shunt');
  for (const id of Object.keys(UNITS)) for (const key of unitDef(id).passives) if (PASSIVES[key].tally) assert.ok(PASSIVES[key].tally.label);
});
