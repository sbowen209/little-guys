/**
 * The Oval on a bright morning: a strip of sky and hills, the dirt track with its rails, jumps and turns,
 * and in the middle of the lawn the statue of Reinhart in its ring of fire (Shrine.jsx). Drawn for the
 * screen it is on (course.js), and only again when that changes.
 *
 * It is kept bare on purpose, so the mounts are what you look at. Where they are is in the bars, and
 * what a jump needs is in the bubble, or comes up when you point at it.
 *
 * Whatever moves is a small picture of its own over the large one. Inside it, each would have the
 * browser draw that part of the course again for every frame.
 */

import { memo } from 'react';
import { seeded } from '../rules/dice.js';
import { TRACK } from '../rules/track.js';
import { FEATURES, RAILS, STEPS, bandOf, jumpStep, pathOf, stepOf } from './course.js';
import Shrine from './Shrine.jsx';
import { TILE, grassTile, sandTile } from './ground.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const f = (n) => n.toFixed(1);

const COLOURS = { rail: '#fffaf0', stripe: '#d8432e' };

const Defs = () => (
  <defs>
    <linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fb8ec" /><stop offset="0.7" stopColor="#bfe5f6" /><stop offset="1" stopColor="#fdf3d8" /></linearGradient>
    <linearGradient id="rcTurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7db348" /><stop offset="1" stopColor="#9ccc5c" /></linearGradient>
    <linearGradient id="rcDirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6a86c" /><stop offset="1" stopColor="#e4bc84" /></linearGradient>
    <linearGradient id="rcHedge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fa83f" /><stop offset="1" stopColor="#2f6b2a" /></linearGradient>
    <radialGradient id="rcPale"><stop offset="0" stopColor="#f7dda9" stopOpacity="0.55" /><stop offset="1" stopColor="#f7dda9" stopOpacity="0" /></radialGradient>
    <radialGradient id="rcDeep"><stop offset="0" stopColor="#b27a3e" stopOpacity="0.36" /><stop offset="1" stopColor="#b27a3e" stopOpacity="0" /></radialGradient>
    <radialGradient id="rcSunny"><stop offset="0" stopColor="#c3e57c" stopOpacity="0.5" /><stop offset="1" stopColor="#c3e57c" stopOpacity="0" /></radialGradient>
    <radialGradient id="rcMossy"><stop offset="0" stopColor="#4f8f32" stopOpacity="0.4" /><stop offset="1" stopColor="#4f8f32" stopOpacity="0" /></radialGradient>
    <radialGradient id="rcEdge" cx="50%" cy="58%" r="72%"><stop offset="0.68" stopColor="#24400f" stopOpacity="0" /><stop offset="1" stopColor="#24400f" stopOpacity="0.38" /></radialGradient>
  </defs>
);

/* ── BEHIND THE TRACK ────────────────────────────────────────────── */

const Cloud = ({ x, y, k }) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity="0.9"><ellipse rx="62" ry="17" /><ellipse cx="-20" cy="-13" rx="28" ry="20" /><ellipse cx="17" cy="-18" rx="33" ry="25" /></g>;

/** A strip of it, over the hills and a row of trees. The hills are lower where there is less. */
function Sky({ course: { width, top, roof } }) {
  const horizon = top - 22;
  const low = Math.max(0.3, Math.min(1, (horizon - roof) / 170));
  const hill = (points, fill) => <path d={`M0 ${horizon + 40}V${f(horizon - points[0] * low)}${points.slice(1).map((h, i) => { const x = (width * (i + 1)) / (points.length - 1); const half = width / (points.length - 1) / 2; return `C${f(x - half)} ${f(horizon - points[i] * low)} ${f(x - half)} ${f(horizon - h * low)} ${f(x)} ${f(horizon - h * low)}`; }).join('')}V${horizon + 40}Z`} fill={fill} />;
  return (
    <>
      <rect width={width} height={horizon + 50} fill="url(#rcSky)" />
      <Cloud x={width * 0.14} y={roof + 26} k={0.8} /><Cloud x={width * 0.83} y={roof + 20} k={0.95} />
      {hill([96, 62, 118, 70, 128, 84, 108], '#a9cfc6')}
      {hill([58, 92, 40, 76, 50, 98, 54], '#8fbf7f')}
      {range(Math.ceil(width / 30) + 1).map((i) => <circle key={i} cx={i * 30 + ((i * 7) % 5) * 4} cy={horizon + (i % 4) * 3} r={14 + (i % 5) * 3.5} fill={['#4a8f38', '#5aa544', '#3f7a2e', '#68b84e'][i % 4]} />)}
    </>
  );
}

/** The grain of the ground, over whatever `d` covers. */
const Grain = ({ id, tile, d }) => tile && (
  <>
    <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse"><image href={tile} width={TILE} height={TILE} /></pattern>
    <path d={d} fillRule="evenodd" fill={`url(#${id})`} />
  </>
);

