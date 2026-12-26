/**
 * The Oval on a bright morning: hills and a windmill, the grandstand with its crowd, the statue of
 * Reinhart between two fires, and the dirt track with its rails, jumps and turns. Drawn for the
 * screen it is on (course.js), and only again when that changes.
 *
 * Whatever moves is a small picture of its own over the large ones: the crowd, Juri, the sails and the
 * fires (Live). Inside the course, each would have the browser draw that part of it again for every
 * frame. A `still` course is a single picture, for phones, and nothing in it moves.
 */

import { memo } from 'react';
import { assetUrl } from '../../utils/assets.js';
import { smallArt } from '../../SquadBattler/ui/art.js';
import { TRACK, inTurn } from '../rules/track.js';
import Loop from './Loop.jsx';
import { FEATURES, PARTS, STEPS, bandOf, jumpStep, pathOf, stepOf } from './course.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const f = (n) => n.toFixed(1);

const COLOURS = { rail: '#fffaf0', stripe: '#d8432e', dirt: '#d9a368', dirtDark: '#c98f55', turf: '#8cbf4f', post: '#8a5f36' };

const Defs = () => (
  <defs>
    <linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fb8ec" /><stop offset="0.7" stopColor="#bfe5f6" /><stop offset="1" stopColor="#fdf3d8" /></linearGradient>
    <linearGradient id="rcTurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7db348" /><stop offset="1" stopColor="#9ccc5c" /></linearGradient>
    <linearGradient id="rcDirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d09860" /><stop offset="1" stopColor="#e2b077" /></linearGradient>
    <linearGradient id="rcStand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4a2c" /><stop offset="1" stopColor="#8f6a42" /></linearGradient>
    <linearGradient id="rcHedge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fa83f" /><stop offset="1" stopColor="#2f6b2a" /></linearGradient>
    <linearGradient id="rcLog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98552" /><stop offset="1" stopColor="#7a4d28" /></linearGradient>
    <linearGradient id="rcStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6ddc6" /><stop offset="1" stopColor="#b3a68a" /></linearGradient>
    <radialGradient id="rcEdge" cx="50%" cy="58%" r="72%"><stop offset="0.68" stopColor="#24400f" stopOpacity="0" /><stop offset="1" stopColor="#24400f" stopOpacity="0.38" /></radialGradient>
  </defs>
);

/* ── BEHIND THE TRACK ────────────────────────────────────────────── */

const Cloud = ({ x, y, k }) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity="0.9"><ellipse rx="62" ry="17" /><ellipse cx="-20" cy="-13" rx="28" ry="20" /><ellipse cx="17" cy="-18" rx="33" ry="25" /></g>;

/** A small picture over the course. `box` is the part of the course it covers: [x, y, width, height]. */
const Live = ({ box: [x, y, width, height], className = '', loop, children }) => <Loop as="svg" of={loop} className={`rc-live ${className}`} style={{ left: x, top: y, width, height }} viewBox={`${f(x)} ${f(y)} ${f(width)} ${f(height)}`}>{children}</Loop>;

const Sails = ({ x, y }) => <g transform={`translate(${f(x)} ${f(y)})`}>{range(4).map((i) => <path key={i} transform={`rotate(${i * 90 + 20} 0 -60)`} d="M-1.500-60V-106M0-104h11v34H0" stroke="#7a4d28" strokeWidth="2.500" fill="#fffaf0" />)}</g>;

function Windmill({ x, y, still }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-15 0L-9-58H9L15 0Z" fill="#f4ead2" /><path d="M9-58L15 0H4L2-58Z" fill="#d9c9a4" />
      <path d="M-12-57L0-75L12-57Z" fill="#b8452f" /><path d="M-4 0v-14a4 4 0 0 1 8 0V0Z" fill="#7a4d28" />
      {still && <Sails x={0} y={0} />}
    </g>
  );
}

