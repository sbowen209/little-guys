/**
 * What comes from above: lightning on a cell, struck or empty, and the storm that hangs over a
 * squad for as long as it lasts. Each bolt is a picture of its own that only grows, flickers and
 * fades, so a phone never has to draw it twice.
 */

import { memo } from 'react';
import { Moon } from './Blood.jsx';
import { LIGHT, range } from './shapes.js';

/** A number from 0 to 1 that is always the same for the same seed. */
const chance = (seed) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ── LIGHTNING ───────────────────────────────────────────────────── */

/** How far a bolt falls, in arena units, and how wide its picture is. */
const FALL = 640;
const WIDE = 260;

/** A jagged way down from the top of the picture to the middle of its foot, with branches. */
const boltPath = (seed, tall) => {
  const steps = Math.max(6, Math.round(tall / 62));
  const lean = (chance(seed) - 0.5) * 150;
  const points = range(steps + 1).map((i) => {
    const t = i / steps;
    const jag = i === 0 || i === steps ? 0 : (chance(seed + i * 3.3) - 0.5) * 74 * (1 - t * 0.35);
    return [WIDE / 2 + lean * (1 - t) + jag, tall * t];
  });
  const line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const branches = [0.32, 0.55, 0.74].map((t, n) => {
    const from = points[Math.round(t * steps)];
    const way = chance(seed + n * 9.1) > 0.5 ? 1 : -1;
    return line([from, [from[0] + way * 30, from[1] + 30], [from[0] + way * 34, from[1] + 56], [from[0] + way * 68, from[1] + 92 + n * 8]]);
  });
  return { trunk: line(points), branches: branches.join('') };
};

/** One bolt on one cell. `late` is in seconds, and a `big` one strikes twice. */
const Bolt = memo(function Bolt({ x, y, scale, tone, big, late, seed }) {
  const { glow, body, core } = LIGHT[tone];
  const foot = y + 44;
  const tall = Math.min(FALL, foot + 30);
  const { trunk, branches } = boltPath(seed, tall);
  const wide = (big ? 1.5 : 0.9) * scale;
  return (
    <div className={`sq-bolt ${big ? 'is-big' : ''}`} style={{ left: x, top: foot, '--late': `${late}s`, '--glow': glow, '--k': scale }}>
      <svg className="sq-bolt__line" viewBox={`0 0 ${WIDE} ${tall}`} width={WIDE} height={tall} style={{ left: -WIDE / 2, top: -tall }} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={trunk} stroke={glow} strokeWidth={30 * wide} opacity="0.32" />
        <path d={branches} stroke={body} strokeWidth={4 * wide} opacity="0.85" />
        <path d={trunk} stroke={body} strokeWidth={13 * wide} />
        <path d={trunk} stroke={core} strokeWidth={5.5 * wide} />
      </svg>
      <i className="sq-bolt__pool" /><i className="sq-bolt__ring" /><i className="sq-bolt__scorch" />
      {range(big ? 9 : 6).map((i) => <i key={i} className="sq-bolt__spark" style={{ '--a': `${-172 + (i * 164) / (big ? 8 : 5)}deg`, '--far': `${(big ? 96 : 66) + chance(seed + i) * 40}px` }} />)}
    </div>
  );
});

/**
 * Lightning on these cells. The first one of a hostile strike is the main one, and the rest follow
 * it in a ripple. `blessed` lists the cells where it struck whoever called it.
 */
export function Lightning({ arena, side, cells, warm, main, blessed = [] }) {
  return cells.map((cell, i) => {
    const { x, y, scale } = arena.centre(side, cell);
    const big = warm ? blessed.includes(cell) : main && i === 0;
    return <Bolt key={cell} x={x} y={y} scale={scale} tone={warm ? 'warm' : 'cold'} big={big} late={i === 0 ? 0 : 0.12 + i * 0.055} seed={cell * 7 + side * 31 + (warm ? 3 : 0)} />;
  });
}

/** The whole arena lights up for a moment. */
export const Flash = ({ strong }) => <div className={`sq-layer sq-flash ${strong ? 'is-strong' : ''}`} />;

