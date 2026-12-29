/**
 * @file ui/stage/world.js
 * @description Draws the board: all 17 zones and the forest between them, alive. It draws what it is told and decides nothing.
 *
 *   world.draw(view) with view = { time, camera, width, height, corner, wide, among }
 *     camera   { x, y, scale }        see layout.js
 *     corner   how dark the corners are, and `wide`, from 0 to 1, how much of the map is in view
 *     only     the number of the zone the camera is close to, and `near`, from 0 to 1, how close: then there are only trees where the other zones are
 *     among    [thing]                stands on the ground, behind whatever stands lower
 *   thing = { src or piece, x, y, w, h, turned, tone, shade, turn }      x and y are its feet, or its middle if `flat`
 */

import { assetUrl } from '../../../utils/assets.js';
import { MAPS, PIECES_SHEET } from '../../data/maps.js';
import { bind, buffer, program, texture } from './gl.js';
import { KIND, NUMBERS, PLACES, buildBoard, cellNumber, cellOf, copy, footOf } from './layout.js';
import { COPIES, GROUND, LIGHT, PICTURE, SCREEN } from './shaders.js';

const at = (path) => assetUrl(`images/adventure/${path}`);
const PLACE_PARTS = [[1, 4], [2, 4], [3, 2], [4, 4], [5, 2]];
/** The fish under the water bends, and everything else is flat. */
const ACROSS = 4;
const DOWN = 1;

export function makeWorld(gl) {
  const ground = program(gl, SCREEN, GROUND);
  const pictures = program(gl, COPIES, PICTURE);
  const light = program(gl, SCREEN, LIGHT);

  const art = {
    pieces: texture(gl, at('world/pieces.webp')),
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
    gl.uniform1f(pictures.at.u_turn, 0);
    gl.uniform1f(pictures.at.u_only, now.only ?? 0);
    gl.uniform1f(pictures.at.u_near, now.near ?? 0);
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
    const { piece, src, x, y, turned = false, tone = [1, 1, 1, 1], wait = 0, shade = 0, flat = false, turn = 0, kind = KIND.plain, more = 0 } = thing;
    const sheet = piece ? art.pieces : picture(src);
    if (!sheet.ready) return;
    const from = piece ? PIECES_SHEET.at[piece] : [0, 0, sheet.width, sheet.height];
    const size = piece ? PIECES_SHEET : sheet;
    const h = thing.h ?? (thing.w * from[3]) / from[2];
    const w = thing.w ?? (h * from[2]) / from[3];
    const middle = flat ? y : y - h / 2;
    if (shade) drawNumbers(sheet, copy(from, size, { x, y: middle, w, h, turned, wait, kind: KIND.shadow, tone: [0, 0, 0, shade * tone[3]] }));
    if (turn) gl.uniform1f(pictures.at.u_turn, turn);
    drawNumbers(sheet, copy(from, size, { x, y: middle, w, h, turned, wait, tone, kind, more }));
    if (turn) gl.uniform1f(pictures.at.u_turn, 0);
  };

  /** Where in a zone somebody belongs: after everything they stand in front of. */
  const placeAmong = (range, thing) => {
    let after = range[0];
    for (let i = range[0]; i < range[1]; i += 1) {
      const k = i * NUMBERS;
      const near = Math.abs(board.data[k] - thing.x) < Math.abs(board.data[k + 2]) / 2 + (thing.w ?? thing.h) / 2;
      if (board.data[k + 9] !== KIND.shadow && footOf(board.data, i) <= thing.y && near) after = i + 1;
    }
    return after;
  };

  const draw = (view) => {
    now = view;
    const [, y, , tall] = wide();
    gl.disable(gl.CULL_FACE);

    gl.disable(gl.BLEND);
    cover(ground);
    bind(gl, 0, art.grass, ground.at.u_grass);
    bind(gl, 1, art.water, ground.at.u_water);
    bind(gl, 2, art.shores, ground.at.u_shores);
    gl.uniform1fv(ground.at.u_shore, shoreOf);
    gl.uniform1f(ground.at.u_fine, Math.min(1, view.camera.scale));
    gl.uniform1i(ground.at.u_only, view.only ?? 0);
    gl.uniform1f(ground.at.u_near, view.near ?? 0);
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
    gl.uniform1f(light.at.u_corner, view.corner ?? 0.7);
    gl.uniform1f(light.at.u_wide, view.wide ?? 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  return {
    draw, art, picture,
    drawThings: (things) => { beginPictures(); for (const thing of things) drawThing(thing); }, loaded: Promise.all(Object.values(art).map(({ loaded }) => loaded)),
  };
}
