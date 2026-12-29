/**
 * @file tests/stage.test.mjs
 * @description The show between a choice and its result: that it only ever plays towards what the rules said, and that
 * everything lies where it can be seen, on a desk and on a phone.
 *   node --test src/Adventure/tests/stage.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { BADGES } from '../data/badges.js';
import { KINDS_OF_PIECE, MAPS, PIECES_SHEET, TOKENS_SHEET } from '../data/maps.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, choices, newRun, offerAllies } from '../rules/run.js';
import { enemiesAt, momentsFor, placeOf } from '../ui/moments.js';
import { PLACES, ZONE, buildBoard, centreOf, feetIn, isNarrowAt, onScreen, pickSpots, restIn, restToPick, tableIn, windowIn, wordsIn } from '../ui/stage/layout.js';
import { ARRIVING, arrivalOf, poseAt, surround } from '../ui/stage/arrivals.js';
import { solidFor } from '../ui/stage/metal.js';
import { CLAIMS_AT, LANDS_AT, THROW_MS, TURNS, claimAt, coinAt, faceAt, lightAt } from '../ui/stage/throw.js';

const SCREENS = [[1440, 900], [1280, 720], [1920, 1080], [390, 844], [360, 640], [844, 390], [768, 1024]];

test('the coin lies still with what was rolled on top, and shows the other two just before', () => {
  for (const slot of [0, 1, 2]) {
    assert.equal(faceAt(TURNS, slot), slot);
    assert.equal(new Set([0, 1, 2].map((back) => faceAt(TURNS - back, slot))).size, 3);
    for (let t = LANDS_AT; t <= THROW_MS; t += 10) assert.equal(coinAt(t).turn, TURNS);
  }
});

test('a special badge rises from its corner, and lies flat on the coin when it slams down', () => {
  assert.deepEqual(claimAt(0), { way: 0, high: 0 });
  for (const t of [CLAIMS_AT, CLAIMS_AT + 1, 5000]) assert.deepEqual(claimAt(t), { way: 1, high: 0 });
  let before = 0;
  for (let t = 0; t <= CLAIMS_AT; t += 10) { const { way, high } = claimAt(t); assert.ok(way >= before && high >= 0 && high <= 1); before = way; }
  assert.ok(claimAt(CLAIMS_AT * 0.5).high > 0.9);
});

test('the coin slows down, and never turns back', () => {
  let before = coinAt(301);
  const pace = [];
  for (let t = 320; t <= LANDS_AT; t += 20) {
    const now = coinAt(t);
    assert.ok(now.turn >= before.turn);
    pace.push(now.turn - before.turn);
    before = now;
  }
  assert.ok(pace[2] > pace.at(-6) * 3, 'fast first');
  // The last three sides can be read: each is up for a tenth of a second or more.
  const since = (half) => { let t = LANDS_AT; while (coinAt(t).turn > TURNS - half) t -= 1; return LANDS_AT - t; };
  assert.ok(since(1.5) - since(0.5) > 100 && since(2.5) - since(1.5) > 90, `${since(0.5)} ${since(1.5)} ${since(2.5)}`);
});

test('a light that chooses ends on what was chosen, and stays there', () => {
  for (const count of [2, 3, 6]) {
    for (let pick = 0; pick < count; pick += 1) {
      const { on, still } = lightAt(1000, 1000, count, pick);
      assert.deepEqual([on, still], [pick, true]);
      assert.equal(lightAt(0, 1000, count, pick).on, 0);
    }
  }
});

test('the styles and the sums agree on what a phone is', () => {
  assert.deepEqual([[390, 844], [768, 1024], [820, 1180], [844, 390], [1024, 768], [1024, 1366], [1440, 900]].map(([width, height]) => isNarrowAt(width, height)), [true, true, true, false, false, false, false]);
  for (const name of ['base', 'climb', 'fight']) assert.ok(readFileSync(new URL(`../ui/${name}.css`, import.meta.url), 'utf8').includes('@media (max-width: 699px), (max-width: 999px) and (orientation: portrait) {'), name);
});

test('every enemy arrives in a way of its own kind, and stands as always when it is there', () => {
  const art = readFileSync(new URL('../ui/art.js', import.meta.url), 'utf8');
  for (const [, name] of art.matchAll(/: enemy\('(\w+)'/g)) assert.ok(ARRIVING.includes(name), name);
  for (const name of ARRIVING) {
    const way = arrivalOf(name);
    const check = (it) => { for (const value of [it.x, it.y, it.w ?? it.h, ...(it.color ?? it.tone ?? [])]) assert.ok(Number.isFinite(value), name); };
    let drawn = 0;
    const tools = { spot: (it) => { drawn += 1; check(it); }, things: (list) => list.forEach((it) => { drawn += 1; check(it); }), folk: String };
    for (let came = 0; came < 1; came += 0.02) {
      const pose = poseAt(way, came);
      assert.ok(Object.values(pose).every(Number.isFinite) && pose.alpha >= 0 && pose.alpha <= 1 && pose.dark >= 0 && pose.dark <= 1 && pose.grow > 0 && pose.shake < 2, `${name} ${came}`);
      surround(way, tools, { came, time: came, enemy: { x: 900, y: 700, w: 300, h: 400 } });
    }
    assert.ok(way.length === 1 || drawn > 0, name);
    // No jump at the end: just before it is there, it is as good as there.
    const [near, there] = [poseAt(way, 0.999), poseAt(way, 1)];
    assert.deepEqual(there, { alpha: 1, dark: 0, lean: 0, dx: 0, up: 0, grow: 1, shake: 0 });
    for (const key of Object.keys(there)) assert.ok(Math.abs(near[key] - there[key]) < 0.01, `${name} ${key} ${near[key]}`);
  }
});

test('there is a shape for every die, and its numbers fit on it', () => {
  for (let sides = 3; sides <= 20; sides += 1) {
    const shape = solidFor(sides);
    assert.ok([4, 6, 8, 20].includes(shape) && shape >= sides, `d${sides}`);
    if (sides <= 6 && sides !== 4 && sides !== 5) assert.equal(shape % sides, 0, `d${sides} has every number equally often`);
  }
});

test('thousands of choices, and every show says the same as the rules', () => {
  const random = seeded(8);
  const roll = diceFrom(random);
  const seen = new Set();
  for (let i = 0; i < 1500; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = { ...offerAllies(newRun(id, 5, keptFor(newBook(), id)), roll), ...(i % 2 ? { power: 420, luck: 2 } : {}) };
    while (!run.end) {
      const open = choices(run);
      const choice = open[Math.floor(random() * open.length)];
      const { run: next, beats } = act(run, choice, roll);
      const list = momentsFor(choice, beats, run, next);
      for (const moment of list) {
        seen.add(moment.kind);
        assert.ok(moment.ms > 0 && moment.ms < 4000, `${moment.kind} ${moment.ms}`);
        if (moment.kind === 'throw') { const land = beats.find(({ type }) => type === 'land'); assert.deepEqual([moment.what, moment.slots[moment.slot]], [land.what, land.what]); }
        if (moment.kind === 'stalk') assert.equal(moment.enemies[moment.pick], next.fight.enemy.name);
        if (moment.kind === 'stamp') assert.equal(moment.id, next.badges[moment.now.place]);
        if (moment.kind === 'claim') { assert.equal(moment.id, next.badges[moment.now.place]); assert.equal(BADGES[moment.id].kind, moment.what); assert.ok(CLAIMS_AT < moment.ms * 0.6); }
        if (moment.kind === 'seek') assert.equal(moment.pick + 1, beats.find(({ type }) => type === 'find').pick);
        if (moment.kind === 'paths') assert.ok(beats.some(({ type, level, zone }) => type === 'enter' && `${level}${zone}` === moment.options[moment.pick]));
        if (moment.kind === 'event') assert.ok(moment.now.hearts >= 0 && moment.now.power >= 0, moment.beat.type);
        if (moment.kind === 'slam') assert.equal(moment.how, next.clear);
        if (moment.kind === 'cross') assert.equal(next.fallen[moment.place], run.fight.enemy.name);
      }
      const flights = list.filter(({ kind }) => kind === 'flight');
      if (flights.length) assert.deepEqual([flights[0].from, flights.at(-1).to], [placeOf(choice === 'reroll' || choice === 'sacrifice' ? run.undo.run : run), placeOf(next)]);
      const last = list.findLast(({ now }) => now);
      if (last && !next.end) assert.deepEqual([last.now.hearts, last.now.power], [next.hearts, next.power], `${choice} ${JSON.stringify(beats)}`);
      if (!list.some(({ kind }) => kind === 'event' || kind === 'scene')) { const total = list.reduce((sum, { ms }) => sum + ms, 0); assert.ok(total < 9000, `${choice} takes ${total} ms`); }
      assert.equal(list.some(({ kind }) => kind === 'slam'), beats.some(({ type }) => type === 'clear'));
      run = next;
    }
  }
  assert.deepEqual([...seen].sort(), ['chest', 'claim', 'cross', 'event', 'flight', 'paths', 'plunge', 'reveal', 'scene', 'seek', 'slam', 'stalk', 'stamp', 'surface', 'throw']);
});

test('every place can say who lives beside it, also where nobody does', () => {
  // Whoever went home stands in the clearing, and still knows the zone they came from. A refresh there broke the page once.
  for (const id of PLACES) assert.equal(enemiesAt({ ...newRun('gil'), level: 3, zone: 'A', end: 'home' }, id).length, id.length === 2 ? 3 : 0, id);
});

test('all 17 maps are there, and every piece of them is on the sheet', () => {
  assert.equal(PLACES.length, 17);
  for (const id of [...Object.keys(FIGHTS), 'start', 'goal']) assert.ok(MAPS[id].pieces.length > 20, id);
  for (const kind of KINDS_OF_PIECE) assert.ok(PIECES_SHEET.at[kind], kind);
  const { data, count, rows } = buildBoard();
  assert.ok(data.every(Number.isFinite));
  assert.equal(rows.at(-1).to, count);
});

test('hero, badges, coin and CLEAR lie inside what you see, and the coin does not land on the hero', () => {
  for (const [width, height] of SCREENS) {
    for (const id of PLACES) {
      const w = windowIn(id, width, height);
      const c = centreOf(id);
      const [x0, x1, y0, y1] = [c.x - ZONE.w / 2 + w.x0, c.x - ZONE.w / 2 + w.x1, c.y - ZONE.h / 2 + w.y0, c.y - ZONE.h / 2 + w.y1];
      const inside = (x, y, r, what) => assert.ok(x - r >= x0 - 2 && x + r <= x1 + 2 && y - r >= y0 - 2 && y + r <= y1 + 2, `${what} in ${id} at ${width}x${height}: ${x} ${y} ${r} not in ${x0} ${x1} ${y0} ${y1}`);
      const table = tableIn(id, width, height);
      const feet = feetIn(id);
      assert.ok(feet.x > x0 + 30 && feet.x < x1 - 30 && feet.y < y1 && feet.y - 110 > y0, `hero in ${id} at ${width}x${height}`);
      for (let i = 0; i < 3; i += 1) for (const done of [false, true]) { const at = table.slot(i, done); inside(at.x, at.y, table.badge / 2, 'badge'); }
      inside(table.clear.x, table.clear.y, table.big / 2, 'clear');
      inside(table.special.x, table.special.y, table.big / 2, 'special');
      inside(table.land.x, table.land.y, table.radius * 0.9, 'coin');
      const covers = Math.abs(table.land.x - feet.x) < table.radius + 20 && table.land.y + table.radius > feet.y - 100 && table.land.y - table.radius < feet.y;
      assert.ok(!covers, `coin on the hero in ${id} at ${width}x${height}`);
    }
  }
});

test('on a phone the words about what happened leave it, the hero and the large badges free', () => {
  for (const [width, height] of [[390, 844], [430, 932]]) for (const id of PLACES.filter((one) => one.length === 2)) {
    const { land, radius, feet, special, big } = tableIn(id, width, height);
    const [found, stands, corner] = [land, feet, special].map((at) => onScreen(id, at, width, height));
    for (const hasBadge of [false, true]) {
      const { at, y } = wordsIn(id, width, height, hasBadge);
      // Two lines and their leather are 78 pixels high, and with a title 108.
      const [top, bottom] = at === 'low' ? [height - 186 - 108, height - 186] : at === 'high' ? [74, 152] : [y, y + 108];
      assert.ok(top > stands.y - 20 || bottom <= found.y - radius * found.scale * 0.6 + 2, `${id} ${at} covers what was found`);
      assert.ok(top > stands.y - 20 || bottom < stands.y - 120 * stands.scale, `${id} ${at} covers the hero`);
      if (hasBadge) assert.ok(bottom <= corner.y - (big / 2) * corner.scale + 8, `${id} ${at} covers the badge`);
    }
  }
});

test('all five heroes stand on the screen when you choose', () => {
  for (const [width, height] of SCREENS) {
    for (const [id, at] of Object.entries(pickSpots(width, height))) {
      for (const spot of [at, at.front]) {
        const { x, y, scale } = onScreen('start', spot, width, height, restToPick(width, height));
        assert.ok(x > 10 && x < width - 10 && y - at.h * scale > 0 && y < height, `${id} at ${width}x${height}: ${x} ${y}`);
      }
    }
  }
  assert.ok(restIn('start', 1440, 900).scale > 1);
});

test('pictures of the board, the kit and all badges are there, and nobody waits for more than 2 MB', () => {
  const at = (path) => new URL(`../../../public/${path}`, import.meta.url);
  const size = (path) => readFileSync(at(path)).length;
  const first = ['pieces.webp', 'tokens.webp', 'grass.webp', 'water.webp', 'shores.png'].map((name) => `images/adventure/world/${name}`)
    .concat(['plaque', 'frame', 'leather', 'medal-blue', 'medal-slate'].map((name) => `images/adventure/kit/${name}.webp`))
    .concat(readdirSync(at('images/adventure/heroes')).map((name) => `images/adventure/heroes/${name}`))
    .concat(readdirSync(at('fonts/adventure')).filter((name) => name.endsWith('woff2')).map((name) => `fonts/adventure/${name}`));
  const total = first.reduce((sum, path) => sum + size(path), 0);
  assert.ok(total < 2e6, `${Math.round(total / 1000)} KB`);
  for (const name of ['fight', 'explore', 'treasure', 'clear', 'full']) assert.ok(existsSync(at(`images/adventure/badges/${name}.webp`)));
  for (const kind of Object.values(FIGHTS).flat()) assert.ok(kind.name);
  assert.equal(Object.keys(TOKENS_SHEET.at).length, 20);
});
