/**
 * @file ui/stage/world.js
 * @description Draws the board: all 17 zones and the forest between them, alive. It draws what it is told and decides nothing.
 *
 *   world.draw(view) with view = { time, camera, width, height, known, tear, ring, glow, corner, mist, among, over }
 *     camera   { x, y, scale }        see layout.js
 *     known    21 numbers, 0 to 1     how far the mist is gone from each cell
 *     among    [thing]                stands on the ground, behind whatever stands lower
 *     over     [thing]                lies on top of the map, out of the mist
 *   thing = { art, x, y, w, h, turned, tone, sway, wait, shade, lift, at, sheet, turn }      x and y are its feet, or its middle if `flat`
 */

import { assetUrl } from '../../../utils/assets.js';
import { MAPS, PIECES_SHEET, TOKENS_SHEET } from '../../data/maps.js';
import { FIGHTS } from '../../data/swamp.js';
import { bind, buffer, program, texture } from './gl.js';
import { KIND, NUMBERS, PLACES, buildBoard, cellNumber, cellOf, copy, footOf } from './layout.js';
import { COPIES, GROUND, LIGHT, MIST, MOTE, MOTES, PICTURE, SCREEN } from './shaders.js';

const at = (path) => assetUrl(`images/adventure/${path}`);
const PLACE_PARTS = [[1, 4], [2, 4], [3, 4], [4, 4], [5, 1]];
const ACROSS = 6;
const DOWN = 8;

