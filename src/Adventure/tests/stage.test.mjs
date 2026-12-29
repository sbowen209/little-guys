/**
 * @file tests/stage.test.mjs
 * @description The show between a choice and its result: that it only ever plays towards what the rules said, and that
 * everything lies where it can be seen, on a desk and on a phone.
 *   node --test src/Adventure/tests/stage.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { KINDS_OF_PIECE, MAPS, PIECES_SHEET, TOKENS_SHEET } from '../data/maps.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, beginRun, choices } from '../rules/run.js';
import { isWide, placeOf, showFor } from '../ui/moments.js';
import { LEVELS_AT, NUMBERS, PLACES, SIDE, ZONE, buildBoard, cellNumber, centreOf, feetIn, isNarrowAt, onScreen, pickSpots, restIn, restToPick, roomBeside, smallIn, standIn, wholeIn } from '../ui/stage/layout.js';

const SCREENS = [[1440, 900], [1280, 720], [1920, 1080], [390, 844], [360, 640], [844, 390], [768, 1024]];

test('the styles and the sums agree on what a phone is', () => {
  assert.deepEqual([[390, 844], [768, 1024], [820, 1180], [844, 390], [1024, 768], [1024, 1366], [1440, 900]].map(([width, height]) => isNarrowAt(width, height)), [true, true, true, false, false, false, false]);
  for (const name of ['base', 'climb', 'show', 'fight']) assert.ok(readFileSync(new URL(`../ui/${name}.css`, import.meta.url), 'utf8').includes('@media (max-width: 699px), (max-width: 999px) and (orientation: portrait) {'), name);
});

test('thousands of choices, and every show says the same as the rules', () => {
  const random = seeded(8);
  const roll = diceFrom(random);
  const seen = new Set();
  for (let i = 0; i < 1500; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = { ...beginRun(id, 5, keptFor(newBook(), id), roll), ...(i % 2 ? { power: 420, luck: 2 } : {}) };
    while (!run.end) {
      const open = choices(run);
      const choice = open[Math.floor(random() * open.length)];
      const { run: next, beats } = act(run, choice, roll);
      const { moments: list, page: told } = showFor(choice, beats, run, next, random);
      const isAgain = choice === 'reroll' || choice === 'sacrifice';
      const was = isAgain ? run.undo.run : run;
      const about = `${choice} ${JSON.stringify(beats)}`;
      for (const moment of list) {
        const { kind, waits, ms, now, page } = moment;
        seen.add(kind);
        assert.ok(waits ? (page || kind === 'landed') && ms === 0 : ms > 0 && ms < (kind === 'cast' ? 8200 : 6000), `${kind} ${ms}`);
        assert.ok(now.hearts >= 0 && now.power >= 1 && Object.values(now.haul).every((n) => n > 0), about);
        if (kind === 'tokens') { const land = beats.find(({ type }) => type === 'land'); assert.deepEqual([moment.what, was.slots[moment.pick], moment.isClear], [land.what, land.what, was.done.includes(land.slot)]); }
        if (kind === 'roulette') moment.wheel.rows.forEach(({ tokens, pick }) => assert.ok(tokens[pick]));
        if (kind === 'paths') assert.ok(beats.some(({ type, level, zone }) => type === 'enter' && `${level}${zone}` === moment.options[moment.pick]));
        if (kind === 'clear') assert.equal(moment.how, next.clear);
        if (kind === 'bush') assert.equal(moment.enemy, next.fight.enemy.name);
        if (kind === 'harm') assert.ok(moment.n > 0 && moment.text);
        if (kind === 'whirl') { const { slots } = beats.find(({ type }) => type === 'whirl'); assert.deepEqual(moment.tokens.map(({ isGone }, i) => [isGone, slots.some(({ slot, isDone }) => slot === i && isDone)]), [0, 1, 2].map((i) => [was.done.includes(i), !was.done.includes(i) && next.done.includes(i)])); }
        if (kind === 'landed') assert.equal(moment.beat.end, beats.find(({ type }) => type === 'cast').end);
        // At the water there is only water, from the first ripple until everything was told.
        assert.equal(Boolean(moment.isFishing), ['pond', 'cast', 'landed'].includes(kind) || (beats.some(({ type }) => type === 'cast' || type === 'rod') && ['roulette', 'mini'].includes(kind)), kind);
      }
      // Whatever broke or came back is what the rules say, one after the other, and at the end you have what the run has.
      const harm = list.filter(({ kind }) => kind === 'harm').reduce((sum, { n }) => sum + n, 0);
      assert.equal(harm, beats.filter(({ type }) => type === 'hurt').reduce((sum, { n }) => sum + n, 0), about);
      const last = list.at(-1);
      // What is told beside the next question shows with the question.
      if (last && !next.end && !next.fight) assert.deepEqual([last.now.place, last.wide, ...(told ? [] : [last.now.hearts, last.now.power, last.now.haul, last.now.exp])], [placeOf(next), isWide(next), ...(told ? [] : [next.hearts, next.power, next.haul, next.exp])], about);
      if (told) assert.ok(next.ask && !told.isAsk, about);
      // You see every step of the way, and the camera is out before you walk.
      const walks = list.filter(({ kind }) => kind === 'walk');
      if (walks.length) assert.deepEqual([walks[0].from, walks.at(-1).to], [placeOf(was), placeOf(next)]);
      assert.ok(walks.every(({ wide }) => wide));
      assert.ok(list.filter(({ kind }) => ['tokens', 'roulette', 'bush', 'dive'].includes(kind) && choice !== 'support').every(({ wide }) => !wide), about);
      // Everything that was found stays until somebody has read it, unless the next question is asked on the same map.
      if (beats.some(({ type }) => type === 'find')) assert.ok(list.some(({ waits }) => waits) || next.ask || next.end || next.fight, about);
      // The page can only show the new run from where nothing is told before its time.
      const from = list.findIndex(({ commit }) => commit);
      if (from >= 0) { assert.ok(!next.end, about); assert.ok(list.slice(from).every(({ now }) => now.place === placeOf(next)), about); }
      if (next.fight && !list.some(({ kind }) => kind === 'scene')) assert.equal(from, -1);
      assert.equal(list.some(({ kind }) => kind === 'clear'), beats.some(({ type }) => type === 'clear'));
      assert.equal(list.some(({ kind }) => kind === 'defeated'), next.end === 'lost');
      if (next.end === 'lost' && !run.fight) assert.notEqual(list.at(-2)?.waits, true, 'nobody reads on after the last Heart');
      run = next;
    }
  }
  assert.deepEqual([...seen].sort(), ['affix', 'back', 'banner', 'bush', 'cast', 'chest', 'clash', 'clear', 'defeated', 'dive', 'gain', 'harm', 'landed', 'milk', 'mini', 'note', 'out', 'paths', 'pond', 'roulette', 'scene', 'sheet', 'tokens', 'trader', 'walk', 'whirl', 'won']);
});

test('all 17 maps are there, and every piece of them is on the sheet', () => {
  assert.equal(PLACES.length, 17);
  for (const id of [...Object.keys(FIGHTS), 'start', 'goal']) assert.ok(MAPS[id].pieces.length > 20, id);
  for (const kind of KINDS_OF_PIECE) assert.ok(PIECES_SHEET.at[kind], kind);
  const { data, count, rows } = buildBoard();
  assert.ok(data.every(Number.isFinite));
  assert.equal(rows.at(-1).to, count);
  // Every zone has its own pieces, which go when the camera is close to another one, and trees that stand there only then. They leave no gap.
  const copies = Array.from({ length: count }, (_, i) => ({ x: data[i * NUMBERS], y: data[i * NUMBERS + 1], w: Math.abs(data[i * NUMBERS + 2]), h: data[i * NUMBERS + 3], own: data[i * NUMBERS + NUMBERS - 1] }));
  for (const id of PLACES) {
    const trees = copies.filter(({ own }) => own === -cellNumber(id));
    assert.ok(copies.some(({ own }) => own === cellNumber(id)) && trees.length > 60, id);
    const c = centreOf(id);
    for (let dx = -320; dx <= 320; dx += 40) for (let dy = -220; dy <= 220; dy += 40) assert.ok(trees.some(({ x, y, w, h }) => Math.abs(x - c.x - dx) < w / 2 && Math.abs(y - c.y - dy) < h / 2), `${id} is bare at ${dx}, ${dy}`);
  }
});

test('the whole map is in view at every size, with your hero on it', () => {
  for (const [width, height] of SCREENS) {
    const camera = wholeIn(width, height);
    for (const id of PLACES.filter((one) => one.length === 2)) {
      const { x, y, scale } = onScreen(centreOf(id), width, height, camera);
      const [w, h] = [(ZONE.w * scale) / 2, (ZONE.h * scale) / 2];
      assert.ok(x - w >= 0 && x + w <= width && y - h >= 0 && y + h <= height - (isNarrowAt(width, height) ? 200 : 0), `${id} at ${width}x${height}`);
      assert.ok(w * 2 >= 76 && h * 2 >= 54, `${id} is ${Math.round(w * 2)} by ${Math.round(h * 2)} at ${width}x${height}: too small to press`);
    }
    for (const id of PLACES.filter((one) => one !== 'goal' || height >= 480)) { const at = smallIn(id); const { x, y, scale } = onScreen(at, width, height, camera); assert.ok(x > 0 && x < width && y - at.h * scale * 0.8 > 0 && y - at.h * scale * 0.4 < height, `hero in ${id} at ${width}x${height}`); }
  }
});

test('the list of pets lies beside the whole map where there is room, clear of the names of the levels, and else under a button', () => {
  for (let width = 700; width <= 2560; width += 20) for (let height = 480; height <= 1440; height += 40) {
    const room = roomBeside(width, height);
    // "Level 5" is up to 92 pixels wide, and ends so far left of the map.
    const names = onScreen({ x: centreOf('5A').x - ZONE.w / 2 - LEVELS_AT, y: 0 }, width, height, wholeIn(width, height)).x - 92;
    if (room) assert.ok(room >= SIDE.least && room <= SIDE.most && SIDE.from + room <= names, `${width}x${height}: ${SIDE.from + room} and ${names}`);
  }
  assert.deepEqual([[1440, 900], [1920, 1080], [1211, 908], [1024, 768], [390, 844], [844, 390], [768, 1024]].map(([width, height]) => roomBeside(width, height) > 0), [true, true, true, false, false, false, false]);
});

test('held upright, the names above the columns are clear of your name and Hearts', () => {
  for (const [width, height] of [[360, 640], [360, 740], [390, 664], [412, 780], [540, 720], [722, 961], [768, 1024]]) {
    const { y } = onScreen({ x: 0, y: centreOf('5A').y - ZONE.h / 2 - 34 }, width, height, wholeIn(width, height));
    assert.ok(y - 7 >= 60, `at ${Math.round(y)} on ${width}x${height}`);
  }
});

test('every zone is in the middle of the screen when you are in it, and most of it is in view', () => {
  for (const [width, height] of SCREENS) for (const id of PLACES) {
    const camera = restIn(id, width, height);
    const { x, y } = onScreen(centreOf(id), width, height, camera);
    assert.ok(Math.abs(x - width / 2) < 0.5 && Math.abs(y - height / 2) < 0.5, `${id} at ${width}x${height}`);
    const feet = onScreen(feetIn(id), width, height, camera);
    assert.ok(feet.x > 40 && feet.x < width - 40 && feet.y < height - 20 && feet.y - standIn(width, height).tall > 0, `hero in ${id} at ${width}x${height}`);
    assert.ok(camera.scale > wholeIn(width, height).scale * 2, 'closer than the whole map');
    assert.ok(camera.scale * ZONE.w < width * 1.45 && camera.scale * ZONE.h < height * 1.05, 'and not too close');
  }
});

test('all five heroes stand on the screen when you choose', () => {
  for (const [width, height] of [...SCREENS, [540, 720], [578, 770], [600, 800], [673, 841], [800, 900]]) {
    for (const [id, at] of Object.entries(pickSpots(width, height))) {
      for (const spot of [at, at.front]) {
        const { x, y, scale } = onScreen(spot, width, height, restToPick(width, height));
        assert.ok(x > at.h * scale * 0.25 && x < width - at.h * scale * 0.25 && y - at.h * scale > 0 && y < height, `${id} at ${width}x${height}: ${x} ${y}`);
      }
    }
  }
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
  // One of these comes with the first zone of its kind.
  for (const zone of ['a', 'b', 'c']) assert.ok(size(`images/adventure/world/fight-${zone}.webp`) < 480e3, zone);
  for (const name of ['bush', 'map', 'map_tall', 'chest_base', 'chest_lid', 'skull_poison', 'skull_toxic', 'camp']) assert.ok(size(`images/adventure/show/${name}.webp`) < 130e3, name);
  for (const name of ['fight', 'explore', 'treasure', 'clear', 'full']) assert.ok(existsSync(at(`images/adventure/badges/${name}.webp`)));
  for (const kind of Object.values(FIGHTS).flat()) assert.ok(kind.name);
  assert.equal(Object.keys(TOKENS_SHEET.at).length, 20);
});