/** Lightning that goes up instead: whoever calls a storm feeds it. */
export function Uprush({ arena, unit }) {
  const { x, y, scale } = arena.unit(unit);
  return <Bolt x={x} y={y} scale={scale} tone="warm" big late={0} seed={unit.cell * 13} />;
}

/* ── THE STORM THAT STAYS ────────────────────────────────────────── */

const PUFFS = [[0, 0, 78], [-70, 14, 58], [74, 12, 62], [-128, 26, 40], [134, 25, 42], [-34, -30, 52], [40, -28, 56]];

/** One heap of cloud, lit from inside now and then. The light is a picture of its own, so only it changes. */
const [GREY, RED] = [['#1b2136', '#39425f', '#5d6a90'], ['#2b0410', '#6d1026', '#a32a42']];
const Cloud = memo(function Cloud({ seed, tones = GREY }) {
  const puffs = PUFFS.map(([x, y, r], i) => [190 + x, 100 + y, r * (0.86 + chance(seed + i) * 0.3)]);
  return (
    <>
      <svg viewBox="0 0 380 190" width="380" height="190">
        <g fill={tones[0]}>{puffs.map(([x, y, r], i) => <circle key={i} cx={x} cy={y + 9} r={r} />)}</g>
        <g fill={tones[1]}>{puffs.map(([x, y, r], i) => <circle key={i} cx={x - 3} cy={y} r={r * 0.93} />)}</g>
        <g fill={tones[2]}>{puffs.map(([x, y, r], i) => <circle key={i} cx={x - 9} cy={y - r * 0.24} r={r * 0.6} />)}</g>
      </svg>
      <div className="sq-cloud__lit" style={{ '--wait': `${(chance(seed + 5) * 3).toFixed(2)}s` }}>
        <svg viewBox="0 0 380 190" width="380" height="190">{puffs.slice(0, 5).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * 0.74} />)}</svg>
      </div>
    </>
  );
});

/** Where a storm hangs: the middle of a grid, the line its clouds sit on, and how far it reaches. */
const overhead = (arena, side) => {
  const corners = [1, 3, 7, 9].flatMap((cell) => arena.corners(side, cell));
  const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
  const [left, right, top, foot] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { left, right, top, foot, width: right - left, height: foot - top };
};

/** Clouds and the dark under them, behind the squad. Mounted for as long as the storm lasts, so it rolls in once. */
export const Clouds = memo(function Clouds({ arena, side, full, blood = false }) {
  const { left, top, width, height } = overhead(arena, side);
  const count = full ? 7 : 5;
  const size = Math.max(0.8, width / 760);
  return (
    <div className={`sq-storm ${full ? 'is-full' : ''} ${blood ? 'is-blood' : ''}`} style={{ left, top, width, height, '--from': side === 0 ? '-1' : '1' }}>
      <div className="sq-storm__dark" />
      {blood && <Moon tall={arena.tall} side={side} />}
      {/* High enough for the back row to stand out against the wall under it, unless the enemy stands there. */}
      <div className="sq-storm__bank" style={{ top: arena.tall && side === 0 ? 0 : -46 }}>
        {range(count).map((i) => (
          <div key={i} className="sq-cloud" style={{ left: `${((i + 0.5) / count) * 100}%`, top: -58 + (i % 2) * 24 - (full ? 14 : 0), '--s': size * (0.78 + chance(i + 2) * 0.34), '--pace': `${7 + (i % 3) * 2.2}s`, '--sway': `${i % 2 ? 26 : -26}px` }}><Cloud seed={i * 4 + side * 17} tones={blood ? RED : GREY} /></div>
        ))}
      </div>
    </div>
  );
});

/** Rain in front of the squad. Two sheets of it that slide past each other. */
export const Rain = memo(function Rain({ arena, side, full, blood = false }) {
  const { left, top, width, height } = overhead(arena, side);
  return <div className={`sq-rain ${full ? 'is-full' : ''} ${blood ? 'is-blood' : ''}`} style={{ left, top: top - 40, width, height: height + 40 }}><i /><i /></div>;
});