export function makeWorld(gl) {
  const ground = program(gl, SCREEN, GROUND);
  const pictures = program(gl, COPIES, PICTURE);
  const light = program(gl, SCREEN, LIGHT);
  const mist = program(gl, SCREEN, MIST);
  const motes = program(gl, MOTES, MOTE);

  const art = {
    pieces: texture(gl, at('world/pieces.webp')), tokens: texture(gl, at('world/tokens.webp')),
    grass: texture(gl, at('world/grass.webp'), { repeat: true }), water: texture(gl, at('world/water.webp'), { repeat: true }), shores: texture(gl, at('world/shores.png'), { mip: false, plain: true }),
  };
  /** Any other picture, fetched when it is first asked for. */
  const others = new Map();
  const picture = (path) => {
    if (!others.has(path)) others.set(path, texture(gl, path));
    return others.get(path);
  };

  const board = buildBoard();
  const copies = buffer(gl, board.data, PLACE_PARTS, { each: 1 });
  const one = buffer(gl, new Float32Array(NUMBERS), PLACE_PARTS, { each: 1, usage: gl.DYNAMIC_DRAW });

  const grid = [];
  for (let j = 0; j <= DOWN; j += 1) for (let i = 0; i <= ACROSS; i += 1) grid.push(i / ACROSS, j / DOWN);
  const corners = buffer(gl, new Float32Array(grid), [[0, 2]]);
  const order = [];
  for (let j = 0; j < DOWN; j += 1) for (let i = 0; i < ACROSS; i += 1) { const k = j * (ACROSS + 1) + i; order.push(k, k + 1, k + ACROSS + 1, k + 1, k + ACROSS + 2, k + ACROSS + 1); }
  const indices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  const screen = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2]]);
  const unit = buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [[0, 2]]);

  const shoreOf = new Float32Array(21).fill(-1);
  for (const id of PLACES) shoreOf[cellNumber(id)] = MAPS[id].shore;

  let now;
  const bare = () => { for (let i = 1; i < 6; i += 1) gl.disableVertexAttribArray(i); };
  const wide = () => [now.camera.x, now.camera.y, now.width / 2 / now.camera.scale, now.height / 2 / now.camera.scale];
  const cover = (it) => {
    gl.useProgram(it.made);
    bare();
    screen.point();
    gl.uniform4fv(it.at.u_view, wide());
    gl.uniform1f(it.at.u_time, now.time);
  };

  const beginPictures = () => {
    gl.useProgram(pictures.made);
    corners.point();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.uniform4fv(pictures.at.u_view, wide());
    gl.uniform1f(pictures.at.u_time, now.time);
    gl.uniform4fv(pictures.at.u_ring, now.ring ?? [0, 0, 0, 0]);
    gl.uniform1f(pictures.at.u_turn, 0);
    gl.uniform1f(pictures.at.u_reveal, 1);
    bind(gl, 1, art.water, pictures.at.u_water);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  const drawCopies = (from, to) => {
    if (to <= from) return;
    bind(gl, 0, art.pieces, pictures.at.u_sheet);
    copies.point(from);
    gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, to - from);
  };
  const drawNumbers = (sheet, numbers) => {
    bind(gl, 0, sheet, pictures.at.u_sheet);
    gl.bindBuffer(gl.ARRAY_BUFFER, one.made);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(numbers));
    one.point();
    gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, 1);
  };
  const drawThing = (thing) => {
    const { token, piece, src, x, y, turned = false, tone = [1, 1, 1, 1], sway = 0, wait = 0, shade = 0, lift = 0, flat = false, turn = 0, reveal = 1, kind = KIND.plain, more = 0 } = thing;
    const sheet = token ? art.tokens : piece ? art.pieces : picture(src);
    if (!sheet.ready) return;
    const from = token ? TOKENS_SHEET.at[token] : piece ? PIECES_SHEET.at[piece] : [0, 0, sheet.width, sheet.height];
    const size = token ? TOKENS_SHEET : piece ? PIECES_SHEET : sheet;
    const h = thing.h ?? (thing.w * from[3]) / from[2];
    const w = thing.w ?? (h * from[2]) / from[3];
    const middle = flat ? y : y - h / 2;
    if (shade) drawNumbers(sheet, copy(from, size, { x: x + lift * 0.5, y: middle + lift * 0.3, w, h, turned, sway, wait, kind: KIND.shadow, tone: [0, 0, 0, shade * tone[3]] }));
    if (turn) gl.uniform1f(pictures.at.u_turn, turn);
    if (reveal < 1) gl.uniform1f(pictures.at.u_reveal, reveal);
    drawNumbers(sheet, copy(from, size, { x, y: middle - lift, w, h, turned, sway, wait, tone, kind, more }));
    if (turn) gl.uniform1f(pictures.at.u_turn, 0);
    if (reveal < 1) gl.uniform1f(pictures.at.u_reveal, 1);
  };

  /** Where in a zone somebody belongs: after everything they stand in front of. */
  const placeAmong = (range, thing) => {
    let after = range[0];
    for (let i = range[0]; i < range[1]; i += 1) {
      const k = i * NUMBERS;
      const near = Math.abs(board.data[k] - thing.x) < Math.abs(board.data[k + 2]) / 2 + (thing.w ?? thing.h) / 2;
      if (board.data[k + 11] !== KIND.shadow && footOf(board.data, i) <= thing.y && near) after = i + 1;
    }
    return after;
  };

  const draw = (view) => {
    now = view;
    const [x, y, , tall] = wide();
    gl.disable(gl.CULL_FACE);

    gl.disable(gl.BLEND);
    cover(ground);
    bind(gl, 0, art.grass, ground.at.u_grass);
    bind(gl, 1, art.water, ground.at.u_water);
    bind(gl, 2, art.shores, ground.at.u_shores);
    gl.uniform1fv(ground.at.u_shore, shoreOf);
    gl.uniform1f(ground.at.u_fine, Math.min(1, view.camera.scale));
    gl.uniform4fv(ground.at.u_ring, view.ring ?? [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);

    beginPictures();
    const among = [...(view.among ?? [])].sort((a, b) => a.y - b.y);
    for (const { row, from, to, trees } of board.rows) {
      const middle = row * 560;
      if (Math.abs(middle - y) > tall + 420) continue;
      // Those who stand in this row, each at the spot in the order where they are in front of what is behind them.
      const here = among.filter((thing) => Math.round(thing.y / 560) === row);
      const cuts = here.map((thing) => {
        const zone = PLACES.find((id) => cellOf(id)[1] === row && Math.abs(thing.x - cellOf(id)[0] * 770) < 350);
        return [zone ? placeAmong(board.zones[zone], thing) : placeAmong(trees, thing), thing];
      }).sort((a, b) => a[0] - b[0]);
      let done = from;
      for (const [cut, thing] of cuts) { drawCopies(done, Math.max(done, cut)); done = Math.max(done, cut); drawThing(thing); }
      drawCopies(done, to);
    }

    cover(light);
    gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    bind(gl, 0, art.water, light.at.u_water);
    gl.uniform1fv(light.at.u_known, view.known);
    gl.uniform4fv(light.at.u_tear, view.tear ?? [0, 0, 0, 0]);
    gl.uniform4fv(light.at.u_glow, view.glow?.at ?? [0, 0, 1, 0]);
    gl.uniform3fv(light.at.u_glowColor, view.glow?.color ?? [0, 0, 0]);
    gl.uniform1f(light.at.u_corner, view.corner ?? 0.7);
    gl.uniform1f(light.at.u_dawn, view.dawn ?? 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    cover(mist);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    bind(gl, 0, art.water, mist.at.u_water);
    gl.uniform1fv(mist.at.u_known, view.known);
    gl.uniform4fv(mist.at.u_tear, view.tear ?? [0, 0, 0, 0]);
    gl.uniform1f(mist.at.u_much, view.mist ?? 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const level = Math.max(0, Math.min(5, 6 - y / 560));
    gl.useProgram(motes.made);
    bare();
    unit.point();
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform4fv(motes.at.u_view, wide());
    gl.uniform1f(motes.at.u_time, view.time);
    gl.uniform1f(motes.at.u_level, level);
    gl.uniform1f(motes.at.u_strong, Math.min(1, view.camera.scale * 1.2) * (0.5 + level * 0.1));
    gl.uniform3fv(motes.at.u_hue, x > 385 ? [0.72, 0.45, 1] : [0.45, 1, 0.55]);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 70);

    if (view.over?.length) { beginPictures(); for (const thing of view.over) drawThing(thing); }
  };

  /** The three you can meet in a zone. */
  const names = (id) => FIGHTS[id].map(({ name }) => name);

  return {
    draw, art, picture, names,
    /** For drawing things somewhere else than on the board. */
    look: (view) => { now = view; },
    drawThings: (things) => { beginPictures(); for (const thing of things) drawThing(thing); }, loaded: Promise.all(Object.values(art).map(({ loaded }) => loaded)),
  };
}
