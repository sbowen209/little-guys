/**
 * @file tests/layout.test.mjs
 * @description The arena fits every screen: both grids stay between the bars, in the right
 * places, and readouts stay readable.   node --test src/SquadBattler/tests/layout.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, depthOf, rowOf } from '../rules/grid.js';
import { PLATE, arenaFor, readoutEnds } from '../ui/layout.js';
import { heightOf, tuckedBy } from '../ui/poses.js';
import { PETS } from '../data/pets.js';

const screen = (name, width, height, top, bottom) => ({ name, width, height, top, bottom });
const SCREENS = [
  screen('small phone', 320, 568, 84, 164), screen('phone', 375, 812, 84, 164), screen('large phone', 414, 896, 84, 164),
  screen('small phone on its side', 667, 375, 45, 59), screen('phone on its side', 812, 375, 45, 59),
  screen('tablet', 768, 1024, 60, 134), screen('tablet on its side', 1024, 768, 60, 134),
  screen('browser pane', 800, 600, 60, 134), screen('tall browser pane', 850, 900, 60, 134), screen('wide browser pane', 1000, 800, 60, 134),
  screen('laptop', 1280, 720, 58, 85), screen('desktop', 1920, 1080, 87, 127), screen('ultrawide', 3440, 1440, 116, 170), screen('monitor on its end', 1200, 1920, 58, 85),
];
const everyCell = (arena, visit) => { for (const side of [0, 1]) for (const cell of CELLS) visit(side, cell, arena.centre(side, cell), arena.corners(side, cell)); };

test('upright screens stack the squads, and others set them side by side', () => {
  for (const size of SCREENS) assert.equal(arenaFor(size).tall, size.height >= size.width, size.name);
});

test('every cell and readout stays on the screen and clear of the bars', () => {
  for (const size of SCREENS) {
    const arena = arenaFor(size);
    assert.ok(Math.abs(arena.width * arena.scale - size.width) < 1 && Math.abs(arena.height * arena.scale - size.height) < 1, `${size.name}: the arena fills the screen`);
    everyCell(arena, (side, cell, unit, corners) => {
      const where = `${size.name}, ${side ? 'b' : 'a'}${cell}`;
      for (const [x, y] of corners) {
        assert.ok(x >= 0 && x <= arena.width, `${where}: x ${x} of ${arena.width}`);
        assert.ok(y * arena.scale >= size.top && y * arena.scale <= size.height - size.bottom, `${where}: y ${y * arena.scale}`);
      }
      const half = (unit.plate * arena.readouts) / 2;
      assert.ok(unit.x - half >= -1 && unit.x + half <= arena.width + 1, `${where}: its readout is cut off`);
      assert.ok((unit.y + 50 - PLATE.over + PLATE.height * arena.readouts) * arena.scale <= size.height - size.bottom + 1, `${where}: its readout is under the bar`);
    });
  }
});

test('names are never smaller than 11 pixels, but for the smallest screens', () => {
  for (const size of SCREENS) {
    const { scale, readouts } = arenaFor(size);
    assert.ok(PLATE.name * scale * readouts >= (Math.min(size.width, size.height) < 350 ? 9 : 10.8), `${size.name}: ${(PLATE.name * scale * readouts).toFixed(1)}`);
  }
});

test('readouts next to each other do not overlap', () => {
  for (const size of SCREENS) {
    const arena = arenaFor(size);
    everyCell(arena, (side, cell, unit) => everyCell(arena, (otherSide, otherCell, other) => {
      if ((side === otherSide && cell === otherCell) || Math.abs(unit.y - other.y) > 1) return;
      assert.ok(Math.abs(unit.x - other.x) >= ((unit.plate + other.plate) / 2) * arena.readouts, `${size.name}: ${cell} and ${otherCell}`);
    }));
  }
});

test('nobody\'s head is behind the name and bars of whoever stands above it, and nobody is tiny', () => {
  for (const size of SCREENS) {
    const arena = arenaFor(size);
    everyCell(arena, (side, cell, unit) => {
      const head = unit.y + 50 - unit.tallest;
      assert.ok(unit.tallest * arena.scale > (size.width < 350 ? 30 : 58), `${size.name}: ${side ? 'b' : 'a'}${cell} may be ${(unit.tallest * arena.scale).toFixed(0)} high`);
      everyCell(arena, (_, __, other) => {
        const overlaps = Math.abs(unit.x - other.x) < 80 + (other.plate * arena.readouts) / 2;
        if (other.y < unit.y - 1 && overlaps) assert.ok(other.y + 50 - PLATE.over + PLATE.height * arena.readouts <= head, `${size.name}: ${side ? 'b' : 'a'}${cell}`);
      });
    });
  }
});

test('frontlines face each other, and rows stay in order', () => {
  for (const size of SCREENS) {
    const arena = arenaFor(size);
    // How far a unit is from the enemy, and where its row is, along whichever way the arena lies.
    const forward = (side, { x, y }) => (arena.tall ? -y : x) * (side ? -1 : 1);
    const across = ({ x, y }) => (arena.tall ? x : y);
    everyCell(arena, (side, cell, unit) => {
      for (const other of CELLS) {
        const its = arena.centre(side, other);
        if (rowOf(other) === rowOf(cell) && depthOf(other) > depthOf(cell)) assert.ok(forward(side, its) > forward(side, unit), `${size.name}: ${other} stands in front of ${cell}`);
        if (depthOf(other) === depthOf(cell) && rowOf(other) > rowOf(cell)) assert.ok(across(its) > across(unit), `${size.name}: row of ${other} after ${cell}`);
      }
    });
    for (const row of [7, 8, 9]) assert.ok(forward(0, arena.centre(0, row)) < -forward(1, arena.centre(1, row)), `${size.name}: the frontlines do not cross`);
  }
});

test('the head of Squash comes up to the top of the bar right above him, in front of it and of no other', () => {
  for (const screen of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 844, height: 390 }, { width: 390, height: 844 }]) {
    const arena = arenaFor({ ...screen, top: 60, bottom: 90 });
    const at = (id, side, cell, status = {}) => ({ uid: `${side}${cell}`, id, side, cell, alive: true, status });
    // Upright, whoever stands before him is above him on the screen.
    const [above, others] = arena.tall ? [['18'], [at('fluffy', 0, 7), at('shiva', 0, 5)]] : [['07'], [at('fluffy', 0, 9), at('shiva', 0, 5)]];
    const team = (status) => [at('fruit_punch', 0, 8, status), at('peanut', ...(arena.tall ? [1, 8] : [0, 7])), ...others];
    assert.deepEqual(Object.keys(tuckedBy(arena, team({}))), above, `${screen.width}`);
    const place = arena.unit(team({})[0]);
    const { y, scale } = place;
    const squash = PETS.fruit_punch;
    const head = y + (50 + squash.sink - heightOf(squash, place)) * scale;
    const ends = readoutEnds(arena, arena.unit(team({})[1]).y);
    const starts = ends - PLATE.height * arena.readouts;
    assert.ok(head >= starts - 0.01 && head < starts + 12, `${screen.width}: his head is ${(head - starts).toFixed(1)} below the top of it`);
    // In gold as well. With nobody above him he does not grow into what is at the top, and without him every bar is on top.
    assert.deepEqual(Object.keys(tuckedBy(arena, team({ simian: 1 }))), above);
    const first = arena.centre(arena.tall ? 1 : 0, arena.tall ? 2 : 7);
    assert.ok(heightOf(squash, first) * first.scale <= first.tallest + squash.sink * first.scale + 0.01);
    assert.deepEqual(tuckedBy(arena, team({}).slice(1)), {});
  }
});