const SHIRTS = ['#c96f4a', '#5b86b0', '#d9b04f', '#7d9a59', '#a3678c', '#e4d9c0', '#4f8f8a'];
const SKIN = ['#e8c39e', '#c99a6b', '#8f6242', '#f0d3b4'];
const HAIR = ['#4c3a28', '#2b2320', '#8a5a2b', '#c9a24d', '#6e6a66'];

const CrowdRow = ({ row, from, to, y }) => range(Math.floor((to - from) / 25)).map((i) => {
  const x = from + 14 + i * 25 + (row % 2) * 12;
  if (x > to - 8) return null;
  const n = i * 5 + row * 3;
  return (
    <g key={i} transform={`translate(${x} ${y + ((i * 7) % 3)}) scale(0.4)`}>
      {n % 7 === 0 && <path d="M-19 34l-11-34M19 34l11-34" stroke={SKIN[n % 4]} strokeWidth="8" strokeLinecap="round" />}
      <path d="M-25 66c0-32 10-45 25-45s25 13 25 45z" fill={SHIRTS[n % 7]} />
      <circle r="16" fill={SKIN[(n * 3) % 4]} /><path d="M-16-3a16 16 0 0 1 32 0z" fill={HAIR[(n * 2 + i) % 5]} />
    </g>
  );
});

/** Where the grandstand is: its floor, its roof and its ends. */
const standOf = ({ width, top, tall }) => {
  const half = tall ? Math.min(330, width * 0.41) : Math.min(470, width * 0.31);
  const foot = top - 16;
  return { from: width / 2 - half, to: width / 2 + half, foot, wall: foot - 26, rows: [foot - 88, foot - 66, foot - 44], roof: foot - 128 };
};

function Stand({ from, to, foot, wall, roof }) {
  return (
    <g>
      <rect x={from} y={roof + 8} width={to - from} height={foot - roof - 8} fill="url(#rcStand)" />
      {[wall - 62, wall - 40, wall - 18].map((y) => <path key={y} d={`M${from} ${y + 9}H${to}`} stroke="#4d3319" strokeWidth="3" opacity="0.5" />)}
    </g>
  );
}

function StandFront({ from, to, foot, wall, roof }) {
  const wide = to - from;
  const awnings = Math.round(wide / 40);
  const each = wide / awnings;
  const posts = range(6).map((i) => from + (wide * i) / 5);
  return (
    <g>
      {posts.map((x) => <rect key={x} x={x - 4} y={roof + 8} width="8" height={wall - roof - 8} fill="#f6ecd4" stroke="#c2ab7c" strokeWidth="1" />)}
      {/* Roof and awning */}
      <path d={`M${from - 14} ${roof + 10}L${from + 16} ${roof - 14}H${to - 16}L${to + 14} ${roof + 10}Z`} fill="#b8452f" />
      <path d={`M${from + 16} ${roof - 14}H${to - 16}`} stroke="#e0705a" strokeWidth="4" />
      {range(awnings).map((i) => { const x = from + i * each; return <path key={i} d={`M${f(x)} ${roof + 8}h${f(each)}v10a${f(each / 2)} 11 0 0 1-${f(each)} 0Z`} fill={i % 2 ? '#fff6e2' : '#d8432e'} />; })}
      {/* Flags */}
      {posts.filter((_, i) => i !== 2 && i !== 3).map((x, i) => (
        <g key={x}><path d={`M${x} ${roof - 12}v-34`} stroke="#6b4a2c" strokeWidth="3" /><path d={`M${x + 1.5} ${roof - 46}l26 8-26 8z`} fill={i % 2 ? '#2f8fe0' : '#f2b632'} /></g>
      ))}
      {/* The wall in front of the seats */}
      <rect x={from - 6} y={wall} width={wide + 12} height={foot - wall} fill="#fbf1da" />
      <path d={`M${from - 6} ${wall}h${wide + 12}`} stroke="#c2ab7c" strokeWidth="4" />
      <path d={`M${from - 6} ${wall + 14}h${wide + 12}`} stroke="#d8432e" strokeWidth="6" strokeDasharray="22 22" />
    </g>
  );
}