/** Sunny and mossy patches, in places that are always the same: across, down, and how wide. */
const TURF = range(44).map((i) => [((i * 211) % 997) / 997, ((i * 367) % 883) / 883, 110 + ((i * 53) % 130), i % 2 === 0]);

/** Short grass, in patches and with a grain, as the sand is. */
function Lawn({ course: { width, height, top } }) {
  const start = top - 22;
  return (
    <>
      <rect y={start} width={width} height={height - start + 6} fill="url(#rcTurf)" />
      <clipPath id="rcLawn"><rect y={start} width={width} height={height - start + 6} /></clipPath>
      <g clipPath="url(#rcLawn)">{TURF.map(([x, y, wide, sunny], i) => <ellipse key={i} cx={f(x * width)} cy={f(start + y * (height - start))} rx={wide} ry={wide * 0.38} fill={sunny ? 'url(#rcSunny)' : 'url(#rcMossy)'} />)}</g>
      <Grain id="rcGrass" tile={grassTile()} d={`M0 ${f(start)}H${f(width)}V${f(height)}H0Z`} />
    </>
  );
}

/* ── THE TRACK ───────────────────────────────────────────────────── */

/** A closed line round the whole track, in one lane. */
const loop = (course, t) => `${pathOf(course.line(0, STEPS, t))}Z`;

function Rail({ course, t }) {
  const high = 15;
  const top = course.line(0, STEPS, t).map(({ x, y, size }) => ({ x, y: y - high * size }));
  return (
    <g>
      <path d={range(Math.round(STEPS / 12)).map((i) => { const { x, y, size } = course.spot(i * 12, t); return `M${f(x)} ${f(y)}V${f(y - high * size)}`; }).join('')} stroke="#cdb98f" strokeWidth="4.500" strokeLinecap="round" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke="#7d5f36" strokeWidth="7.500" strokeLinejoin="round" opacity="0.35" transform="translate(0 2.500)" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke={COLOURS.rail} strokeWidth="6" strokeLinejoin="round" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke={COLOURS.stripe} strokeWidth="6" strokeDasharray="26 26" />
    </g>
  );
}

/** Paler and deeper patches, as if it had been run on, in places that are always the same. */
const PATCHES = range(34).map((i) => ({ at: (i + ((i * 7) % 5) / 6) / 34, t: -0.35 + ((i * 11) % 17) / 10, wide: 70 + ((i * 29) % 90), pale: i % 2 === 0 }));

/** Sand, the same all the way round: patches, grain, and a little shade along both rails. No lines: a turn starts where the sand is churned up. */
function Track({ course }) {
  const sand = loop(course, 1.5) + loop(course, -0.5);
  return (
    <g>
      <path d={loop(course, 1.62) + loop(course, -0.66)} fillRule="evenodd" fill="#5c8a34" opacity="0.55" />
      <path d={loop(course, 1.55) + loop(course, -0.56)} fillRule="evenodd" fill="#8f5f34" />
      <path d={sand} fillRule="evenodd" fill="url(#rcDirt)" />
      <clipPath id="rcTrack"><path d={sand} clipRule="evenodd" /></clipPath>
      <g clipPath="url(#rcTrack)">
        {PATCHES.map(({ at, t, wide, pale }) => { const { x, y } = course.spot(at * STEPS, t); return <ellipse key={at} cx={f(x)} cy={f(y)} rx={wide} ry={wide * 0.36} fill={pale ? 'url(#rcPale)' : 'url(#rcDeep)'} />; })}
        {[52, 34, 18].map((wide) => <path key={wide} d={sand} fill="none" stroke="#8a5526" strokeWidth={wide} opacity="0.07" />)}
      </g>
      <Grain id="rcSand" tile={sandTile()} d={sand} />
      {TRACK.turns.map(({ start }) => <Churned key={start} course={course} at={start} />)}
      <Finish course={course} />
    </g>
  );
}

/**
 * Sand churned up where a turn starts, because everyone brakes there: loose heaps, and the prints of hooves
 * dragged through them. Most of it is at the first space, and it thins out before and after.
 */
const CHURN = (() => {
  const part = seeded(77);
  const around = () => part() + part() + part() - 1.5;
  const one = (spread) => ({ ahead: around() * spread + 0.3, t: -0.42 + part() * 1.84, turned: around() * 40, size: 0.75 + part() * 0.6 });
  return { heaps: range(26).map(() => one(2.6)), prints: range(64).map(() => one(3.4)) };
})();

