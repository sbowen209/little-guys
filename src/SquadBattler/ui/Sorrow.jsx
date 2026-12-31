/**
 * What surrounds Remielle: the mist of Sorrow's Children, the horns of Ram Force, and what a head maid needs. Styles are in guys.css.
 */

import { GHOST, MIST, SPARKLE, WISP, WOOL, around, range } from './shapes.js';

/* ── SORROW'S CHILDREN ───────────────────────────────────────────── */

/** Mist round whoever they have pulled over, three times. The front of each turn lies over them, and the back behind them. */
const TURNS = [[16, 66, -8], [52, 58, 7], [88, 48, -6]];
export const Shroud = ({ height, front = false }) => (
  <svg className={`gy-shroud ${front ? 'is-front' : ''}`} viewBox="-90 -124 180 132" aria-hidden="true" style={{ '--high': Math.min(1.3, height / 132) }} fill="none" strokeLinecap="round">
    {TURNS.map(([up, wide, lean], n) => {
      const bow = front ? 22 : -18;
      const line = `M${-wide} ${-up + lean}C${-wide * 0.7} ${-up + bow} ${wide * 0.7} ${-up + bow} ${wide} ${-up - lean}`;
      return <g key={n} style={{ '--n': n }}><path d={line} stroke={front ? MIST.body : MIST.deep} strokeWidth="26" opacity="0.3" /><path d={line} stroke={front ? MIST.body : MIST.deep} strokeWidth="13" opacity="0.72" />{front && <path d={line} stroke={MIST.light} strokeWidth="5" opacity="0.9" strokeDasharray="34 12 10 16" />}{front && <path d={WISP} transform={`translate(${wide} ${-up - lean}) scale(1.5)`} fill={MIST.light} stroke={MIST.edge} strokeWidth="2.200" />}</g>;
    })}
  </svg>
);
/** A blow that goes right through one of them: rings run out where it went in. `dir` is the way it faces. */
export const Barrier = ({ at: { x, y, scale }, dir }) => (
  <span className="gy-barrier" style={{ left: x + dir * 34 * scale, top: y - 10 * scale, '--dir': dir, '--k': scale }}>
    <svg viewBox="-90 -110 180 220" fill="none">{[[34, 56, MIST.light, 7], [54, 84, MIST.body, 6], [74, 104, MIST.deep, 5]].map(([rx, ry, tone, wide], i) => <g key={rx} className="gy-barrier__rings" style={{ '--late': `${i * 0.07}s` }}><ellipse rx={rx} ry={ry} stroke={MIST.edge} strokeWidth={wide + 4} /><ellipse rx={rx} ry={ry} stroke={tone} strokeWidth={wide} /></g>)}</svg>
  </span>
);

/* ── RAM FORCE ───────────────────────────────────────────────────── */

