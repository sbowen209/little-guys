/**
 * @file ui/scenery.js
 * @description What each place looks like when you stand in it, seen from the side. Scene.jsx draws it.
 * The three zones of a level have their own land, and the sky gets later as you climb: from morning to dusk.
 *
 *   land = { far, near, ground, water, leaf, trunk, mist, props }     colours are [light, middle, dark]
 *   prop = [picture, left in %, height in % of the screen, how far down it stands in %, turned]
 *          0 is on the far bank, 100 at the bottom of the screen
 */

export const SKIES = {
  start: ['#7fd0f7', '#e9f8e4', '#fff3c4'],
  1: ['#74c9f5', '#e2f6ea', '#fff3c4'],
  2: ['#5cbcf2', '#d8f1fb', '#fffbe6'],
  3: ['#6cbfe6', '#fdf0c4', '#ffd977'],
  4: ['#7f84cf', '#ffd3a0', '#ff9d5c'],
  5: ['#3f3f86', '#e98a78', '#ffb27a'],
  goal: ['#ffcf73', '#fff4d2', '#ffffff'],
};

const swamp = {
  far: ['#8fcf7b', '#6ab562', '#4c9850'],
  ground: ['#a4d765', '#79bb45', '#4e8f35'],
  water: ['#9df0c9', '#55cfa0', '#2fa385'],
  leaf: ['#93d15a', '#5fae45', '#35763a'],
  trunk: ['#a5784b', '#7a5433'],
  mist: '#d9ffe6',
};
const woods = {
  far: ['#7cbf66', '#549a50', '#3a7b45'],
  ground: ['#97c95a', '#6cab42', '#437f33'],
  water: null,
  leaf: ['#74b74a', '#458f3e', '#275f33'],
  trunk: ['#8d6440', '#5f4128'],
  mist: '#eaffd9',
};
const poison = {
  far: ['#a9b3e0', '#8288c9', '#6362a8'],
  ground: ['#a8c677', '#7ca35b', '#547a4c'],
  water: ['#d3c6ff', '#a591f0', '#7a62cf'],
  leaf: ['#b79bec', '#8a68cc', '#573d94'],
  trunk: ['#8b6a86', '#5d4463'],
  mist: '#ecd9ff',
};

const LANDS = {
  start: {
    ...swamp,
    props: [['fern_green', 5, 19, 34], ['aloe', 17, 13, 60], ['lotus', 10, 13, 84], ['bush', 35, 13, 6], ['bog_tree', 62, 28, 2], ['crystal_bud', 83, 15, 40], ['fern_purple', 94, 21, 58], ['thistle', 90, 19, 88]],
  },
  A: {
    ...swamp,
    props: [['bog_tree', 71, 30, 0], ['bush', 22, 12, 4], ['fern_green', 4, 24, 40], ['lotus', 12, 14, 86], ['aloe', 93, 19, 48], ['fern_green', 98, 27, 74, true], ['lotus', 88, 13, 92], ['pool_green', 50, 5, 58]],
  },
  B: {
    ...woods,
    props: [['bramble', 14, 24, 4], ['bush', 34, 15, 2], ['bramble', 82, 30, 3, true], ['bush', 63, 12, 2], ['dark_rose', 4, 21, 62], ['fern_green', 97, 24, 52], ['bramble', 99, 27, 92], ['bramble', 0, 23, 95, true]],
  },
  C: {
    ...poison,
    props: [['bog_tree', 24, 26, 0, true], ['crystal_bud', 79, 17, 8], ['fern_purple', 4, 25, 44], ['thistle', 95, 24, 54], ['crystal_bud', 9, 17, 90], ['petal_beast', 90, 15, 90], ['pool_purple', 50, 5, 58], ['bush', 58, 9, 2]],
  },
  goal: {
    ...woods,
    ground: ['#e5dcae', '#c9ba86', '#9a8a5c'],
    props: [['bush', 12, 15, 4], ['bush', 87, 15, 4, true], ['lotus', 7, 15, 62], ['lotus', 93, 15, 62, true], ['altar', 50, 17, 20], ['dark_rose', 21, 14, 88], ['dark_rose', 79, 14, 88, true]],
  },
};
/** Level 3 of the Woods is his lake, with the waterfall and what lives in it. */
const LAKE = { ...LANDS.B, water: ['#a9ecf5', '#58c6df', '#2c97bd'], lake: true, props: [['bramble', 9, 19, 5], ['bush', 30, 13, 4], ['bush', 70, 13, 4, true], ['bramble', 92, 21, 5, true], ['fern_green', 3, 22, 66], ['aloe', 97, 20, 66]] };

/** `place` is 'start', 'goal' or a zone such as '2A'. */
export function landOf(place) {
  if (place === 'start' || place === 'goal') return { ...LANDS[place], sky: SKIES[place], trees: place === 'goal' ? [] : undefined };
  const [level, zone] = place;
  return { ...(place === '3B' ? LAKE : LANDS[zone]), sky: SKIES[level] };
}
