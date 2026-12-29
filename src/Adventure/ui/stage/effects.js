/**
 * @file ui/stage/effects.js
 * @description What each of the 19 abilities looks like when it happens. They are made of the friend's own things: his sludge, his
 * brambles, his smoke, his plants. Each knows only where the two stand and how far it is, 0 to 1, so any instant can be looked at.
 *
 *   effect(tools, { p, at, from, to, time })     from is the enemy, to is you: { x, y, w, h } with the feet at x, y
 *   tools = { spot, things, crack, item, kit }
 */

import { clamp, ease, mix } from './gl.js';

/** The same bit of chance for the same number, always. */
const chance = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const each = (n, make) => Array.from({ length: n }, (_, i) => make(i, chance(i), chance(i + 40), chance(i + 80))).filter(Boolean);
const chest = (one, up = 0.55) => ({ x: one.x, y: one.y - one.h * up });
/** From one spot to another, in an arc. */
const thrown = (a, b, t, high) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - Math.sin(Math.PI * t) * high });
const inOut = (p, a = 0.12, b = 0.75) => ease(0, a, p) * (1 - ease(b, 1, p));
const lit = (color, much) => color.map((c) => c * much);

/** His brambles, breaking out of the ground at x, y. `up` is how far out they are. */
const bush = (x, y, size, up, more = {}) => ({ piece: 'bramble', x, y: y + size * 0.10, w: size * (0.72 + 0.28 * up), h: size * 1.02 * up, sway: 5 * (1 - up) + 1.5, shade: 0.6, tone: [1, 1, 1, 1], ...more });
const smoke = (x, y, size, alpha, wait, ink = 1, tone = [1, 1, 1]) => ({ piece: 'smoke', flat: true, x, y, w: size, h: size, kind: 1, more: ink, wait, tone: [...tone, alpha] });

/** The colour of his sludge. */
const SLUDGE = [0.56, 0.76, 0.05];