/** One great horn of a ram, that curls from its root at 0 0 out to the right and back in. */
const HORN = 'M-6 8C10-58 82-92 134-54 178-20 168 52 112 60 74 64 50 34 66 8 78-10 104-6 104 12 104 22 94 28 86 24 92 38 110 40 122 28 142 8 132-26 104-34 64-44 30-4 28 34 18 30 2 22-6 8Z';
const RIDGES = 'M22-18 40-2M46-46 58-24M80-58 82-34M114-54 104-32M140-26 120-16M146 8 126 6M132 36 116 24';
/** Both of them behind her, as large as she is, in the light of a ghost. */
export const Horns = ({ at: { x, y, scale }, size = 1 }) => {
  const k = scale * size;
  return (
    <svg className="gy-horns" viewBox="-190 -120 380 200" width={330 * k} height={174 * k} style={{ left: x - 165 * k, top: y - 196 * k }} strokeLinejoin="round" strokeLinecap="round">
      {[1, -1].map((way) => <g key={way} transform={`scale(${way} 1) translate(18 10)`}><path d={HORN} fill={GHOST.body} fillOpacity="0.8" stroke={GHOST.edge} strokeWidth="7" /><path d={RIDGES} fill="none" stroke={GHOST.edge} strokeWidth="5" opacity="0.7" /><path d="M14-22C38-64 88-80 124-56" fill="none" stroke={GHOST.core} strokeWidth="6" opacity="0.9" /></g>)}
    </svg>
  );
};
/** She comes down like that among them: the sand jumps, in rings and cracks. */
export const Landing = ({ at }) => {
  const ground = { x: at.x, y: at.y + 42 };
  const cracks = range(8).map((i) => { const [near, mid, far] = [26, 84, 132 + (i % 3) * 30].map((r, n) => around(i, 8, r * at.scale, 0.3 + (n === 1 ? 0.18 : 0))); const point = (p) => `${(ground.x + p.x).toFixed(0)} ${(ground.y + p.y * 0.42).toFixed(0)}`; return `M${point(near)}L${point(mid)}L${point(far)}`; }).join('');
  return (
    <>
      <svg className="fx-crack gy-crack" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={cracks} stroke={GHOST.edge} strokeWidth="16" /><path d={cracks} stroke={GHOST.light} strokeWidth="6" /></svg>
      {range(3).map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: ground.x, top: ground.y, borderColor: [GHOST.light, GHOST.body, WOOL.body][i], '--late': `${0.16 + i * 0.09}s` }} />)}
    </>
  );
};
/** What she leaves in the air on the way: streaks of light from one place to another. */
export function Streaks({ from, to }) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy);
  if (far < 20) return null;
  return range(5).map((i) => <i key={i} className="gy-dash" style={{ left: from.x, top: from.y - 58 + i * 27, width: far, '--turn': `${Math.atan2(dy, dx).toFixed(3)}rad`, '--late': `${(i * 0.02).toFixed(2)}s`, '--tone': [GHOST.light, WOOL.body, GHOST.body][i % 3] }} />);
}
/** Light that comes up from under her as she rises, and rings that go up with it. */
export const Lift = ({ at: { x, y, scale } }) => <><span className="gy-lift" style={{ left: x, top: y + 48, '--k': scale }} />{range(4).map((i) => <i key={i} className="gy-lift__ring" style={{ left: x, top: y + 44, '--k': scale, '--late': `${0.5 + i * 0.22}s` }} />)}</>;

/* ── THE HEAD MAID ───────────────────────────────────────────────── */

/** A feather duster that goes over someone, and what it leaves: suds and a shine. */
export const Duster = ({ at: { x, y, scale }, late = 0 }) => (
  <>
    <span className="gy-duster" style={{ left: x, top: y - 20 * scale, '--k': scale, '--late': `${late}s` }}>
      <svg viewBox="-60 -110 120 200" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-6-14H6L5-96C5-106-5-106-5-96Z" fill="#8a5a2b" stroke="#2a1d0d" strokeWidth="4.500" /><circle cy="-100" r="7" fill="#d9a441" stroke="#2a1d0d" strokeWidth="4" />
        {/* Black plumes, the longest in front, with a pale edge on each. */}
        {[[-62, 0.86], [62, 0.86], [-42, 0.98], [42, 0.98], [-22, 1.08], [22, 1.08], [0, 1.16]].map(([turn, size]) => <g key={turn} transform={`translate(0 -6) rotate(${turn}) scale(${size})`}><path d="M-6 0C-20 10-22 32-14 48-18 56-10 66 0 72 10 66 18 56 14 48 22 32 20 10 6 0Z" fill="#3b3450" stroke="#17122a" strokeWidth="4.500" /><path d="M0 8V60M-3 22-11 30M3 30 11 38M-3 40-9 47" fill="none" stroke={GHOST.light} strokeWidth="3" strokeOpacity="0.75" /></g>)}
        <path d="M-13-20H13V-4C8 2-8 2-13-4Z" fill="#d9a441" stroke="#2a1d0d" strokeWidth="4.500" /><path d="M-8-13H8" stroke="#ffe08a" strokeWidth="3.500" />
      </svg>
    </span>
    {range(8).map((i) => <i key={i} className="gy-suds" style={{ left: x + (((i * 41) % 100) - 50) * scale, top: y + (34 - ((i * 29) % 60)) * scale, '--s': (0.6 + ((i * 3) % 4) * 0.2) * scale, '--late': `${(late + 0.16 + (i % 5) * 0.06).toFixed(2)}s` }} />)}
    {range(4).map((i) => { const { x: dx, y: dy } = around(i, 4, 62, 0.6); return <svg key={i} className="gy-gleam" viewBox="-13 -13 26 26" style={{ left: x + dx * scale, top: y - 16 + dy * scale, '--late': `${(late + 0.46 + i * 0.07).toFixed(2)}s` }}><path d={SPARKLE} fill="#fff" stroke={GHOST.deep} strokeWidth="2.200" strokeLinejoin="round" /></svg>; })}
  </>
);
