/**
 * What surrounds Remielle: Sorrow, the ghostly arm that keeps attacks off her and carries enemies around, the horns of Ram Force, and what a head
 * maid needs. Whoever is carried is drawn here and not as a unit on the field, so that the hand, the arm and its catch always move as one.
 * Styles are in guys.css.
 */

import { memo } from 'react';
import { unitDef } from '../rules/simulate.js';
import { CARRIED, HANDS } from './layout.js';
import { Sprite } from './Parts.jsx';
import { CURL, GHOST, SPARKLE, WOOL, around, range } from './shapes.js';

/* ── SORROW ──────────────────────────────────────────────────────── */

/** An arm from the shoulder at 0 0 to the wrist at 100 0. It is stretched to whatever length it needs, so nothing on it is round. */
const Arm = () => (
  <svg className="gy-sorrow__arm" viewBox="0 -30 100 60" preserveAspectRatio="none">
    <path d="M0-7C22-13 40-9 62-14 78-17 90-15 101-13V13C90 15 78 17 62 14 40 9 22 13 0 7Z" fill={GHOST.edge} />
    <path d="M1-3.500C22-9 40-5 62-10 78-13 90-11 100-9.500V9.500C90 11 78 13 62 10 40 5 22 9 1 3.500Z" fill={GHOST.body} />
    <path d="M4-2C24-6 42-3 62-7 78-9 90-8 99-7V-1C82-4 60-1 42 0 26 0 14 0 4-.5Z" fill={GHOST.light} />
  </svg>
);
/** The cuff at the wrist: the same wool as on her own sleeves. */
const Cuff = () => <g stroke={WOOL.edge} strokeWidth="4" strokeLinejoin="round">{[[-3, -19, 0.95], [5, -8, 1.1], [-4, 3, 1.15], [5, 13, 1], [-3, 22, 0.85]].map(([x, y, size]) => <path key={y} d={CURL} transform={`translate(${x} ${y}) scale(${size})`} fill={y % 2 ? WOOL.body : WOOL.shade} />)}</g>;
/** The palm goes behind what it holds, and four fingers and a thumb close round it from both sides. They point up, with the wrist below. */
const Palm = () => (
  <svg className="gy-sorrow__palm" viewBox="-70 -74 140 148" strokeLinejoin="round">
    <path d="M-18 72C-26 56-50 44-54 14-57-14-44-34-16-38 10-42 44-36 53-12 60 14 46 44 20 58L18 72Z" fill={GHOST.deep} stroke={GHOST.edge} strokeWidth="6" />
    <path d="M-40 14C-42-8-30-22-10-25 14-28 36-20 40-2 42 18 28 36 6 42-16 42-36 34-40 14Z" fill={GHOST.edge} opacity="0.45" />
  </svg>
);
/** Knuckles on the right, tips on the left, each a little shorter than the one above it. */
const GRIP = [[-23, 0, -5], [-6, 6, 0], [11, 3, 4], [27, -5, 9]];
const Fingers = () => (
  <svg className="gy-sorrow__fingers" viewBox="-70 -74 140 148" strokeLinejoin="round" strokeLinecap="round">
    {GRIP.map(([y, long, turn]) => (
      <g key={y} transform={`translate(52 ${y}) rotate(${turn})`}>
        <path d={`M4-11C-12-14-34-12-${48 + long}-8-${60 + long}-5-${60 + long} 6-${48 + long} 8-34 11-12 12 4 9 12 5 12-7 4-11Z`} fill={GHOST.body} stroke={GHOST.edge} strokeWidth="5" />
        <path d={`M-2-6C-16-8-32-7-${42 + long}-4`} fill="none" stroke={GHOST.light} strokeWidth="4" /><path d={`M-${46 + long}-5C-${66 + long}-6-${72 + long} 1-${74 + long} 5-${64 + long} 7-${54 + long} 7-${46 + long} 5Z`} fill={GHOST.core} stroke={GHOST.edge} strokeWidth="3.500" />
      </g>
    ))}
    <g transform="translate(-50 20) rotate(-38)"><path d="M-6 12C-13 2-9-10 2-12 18-14 34-12 42-7 50-1 48 8 38 10 22 14 6 17-6 12Z" fill={GHOST.body} stroke={GHOST.edge} strokeWidth="5" /><path d="M4-6C16-8 28-6 35-3" fill="none" stroke={GHOST.light} strokeWidth="4" /><path d="M36-6C52-8 60-2 63 3 54 7 44 8 37 6Z" fill={GHOST.core} stroke={GHOST.edge} strokeWidth="3.500" /></g>
  </svg>
);

const wayTo = (x, y) => ({ far: Math.hypot(x, y), turn: (Math.atan2(y, x) * 180) / Math.PI });
/** Her shoulder, above the middle of her. */
const SHOULDER = -34;
/**
 * One of those she carries. `by` is her as she is now, and `from` the cell it was taken from. The arm reaches out for it, closes and pulls it in: that is an
 * animation from when this is first drawn, so it plays once, and after that it only sways. `pace` says how fast she herself is moving.
 */
