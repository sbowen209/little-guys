/**
 * @file ui/stage/arrivals.js
 * @description How each enemy comes out of the dark: flying, prowling, growing out of the mud, or as a chest that is none. Only sums, and a few of
 * the friend's own things around it, so any instant can be looked at and a test can hold it to the end: there it stands as always.
 *
 *   poseAt(way, came)   `came` from 0 to 1. { alpha, dark, lean, dx, up, grow, shake }: dx in widths of the screen, up and grow in its own height
 *   surround(way, tools, { came, enemy, time })     what is around it
 */

import { clamp, ease, mix } from './gl.js';

const chance = (n) => { const x = Math.sin(n * 91.3 + 1.7) * 43758.5453; return x - Math.floor(x); };
const each = (n, make) => Array.from({ length: n }, (_, i) => make(i, chance(i), chance(i + 40), chance(i + 80)));
const lit = (color, much) => color.map((c) => c * much);
/** Something that is there in the middle, and gone at both ends. */
const during = (came, from, to) => Math.sin(Math.PI * clamp((came - from) / (to - from)));

const REST = { alpha: 1, dark: 0, lean: 0, dx: 0, up: 0, grow: 1, shake: 0 };
const outline = (came, from = 0.44, to = 0.80) => 1 - ease(from, to, came);

const WAYS = {
  /** Down out of the dark, from side to side. */
  flies: (came) => { const e = ease(0.08, 0.72, came); return { alpha: ease(0.08, 0.3, came), dark: outline(came), up: (1 - e) * 0.75, dx: Math.sin(came * 15) * 0.035 * (1 - e) + (1 - e) * 0.06, lean: 0.10 * Math.cos(came * 15) * (1 - e) }; },
  /** Low, and from the side. */
  prowls: (came) => { const e = ease(0.10, 0.70, came); return { alpha: ease(0.10, 0.34, came), dark: outline(came, 0.5, 0.86), dx: (1 - e) * 0.24, lean: 0.12 * (1 - ease(0.5, 0.95, came)), up: 0.012 * Math.abs(Math.sin(came * 20)) * (1 - e) }; },
  /** One heavy step after the other. */
  strides: (came) => { const steps = clamp((came - 0.10) / 0.56) * 3; const at = Math.min(3, Math.floor(steps) + ease(0.25, 0.8, steps % 1)); const beat = steps < 3 ? Math.exp(-(steps % 1) * 9) * (steps > 0.9 ? 1 : 0) : Math.exp(-(came - 0.66) * 34); return { alpha: ease(0.10, 0.3, came), dark: outline(came, 0.55, 0.88), dx: (1 - at / 3) * 0.16, lean: 0.05 * (1 - ease(0.6, 0.9, came)), shake: came < 1 ? beat * 0.7 : 0 }; },
  /** Up out of the ground. */
  grows: (came) => { const e = ease(0.14, 0.70, came); return { alpha: ease(0.12, 0.26, came), dark: outline(came, 0.40, 0.82), grow: 0.18 + 0.82 * e + 0.05 * Math.sin(Math.PI * clamp((came - 0.55) / 0.35)), shake: during(came, 0.14, 0.62) * 0.30 }; },
  /** Out of what floats about, until it is there. */
  gathers: (came) => ({ alpha: ease(0.34, 0.72, came), dark: outline(came, 0.58, 0.9), grow: mix(1.16, 1, ease(0.34, 0.78, came)), shake: during(came, 0.4, 0.8) * 0.18 }),
  /** It lands, and everybody feels it. */
  drops: (came) => { const fall = clamp((came - 0.20) / 0.20); const since = came - 0.40; return { alpha: ease(0.18, 0.24, came), dark: outline(came, 0.45, 0.85), up: (1 - fall * fall) * 1.3, lean: 0, grow: since > 0 ? 1 - 0.07 * Math.exp(-since * 16) * Math.cos(since * 40) : 1, shake: since > 0 && came < 1 ? 1.6 * Math.exp(-since * 13) : 0 }; },
  /** A chest, until it is not. */
  opens: (came) => ({ alpha: came > 0.56 ? 1 : 0, dark: 0, grow: came > 0.56 ? 1 + 0.16 * Math.exp(-(came - 0.56) * 20) * (came < 1 ? 1 : 0) : 1, shake: came > 0.56 && came < 1 ? 1.5 * Math.exp(-(came - 0.56) * 15) : 0 }),
};

const SLUDGE = [0.56, 0.76, 0.05];
const SPARK = [0.45, 1, 0.20];

