/**
 * Celery's blades, and everything they do: the marks they leave on a body, the scrape that sharpens
 * them, what they cut in two, the X across a whole board, and the fit when it all goes wrong.
 * Slice is teal and one clean cut. Dice is rose and a grid of them. It is the same everywhere.
 */

import { memo } from 'react';
import { STATUSES } from '../data/statuses.js';
import { StatusBadge } from './Badge.jsx';

const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A blade like the ones it was drawn with: a thin crescent, from its lower left tip to its upper right one. */
const CRESCENT = 'M4 98C-12 36 36-12 98 4 56 14 20 50 4 98Z';
const SPINE = 'M5 92C0 42 40 4 92 6';

/* ── MARKS ON A BODY ─────────────────────────────────────────────── */

/** Worn by whoever has Slice or Dice, so you can see who is next. */
export const Carved = memo(function Carved({ kind }) {
  return (
    <svg className={`sq-carved sq-carved--${kind}`} viewBox="0 0 100 100" aria-hidden="true">
      {kind === 'slice'
        ? <path d="M12 86C26 60 54 34 90 14 62 42 38 66 12 86Z" />
        : <path d="M10 44C36 30 62 24 92 26 62 31 36 37 10 44ZM8 74C36 60 62 54 90 56 62 61 36 67 8 74ZM34 92C28 66 30 40 40 10 39 40 37 66 34 92ZM66 90C60 64 62 38 72 8 71 38 69 64 66 90Z" />}
    </svg>
  );
});

/** What a cut looks like as it lands, on a field of 180 by 180 (Fx.jsx). */
export const SliceCut = () => (
  <g className="sq-slice">
    <path className="sq-slice__glow" d="M168 6C124 40 62 104 12 176 84 134 142 76 168 6Z" />
    <path className="sq-slice__edge" d="M166 10C126 46 68 106 18 170 84 126 138 72 166 10Z" />
    {range(7).map((i) => <circle key={i} className="sq-slice__drop" cx={34 + i * 19} cy={148 - i * 20} r={3 + ((i * 5) % 4)} style={{ '--x': `${(i % 2 ? 1 : -1) * (18 + i * 4)}px`, '--y': `${(i % 2 ? 1 : -1) * 16 + 14}px` }} />)}
  </g>
);
const GRID = ['M22 60C74 44 118 40 166 46 118 56 74 60 22 60Z', 'M16 116C70 100 116 96 162 102 114 112 70 116 16 116Z', 'M58 168C50 116 54 66 70 16 70 68 66 118 58 168Z', 'M116 164C108 112 112 62 128 12 128 64 124 114 116 164Z'];
export const DiceCut = () => (
  <g className="sq-dicing">
    {GRID.map((d, i) => <path key={d} d={d} style={{ '--n': i }} />)}
    <g transform="translate(90 90)">
      {range(8).map((i) => (
        <g key={i} className="sq-cube" style={{ '--x': `${Math.cos((i / 8) * 6.28 + 0.4) * (54 + (i % 3) * 16)}px`, '--y': `${Math.sin((i / 8) * 6.28 + 0.4) * 44 - 26}px`, '--spin': `${(i % 2 ? 1 : -1) * (120 + i * 30)}deg` }}>
          <path d="M0-9 9-4 0 1-9-4Z" fill="#ffd6e2" /><path d="M-9-4 0 1V11L-9 6Z" fill="#ff5c8a" /><path d="M9-4 0 1V11L9 6Z" fill="#b8224f" />
        </g>
      ))}
    </g>
  </g>
);

/* ── SHARPEN ─────────────────────────────────────────────────────── */

const Blade = ({ kind, keen }) => (
  <svg className={`sq-blade sq-blade--${kind} ${keen ? 'is-keen' : 'is-dull'}`} viewBox="-10 -10 120 120" width="104" height="104">
    <path d={CRESCENT} className="sq-blade__steel" />
    {keen && <g className="sq-blade__shine"><path d={CRESCENT} /><path d={SPINE} className="sq-blade__spine" /></g>}
  </svg>
);

/** The two blades scrape along each other. A sharp one takes on its colour, a blunt one falls. */
export function Sharpening({ arena, unit, result }) {
  const { x, y, scale } = arena.unit(unit);
  const keen = { slice: ['keen_slice', 'keen_both'].includes(result), dice: ['keen_dice', 'keen_both'].includes(result) };
  return (
    <div className={`sq-sharpen ${result === 'blunt' ? 'is-blunt' : ''}`} style={{ left: x, top: y - 86 * scale, '--k': scale * 0.92 }}>
      <Blade kind="slice" keen={keen.slice} /><Blade kind="dice" keen={keen.dice} />
      {range(12).map((i) => <i key={i} style={{ '--a': `${i * 30 + (i % 3) * 7}deg`, '--far': `${46 + ((i * 17) % 38)}px`, '--c': i % 2 ? '#fff3b0' : '#ffc34d' }} />)}
    </div>
  );
}

/* ── CUT IN TWO ──────────────────────────────────────────────────── */

/** A buff, or a heal, that its blades got to first. The two halves slide apart along the cut. */
function Halved({ x, y, icon, late }) {
  const face = <StatusBadge id={icon} status={STATUSES[icon]} />;
  return <span className="sq-halved" style={{ left: x, top: y, '--late': `${late}s` }}><span>{face}</span><span>{face}</span></span>;
}
export function Severed({ arena, unit, keys }) {
  const { x, y } = arena.unit(unit);
  return keys.map((key, i) => <Halved key={key} x={x + (i - (keys.length - 1) / 2) * 42} y={y - 104 - (i % 2) * 12} icon={key} late={i * 0.07} />);
}