export const EFFECTS = {
  // Green sludge, thrown, bursts on you and runs down.
  poison({ spot, things, item }, { p, from, to }) {
    const a = chest(from);
    const b = chest(to, 0.5);
    spot({ ...b, w: to.h * 0.62, color: lit([0.30, 0.75, 0.05], inOut(p) * 0.9), add: true });
    // Lumps of it in the air, and then three patches that stick to you and run.
    for (let i = 0; i < 9; i += 1) {
      const [r, q, s] = [chance(i), chance(i + 40), chance(i + 80)];
      const fly = clamp(p / 0.34 - r * 0.25);
      if (fly <= 0 || fly >= 1) continue;
      const end = { x: b.x + (r - 0.5) * to.h * 0.24, y: b.y + (q - 0.6) * to.h * 0.4 };
      const size = to.h * (0.05 + 0.05 * s);
      spot({ ...thrown(a, end, fly, to.h * (0.12 + s * 0.2)), w: size * 1.35, h: size, turn: fly * 4 + i, color: [...SLUDGE, 1], shape: 7, soft: 0.2, seed: i });
    }
    for (const [i, [x, y, w, h]] of [[0, 0.68, 0.17, 0.24], [-0.11, 0.42, 0.11, 0.19], [0.12, 0.36, 0.10, 0.17]].entries()) {
      const run = clamp((p - 0.27 - i * 0.03) / 0.73);
      if (run > 0) spot({ x: to.x + x * to.h, y: to.y - y * to.h + run * to.h * 0.03, w: w * to.h, h: h * to.h, color: [...SLUDGE, 0.96 * (1 - ease(0.80, 1, p))], shape: 7, soft: 0.06 + run * 0.94, seed: i * 3 + 1 });
    }
    things([{ src: item('poison_sludge'), flat: true, x: to.x, y: to.y - 2, w: to.w * 1.1 * ease(0.34, 0.8, p), h: to.h * 0.17 * ease(0.34, 0.8, p), tone: [0.9, 1, 0.9, 0.9 * (1 - ease(0.82, 1, p))] }]);
  },
  // Two blows where you expected one: two streaks of steel light, crossing.
  first_strike({ spot }, { p, from, to }) {
    const b = chest(to, 0.58);
    for (const [start, turn, side] of [[0, 0.52, 1], [0.30, -0.44, -1]]) {
      const t = clamp((p - start) / 0.36);
      if (t <= 0 || t >= 1) continue;
      const away = mix(1, -0.7, ease(0, 0.8, t));
      spot({ x: b.x + (from.x - b.x) * 0.34 * away, y: b.y - side * to.h * 0.16 * away, w: to.h * 0.68, h: to.h * 0.055, turn: Math.PI + (from.x > to.x ? 0 : Math.PI) + turn * -1, color: lit([1, 0.86, 0.55], 1.5 * (1 - ease(0.55, 1, t))), shape: 3, add: true });
    }
    spot({ ...b, w: to.h * 0.5, color: lit([1, 0.72, 0.32], 0.55 * (Math.exp(-(((p - 0.34) / 0.07) ** 2)) + Math.exp(-(((p - 0.64) / 0.07) ** 2)))), add: true });
  },
  // Its flower closes over you, and your colour goes with the petals.
  wither({ spot, things, item }, { p, to }) {
    const b = chest(to, 1.13);
    const open = ease(0, 0.3, p) * (1 - ease(0.72, 1, p));
    spot({ ...chest(to), w: to.h * 0.6, color: [0.10, 0.03, 0.12, 0.55 * inOut(p)], soft: 0.9, shape: 1 });
    things([{ src: item('black_flower'), flat: true, x: b.x, y: b.y, w: to.h * 0.40 * (0.6 + 0.4 * open), turn: Math.PI + 0.2 * Math.sin(p * 5), tone: [1.25, 1.05, 1.3, open] }]);
    things(each(14, (i, r, q, s) => {
      const t = clamp((p - 0.16 - r * 0.3) / 0.6);
      if (t <= 0 || t >= 1) return null;
      return { piece: 'rose', flat: true, x: b.x + (q - 0.5) * to.w * 0.9 + Math.sin(t * 7 + i) * 16, y: b.y + t * to.h * 0.95, w: to.h * (0.05 + s * 0.045), turn: t * 6 + i, tone: [mix(1.2, 0.5, t), mix(0.8, 0.35, t), mix(0.7, 0.2, t), 1 - ease(0.8, 1, t)] };
    }));
  },
  // What protects you cracks, and light comes through.
  vulnerable({ spot, things, kit }, { p, to }) {
    const b = chest(to, 0.56);
    const grow = ease(0, 0.42, p);
    const last = 1 - ease(0.74, 1, p);
    spot({ ...b, w: to.h * 0.5, color: lit([1, 0.42, 0.08], 0.8 * grow * last), add: true });
    things([{ src: kit('crack'), flat: true, ...b, w: to.h * 0.86 * (0.4 + 0.6 * grow), tone: [0, 0, 0, 0.92 * last] }, { src: kit('crack'), flat: true, x: b.x - 2, y: b.y - 2, w: to.h * 0.84 * (0.4 + 0.6 * grow), tone: [0, 0, 0, 0.5 * last] }]);
    spot({ ...b, w: to.h * mix(0.1, 0.62, grow), color: lit([1, 0.55, 0.18], (1 - grow) * 1.3), shape: 2, soft: 0.16, add: true });
    for (let i = 0; i < 7; i += 1) spot({ x: b.x + Math.cos(i * 0.9 + 0.3) * to.h * 0.24 * grow, y: b.y + Math.sin(i * 0.9 + 0.3) * to.h * 0.24 * grow, w: to.h * 0.17 * grow, h: 5, turn: i * 0.9 + 0.3, color: lit([1, 0.5, 0.12], 1.1 * last * (0.7 + 0.3 * chance(i))), shape: 3, add: true });
  },
  // It burns from inside.
  rage({ spot }, { p, from, time }) {
    const much = inOut(p, 0.2, 0.8);
    spot({ x: from.x, y: from.y - from.h * 0.45, w: from.w * 0.75, h: from.h * 0.62, color: lit([1, 0.12, 0.02], 0.85 * much), add: true });
    for (let i = 0; i < 9; i += 1) spot({ x: from.x + (i / 8 - 0.5) * from.w * 0.95, y: from.y - from.h * (0.30 + 0.16 * chance(i)), w: from.w * 0.13, h: from.h * (0.34 + 0.22 * chance(i + 3)) * (0.8 + 0.2 * Math.sin(time * 9 + i * 2)), color: lit([1, 0.28 + 0.2 * chance(i), 0.04], 0.75 * much), shape: 5, seed: i + Math.floor(time * 11) * 0.21, add: true });
    for (let i = 0; i < 26; i += 1) { const t = (chance(i) + p * (1.1 + chance(i + 9))) % 1; spot({ x: from.x + (chance(i + 20) - 0.5) * from.w * 1.1 + Math.sin(t * 9 + i) * 9, y: from.y - t * from.h * 1.15, w: 5 + 5 * chance(i + 2), color: lit([1, 0.5, 0.12], much * (1 - t) * 1.6), add: true }); }
  },
  // Eyes open in the dark behind it.
  ambush({ spot }, { p, from, time }) {
    for (let i = 0; i < 6; i += 1) {
      const open = ease(0.08 + i * 0.08, 0.2 + i * 0.08, p) * (1 - ease(0.82, 1, p)) * (Math.sin(time * 2.2 + i * 1.9) > -0.93 ? 1 : 0.08);
      const at = { x: from.x + (chance(i + 2) - 0.62) * from.w * 2.1, y: from.y - from.h * (0.30 + 0.62 * chance(i + 7)) };
      const gap = 9 + 8 * chance(i + 4);
      for (const side of [-1, 1]) spot({ x: at.x + side * gap, y: at.y, w: gap * 1.25, h: gap * 0.62 * open, turn: side * 0.34, color: lit([1, 0.70, 0.14], 1.5 * open), add: true });
    }
  },
  // Violet smoke that will not let go.
  toxic({ spot, things, item }, { p, to }) {
    const much = inOut(p, 0.2, 0.78);
    spot({ ...chest(to, 0.45), w: to.h * 0.62, color: lit([0.42, 0.06, 0.80], much), add: true });
    things(each(9, (i, r, q) => smoke(to.x + Math.cos(i * 0.7 + p * 3) * to.w * 0.40, to.y - to.h * (0.12 + 0.74 * ((q + p * 0.55) % 1)), to.h * (0.30 + 0.20 * r), much * 1.1, r, 1)));
    things([{ src: item('toxic_sludge'), flat: true, x: to.x, y: to.y - 3, w: to.w * 1.05 * ease(0, 0.4, p), h: to.h * 0.18 * ease(0, 0.4, p), tone: [1, 1, 1, much] }]);
  },
  // Moss and light, and what was gone grows back.
  regrow({ spot, things }, { p, from }) {
    const much = inOut(p, 0.25, 0.8);
    const up = ease(0, 0.5, p);
    spot({ x: from.x, y: from.y - from.h * 0.42, w: from.w * 0.62, h: from.h * 0.62, color: lit([0.30, 0.95, 0.22], 0.62 * much), shape: 5, seed: 2, add: true });
    things(each(9, (i, r, q) => ({ piece: i % 3 ? 'fern_green' : 'lotus', x: from.x + (i / 8 - 0.5) * from.w * 1.15, y: from.y + 6 + q * 12, h: from.h * (0.16 + 0.16 * r) * clamp(up * 1.5 - r * 0.4), sway: 4, wait: r, tone: [1.25, 1.35, 1.2, 1 - ease(0.84, 1, p)] })));
    for (let i = 0; i < 18; i += 1) { const t = (chance(i) + p * 0.9) % 1; spot({ x: from.x + (chance(i + 5) - 0.5) * from.w, y: from.y - t * from.h, w: 6 + 7 * chance(i + 3), color: lit([0.55, 1, 0.35], much * Math.sin(t * Math.PI) * 1.2), add: true }); }
  },
  // One stroke, as wide as the cave.
  heavy({ spot, things, kit }, { p, from, to }) {
    const b = chest(to, 0.52);
    const sweep = ease(0, 0.16, p);
    const last = 1 - ease(0.18, 0.62, p);
    const way = from.x > to.x ? Math.PI : 0;
    spot({ x: b.x + (from.x > b.x ? 1 : -1) * to.h * 0.16, y: b.y, w: to.h * 0.92, h: to.h * 0.92 * (0.4 + 0.6 * sweep), turn: way + 0.35, color: lit([1, 0.86, 0.58], 0.95 * last), shape: 6, add: true });
    things([{ src: kit('crack'), flat: true, x: to.x, y: to.y, w: to.w * 2.5 * ease(0, 0.12, p), h: to.h * 0.42 * ease(0, 0.12, p), tone: [0, 0, 0, 0.95 * (1 - ease(0.8, 1, p))] }]);
    spot({ x: to.x, y: to.y - 6, w: to.w * mix(0.3, 1.6, ease(0, 0.4, p)), h: to.h * 0.22 * mix(0.3, 1.5, ease(0, 0.4, p)), color: lit([1, 0.8, 0.45], 1.2 * (1 - ease(0.1, 0.42, p))), shape: 2, soft: 0.2, add: true });
  },
  // Long thorns, straight through.
  thorns({ spot, things }, { p, from, to }) {
    const a = chest(from, 0.5);
    const b = chest(to, 0.5);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    things([bush(from.x + (to.x - from.x) * 0.13, from.y, from.h * 0.50, ease(0, 0.2, p) * (1 - ease(0.72, 1, p)))]);
    for (let i = 0; i < 8; i += 1) {
      const t = clamp((p - 0.10 - i * 0.022) / 0.24);
      const off = (chance(i) - 0.5) * to.h * 0.56;
      const at = { x: mix(a.x, b.x, t), y: mix(a.y, b.y + off, t) };
      if (t <= 0) continue;
      const stuck = t >= 1 ? 1 - ease(0.55, 0.9, p) : 1;
      spot({ ...at, w: to.h * 0.19, h: 9, turn: angle + off * 0.0009, color: [0.16, 0.07, 0.25, 0.98 * stuck], shape: 3 });
      spot({ ...at, w: to.h * 0.18, h: 4.500, turn: angle + off * 0.0009, color: lit([0.75, 0.42, 1], 1.1 * stuck), shape: 3, add: true });
    }
  },
  // Burning blood: it hisses where it lands.
  acid({ spot, things }, { p, from, to }) {
    const a = chest(from, 0.6);
    const b = chest(to, 0.58);
    for (let i = 0; i < 22; i += 1) {
      const t = clamp((p - chance(i) * 0.12) / 0.30);
      if (t <= 0) continue;
      const end = { x: b.x + (chance(i + 11) - 0.5) * to.w * 0.7, y: b.y + (chance(i + 23) - 0.5) * to.h * 0.7 };
      const at = t < 1 ? thrown(a, end, t, to.h * (0.05 + 0.25 * chance(i + 5))) : { x: end.x, y: end.y + ease(0.4, 1, p) * 22 };
      const much = t < 1 ? 1 : 1 - ease(0.42, 0.92, p);
      spot({ ...at, w: 12 + 13 * chance(i + 7), color: [0.42, 0.01, 0.10, 0.95 * much] });
      spot({ ...at, w: 9 + 12 * chance(i + 7), color: lit([1, 0.22, 0.42], 1.3 * much), add: true });
    }
    things(each(6, (i, r, q) => smoke(b.x + (r - 0.5) * to.w * 0.7, b.y - ease(0.3, 1, p) * to.h * (0.2 + 0.3 * q), to.h * (0.22 + 0.16 * r), 0.85 * inOut(clamp((p - 0.28) / 0.72), 0.2, 0.6), r, 2, [0.72, 0.30, 0.36])));
  },
  // It swells, and bursts: a ring that goes through everything.
  backlash({ spot }, { p, from, to }) {
    const a = chest(from, 0.5);
    const swell = ease(0, 0.24, p) * (1 - ease(0.24, 0.30, p));
    spot({ ...a, w: from.h * (0.42 + 0.22 * swell), color: lit([0.25, 0.95, 1], 1.1 * swell), add: true });
    const go = clamp((p - 0.24) / 0.5);
    if (go > 0) {
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      for (const [late, much] of [[0, 1.5], [0.10, 0.9], [0.2, 0.5]]) { const t = clamp(go - late); if (t > 0) spot({ ...a, w: mix(from.h * 0.2, far * 1.35, t), color: lit([0.35, 0.95, 1], much * (1 - t)), shape: 2, soft: 0.07 + 0.05 * t, add: true }); }
      for (let i = 0; i < 16; i += 1) { const w = (i / 16) * Math.PI * 2 + chance(i) * 0.3; const d = far * 0.9 * ease(0, 1, go) * (0.6 + 0.4 * chance(i + 3)); spot({ x: a.x + Math.cos(w) * d, y: a.y + Math.sin(w) * d * 0.8, w: from.h * 0.15, h: 6, turn: w, color: lit([0.75, 1, 0.45], 1.4 * (1 - go)), shape: 3, add: true }); }
    }
  },
  // His brambles, bursting out of the ground, nearer and nearer.
  brambles({ things }, { p, from, to, count = 3 }) {
    const n = 3 + count * 2;
    things(each(n, (i, r, q) => {
      const t = (i + 1) / n;
      const up = ease(0, 1, clamp((p - t * 0.42) / 0.24)) * (1 - 0.3 * ease(0.8, 1, p));
      if (up <= 0) return null;
      return bush(mix(from.x, to.x, 0.18 + t * 0.70) + (r - 0.5) * 40, mix(from.y, to.y, 0.18 + t * 0.70) + (q - 0.4) * 34, to.h * (0.24 + 0.34 * t), up, { turned: r > 0.5, wait: r });
    }).sort((a, b) => a.y - b.y));
  },
  // Your strength runs out of you, drop by drop, and into it.
  sap({ spot }, { p, from, to }) {
    const a = chest(to, 0.55);
    const b = chest(from, 0.5);
    spot({ ...a, w: to.h * 0.42, color: [0.05, 0, 0.10, 0.55 * inOut(p)], soft: 0.95, shape: 1 });
    for (let i = 0; i < 34; i += 1) {
      const t = clamp((p - chance(i) * 0.42) / 0.5);
      if (t <= 0 || t >= 1) continue;
      const e = t * t;
      const at = thrown(a, b, e, to.h * (0.30 * chance(i + 7) - 0.05));
      spot({ x: at.x + Math.sin(t * 12 + i) * 9, y: at.y + (chance(i + 2) - 0.5) * to.h * 0.4 * (1 - e), w: 12 + 13 * chance(i + 5), color: lit([0.74, 0.40, 1], 1.25 * Math.sin(Math.PI * t)), add: true });
    }
    spot({ ...b, w: from.h * 0.5, color: lit([0.55, 0.22, 1], 0.8 * ease(0.35, 0.7, p) * (1 - ease(0.8, 1, p))), add: true });
  },
  // Cold, and grey, and for you.
  last_breath({ spot, things }, { p, from, to }) {
    const much = inOut(p, 0.14, 0.72);
    const a = chest(from, 0.72);
    const b = chest(to, 0.55);
    spot({ ...b, w: to.h * 0.8, color: lit([0.24, 0.34, 0.62], 0.6 * much), add: true });
    things(each(16, (i, r, q, s) => {
      const t = clamp((p - r * 0.25) / 0.62);
      if (t <= 0) return null;
      const spread = 0.12 + 0.62 * t;
      return smoke(mix(a.x, b.x + (to.x - from.x) * 0.12, t) + (q - 0.5) * to.h * spread, mix(a.y, b.y, t) + (s - 0.5) * to.h * spread, to.h * (0.16 + 0.50 * t), much * 0.95, r, 2, [0.46, 0.53, 0.66]);
    }));
  },
  // The green light of the elemental, out of the ground, and it stands up in it.
  rise({ spot, things }, { p, from }) {
    const much = inOut(p, 0.18, 0.78);
    things([{ piece: 'roots', flat: true, x: from.x, y: from.y - 2, w: from.w * 1.35 * ease(0, 0.4, p), h: from.h * 0.24 * ease(0, 0.4, p), tone: [0.6, 0.8, 0.5, 1 - ease(0.8, 1, p)] }]);
    for (const [w, k] of [[0.72, 0.6], [0.34, 0.75]]) spot({ x: from.x, y: from.y - from.h * 0.62, w: from.w * w, h: from.h * 0.74, color: lit([0.50, 1, 0.16], k * much), shape: 5, seed: w * 10, add: true });
    spot({ x: from.x, y: from.y - 4, w: from.w * 0.95, h: from.h * 0.12, color: lit([0.72, 1, 0.25], 1.3 * much), add: true });
    for (let i = 0; i < 24; i += 1) { const t = (chance(i) + p * 1.2) % 1; spot({ x: from.x + (chance(i + 5) - 0.5) * from.w * 1.1, y: from.y - t * from.h * 1.15, w: 5 + 8 * chance(i + 3), color: lit([0.75, 1, 0.3], much * Math.sin(t * Math.PI) * 1.5), add: true }); }
  },
  // Smoke first, and then what brought it.
  plague({ spot, things }, { p, from }) {
    const much = inOut(p, 0.2, 0.86);
    things(each(15, (i, r, q, s) => smoke(from.x + (r - 0.5) * from.w * (0.7 + 1.5 * ease(0, 0.8, p)), from.y - from.h * (0.05 + 0.75 * q) * ease(0, 0.6, p), from.h * (0.32 + 0.34 * s), much, r, 1)));
    for (let i = 0; i < 26; i += 1) spot({ x: from.x + (chance(i) - 0.5) * from.w * 2 * ease(0, 0.7, p), y: from.y - from.h * chance(i + 9) * ease(0, 0.6, p), w: 6 + 9 * chance(i + 4), color: lit([1, 0.12, 0.40], much * (0.4 + 0.8 * chance(i + 2))), add: true });
  },
  // It strikes wherever it likes.
  chaos({ spot }, { p, to, time }) {
    const flicker = Math.floor(time * 24);
    for (let i = 0; i < 5; i += 1) {
      const start = i * 0.13;
      const on = p > start && p < start + 0.30 ? 1 - ease(start + 0.10, start + 0.30, p) : 0;
      if (!on) continue;
      const x = to.x + (chance(i + 3) - 0.5) * to.w * 1.25;
      const y = to.y - to.h * (0.08 + 0.55 * chance(i + 8));
      const top = to.y - to.h * 1.75;
      spot({ x: (x + to.x + (chance(i) - 0.5) * 260) / 2, y: (y + top) / 2, w: Math.hypot(y - top, 130) / 2, h: to.h * 0.15, turn: Math.atan2(y - top, x - (to.x + (chance(i) - 0.5) * 260)), color: lit([0.72, 1, 0.12], 1.5 * on), shape: 4, seed: flicker + i * 5, add: true });
      spot({ x, y, w: to.h * 0.30, color: lit([0.75, 1, 0.2], 1.2 * on), add: true });
    }
  },
  // Vines from the ground, up along your legs.
  overgrowth({ spot, things }, { p, to }) {
    const up = ease(0, 0.42, p) * (1 - ease(0.8, 1, p));
    spot({ x: to.x, y: to.y - to.h * 0.25, w: to.w * 0.6, h: to.h * 0.4, color: lit([0.18, 0.62, 0.05], 0.75 * up), add: true });
    things(each(7, (i, r, q) => ({ piece: 'roots', flat: true, x: to.x + (i / 6 - 0.5) * to.w * 0.8, y: to.y - to.h * (0.04 + 0.42 * q) * up, w: to.h * (0.28 + 0.18 * r) * up, h: to.h * (0.40 + 0.2 * q) * up, turn: (r - 0.5) * 1.3, tone: [0.55, 0.85, 0.4, 1] })));
    things(each(8, (i, r, q) => ({ piece: i % 2 ? 'aloe' : 'fern_green', x: to.x + (i / 7 - 0.5) * to.w * 1.2, y: to.y + 8 + 12 * q, h: to.h * (0.16 + 0.18 * r) * clamp(up * 1.4 - r * 0.3), sway: 5, wait: r, tone: [0.95, 1.1, 0.9, 1] })));
  },
};
export const EFFECT_IDS = Object.keys(EFFECTS);