/** What each brings along, on top of how it comes. */
const around = {
  drips: ({ spot }, { came, enemy }) => each(9, (i, r, q, s) => { const fall = clamp((came - 0.18 - r * 0.34) / 0.16); if (fall > 0 && fall < 1) spot({ x: enemy.x + (q - 0.5) * enemy.w * 0.7, y: mix(enemy.y - enemy.h * (0.5 + 0.3 * s), enemy.y, fall * fall), w: enemy.h * 0.02, h: enemy.h * (0.03 + 0.05 * fall), color: [...SLUDGE, 0.95], shape: 1, soft: 0.3 }); }),
  brambles: ({ things }, { came, enemy }) => things(each(7, (i, r) => { const up = ease(0.10 + r * 0.16, 0.32 + r * 0.18, came) * (1 - ease(0.72, 0.98, came)); return { piece: 'bramble', x: enemy.x + (i / 6 - 0.5) * enemy.w * 1.15, y: enemy.y + enemy.h * (0.03 + 0.05 * (i % 2)), w: enemy.h * 0.34, h: Math.max(1, enemy.h * 0.42 * up), turned: Boolean(i % 2), sway: 4, shade: 0.6, tone: [0.8, 0.8, 0.8, clamp(up * 3)] }; }).filter(({ h }) => h > 2)),
  mud: ({ spot }, { came, enemy }) => each(14, (i, r, q, s) => { const fly = clamp((came - 0.14 - q * 0.30) / 0.24); if (fly > 0 && fly < 1) spot({ x: enemy.x + (r - 0.5) * enemy.w * (0.5 + fly * 1.1), y: enemy.y - Math.sin(Math.PI * fly) * enemy.h * (0.18 + 0.36 * s), w: enemy.h * (0.02 + 0.03 * s), color: [0.07, 0.06, 0.03, 0.95], shape: 1, soft: 0.35 }); }),
  water: ({ spot }, { came, enemy }) => { for (let i = 0; i < 3; i += 1) { const e = clamp((came - 0.10 - i * 0.13) / 0.36); if (e > 0 && e < 1) spot({ x: enemy.x, y: enemy.y, w: enemy.w * (0.3 + 0.9 * e), h: enemy.h * (0.05 + 0.15 * e), color: lit([0.45, 0.95, 0.85], 0.8 * (1 - e)), shape: 2, soft: 0.12, add: true }); } },
  fog: ({ things }, { came, enemy }) => { const much = during(came, 0.06, 0.96); things(each(7, (i, r, q) => ({ piece: 'smoke', flat: true, x: enemy.x + Math.cos(i * 0.9 + came * 3) * enemy.w * (0.52 - 0.22 * came), y: enemy.y - enemy.h * (0.15 + 0.7 * q), w: enemy.h * 0.44, h: enemy.h * 0.44, kind: 1, more: 1, wait: r, tone: [1, 1, 1, 0.8 * much] }))); },
  /** Lights that come together. */
  sparks: ({ spot }, { came, enemy }) => each(34, (i, r, q, s) => { const e = clamp((came - r * 0.26) / 0.46); const far = (1 - e * e) * enemy.h * (0.5 + 0.7 * q); const turn = i * 2.4 + e * 2.6; if (e < 1) spot({ x: enemy.x + Math.cos(turn) * far, y: enemy.y - enemy.h * 0.5 + Math.sin(turn) * far * 0.7, w: enemy.h * (0.02 + 0.03 * s), color: lit(SPARK, 1.3 * ease(0, 0.2, e)), add: true }); }),
  dust: ({ spot }, { came, enemy }) => { const since = came - 0.40; if (since > 0 && since < 0.42) each(16, (i, r, q) => { const e = since / 0.42; const side = i % 2 ? 1 : -1; spot({ x: enemy.x + side * enemy.w * (0.2 + (0.3 + r * 0.5) * (1 - (1 - e) ** 2)), y: enemy.y - enemy.h * 0.12 * q * e, w: enemy.h * (0.08 + 0.12 * e), h: enemy.h * (0.05 + 0.06 * e), color: [0.10, 0.11, 0.09, 0.6 * (1 - e)], shape: 1, soft: 0.9 }); }); },
  eyes: ({ spot }, { came, enemy }) => { const much = during(came, 0.12, 0.66); for (const side of [-1, 1]) spot({ x: enemy.x - enemy.w * 0.22 + side * enemy.h * 0.035, y: enemy.y - enemy.h * 0.62, w: enemy.h * 0.05, h: enemy.h * 0.035, color: lit([1, 0.45, 0.15], 1.6 * much), add: true }); },
  /** The chest it says it is. It cannot quite keep still. */
  chest: ({ things, spot, folk }, { came, enemy }) => {
    if (came < 0.56) { const itch = Math.max(0, Math.sin(came * 46)) ** 6 * ease(0.2, 0.5, came); things([{ src: folk('chest'), x: enemy.x + Math.sin(came * 260) * itch * enemy.w * 0.015, y: enemy.y, h: enemy.h * 0.62 * (1 + 0.03 * itch), sway: 0, shade: 0.6, tone: [0.9, 0.9, 0.9, ease(0.10, 0.3, came)] }]); }
    if (came > 0.54 && came < 0.80) spot({ x: enemy.x, y: enemy.y - enemy.h * 0.45, w: enemy.h * 1.1, color: lit([1, 0.35, 0.95], 0.9 * (1 - (came - 0.54) / 0.26)), add: true });
  },
};

const ARRIVALS = {
  bog_bug: ['flies', 'drips'], mantis: ['flies'], hydra: ['grows', 'water'], bramble_hound: ['prowls', 'eyes'], bramble_terrorhound: ['prowls', 'brambles'], viralmander: ['prowls', 'fog'],
  kalvadi_raider: ['strides'], poacher: ['strides'], corpse_flower: ['grows'], mire_man: ['grows', 'mud'], bramble_thrasher: ['grows', 'brambles'],
  minor_entropy: ['gathers', 'sparks'], entropy_elemental: ['gathers', 'sparks'], chaos_entropy: ['gathers', 'sparks', 'mud'],
  sars_strand: ['gathers', 'fog'], scourge_strand: ['gathers', 'fog'], devastation_strand: ['gathers', 'fog', 'eyes'], plaguespreader: ['gathers', 'fog'],
  corpsepile_flower: ['drops', 'dust'], veggiesaur: ['drops', 'dust'], mimic: ['opens', 'chest'],
};
/** By the name of its picture. */
export const arrivalOf = (art) => ARRIVALS[art] ?? ['prowls'];
export const ARRIVING = Object.keys(ARRIVALS);

export const poseAt = ([way], came) => (came >= 1 ? REST : { ...REST, ...WAYS[way](came) });
export function surround([, ...with_], tools, it) { if (it.came < 1) for (const one of with_) around[one](tools, it); }