/** What is left of a shield. */
export function Shards({ arena, unit }) {
  const { x, y, scale } = arena.unit(unit);
  return range(10).map((i) => <i key={i} className="sq-shard" style={{ left: x, top: y - 14, '--a': `${i * 36 + 11}deg`, '--far': `${(74 + ((i * 29) % 50)) * scale}px`, '--spin': `${(i % 2 ? 1 : -1) * 220}deg`, '--s': scale * (0.7 + ((i * 7) % 5) * 0.16) }} />);
}

/* ── X-SABER ─────────────────────────────────────────────────────── */

/** A blade as long as the board: a crescent from one point to another, bulging to one side. */
const sweep = (a, b, bulge, thick) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const long = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / long, dx / long];
  const bend = (far) => `${((a.x + b.x) / 2 + nx * far).toFixed(1)} ${((a.y + b.y) / 2 + ny * far).toFixed(1)}`;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${bend(bulge + thick)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}Q${bend(bulge - thick)} ${a.x.toFixed(1)} ${a.y.toFixed(1)}Z`;
};
/** Two points, further apart by this share of the way between them. */
const stretched = (a, b, share) => {
  const [dx, dy] = [(b.x - a.x) * share, (b.y - a.y) * share];
  return [{ x: a.x - dx, y: a.y - dy }, { x: b.x + dx, y: b.y + dy }];
};

/** Two strokes from corner to corner, through the middle. `missed` when nobody was there. */
export function Saber({ arena, side, missed = false }) {
  const at = (cell) => { const { x, y } = arena.centre(side, cell); return { x, y: y + 12 }; };
  const strokes = [[at(1), at(9), 'slice'], [at(3), at(7), 'dice']];
  return (
    <svg className={`sq-saber ${missed ? 'is-missed' : ''}`} viewBox={`0 0 ${arena.width} ${arena.height}`}>
      {strokes.map(([from, to, kind], n) => {
        const [a, b] = stretched(from, to, 0.2);
        const bulge = n ? -34 : 34;
        return (
          <g key={kind} className={`sq-saber__stroke sq-saber__stroke--${kind}`} style={{ transformOrigin: `${a.x}px ${a.y}px`, '--late': `${n * 0.16}s` }}>
            <path d={sweep(a, b, bulge, 50)} className="sq-saber__haze" />
            <path d={sweep(a, b, bulge, 26)} className="sq-saber__blade" />
            <path d={sweep(a, b, bulge + 4, 12)} className="sq-saber__edge" />
          </g>
        );
      })}
      {!missed && strokes.map(([from, to, kind], n) => range(9).map((i) => {
        const t = (i + 0.5) / 9;
        return <circle key={`${kind}${i}`} className={`sq-saber__drop sq-saber__drop--${kind}`} cx={from.x + (to.x - from.x) * t} cy={from.y + (to.y - from.y) * t} r={5 + ((i * 5) % 4) * 2} style={{ '--late': `${0.1 + n * 0.16 + t * 0.06}s`, '--x': `${((i * 37) % 90) - 45}px`, '--y': `${-40 - ((i * 23) % 60)}px` }} />;
      }))}
    </svg>
  );
}

/* ── THE FIT ─────────────────────────────────────────────────────── */

const VEIN = 'M9 1c1 5 0 7-5 8M15 1c-1 5 0 7 5 8M9 23c1-5 0-7-5-8M15 23c-1-5 0-7 5-8';
const SCRIBBLE = 'M20 52C4 30 34 8 52 26 66 40 30 58 26 40 22 18 70 4 82 24 94 46 52 60 54 40 56 16 108 6 116 28 122 50 82 58 88 38 94 16 138 14 142 34 146 54 112 58 116 42';

/** Worn for the rest of the fight after a tantrum, and by Squash for the debuffs on it: a vein stands out, and the angrier it is the more it steams. */
export const Rage = memo(function Rage({ height, level = 3 }) {
  return (
    <span className="sq-rage" style={{ '--h': `${height}px` }}>
      <svg viewBox="0 0 24 24" className="sq-rage__vein" style={{ scale: 0.7 + level * 0.1 }}><path d={VEIN} /></svg>
      {range([0, 2, 4][level - 1]).map((i) => <i key={i} />)}
    </span>
  );
});

/** Stamping and swearing. A `small` one is over a blunt pair of blades, the other lasts for good. */
export function Fit({ arena, unit, small = false }) {
  const { x, y, scale } = arena.unit(unit);
  return (
    <div className={`sq-fit ${small ? 'is-small' : ''}`} style={{ left: x, top: y - (small ? 104 : 138) * scale, '--k': scale * (small ? 0.85 : 1.2) }}>
      <svg viewBox="0 0 162 66" width="162" height="66" className="sq-fit__scribble"><path d={SCRIBBLE} /></svg>
      {[[-92, 8, 0], [94, -6, 0.12], [-64, -44, 0.26], [70, -52, 0.38]].slice(0, small ? 2 : 4).map(([left, top, late]) => <svg key={left} viewBox="0 0 24 24" className="sq-fit__vein" style={{ left, top, '--late': `${late}s` }}><path d={VEIN} /></svg>)}
      {!small && [-1, 1].map((way) => range(3).map((i) => <i key={`${way}${i}`} className="sq-fit__steam" style={{ '--way': way, '--late': `${i * 0.2}s` }} />))}
    </div>
  );
}