/** What only a hero can do. Here `from` is the hero, and `to` the enemy. */
export const HERO_EFFECTS = {
  // Drops of light, out of the wound and home to her.
  leech({ spot }, { p, from, to }) {
    const a = chest(to, 0.5);
    const b = chest(from, 0.6);
    for (let i = 0; i < 26; i += 1) {
      const t = clamp((p - chance(i) * 0.36) / 0.46);
      if (t <= 0 || t >= 1) continue;
      const at = thrown(a, b, t * t, from.h * (0.34 * chance(i + 7) - 0.04));
      spot({ x: at.x, y: at.y + (chance(i + 2) - 0.5) * to.h * 0.36 * (1 - t), w: 10 + 11 * chance(i + 5), color: lit([1, 0.10, 0.22], 1.4 * Math.sin(Math.PI * t)), add: true });
    }
    spot({ ...b, w: from.h * 0.46, color: lit([1, 0.12, 0.24], 0.85 * ease(0.4, 0.7, p) * (1 - ease(0.82, 1, p))), add: true });
  },
  // A wind that has edges, round and round.
  gale({ spot, things }, { p, to, time }) {
    const much = inOut(p, 0.12, 0.8);
    const b = chest(to, 0.5);
    for (let i = 0; i < 9; i += 1) spot({ x: b.x + Math.cos(i * 2.1 + p * 9) * to.w * 0.10, y: to.y - to.h * (0.08 + i * 0.115), w: to.w * (0.34 + 0.05 * i), h: to.h * 0.13, turn: Math.sin(i) * 0.16 + (i % 2 ? Math.PI : 0), color: lit([0.62, 0.80, 1], 0.62 * much * (0.6 + 0.4 * Math.sin(time * 14 + i * 2))), shape: 6, add: true });
    things(each(12, (i, r, q, s) => { const angle = r * 6.28 + p * 11; return { piece: i % 2 ? 'fern_green' : 'rose', flat: true, x: b.x + Math.cos(angle) * to.w * (0.34 + 0.3 * q), y: to.y - to.h * ((s + p * 0.8) % 1) + Math.sin(angle) * 14, w: 13 + 12 * q, turn: angle * 2, tone: [0.7, 0.75, 0.9, much] }; }));
    spot({ x: to.x, y: to.y - 5, w: to.w * 0.7, h: to.h * 0.10, turn: p * 8, color: lit([0.5, 0.7, 1], 0.7 * much), shape: 2, soft: 0.3, add: true });
  },
  // White Lightning. It gathers over the enemy, and if it is the higher roll it comes down.
  lightning({ spot }, { p, from, to, hits = true, time = 0 }) {
    const b = chest(to, 0.5);
    const top = { x: b.x + to.w * 0.1, y: to.y - to.h * 1.35 };
    const gathers = inOut(p, 0.3, 0.7) * (hits ? 1 : 0.6);
    for (let i = 0; i < 6; i += 1) spot({ x: top.x + (chance(i) - 0.5) * to.w * 1.1, y: top.y + (chance(i + 9) - 0.5) * to.h * 0.2, w: to.h * (0.12 + 0.1 * chance(i + 4)), h: to.h * 0.03, turn: (chance(i + 2) - 0.5) * 1.2, color: lit([0.55, 0.72, 1], gathers * (0.5 + 0.5 * Math.sin(time * 21 + i * 2.1))), shape: 4, seed: i, add: true });
    spot({ ...top, w: to.h * 0.6, h: to.h * 0.26, color: lit([0.3, 0.42, 0.75], gathers * 0.7), add: true });
    spot({ ...chest(from), w: from.h * 0.42, color: lit([0.35, 0.5, 0.9], gathers * 0.45), add: true });
    if (!hits) return;
    // Down, and once more.
    for (const [at, wide] of [[0.42, 1], [0.56, 0.7]]) {
      const much = Math.exp(-(((p - at) / 0.045) ** 2));
      if (much < 0.02) continue;
      const long = Math.hypot(top.x - b.x, top.y - b.y);
      const turn = Math.atan2(b.y - top.y, b.x - top.x);
      for (const [thick, k] of [[0.16, 1], [0.34, 0.45]]) spot({ x: (top.x + b.x) / 2, y: (top.y + b.y) / 2, w: long * 0.56, h: to.h * thick * wide, turn, color: lit([0.72, 0.85, 1], 1.7 * k * much), shape: 4, seed: at * 10, add: true });
      spot({ ...b, w: to.h * 0.62 * wide, color: lit([0.75, 0.86, 1], 1.2 * much), add: true });
    }
  },
  // One arrow, from behind you.
  arrow({ spot }, { p, from, to }) {
    const a = { x: from.x - from.w * 0.42, y: from.y - from.h * 0.42 };
    const b = chest(to, 0.56);
    const t = clamp((p - 0.08) / 0.26);
    const at = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - Math.sin(Math.PI * t) * from.h * 0.12 };
    const last = t >= 1 ? 1 - ease(0.5, 0.86, p) : 1;
    const angle = Math.atan2(b.y - a.y, b.x - a.x) + (0.5 - t) * -0.3;
    spot({ ...at, w: from.h * 0.15, h: 6, turn: angle, color: [0.14, 0.08, 0.02, last], shape: 3 });
    spot({ ...at, w: from.h * 0.14, h: 3.500, turn: angle, color: lit([1, 0.86, 0.50], 1.4 * last), shape: 3, add: true });
    spot({ ...b, w: to.h * 0.34, color: lit([1, 0.80, 0.42], Math.exp(-(((p - 0.36) / 0.07) ** 2))), add: true });
  },
  // Roses, and what they grow on.
  bloom({ spot, things, item }, { p, from, to, hits }) {
    const a = chest(from, 0.5);
    const b = chest(to, 0.5);
    const open = ease(0.05, 0.42, p) * (1 - ease(0.86, 1, p));
    if (!hits) { things([{ src: item('red_flower'), flat: true, ...a, w: from.h * 0.34 * open, tone: [0.55, 0.5, 0.5, open] }]); return; }
    things(each(7, (i, r, q) => ({ src: item('red_flower'), flat: true, x: mix(a.x, b.x, 0.12 + i * 0.13) + (r - 0.5) * 40, y: mix(a.y, b.y, 0.1 + i * 0.13) + (q - 0.5) * to.h * 0.42, w: to.h * (0.13 + 0.10 * r) * clamp(open * 2.2 - i * 0.16), turn: (r - 0.5) * 1.6, tone: [1, 1, 1, 1] })));
    for (let i = 0; i < 9; i += 1) {
      const t = clamp((p - 0.30 - i * 0.02) / 0.22);
      if (t <= 0) continue;
      const at = { x: mix(a.x, b.x, t), y: mix(a.y, b.y + (chance(i) - 0.5) * to.h * 0.6, t) };
      const angle = Math.atan2(b.y - a.y, b.x - a.x) + (chance(i + 4) - 0.5) * 0.2;
      const last = t >= 1 ? 1 - ease(0.62, 0.9, p) : 1;
      spot({ ...at, w: to.h * 0.17, h: 8, turn: angle, color: [0.10, 0.16, 0.03, last], shape: 3 });
      spot({ ...at, w: to.h * 0.16, h: 4, turn: angle, color: lit([1, 0.16, 0.12], 1.2 * last), shape: 3, add: true });
    }
    spot({ ...b, w: to.h * 0.5, color: lit([1, 0.12, 0.10], 0.9 * Math.exp(-(((p - 0.56) / 0.12) ** 2))), add: true });
  },
  // Plates of green horn, and then splinters.
  shell({ spot }, { p, from }) {
    const b = chest(from, 0.5);
    const hold = 1 - ease(0.26, 0.36, p);
    const away = ease(0.28, 1, p);
    for (const [size, much] of [[0.62, 1], [0.56, 0.6]]) spot({ ...b, w: from.h * size, h: from.h * size * 1.05, color: lit([0.42, 1, 0.45], 1.2 * much * hold), shape: 2, soft: 0.12, add: true });
    spot({ ...b, w: from.h * 0.6, color: lit([0.25, 0.8, 0.3], 0.6 * hold), add: true });
    for (let i = 0; i < 20; i += 1) { const w = (i / 20) * 6.28 + chance(i) * 0.4; const d = from.h * (0.34 + 0.62 * away * (0.5 + 0.5 * chance(i + 3))); if (p > 0.26) spot({ x: b.x + Math.cos(w) * d, y: b.y + Math.sin(w) * d * 0.95 + away * away * 70, w: from.h * 0.055, h: 7, turn: w + away * 5, color: lit([0.55, 1, 0.5], 1.4 * (1 - away)), shape: 3, add: true }); }
  },
  // Gold, from the ground up: she is not done.
  second_life({ spot, things }, { p, from }) {
    const much = inOut(p, 0.2, 0.84);
    // The flash that she comes out of as another: see risenAt in poses.js.
    const flash = Math.exp(-(((p - 0.44) / 0.075) ** 2));
    for (const [w, k] of [[2.2, 0.55], [1.1, 1]]) spot({ ...chest(from), w: from.h * w * 0.5, color: lit([1, 0.42, 0.14], k * flash), add: true });
    things([{ piece: 'roots', flat: true, x: from.x, y: from.y - 2, w: from.w * 1.4 * ease(0, 0.4, p), h: from.h * 0.22 * ease(0, 0.4, p), tone: [1.1, 0.8, 0.4, 1 - ease(0.85, 1, p)] }]);
    for (const [w, k] of [[0.8, 0.55], [0.4, 0.8]]) spot({ x: from.x, y: from.y - from.h * 0.62, w: from.w * w, h: from.h * 0.76, color: lit([1, 0.68, 0.20], k * much), shape: 5, seed: w * 9, add: true });
    for (let i = 0; i < 26; i += 1) { const t = (chance(i) + p * 1.3) % 1; spot({ x: from.x + (chance(i + 5) - 0.5) * from.w * 1.2, y: from.y - t * from.h * 1.2, w: 6 + 8 * chance(i + 3), color: lit([1, 0.78, 0.35], much * Math.sin(t * Math.PI) * 1.5), add: true }); }
    spot({ x: from.x, y: from.y - 5, w: from.w * mix(0.3, 1.5, ease(0.1, 0.6, p)), h: from.h * 0.2 * mix(0.3, 1.5, ease(0.1, 0.6, p)), color: lit([1, 0.75, 0.3], 1 - ease(0.2, 0.62, p)), shape: 2, soft: 0.2, add: true });
  },
  // One Heart left. Red light behind him, and thorns at his feet.
  last_stand({ spot, things }, { p, from, time }) {
    const much = inOut(p, 0.2, 0.84);
    things(each(6, (i, r) => bush(from.x + (i / 5 - 0.5) * from.w * 1.2, from.y + 6, from.h * (0.20 + 0.10 * r), ease(0.05, 0.4, p) * (1 - ease(0.86, 1, p)), { turned: r > 0.5, tone: [1.5, 0.5, 0.6, 1] })));
    for (let i = 0; i < 8; i += 1) spot({ x: from.x + (i / 7 - 0.5) * from.w, y: from.y - from.h * (0.34 + 0.12 * chance(i)), w: from.w * 0.12, h: from.h * (0.36 + 0.2 * chance(i + 3)) * (0.85 + 0.15 * Math.sin(time * 8 + i)), color: lit([1, 0.20, 0.10], 0.55 * much), shape: 5, seed: i + Math.floor(time * 10) * 0.2, add: true });
    spot({ ...chest(from), w: from.h * 0.6, color: lit([1, 0.24, 0.10], 0.5 * much), add: true });
  },
};