const Captive = memo(function Captive({ arena, id, form, side, cell, hand, holder, pace }) {
  const by = JSON.parse(holder);
  const { x, y, scale } = arena.unit(by);
  const top = SHOULDER * scale;
  const spot = arena.centre(side, cell);
  const { x: hx, y: hy } = HANDS[hand];
  const way = by.side === 0 ? 1 : -1;
  const [out, home] = [wayTo(spot.x - x, spot.y - y - top), wayTo(hx * way * scale, hy * scale - top)];
  // The short way round.
  const turn = home.turn + Math.round((out.turn - home.turn) / 360) * 360;
  const def = form ? { ...unitDef(id), ...unitDef(id).forms[form] } : unitDef(id);
  const height = Math.min(158 * (def.size ?? 1), 190);
  const vars = { '--ao': `${out.turn.toFixed(1)}deg`, '--lo': `${out.far.toFixed(0)}px`, '--so': (out.far / 100).toFixed(3), '--ah': `${turn.toFixed(1)}deg`, '--lh': `${home.far.toFixed(0)}px`, '--sh': (home.far / 100).toFixed(3), '--k': scale, '--small': CARRIED, '--n': hand };
  return (
    <div className={`gy-sorrow ${pace}`} style={{ left: x, top: y + top, zIndex: 41 + hand, ...vars }}>
      <div className="gy-sorrow__sway">
        <Arm />
        <div className="gy-sorrow__hand">
          <div className="gy-sorrow__turn"><Palm /><svg className="gy-sorrow__cuff" viewBox="-30 -40 60 80"><Cuff /></svg></div>
          <div className="gy-sorrow__catch"><span><Sprite def={def} side={side} shown={height * scale * arena.scale} style={{ height }} /></span></div>
          <div className="gy-sorrow__turn"><Fingers /></div>
        </div>
      </div>
    </div>
  );
});
/** Everyone who is being carried around right now. `paceOf` gives how somebody moves in this beat, by uid. */
export function Captives({ arena, units, paceOf }) {
  return units.filter((unit) => unit.held && unit.alive).map(({ uid, id, side, cell, held, status }) => {
    const { forms } = unitDef(id);
    return <Captive key={uid} arena={arena} id={id} form={forms ? Object.keys(forms).find((key) => status[key]) : undefined} side={side} cell={cell} hand={held.hand} holder={JSON.stringify({ side: held.side, cell: held.cell, out: held.out })} pace={paceOf(held.by)} />;
  });
}
/** It is held up in front of her, and whatever comes stops there. `dir` is the way she faces. */
export const Barrier = ({ at: { x, y, scale }, dir }) => (
  <span className="gy-barrier" style={{ left: x + dir * 66 * scale, top: y - 16 * scale, '--dir': dir, '--k': scale }}>
    <svg viewBox="-90 -110 180 220" strokeLinejoin="round" strokeLinecap="round">
      <g className="gy-barrier__rings" fill="none"><ellipse rx="40" ry="66" stroke={GHOST.edge} strokeWidth="9" /><ellipse rx="40" ry="66" stroke={GHOST.light} strokeWidth="5" /><ellipse rx="62" ry="98" stroke={GHOST.body} strokeWidth="5" opacity="0.8" /></g>
      <g className="gy-barrier__hand"><path d="M-24 92C-30 64-46 46-46 18-46 2-32-8-30-10L-34-52C-34-64-18-66-16-54L-12-18-10-72C-9-85 8-85 9-72L9-18 16-66C18-78 34-76 33-63L28-12 40-40C46-51 59-45 56-33 50-6 48 10 42 34 38 56 28 70 26 92Z" fill={GHOST.body} stroke={GHOST.edge} strokeWidth="6.500" /><path d="M-28 20C-26 6-14 2 0 4M-26-46-22-14M0-68V-22M24-60 19-18" fill="none" stroke={GHOST.light} strokeWidth="6" /><g transform="translate(0 92) rotate(90) scale(1.1)"><Cuff /></g></g>
    </svg>
  </span>
);
/** An open hand that comes apart, where it had held somebody. */
export const Gone = ({ at: { x, y, scale }, late = 0 }) => (
  <span className="gy-gone" style={{ left: x, top: y, '--k': scale * 0.8, '--late': `${late}s` }}><svg viewBox="-70 -74 140 148" strokeLinejoin="round"><path d="M-20 70C-34 48-52 34-54 8-55-18-36-40 0-42 36-40 55-18 54 8 52 34 34 48 20 70Z" fill={GHOST.body} stroke={GHOST.edge} strokeWidth="6" />{[[-50, -20, -52], [-22, -40, -18], [10, -44, 6], [40, -28, 38]].map(([dx, dy, turn]) => <path key={dx} transform={`translate(${dx} ${dy}) rotate(${turn})`} d="M-9 10C-12-8-9-24 0-32 9-24 12-8 9 10Z" fill={GHOST.light} stroke={GHOST.edge} strokeWidth="5" />)}</svg></span>
);

/* ── RAM FORCE ───────────────────────────────────────────────────── */

/** One great horn of a ram, that curls from its root at 0 0 out to the right and back in. */
const HORN = 'M-6 8C10-58 82-92 134-54 178-20 168 52 112 60 74 64 50 34 66 8 78-10 104-6 104 12 104 22 94 28 86 24 92 38 110 40 122 28 142 8 132-26 104-34 64-44 30-4 28 34 18 30 2 22-6 8Z';
const RIDGES = 'M22-18 40-2M46-46 58-24M80-58 82-34M114-54 104-32M140-26 120-16M146 8 126 6M132 36 116 24';
/** Both of them behind her, as large as she is, in the light of a ghost. */
export const Horns = ({ at: { x, y, scale }, size = 1, className = '' }) => {
  const k = scale * size;
  return (
    <svg className={`gy-horns ${className}`} viewBox="-190 -120 380 200" width={330 * k} height={174 * k} style={{ left: x - 165 * k, top: y - 196 * k }} strokeLinejoin="round" strokeLinecap="round">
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