const Flame = () => <><path d="M0-46c3 11 13 17 13 28a13 12 0 0 1-26 0c0-9 8-13 13-28Z" fill="#f28a2e" /><path d="M0-31c2 7 7 9 7 15a7 7 0 0 1-14 0c0-6 5-8 7-15Z" fill="#ffd95e" /></>;

const Fire = ({ x, y, still }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-13-8h26l-5 14h-16zM-3 6h6v26h-6zM-10 32h20v6h-20z" fill="#5a5044" />
    {still && <Flame />}
  </g>
);

/** The commentator's box, with Juri in it: what is behind her, her, and what is in front. */
const boxOf = ({ course, stand }) => ({ x: Math.max(112, stand.from - 128), y: course.top + 2 });
const Juri = () => <image href={assetUrl(smallArt('/images/characters/Juri.webp'))} x="-48" y="-170" width="104" height="112" preserveAspectRatio="xMidYMax meet" />;
const Desk = () => <><path d="M-42-84h84v24h-84z" fill="#fbf1da" stroke="#c2ab7c" strokeWidth="2" /><path d="M-42-72h84" stroke="#d8432e" strokeWidth="6" strokeDasharray="12 12" /></>;
function Box({ x, y, still }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34 0L-28-62M34 0L28-62M-32-20L30-50M32-20L-30-50" stroke="#7a4d28" strokeWidth="6" strokeLinecap="round" />
      {still && <Juri />}
      <Desk />
    </g>
  );
}

/** Where the windmill stands. */
const millOf = ({ width, top }) => ({ x: width - 62, y: top - 90 });

function Sky({ course, stand, still }) {
  const { width, top, tall } = course;
  const horizon = top - 34;
  const hill = (points, fill) => <path d={`M0 ${horizon + 40}V${horizon - points[0]}${points.slice(1).map((h, i) => { const x = (width * (i + 1)) / (points.length - 1); const half = width / (points.length - 1) / 2; return `C${f(x - half)} ${f(horizon - points[i])} ${f(x - half)} ${f(horizon - h)} ${f(x)} ${f(horizon - h)}`; }).join('')}V${horizon + 40}Z`} fill={fill} />;
  return (
    <>
      <rect width={width} height={horizon + 50} fill="url(#rcSky)" />
      <Cloud x={width * 0.14} y={course.roof + 34} k={0.95} /><Cloud x={width * 0.83} y={course.roof + 26} k={1.15} />{!tall && <Cloud x={width * 0.66} y={course.roof - 14} k={0.7} />}
      {hill([96, 62, 118, 70, 128, 84, 108], '#a9cfc6')}
      {hill([58, 92, 40, 76, 50, 98, 54], '#8fbf7f')}
      {!tall && <Windmill {...millOf(course)} still={still} />}
      {range(Math.ceil(width / 36) + 1).map((i) => <circle key={i} cx={i * 36 + ((i * 7) % 5) * 5} cy={horizon - 2 + (i % 4) * 4} r={19 + (i % 5) * 5} fill={['#4a8f38', '#5aa544', '#3f7a2e', '#68b84e'][i % 4]} />)}
      <Stand {...stand} />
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
      <path d={range(Math.round(STEPS / 6)).map((i) => { const { x, y, size } = course.spot(i * 6, t); return `M${f(x)} ${f(y)}V${f(y - high * size)}`; }).join('')} stroke="#e9dcc0" strokeWidth="4.500" strokeLinecap="round" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke="#7d5f36" strokeWidth="7.500" strokeLinejoin="round" opacity="0.35" transform="translate(0 2.500)" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke={COLOURS.rail} strokeWidth="6" strokeLinejoin="round" />
      <path d={`${pathOf(top)}Z`} fill="none" stroke={COLOURS.stripe} strokeWidth="6" strokeDasharray="26 26" />
    </g>
  );
}

