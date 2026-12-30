/**
 * What Marinska lives on: the pool she comes into the fight on, what goes from her enemies to her, and the rain of her special, with a red moon
 * behind it. The pool is there for the two beats of her entrance: it rises, and it drains. The clouds and the rain are those of every storm, in red (Sky.jsx). Styles are in guys.css.
 */

import { memo } from 'react';
import { CELLS } from '../rules/grid.js';
import { BLOOD, DROPLET, range } from './shapes.js';

/* ── THE POOL ────────────────────────────────────────────────────── */

/** A closed line through these points, rounded at every one. */
const smooth = (points) => {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const near = (n) => n.toFixed(1);
  const first = mid(points.at(-1), points[0]);
  return `M${first.map(near).join(' ')}${points.map((point, i) => { const to = mid(point, points[(i + 1) % points.length]); return `Q${point.map(near).join(' ')} ${to.map(near).join(' ')}`; }).join('')}Z`;
};
/** The edge of the pool: round the whole grid, with bays and tongues that are always the same. `inset` makes a smaller one. */
const shoreOf = (arena, side, inset) => {
  const corners = CELLS.flatMap((cell) => arena.corners(side, cell));
  const ys = corners.map(([, y]) => y);
  const [top, foot] = [Math.min(...ys), Math.max(...ys)];
  const ends = (y) => { const xs = corners.filter((corner) => Math.abs(corner[1] - y) < 1).map(([x]) => x); return [Math.min(...xs), Math.max(...xs)]; };
  const [[a, b], [d, c]] = [ends(top), ends(foot)];
  const [quad, middle] = [[[a, top], [b, top], [c, foot], [d, foot]], [(a + b + c + d) / 4, (top + foot) / 2]];
  const points = quad.flatMap((from, n) => {
    const to = quad[(n + 1) % 4];
    const steps = n % 2 ? 7 : 11;
    return range(steps).map((i) => [from[0] + ((to[0] - from[0]) * (i + 0.5)) / steps, from[1] + ((to[1] - from[1]) * (i + 0.5)) / steps]);
  });
  return smooth(points.map(([x, y], i) => {
    const far = 1.01 + 0.045 * Math.sin(i * 2.1) + 0.05 * Math.sin(i * 3.7 + 1) - inset;
    return [middle[0] + (x - middle[0]) * far, middle[1] + (y - middle[1]) * far];
  }));
};
/** Currents in it: long, thin, and never quite closed. */
const SWIRLS = ['M-150-26C-92-58-8-56 46-34 98-14 92 22 34 30-20 38-62 18-40 0', 'M150 30C104 62 18 66-40 44-88 26-84-8-34-18 18-28 62-10 46 10', 'M-60 66C10 84 96 78 158 48', 'M70-74C10-90-84-86-152-56'];
export const BloodPool = memo(function BloodPool({ arena, side, drains = false }) {
  const eye = arena.centre(side, 5);
  const [near, far] = [arena.centre(side, 7), arena.centre(side, 3)];
  const [wide, high] = [Math.abs(far.x - near.x) * 0.92, Math.abs(far.y - near.y) * 0.92];
  const id = `gy-blood-${side}`;
  return (
    <svg className={`sq-layer gy-pool ${drains ? 'is-draining' : ''}`} viewBox={`0 0 ${arena.width} ${arena.height}`} style={{ '--x': `${eye.x}px`, '--y': `${eye.y + 40}px` }} aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${eye.x} ${eye.y + 36}) scale(${wide} ${high})`}><stop offset="0" stopColor="#b5142f" stopOpacity="0.62" /><stop offset="0.6" stopColor="#8b0c24" stopOpacity="0.74" /><stop offset="1" stopColor="#4d0514" stopOpacity="0.9" /></radialGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd5db" stopOpacity="0.5" /><stop offset="1" stopColor="#ff8c9c" stopOpacity="0" /></linearGradient>
      </defs>
      <g className="gy-pool__rise">
        <path d={shoreOf(arena, side, -0.02)} fill={`url(#${id})`} stroke={BLOOD.edge} strokeWidth="4" />
        {/* The rim stands up a little, and catches the light. */}
        <path d={shoreOf(arena, side, 0.02)} fill="none" stroke="#e8566d" strokeWidth="2.5" strokeOpacity="0.55" strokeDasharray="150 60 40 90" strokeLinecap="round" />
        <g transform={`translate(${eye.x.toFixed(0)} ${(eye.y + 36).toFixed(0)}) scale(${(wide / 270).toFixed(2)} ${(high / 140).toFixed(2)})`} fill="none" strokeLinecap="round">{SWIRLS.map((d, i) => <path key={d} className="gy-pool__swirl" d={d} stroke={i % 2 ? '#d9324c' : '#5a0617'} strokeWidth={i % 2 ? 3 : 5} strokeOpacity="0.5" style={{ '--n': i }} />)}</g>
        {CELLS.map((cell, i) => {
          const { x, y, scale } = arena.centre(side, cell);
          return (
            <g key={cell} transform={`translate(${(x + ((i * 37) % 50) - 25).toFixed(0)} ${(y + 34 + ((i * 23) % 30)).toFixed(0)}) scale(${scale.toFixed(2)})`}>
              <path className="gy-pool__shine" d="M-58 2C-46-9 20-13 52-4 40 2-34 0-58 2ZM8 13C18 7 38 8 46 13 36 16 18 17 8 13Z" fill={`url(#${id}-shine)`} style={{ '--n': i }} />
              {i % 2 ? <circle className="gy-pool__bubble" cx="26" cy="20" r="7" fill={BLOOD.bright} stroke={BLOOD.edge} strokeWidth="2.4" style={{ '--n': i }} /> : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
});
/** It reaches up under someone: a crown of blood with drops at its tips. */
export const Crown = ({ at: { x, y, scale }, late = 0, size = 1 }) => {
  const k = scale * size;
  return (
    <svg className="fm-geyser" viewBox="-110 -150 220 160" width={218 * k} height={158 * k} style={{ left: x - 109 * k, top: y + 54 * scale - 150 * k, '--late': `${late}s` }} stroke={BLOOD.edge} strokeWidth="5.5" strokeLinejoin="round">
      <path d="M-86 4C-104-14-102-62-88-66-74-68-80-32-66-32-52-32-64-104-46-106-28-108-40-44-26-44-12-44-20-126 0-128 20-126 12-44 26-44 40-44 28-108 46-106 64-104 52-32 66-32 80-32 74-68 88-66 102-62 104-14 86 4Z" fill={BLOOD.body} />
      <path d="M-58 3C-70-10-58-24-44-18-36-38-22-34-18-20-8-36 10-36 18-20 22-34 36-38 44-18 58-24 70-10 58 3Z" fill={BLOOD.bright} stroke="none" />
      <g fill={BLOOD.bright} strokeWidth="4">{[[-94, -84, 8], [-46, -122, 10], [2, -142, 7], [50, -120, 9], [94, -82, 8]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}</g>
    </svg>
  );
};
/** Drops that leave someone and are drunk by somebody else, in a curve that is never quite the same. */
export const Sip = ({ from, to, count = 7, late = 0 }) => range(count).map((i) => (
  <span key={i} className="gy-sip" style={{ left: from.x + (((i * 29) % 50) - 25), top: from.y + 12 - ((i * 17) % 46), '--tx': `${(to.x - from.x - (((i * 29) % 50) - 25)).toFixed(0)}px`, '--ty': `${(to.y - from.y - 26 + ((i * 17) % 46)).toFixed(0)}px`, '--hop': `${-54 - ((i * 41) % 60)}px`, '--late': `${(late + i * 0.045).toFixed(3)}s` }}>
    <span><svg viewBox="-13 -14 26 30"><path d={DROPLET} fill={i % 3 ? BLOOD.bright : BLOOD.light} stroke={BLOOD.edge} strokeWidth="2.6" transform="scale(1.15)" /></svg></span>
  </span>
));
/** What it does to whoever drinks: a red glow that closes in. */
export const Drunk = ({ at: { x, y, scale }, late = 0 }) => <i className="gy-drunk" style={{ left: x, top: y - 14, '--k': scale, '--late': `${late}s` }} />;

/* ── HOW SHE COMES IN ────────────────────────────────────────────── */

/** It gets dark while the pool is there, and light again as she comes down. */
export const Dusk = ({ lifts }) => <div className={`sq-layer gy-dusk ${lifts ? 'is-lifting' : ''}`} />;

/** Tongues of it that trail around the orb as it turns, long and short. */
const FLARES = range(7).map((i) => `rotate(${(i * 360) / 7 + (i % 3) * 8}) scale(${[1, 0.8, 1.1, 0.72][i % 4]})`);
/** Everything that was drawn out of them, in one place. It grows with every stream that reaches it, and in the end it `bursts`. */
export const Orb = ({ at: { x, y, scale }, bursts = false }) => (
  <span className={`gy-orb ${bursts ? 'is-bursting' : ''}`} style={{ left: x, top: y, '--k': scale }}>
    <svg viewBox="-150 -150 300 300">
      <defs>
        <radialGradient id="gy-orb-glow"><stop offset="0" stopColor="#ff5a72" stopOpacity="0.95" /><stop offset="0.42" stopColor={BLOOD.bright} stopOpacity="0.6" /><stop offset="1" stopColor={BLOOD.bright} stopOpacity="0" /></radialGradient>
        <radialGradient id="gy-orb-core"><stop offset="0" stopColor="#fff" /><stop offset="0.34" stopColor="#ffd5db" /><stop offset="0.66" stopColor="#ff4663" /><stop offset="1" stopColor={BLOOD.body} /></radialGradient>
      </defs>
      <circle r="148" fill="url(#gy-orb-glow)" />
      <g className="gy-orb__flares">{FLARES.map((turn, i) => <path key={turn} transform={turn} d="M-34-46C-4-74 44-78 92-44 60-60 26-58 14-40 4-30-20-34-34-46Z" fill={i % 2 ? BLOOD.body : BLOOD.bright} stroke={BLOOD.edge} strokeWidth="3" strokeLinejoin="round" />)}</g>
      <circle r="58" fill="url(#gy-orb-core)" stroke={BLOOD.edge} strokeWidth="5" />
      <g className="gy-orb__bands" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round"><path d="M-40-18C-22-40 14-44 36-24" /><path d="M42 14C26 38-10 44-34 28" /><path d="M-26 6C-12-10 12-12 24 2" strokeOpacity="0.55" /></g>
    </svg>
    {bursts && range(12).map((i) => <i key={i} style={{ '--turn': `${i * 30 + (i % 2) * 11}deg`, '--far': `${150 + ((i * 53) % 90)}px`, '--long': `${54 + ((i * 31) % 40)}px` }} />)}
  </span>
);
/** Streams of it go up out of everyone, and come together over the cell where she will be. Thicker below, and always in the same curves. */
export const Siphon = ({ arena, from, to }) => (
  <>
    <svg className="sq-layer gy-siphon" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" aria-hidden="true">
      {from.flatMap(({ x, y, scale }, n) => [-1, 1].map((way) => {
        const [low, high] = [y + 26 * scale, Math.min(y, to.y) - 40 - ((n * 37 + way * 26) % 70)];
        const d = `M${(x + way * 20 * scale).toFixed(0)} ${low.toFixed(0)}C${(x + way * 74 * scale).toFixed(0)} ${(y - 90 * scale).toFixed(0)} ${(x + (to.x - x) * 0.3 - way * 50).toFixed(0)} ${high.toFixed(0)} ${to.x.toFixed(0)} ${to.y.toFixed(0)}`;
        const style = { '--late': `${(0.62 + n * 0.09 + (way > 0 ? 0.16 : 0)).toFixed(2)}s` };
        return (
          <g key={`${n}${way}`} className="gy-stream" style={style}>
            <path d={d} pathLength="100" stroke={BLOOD.edge} strokeWidth={17 * scale} strokeOpacity="0.55" />
            <path d={d} pathLength="100" stroke={way > 0 ? BLOOD.bright : '#c01a38'} strokeWidth={11 * scale} />
            <path className="gy-stream__run" d={d} pathLength="100" stroke="#ffc2cb" strokeWidth={4 * scale} strokeLinecap="round" />
          </g>
        );
      }))}
    </svg>
    <Orb at={to} />
    {from.map((place, i) => <Sip key={i} from={place} to={{ x: to.x, y: to.y + 26 }} count={5} late={0.7 + i * 0.09} />)}
  </>
);
/** The light she comes down in, from the orb to the ground, and her wings, that come down with her. */
export const Descent = ({ at: { x, y, scale }, sky }) => (
  <>
    <i className="gy-shaft" style={{ left: x, top: sky.y - 40, height: y + 52 - sky.y + 40, '--k': scale }} />
    <span className="gy-descent" style={{ left: x, top: y, '--down': `${(sky.y - y + 46 * scale).toFixed(0)}px` }}><Wings at={{ x: 0, y: 0, scale }} /></span>
  </>
);

/* ── UP IN THE AIR ───────────────────────────────────────────────── */

/** What carries her in the backline: a small whirlwind of blood right under her feet, wide at the top, that turns and throws off drops. From the top down: height, half as wide, half as high. */
const WHIRL = [[-34, 70, 17], [-18, 55, 14], [-3, 40, 11], [10, 26, 8]];
export const Updraft = () => (
  <svg className="gy-updraft" viewBox="-110 -80 220 110" fill="none" strokeLinecap="round" aria-hidden="true">
    <defs><radialGradient id="gy-updraft-glow"><stop offset="0" stopColor="#ff4663" stopOpacity="0.75" /><stop offset="0.55" stopColor={BLOOD.bright} stopOpacity="0.35" /><stop offset="1" stopColor={BLOOD.bright} stopOpacity="0" /></radialGradient></defs>
    <ellipse className="gy-updraft__glow" cy="-20" rx="108" ry="46" fill="url(#gy-updraft-glow)" />
    <path d="M-70-34C-62-6-34 14 0 20 34 14 62-6 70-34 60-18-60-18-70-34Z" fill={BLOOD.body} fillOpacity="0.62" />
    {WHIRL.map(([y, rx, ry], i) => (
      <g key={y}>
        <ellipse cy={y} rx={rx} ry={ry} stroke={BLOOD.edge} strokeWidth="10" strokeOpacity="0.75" />
        <ellipse className="gy-updraft__band" cy={y} rx={rx} ry={ry} stroke={i % 2 ? BLOOD.light : '#ff4663'} strokeWidth="5.5" pathLength="100" strokeDasharray="30 9 8 3" style={{ '--n': i }} />
      </g>
    ))}
    {[-58, -22, 26, 60].map((x, i) => <path key={x} className="gy-updraft__drop" d={DROPLET} transform={`translate(${x} -30)`} fill={i % 2 ? BLOOD.light : BLOOD.bright} stroke={BLOOD.edge} strokeWidth="2.6" style={{ '--n': i }} />)}
  </svg>
);

/* ── HER ARROWS ──────────────────────────────────────────────────── */

const Arrow = () => <svg viewBox="-128 -22 150 44" strokeLinejoin="round"><path d="M-126 0C-92-9-46-9-12-6V6C-46 9-92 9-126 0Z" fill={BLOOD.body} stroke={BLOOD.edge} strokeWidth="4" /><path d="M-90-1C-60-4-34-4-12-3" fill="none" stroke={BLOOD.light} strokeWidth="2.6" strokeLinecap="round" /><path d="M20 0-18-17-9 0-18 17Z" fill={BLOOD.bright} stroke={BLOOD.edge} strokeWidth="4" /><path d="M10-1-9-9-5-1Z" fill={BLOOD.light} /></svg>;
/** Three of them, close behind each other. The middle one is the straightest. */
export function Arrows({ from, to }) {
  const turn = Math.atan2(to.y - from.y, to.x - from.x);
  return [[-30, 0.03], [0, 0], [26, 0.06]].map(([off, late]) => <span key={off} className="gy-arrow" style={{ left: from.x, top: from.y - 34 + off, '--tx': `${(to.x - from.x).toFixed(0)}px`, '--ty': `${(to.y - from.y + 26 - off * 0.55).toFixed(0)}px`, '--turn': `${(turn - off * 0.0016).toFixed(3)}rad`, '--late': `${late}s` }}><Arrow /></span>);
}

/* ── THE RAIN ────────────────────────────────────────────────────── */

/** A red moon behind the clouds. */
export const Moon = ({ tall, side }) => (
  <svg className={`gy-moon ${tall ? 'is-low' : ''}`} style={{ left: tall ? '50%' : side === 1 ? '-13%' : '113%' }} viewBox="-150 -150 300 300">
    <circle r="146" fill={BLOOD.bright} opacity="0.16" /><circle r="124" fill={BLOOD.bright} opacity="0.24" />
    <circle r="100" fill="#d3213d" stroke={BLOOD.edge} strokeWidth="6" /><path d="M-72 62A95 95 0 0 0 95-8C92 40 50 76 2 80-26 82-52 76-72 62Z" fill={BLOOD.deep} opacity="0.55" />
    <g fill={BLOOD.deep} opacity="0.42"><circle cx="-36" cy="-34" r="22" /><circle cx="28" cy="-56" r="12" /><circle cx="42" cy="8" r="17" /><circle cx="-14" cy="36" r="13" /><circle cx="-62" cy="14" r="9" /></g><path d="M-78-42C-62-72-34-88-6-90" fill="none" stroke="#ffb3bd" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
  </svg>
);
/** The cloudburst: streaks over the whole grid, and a splash wherever one lands. */
export function Downpour({ arena, side }) {
  return CELLS.flatMap((cell, n) => {
    const { x, y, scale } = arena.centre(side, cell);
    return range(6).map((i) => {
      const [dx, dy] = [(((i * 53 + n * 17) % 100) / 100 - 0.5) * 180 * scale, (((i * 31 + n * 29) % 100) / 100) * 70 * scale];
      return <span key={`${cell}${i}`} className="gy-streak" style={{ left: x + dx, top: y + dy, '--late': `${(((i * 7 + n * 5) % 18) * 0.045).toFixed(3)}s` }}><i /><b /></span>;
    });
  });
}
/** A lance of blood that comes down on someone and stands there until it runs out. */
export const Lance = ({ at: { x, y, scale }, late = 0 }) => (
  <svg className="gy-lance" viewBox="-40 -390 80 420" width={92 * scale} height={483 * scale} style={{ left: x - 46 * scale + 14, top: y + 50 * scale - 448 * scale, '--late': `${late}s` }} strokeLinejoin="round">
    <path d="M0 22-20-52-9-46-7-330C-7-366-3-380 0-388 3-380 7-366 7-330L9-46 20-52Z" fill={BLOOD.body} stroke={BLOOD.edge} strokeWidth="6" /><path d="M0 4-9-34-2-40-2-330C-2-350-1-364 0-372L2-330V-40Z" fill={BLOOD.light} />
    {[-300, -226, -150].map((top, i) => <path key={top} d={`M-8 ${top}C-26 ${top - 10}-32 ${top - 34}-24 ${top - 50}-20 ${top - 32}-12 ${top - 26}-6 ${top - 24}ZM8 ${top}C26 ${top - 10} 32 ${top - 34} 24 ${top - 50} 20 ${top - 32} 12 ${top - 26} 6 ${top - 24}Z`} fill={i % 2 ? BLOOD.bright : BLOOD.body} stroke={BLOOD.edge} strokeWidth="4.5" />)}
  </svg>
);
/** The light of the whole arena goes red for a moment. */
export const RedFlash = () => <div className="sq-layer gy-redflash" />;
/** Two wings of blood behind her as she calls it. */
export const Wings = ({ at: { x, y, scale } }) => (
  <svg className="gy-wings" viewBox="-260 -190 520 330" width={520 * scale} height={330 * scale} style={{ left: x - 260 * scale, top: y - 214 * scale }} strokeLinejoin="round">
    {[1, -1].map((way) => <g key={way} transform={`scale(${way} 1)`}><g className="gy-wings__one"><path d="M16 30C40-40 92-122 236-172 214-138 214-112 234-84 200-92 182-76 190-42 160-60 138-44 142-8 114-28 92-12 92 22 66 8 40 20 26 62Z" fill={BLOOD.body} stroke={BLOOD.edge} strokeWidth="7" /><path d="M30 26C58-36 102-100 196-142M40 34C76-16 122-58 194-82M44 42C80 8 112-10 146-18" fill="none" stroke={BLOOD.light} strokeWidth="5" strokeLinecap="round" opacity="0.8" /></g></g>)}
  </svg>
);