function Churned({ course, at }) {
  const start = stepOf(at, true);
  const place = ({ ahead, t, turned, size: big }) => {
    const [{ x, y, size }, next] = [course.spot(start + ahead, t), course.spot(start + ahead + 0.5, t)];
    const way = (Math.atan2(next.y - y, next.x - x) * 180) / Math.PI + turned;
    // Flat on the ground, so all of it is wider than it is high.
    return `translate(${f(x)} ${f(y)}) scale(${(size * big).toFixed(2)} ${(size * big * 0.58).toFixed(2)}) rotate(${f(way)})`;
  };
  return (
    <>
      {CHURN.heaps.map((heap, i) => <ellipse key={i} transform={place(heap)} rx={i % 2 ? 21 : 27} ry={i % 2 ? 11 : 15} fill={i % 2 ? 'url(#rcPale)' : 'url(#rcDeep)'} />)}
      {CHURN.prints.map((print, i) => <path key={i} transform={place(print)} d={i % 3 ? 'M-4-4.500Q5-5.500 5 0Q5 5.500-4 4.500' : 'M-13 1Q-4-3 9 0'} fill="none" stroke="#83501f" strokeWidth={i % 3 ? 2.6 : 3.4} strokeLinecap="round" opacity={(0.16 + print.size * 0.13).toFixed(2)} />)}
    </>
  );
}

/** Black and white squares across the track. */
function Finish({ course }) {
  const [rows, deep] = [8, 3];
  return (
    <g>
      <path d={bandOf(course, -0.15, 2.4)} fill="#fffaf0" />
      {range(rows * deep).filter((i) => (Math.floor(i / deep) + (i % deep)) % 2 === 0).map((i) => {
        const [row, column] = [Math.floor(i / deep), i % deep];
        const [from, inside] = [column * 0.75, -0.5 + (row * 2) / rows];
        return <path key={i} d={bandOf(course, from, from + 0.75, inside, inside + 2 / rows)} fill="#2a1d0f" />;
      })}
    </g>
  );
}

/** A jump from edge to edge: logs on posts, and a hedge with a rail on top for the high one. */
function Jump({ course, at, need }) {
  const { tall } = course;
  const u = jumpStep(at);
  // Seen from the side it would be a single line, so it stands a little across the track.
  const slant = tall ? 0 : 1.9;
  const point = (t) => course.spot(u + (t - 0.5) * slant, t);
  const high = need > 10;
  const posts = [-0.42, 0.5, 1.42].map(point);
  const over = (up) => pathOf(posts.map(({ x, y, size }) => ({ x, y: y - up * size })));
  const [a, b] = [posts[0], posts[2]];
  const thick = tall ? 0 : 9;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={over(0)} fill="none" stroke="#5a3a1c" strokeWidth="24" opacity="0.26" transform="translate(9 4)" />
      {high && (
        <>
          <path d={`M${f(a.x - thick)} ${f(a.y)}L${f(a.x - thick)} ${f(a.y - 40 * a.size)}L${f(a.x + thick)} ${f(a.y - 42 * a.size)}L${f(b.x + thick)} ${f(b.y - 42 * b.size)}L${f(b.x + thick)} ${f(b.y)}L${f(b.x - thick)} ${f(b.y)}Z`} fill="url(#rcHedge)" stroke="#2f6b2a" strokeWidth="4" />
          {range(9).map((i) => { const share = (i + 0.5) / 9; const { x, y, size } = point(-0.42 + 1.84 * share); return <g key={i}><circle cx={x - 5} cy={y - 34 * size} r="6.500" fill="#6fbb4c" /><circle cx={x + 5} cy={y - 15 * size} r="5" fill="#4c9436" /></g>; })}
          <path d={over(48)} fill="none" stroke="#2a1d0f" strokeWidth="10" /><path d={over(48)} fill="none" stroke="#ffd23f" strokeWidth="7" /><path d={over(48)} fill="none" stroke="#2a1d0f" strokeWidth="7" strokeDasharray="9 15" strokeLinecap="butt" />
        </>
      )}
      {posts.map(({ x, y, size }, i) => <path key={i} d={`M${f(x)} ${f(y + 1)}V${f(y - (high ? 54 : 38) * size)}`} stroke="#6b4423" strokeWidth="8.500" />)}
      {!high && [15, 31].map((up) => <g key={up}><path d={over(up)} fill="none" stroke="#4d2c12" strokeWidth="13.500" /><path d={over(up)} fill="none" stroke="#b98552" strokeWidth="9" /><path d={over(up + 2)} fill="none" stroke="#dfb584" strokeWidth="2.500" /></g>)}
    </g>
  );
}

/* ── ALL OF IT ───────────────────────────────────────────────────── */

function Course({ course }) {
  const { width, height } = course;
  return (
    <div className="rc-course" aria-hidden="true">
      <svg viewBox={`0 0 ${f(width)} ${f(height)}`} width={width} height={height}>
        <Defs />
        <Sky course={course} />
        <Lawn course={course} />
        <Track course={course} />
        {RAILS.map((t) => <Rail key={t} course={course} t={t} />)}
        {FEATURES.filter((feature) => feature.kind === 'jump').map((jump) => <Jump key={jump.at} course={course} {...jump} />)}
        <rect width={width} height={height} fill="url(#rcEdge)" />
      </svg>
      <Shrine {...course.shrine} />
    </div>
  );
}

export default memo(Course);