/** Two arrows that point the way round, one after another. */
function TurnArrows({ course, from, to }) {
  return [0.12, 0.31, 0.49, 0.7, 0.9].map((share) => {
    const u = from + (to - from) * share;
    const point = (step, t) => course.spot(u + step, t);
    return <path key={share} d={pathOf([point(-1, 0.18), point(0.9, 0.5), point(-1, 0.82)])} fill="none" stroke="#fff6df" strokeWidth="6.500" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />;
  });
}

function Track({ course }) {
  const turns = [[PARTS[1], PARTS[2]], [PARTS[3], STEPS]];
  const across = (u, a = -0.5, b = 1.5) => pathOf([course.spot(u, a), course.spot(u, b)]);
  /** Every fifth space has a short mark at both edges, and every twenty-fifth a longer one. */
  const marks = (every, long) => range(TRACK.length / every).map((i) => i * every).filter((at) => at && !TRACK.jumps[at]).map((at) => { const u = stepOf(at); return across(u, -0.5, -0.5 + long) + across(u, 1.5, 1.5 - long); }).join('');
  return (
    <g>
      <path d={loop(course, 1.62) + loop(course, -0.66)} fillRule="evenodd" fill="#5c8a34" opacity="0.55" />
      <path d={loop(course, 1.55) + loop(course, -0.56)} fillRule="evenodd" fill="#8f5f34" />
      <path d={loop(course, 1.5) + loop(course, -0.5)} fillRule="evenodd" fill="url(#rcDirt)" />
      {turns.map(([from, to]) => <path key={from} d={bandOf(course, from, to)} fill="#a9683a" opacity="0.36" />)}
      {/* Raked dirt */}
      {[-0.3, -0.1, 0.12, 0.31, 0.7, 0.9, 1.1, 1.32].map((t, i) => <path key={t} d={loop(course, t)} fill="none" stroke="#a86f3d" strokeWidth={1.5 + (i % 3) * 0.6} strokeDasharray={`${90 + i * 23} ${34 + i * 9}`} strokeDashoffset={i * 47} opacity="0.4" />)}
      <path d={loop(course, 0.5)} fill="none" stroke="#fff6df" strokeWidth="3.500" strokeDasharray="16 15" opacity="0.6" />
      <path d={marks(5, 0.13)} stroke="#fff6df" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <Numbers course={course} />
      {turns.map(([from, to]) => <g key={from}><TurnArrows course={course} from={from} to={to} /><path d={across(from)} stroke="#fff6df" strokeWidth="7" opacity="0.9" /></g>)}
      <Finish course={course} />
    </g>
  );
}

