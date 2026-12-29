/**
 * What Renekton brings along: sea mines that bob in the sand as if it were water, what happens when one goes off, and the wave of his special.
 * The mines are there for as long as they lie in the beats, so they glide from cell to cell by themselves. Styles are in guys.css.
 */

import { memo } from 'react';
import { CHUNK, DROPLET, FIRE, SEA, around, range, star } from './shapes.js';
import { WAVE_STEP } from './winds.js';

const IRON = { edge: '#10151d', dark: '#252e3b', body: '#3d4a5c', light: '#66778e', shine: '#c3d0e0' };
const BRASS = { dark: '#8a5a12', body: '#e0a93a', light: '#ffe08a' };

/* ── THE MINES ───────────────────────────────────────────────────── */

/** Its horns, by the way they point, from the back to the front. */
const HORNS = [-150, -30, -90, 180, 0];
const FRONT_HORNS = [150, 30];
const Horn = ({ turn }) => (
  <g transform={`rotate(${turn + 90}) translate(0 -33)`}>
    <path d="M-7 4 -5-9H5L7 4Z" fill={IRON.body} stroke={IRON.edge} strokeWidth="3" />
    <path d="M-7-8C-7-19 7-19 7-8Z" fill={BRASS.body} stroke={IRON.edge} strokeWidth="3" /><path d="M-3-10C-3-14 0-15 2-15" fill="none" stroke={BRASS.light} strokeWidth="2.4" strokeLinecap="round" />
  </g>
);
/** An old iron mine with a crocodile's grin painted on it. */
const MineArt = () => (
  <svg viewBox="-62 -66 124 122" strokeLinejoin="round">
    <g className="gy-mine__pool"><ellipse cy="36" rx="55" ry="15" fill={SEA.deep} stroke={SEA.edge} strokeWidth="3.5" /><ellipse cy="34" rx="46" ry="10.5" fill={SEA.body} /><path d="M-34 32C-20 26 18 25 34 31" fill="none" stroke={SEA.light} strokeWidth="3" strokeLinecap="round" /></g>
    <g className="gy-mine__body">
      {HORNS.map((turn) => <Horn key={turn} turn={turn} />)}
      <circle r="35" fill={IRON.body} stroke={IRON.edge} strokeWidth="4.5" />
      <path d="M-33 9C-24 33 24 33 33 9 34 24 18 35 0 35S-34 24-33 9Z" fill={IRON.dark} />
      <path d="M-24-17C-18-27-6-31 4-30" fill="none" stroke={IRON.shine} strokeWidth="5" strokeLinecap="round" /><circle cx="14" cy="-27" r="2.6" fill={IRON.shine} />
      <path d="M-31 1C-14 8 14 8 31 1L30 13C14 21-14 21-30 13Z" fill="#7d1712" stroke={IRON.edge} strokeWidth="3" />
      <path d="M-30 2-25 11-20 5-14 13-8 7-1 14 6 7 13 13 19 5 24 11 30 2C14 8-14 8-30 2Z" fill="#fff6df" stroke={IRON.edge} strokeWidth="1.8" />
      {[-24, -13, 13, 24].map((x) => <circle key={x} cx={x} cy={x ** 2 / 90 - 9} r="2.5" fill={IRON.light} stroke={IRON.edge} strokeWidth="1.4" />)}
      {FRONT_HORNS.map((turn) => <Horn key={turn} turn={turn} />)}
      <circle cy="-13" r="9" fill="#4a0f0b" stroke={IRON.edge} strokeWidth="3" /><circle className="gy-mine__light" cy="-13" r="6" fill="#ff4433" /><circle cx="-2" cy="-15" r="2" fill="#ffd9d2" />
    </g>
    {/* The water it floats in comes up before it. */}
    <path d="M-40 38C-28 30-16 42-4 35S24 31 40 38C34 48 18 51 0 51S-34 48-40 38Z" fill={SEA.body} stroke={SEA.edge} strokeWidth="3" /><path d="M-26 41C-16 38-6 44 6 40" fill="none" stroke={SEA.foam} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
/** `of` is the list in one text, so it is only drawn again when that changes. */
export const Mines = memo(function Mines({ arena, of }) {
  return JSON.parse(of).map(({ id, side, cell }) => {
    const { x, y, scale } = arena.centre(side, cell);
    return <span key={id} className="gy-mine" style={{ left: x, top: y + 12, '--k': scale, '--n': id % 5 }}><span><MineArt /></span></span>;
  });
});

/** Water thrown up as one comes out of the ground. */
export const Splash = ({ at: { x, y, scale }, late = 0 }) => (
  <svg className="gy-splash" viewBox="-90 -120 180 140" width={190 * scale} height={148 * scale} style={{ left: x - 95 * scale, top: y + 44 * scale - 126 * scale, '--late': `${late}s` }} stroke={SEA.edge} strokeWidth="5" strokeLinejoin="round">
    <path d="M-66 4C-84-16-82-58-68-62-54-64-60-30-48-28-36-26-44-96-26-98-10-100-22-40-10-40 2-40-8-114 8-114 24-114 14-42 24-42 36-42 30-92 44-90 58-88 44-28 56-28 66-28 64-54 74-50 86-44 82-12 64 4Z" fill={SEA.body} />
    <path d="M-44 3C-54-10-46-22-34-16-26-34-14-32-10-18 0-32 14-32 20-18 28-30 38-26 40-14 52-18 56-8 44 3Z" fill={SEA.foam} stroke="none" />
  </svg>
);

/* ── ONE GOES OFF ────────────────────────────────────────────────── */

/** Behind whoever it is: a pillar of water with fire at its foot, and a ring over the sand. */
export const Blast = ({ at: { x, y, scale } }) => (
  <>
    {[0, 1, 2].map((i) => <i key={i} className="sq-shock gy-shock" style={{ left: x, top: y + 44, borderColor: [FIRE.inner, SEA.light, SEA.foam][i], '--late': `${0.04 + i * 0.1}s` }} />)}
    <svg className="gy-blast" viewBox="-130 -330 260 350" width={330 * scale} height={444 * scale} style={{ left: x - 165 * scale, top: y + 52 * scale - 419 * scale }} strokeLinejoin="round">
      <g className="gy-blast__water" stroke={SEA.edge} strokeWidth="7">
        <path d="M-58 6C-70-50-64-110-52-150-86-160-96-206-78-226-92-254-70-284-46-276-36-314 14-322 28-292 58-308 90-280 78-250 104-234 96-188 60-180 66-120 72-52 58 6Z" fill={SEA.body} />
        <path d="M-32 4C-42-60-34-130-22-178-44-186-50-214-34-226-40-246-20-262-2-250 10-270 42-262 40-240 62-232 56-200 34-196 40-120 42-50 32 4Z" fill={SEA.light} stroke="none" />
        <path d="M-10 2C-16-60-10-120-2-170-12-184 4-206 16-192 28-182 18-170 14-164 18-100 18-50 12 2Z" fill={SEA.foam} stroke="none" />
      </g>
      <g className="gy-blast__fire" transform="translate(0 -36)" stroke={FIRE.edge} strokeWidth="7"><path d={star(11, 118, 70, 0.2)} transform="translate(-90 -90)" fill={FIRE.outer} /><path d={star(11, 84, 50, 0.5)} transform="translate(-90 -90)" fill={FIRE.inner} stroke="none" /><path d={star(9, 52, 32, 0.1)} transform="translate(-90 -90)" fill={FIRE.core} stroke="none" /></g>
    </svg>
  </>
);
/** Over whoever it is: iron and brass, and the water coming down again. */
export const Shrapnel = ({ at: { x, y, scale } }) => (
  <>
    <svg className="gy-flash" viewBox="0 0 180 180" width={250 * scale} height={250 * scale} style={{ left: x - 125 * scale, top: y - 118 * scale }}><path d={`${star(13, 88, 52, 0.15)}${star(13, 46, 30, 0.15)}`} fill="#fff7d6" fillRule="evenodd" /></svg>
    {range(11).map((i) => {
      const { x: dx, y: dy } = around(i, 11, 118 + ((i * 7) % 5) * 15, 0.3);
      const isIron = i % 3 !== 0;
      return <svg key={i} className="gy-shard" viewBox="-16 -16 32 32" style={{ left: x, top: y + 10, '--x': `${(dx * scale).toFixed(0)}px`, '--y': `${((dy * 0.7 - 74) * scale).toFixed(0)}px`, '--spin': `${(i % 2 ? 1 : -1) * (300 + i * 30)}deg`, '--s': (0.9 + ((i * 3) % 4) * 0.2) * scale }}><path d={isIron ? CHUNK : 'M-7 8-5-8H5L7 8Z'} fill={isIron ? [IRON.body, IRON.light][i % 2] : BRASS.body} stroke={IRON.edge} strokeWidth="2.6" strokeLinejoin="round" /></svg>;
    })}
    {range(12).map((i) => <svg key={i} className="gy-fall" viewBox="-12 -14 24 30" style={{ left: x + (((i * 47) % 100) / 100 - 0.5) * 190 * scale, top: y + 30, '--h': `${(-150 - ((i * 37) % 90)) * scale}px`, '--late': `${0.34 + (i % 6) * 0.05}s`, '--s': (0.7 + (i % 3) * 0.25) * scale }}><path d={DROPLET} fill={i % 2 ? SEA.light : SEA.body} stroke={SEA.edge} strokeWidth="2.4" /></svg>)}
  </>
);

/* ── THE TIDAL WAVE ──────────────────────────────────────────────── */

/** A breaker from the side, running to the right. Its lip curls over at 262 of 330. */
const LIP = 262;
const Breaker = () => (
  <svg viewBox="0 0 330 300" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-60 296C10 292 70 250 112 178 140 128 176 62 238 44 292 30 328 66 324 112 320 146 288 158 268 140 282 138 294 122 286 108 272 90 246 104 240 136 234 184 254 250 320 296Z" fill={SEA.deep} stroke={SEA.edge} strokeWidth="8" />
    <path d="M-20 292C50 280 100 232 134 172 162 122 192 76 238 62 262 56 284 62 296 78 262 66 226 92 218 134 210 188 226 250 270 292Z" fill={SEA.body} />
    <path d="M70 288C120 256 152 208 172 164 186 132 202 104 226 90 206 122 200 160 204 196 208 236 220 266 238 288Z" fill={SEA.light} />
    <g fill="none" stroke={SEA.foam} strokeWidth="5" opacity="0.9"><path d="M20 280C74 258 112 214 140 164" /><path d="M118 280C150 246 170 208 182 172" /><path d="M184 280C190 250 192 222 190 198" /></g>
    {/* Foam along the crest, and where the lip comes down. */}
    <g stroke={SEA.edge} strokeWidth="7">{CREST.map(([cx, cy, r]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} fill={SEA.foam} />)}</g>
    <g fill={SEA.foam}>{CREST.map(([cx, cy, r]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} />)}</g>
    <g fill="#cfeffc">{CREST.filter((_, i) => i % 2).map(([cx, cy, r]) => <circle key={cx} cx={cx + 3} cy={cy + r * 0.35} r={r * 0.5} />)}</g>
    <g stroke={SEA.edge} strokeWidth="6">{FOOT.map(([cx, r]) => <circle key={cx} cx={cx} cy="284" r={r} fill={SEA.foam} />)}</g><g fill={SEA.foam}>{FOOT.map(([cx, r]) => <circle key={cx} cx={cx} cy="284" r={r} />)}</g>
  </svg>
);
const CREST = [[148, 118, 11], [170, 86, 14], [196, 60, 17], [226, 42, 19], [258, 36, 20], [288, 46, 19], [310, 70, 18], [320, 100, 16], [306, 130, 15], [280, 146, 12]];
const FOOT = [[232, 12], [256, 17], [284, 20], [312, 15]];

/** The same from in front, as wide as the grid: it runs up or down the screen. Highest in the middle, and it thins out to both sides. */
const SWELL = { wide: 900, high: 270 };
const archAt = (x) => ((2 * x) / SWELL.wide - 1) ** 2;
const crestAt = (x) => 44 + archAt(x) * 128 + Math.sin(x / 61) * 13 + Math.sin(x / 27) * 6;
const footAt = (x) => 246 - archAt(x) * 26;
const LINE = range(31).map((i) => i * 30);
/** A band of it, this far under the crest and down to a share of the way to the foot. */
const band = (drop, share) => { const top = LINE.map((x) => [x, Math.min(crestAt(x) + drop, footAt(x))]); const low = LINE.toReversed().map((x) => [x, Math.max(crestAt(x) + drop, crestAt(x) + (footAt(x) - crestAt(x)) * share)]); return `M${[...top, ...low].map(([x, y]) => `${x} ${y.toFixed(1)}`).join('L')}Z`; };
/** Two rows of foam: what rolls over at the top, and what it pushes along at the foot. */
const FROTH = LINE.map((x, i) => [x, crestAt(x) + (i % 2 ? 7 : -3), 17 + ((i * 5) % 4) * 4 - archAt(x) * 5]);
const LIPS = LINE.filter((_, i) => i % 3 === 1).map((x, i) => [x, crestAt(x) + 30 + (i % 2) * 9, 13 + (i % 3) * 3 - archAt(x) * 5]);
const SURF = range(37).map((i) => [i * 25, footAt(i * 25) + (i % 2 ? 5 : -4), 15 + ((i * 7) % 4) * 3.500 - archAt(i * 25) * 5]);
const Foam = ({ of }) => <><g stroke={SEA.edge} strokeWidth="8">{of.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={SEA.foam} />)}</g><g fill={SEA.foam}>{of.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g><g fill="#cfeffc">{of.filter((_, i) => i % 2).map(([x, y, r]) => <circle key={`${x}${y}`} cx={x + 2} cy={y + r * 0.4} r={r * 0.48} />)}</g></>;
const Swell = () => (
  <svg viewBox={`-24 0 ${SWELL.wide + 48} ${SWELL.high}`} preserveAspectRatio="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={band(0, 1)} fill={SEA.deep} stroke={SEA.edge} strokeWidth="9" />
    <path d={band(46, 0.98)} fill={SEA.body} /><path d={band(84, 0.9)} fill={SEA.light} opacity="0.85" />
    {/* The water is drawn up its face, and leans in towards the middle. */}
    <g fill="none" stroke={SEA.foam} strokeWidth="5" opacity="0.85">{range(17).map((i) => { const x = 66 + i * 48; const [from, to] = [crestAt(x) + 44, footAt(x) - 14]; const lean = (450 - x) * 0.1; return to - from > 24 ? <path key={i} d={`M${(x + lean).toFixed(0)} ${from.toFixed(0)}Q${(x + lean * 0.8).toFixed(0)} ${((from + to) / 2).toFixed(0)} ${x} ${(to - (i % 3) * 14).toFixed(0)}`} /> : null; })}</g>
    <Foam of={LIPS} /><Foam of={FROTH} /><Foam of={SURF} />
  </svg>
);

/** How many cells before the first line it comes up, and past the last one it falls apart. */
const [BEFORE, PAST] = [0.95, 1.05];
/** How long the crossing takes, in seconds at 1x. */
const CROSSING = (BEFORE + 2 + PAST) * WAVE_STEP;
/** Where the wave comes from and goes to over these three places, one after the other. */
const wayOver = ([a, b, c]) => {
  const step = (from, to, much) => ({ x: from.x + (from.x - to.x) * much, y: from.y + (from.y - to.y) * much });
  const [start, end] = [step(a, b, BEFORE), step(c, b, PAST)];
  return { start, tx: end.x - start.x, ty: end.y - start.y };
};
/** The wave of `flow` (rules/simulate.js) over the grid of a side. */
export function Tide({ arena, side, flow: { row, depth } }) {
  /** The cells of one line the way it runs, in that order. */
  const lane = (n) => { const cells = range(3).map((i) => (row ? n * 3 + i + 1 : i * 3 + n + 1)); return (row + depth > 0 ? cells : cells.reverse()).map((cell) => arena.centre(side, cell)); };
  const lanes = range(3).map(lane);
  const [[a, b]] = [lanes[1]];
  const isSideways = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
  if (isSideways) {
    const dir = Math.sign(b.x - a.x);
    // The furthest first, so the nearest is in front.
    return lanes.toSorted((p, q) => p[0].y - q[0].y).map((places, i) => {
      const { start, tx, ty } = wayOver(places);
      return <span key={i} className="gy-wave" style={{ left: start.x, top: start.y + 56, '--tx': `${tx.toFixed(0)}px`, '--ty': `${ty.toFixed(0)}px`, '--dir': dir, '--k': places[1].scale, '--long': `${CROSSING}s`, '--late': `${i * 0.03}s`, '--lip': `${-LIP}px` }}><span><Breaker /></span></span>;
    });
  }
  const { start, tx, ty } = wayOver(lanes[1]);
  const xs = lanes.flat().map(({ x }) => x);
  const wide = (Math.max(...xs) - Math.min(...xs)) * 1.62;
  return <span className="gy-wave is-swell" style={{ left: (Math.max(...xs) + Math.min(...xs)) / 2, top: start.y + 60, '--tx': `${(tx * 0.2).toFixed(0)}px`, '--ty': `${ty.toFixed(0)}px`, '--wide': `${wide.toFixed(0)}px`, '--long': `${CROSSING}s`, '--late': '0s' }}><span><Swell /></span></span>;
}
/** Water that is left on the sand, and sinks away. */
export const Wet = ({ places }) => places.map(({ x, y, scale }, i) => <svg key={i} className="gy-wet" viewBox="0 0 360 150" style={{ left: x, top: y + 44, '--k': scale * 0.62, '--late': `${0.3 + ((i * 5) % 9) * 0.05}s` }}><path d="M180 20C226 6 250 34 292 32 340 32 352 66 332 88 344 118 292 134 254 126 222 146 166 142 140 130 96 142 44 132 40 104 6 96 14 54 56 50 78 22 132 30 180 20Z" fill={SEA.body} opacity="0.75" /><path d="M96 66C130 52 176 50 214 58M150 96C182 104 226 102 256 90" fill="none" stroke={SEA.foam} strokeWidth="7" strokeLinecap="round" opacity="0.9" /></svg>);

/** Furrows in the wet sand behind a mine that was carried along. */
export const Wake = ({ at, late = 0 }) => range(2).map((i) => <i key={i} className="fx-sound fx-sound--flat" style={{ left: at.x, top: at.y + 42, '--late': `${late + 0.3 + i * 0.16}s`, '--tone': SEA.light }} />);