/** Every tenth space, on the line between the lanes. Not where a jump or the start of a turn is. */
function Numbers({ course }) {
  const shown = range(TRACK.length / 10).map((i) => i * 10).filter((at) => at && !TRACK.jumps[at] && !TRACK.turns.some((t) => Math.abs(t.start - at) < 5));
  const size = 19 * Math.min(course.readouts, 1.35);
  return shown.map((at) => {
    const { x, y } = course.spot(stepOf(at), 0.5);
    return <g key={at}><ellipse cx={x} cy={y} rx={size * (at < 100 ? 0.95 : 1.25)} ry={size * 0.72} fill={inTurn(at) ? '#c18b55' : '#d6a169'} /><text x={x} y={y + size * 0.35} textAnchor="middle" className="rc-number" fontSize={size}>{at}</text></g>;
  });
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

const JUMP_MARK = 'M2.500 16C5 5.500 15 4.500 19 13M19.800 7.500 19.200 13.300 13.600 12.300M9 21v-6M15 21v-4';
const TURN_MARK = 'M5 21V12.500a7 7 0 0 1 14 0V15M14.500 12.500 19 17l4-4.500';
const FLAG_MARK = 'M6 21V3.500h12.500L15.500 8l3 4.500H6';

/** A board beside the track, on the side nothing runs in front of. */
export function Sign({ course, feature }) {
  const { kind, step, need } = feature;
  const { tall, readouts, spot, width } = course;
  const near = !tall && step < PARTS[1] + 4;
  const edge = spot(step + (kind === 'finish' ? 1.1 : 0), near ? 1.5 : -0.5);
  const words = kind === 'jump' ? `${need}+` : kind === 'turn' ? 'Turn' : 'Finish';
  const wide = kind === 'jump' ? 68 : kind === 'turn' ? 74 : 84;
  const k = Math.min(readouts, 1.45);
  const [x, y] = tall ? [width / 2, edge.y] : [edge.x, edge.y + (near ? 14 : 13)];
  // On an upright phone the boards stand in the narrow lawn, each with a point towards its side. Two
  // that would stand at the same height make room for each other.
  const right = edge.x > width / 2;
  const shift = tall ? (kind === 'finish' ? 3 : kind === 'turn' ? (right ? 0 : -33) : right ? -36 : 0) : 0;
  const high = kind === 'jump' && need > 10;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(2)})`}>
      <g transform={`translate(${-wide / 2} ${tall ? shift - 13 : 0})`}>
        {tall && <path d={right ? `M${wide - 3} 6l12 7-12 7z` : 'M3 6L-9 13l12 7z'} fill="#fff6df" />}
        {!tall && <path d={`M${wide / 2} -8v10`} stroke="#6b4423" strokeWidth="6" />}
        <rect width={wide} height="26" rx="7" fill={high ? '#8f2413' : '#2a1d0f'} stroke="#fff6df" strokeWidth="2" />
        <path d={{ jump: JUMP_MARK, turn: TURN_MARK, finish: FLAG_MARK }[kind]} transform="translate(5 3.500) scale(0.8)" fill="none" stroke="#ffd75a" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" />
        <text x={(wide + 26) / 2 - 1} y="18.500" textAnchor="middle" className="rc-sign">{words}</text>
      </g>
    </g>
  );
}

/* ── THE LAWN ────────────────────────────────────────────────────── */

function Lawn({ course }) {
  const { width, height, top, bottom, tall, spot } = course;
  const bands = 9;
  const line = (i) => top - 34 + (height - top + 34) * (i / bands) ** 1.35;
  const middle = tall ? null : spot(PARTS[2] + (PARTS[3] - PARTS[2]) / 2, -0.5);
  return (
    <>
      <rect y={top - 34} width={width} height={height - top + 40} fill="url(#rcTurf)" />
      {range(bands).filter((i) => i % 2).map((i) => <rect key={i} y={line(i)} width={width} height={line(i + 1) - line(i)} fill="#b4dc74" opacity="0.28" />)}
      {range(46).map((i) => {
        const [x, y] = [((i * 211) % 997) / 997 * width, top - 10 + (((i * 367) % 883) / 883) * (height - top)];
        return <path key={i} d={`M${f(x)} ${f(y)}l-3-9M${f(x + 4)} ${f(y)}v-11M${f(x + 8)} ${f(y)}l3-9`} stroke={i % 3 ? '#6fa53c' : '#c4e588'} strokeWidth="2.200" strokeLinecap="round" />;
      })}
      {middle && <text x={width / 2} y={middle.y + (bottom - top) * 0.21} textAnchor="middle" className="rc-lawn">The Oval</text>}
    </>
  );
}

/** Flowers in the lawn, in small beds. */
function Beds({ course }) {
  const { width, tall, spot, bottom } = course;
  if (tall) return null;
  const y = spot(PARTS[0] + 20, -0.5).y - 34;
  const beds = [[width / 2 - 330, y - 14], [width / 2 + 330, y - 14], [60, bottom + 26], [width - 70, bottom + 22]];
  return beds.map(([x, at], bed) => (
    <g key={bed} transform={`translate(${x} ${at})`}>
      <ellipse rx="58" ry="13" fill="#4d7d2d" opacity="0.7" />
      {range(11).map((i) => <g key={i} transform={`translate(${-46 + i * 9.2} ${((i * 5) % 7) - 5})`}><path d="M0 0v7" stroke="#3f7a2e" strokeWidth="2.500" /><circle r="4.600" fill={['#f6c445', '#e8654c', '#fff', '#c77dd6'][(i + bed) % 4]} /><circle r="1.700" fill="#7a4d10" /></g>)}
    </g>
  ));
}

/** Beside the grandstand, or in front of it where there is no room. */
const statueOf = ({ course: { width, tall }, stand }) => ({ x: tall ? width / 2 : Math.min(width - 150, stand.to + 122), y: stand.foot + 14, k: tall ? 0.86 : 1 });
/** The fires on either side of it, from its middle. */
const FIRES = [[-82, -34], [82, -34]];

function Statue({ course, stand, still }) {
  const { x, y, k } = statueOf({ course, stand });
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cy="3" rx="96" ry="13" fill="#3f6a22" opacity="0.5" />
      <path d="M-62 2h124v-13h-124zM-50-11h100v-13h-100z" fill="url(#rcStone)" stroke="#8f8266" strokeWidth="1.500" />
      <image href={assetUrl(smallArt('/images/characters/Reinhart_Statue.webp'))} x="-66" y="-158" width="132" height="140" preserveAspectRatio="xMidYMax meet" />
      {FIRES.map(([left, up]) => <Fire key={left} x={left} y={up} still={still} />)}
    </g>
  );
}

/* ── ALL OF IT ───────────────────────────────────────────────────── */

function Course({ course, still = false, signs = true }) {
  const { width, height, tall } = course;
  const stand = standOf(course);
  const view = { viewBox: `0 0 ${f(width)} ${f(height)}`, width, height };
  const behind = <Sky course={course} stand={stand} still={still} />;
  const crowd = stand.rows.map((y, row) => <CrowdRow key={row} row={row} from={stand.from} to={stand.to} y={y} />);
  const box = tall ? null : boxOf({ course, stand });
  const front = (
    <>
      <StandFront {...stand} />
      <Lawn course={course} />
      {box && <Box {...box} still={still} />}
      <Statue course={course} stand={stand} still={still} />
      <Beds course={course} />
      <Track course={course} />
      <Rail course={course} t={-0.55} /><Rail course={course} t={1.56} />
      {FEATURES.filter((feature) => feature.kind === 'jump').map((jump) => <Jump key={jump.at} course={course} {...jump} />)}
      {signs && FEATURES.map((feature) => <Sign key={feature.at} course={course} feature={feature} />)}
      <rect width={width} height={height} fill="url(#rcEdge)" />
    </>
  );
  if (still) return <svg className="rc-course" {...view} aria-hidden="true"><Defs />{behind}{crowd}{front}</svg>;
  const mill = millOf(course);
  const statue = statueOf({ course, stand });
  return (
    <div className="rc-course" aria-hidden="true">
      <svg {...view}><Defs />{behind}</svg>
      {!tall && <Live className="rc-sails" box={[mill.x - 50, mill.y - 110, 100, 100]}><Sails {...mill} /></Live>}
      {crowd.map((row, i) => <Live key={i} className={`rc-crowd rc-crowd--${i}`} box={[stand.from, stand.rows[i] - 14, stand.to - stand.from, 46]}>{row}</Live>)}
      <svg {...view}>{front}</svg>
      {box && (
        <>
          <Live className="rc-juri" box={[box.x - 60, box.y - 172, 120, 116]}><g transform={`translate(${f(box.x)} ${f(box.y)})`}><Juri /></g></Live>
          <Live box={[box.x - 46, box.y - 88, 92, 32]}><g transform={`translate(${f(box.x)} ${f(box.y)})`}><Desk /></g></Live>
        </>
      )}
      {FIRES.map(([left, up]) => {
        const [x, y] = [statue.x + left * statue.k, statue.y + up * statue.k];
        return <Live key={left} loop="fire" className="rc-fire" box={[x - 16 * statue.k, y - 48 * statue.k, 32 * statue.k, 44 * statue.k]}><g transform={`translate(${f(x)} ${f(y)}) scale(${statue.k})`}><Flame /></g></Live>;
      })}
    </div>
  );
}

export default memo(Course);
