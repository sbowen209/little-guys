/**
 * The racecourse at midday: hills, a full stand, turf, and a dirt oval with hedges to jump. It is
 * drawn from the same numbers the racers stand on (course.js), so it fits any screen, and only
 * again when those change.
 */

import { memo } from 'react';
import { assetUrl } from '../../utils/assets.js';
import { smallArt } from '../../SquadBattler/ui/art.js';
import { TRACK, inTurn } from '../rules/track.js';
import { EDGE } from './course.js';
import RaceIcon from './RaceIcon.jsx';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const n1 = (n) => Number(n.toFixed(1));
const dot = ({ x, y }) => `${n1(x)} ${n1(y)}`;
const line = (points) => `M${points.map(dot).join('L')}`;
const area = (points) => `${line(points)}Z`;

/** Points along the track at one distance from its middle. */
const along = (course, from, to, off, step = 1) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return range(count + 1).map((i) => course.at(from + ((to - from) * i) / count, off));
};
const lap = (course, off) => area(along(course, 0, 149, off));
/** A stretch of track between two distances from its middle. */
const strip = (course, from, to, a, b, step) => area([...along(course, from, to, a, step), ...along(course, from, to, b, step).reverse()]);

/* ── BEHIND THE TRACK ────────────────────────────────────────────── */

const SHIRTS = ['#b8574a', '#8d8574', '#4f7f9c', '#a58f63', '#77805f', '#c19a55', '#7d6f86'];
const ROWS = [0, 1, 2];

function CrowdRow({ row, width }) {
  return range(Math.ceil(width / 25)).map((i) => (
    <g key={i} transform={`translate(${12 + i * 25 + (row % 2) * 12} ${14 + (i % 3) * 1.5}) scale(0.36)`}>
      {(i * 7 + row) % 5 === 0 && <path d="M-19 34l-11-34M19 34l11-34" stroke="#d6bb98" strokeWidth="8" strokeLinecap="round" />}
      <path d="M-25 70c0-34 10-47 25-47s25 13 25 47z" fill={SHIRTS[(i * 5 + row * 3) % SHIRTS.length]} />
      <circle r="16" fill={(i * 3 + row) % 4 ? '#d9bd99' : '#a97f5c'} />
      <path d="M-16-3a16 16 0 0 1 32 0z" fill={(i + row) % 3 ? '#4c3b2b' : '#8a6a3c'} />
    </g>
  ));
}

/** The stand is 118 high. `row` is how far apart its benches are. */
const STAND = { height: 118, row: 25, roof: 34 };

/** Only the crowd moves, so each row is a layer of its own. */
function Stand({ x, y, width, still }) {
  const awning = Math.round(width / 34);
  const stripe = width / awning;
  return (
    <>
      <svg className="rc-part" viewBox={`0 0 ${width} ${STAND.height}`} style={{ left: x, top: y, width, height: STAND.height }}>
        <rect y={STAND.roof - 6} width={width} height={STAND.height - STAND.roof + 6} fill="#8a6b4a" />
        {ROWS.map((row) => <rect key={row} y={STAND.roof + row * STAND.row + 16} width={width} height="10" fill="#6f5338" />)}
      </svg>
      {ROWS.map((row) => (
        <svg key={row} className={`rc-part ${still ? '' : `sq-crowd sq-crowd--${row}`}`} viewBox={`0 0 ${width} 40`} style={{ left: x, top: y + STAND.roof + row * STAND.row - 8, width, height: 40 }}><CrowdRow row={row} width={width} /></svg>
      ))}
      <svg className="rc-part" viewBox={`0 0 ${width} ${STAND.height}`} style={{ left: x, top: y, width, height: STAND.height }}>
        <rect y={STAND.height - 14} width={width} height="14" fill="#f3ead2" /><rect y={STAND.height - 14} width={width} height="3" fill="#c9b98f" />
        {range(Math.round(width / 130) + 1).map((i, _, all) => <rect key={i} x={(i / (all.length - 1)) * (width - 8)} y={STAND.roof - 8} width="8" height={STAND.height - STAND.roof + 6} fill="#f3ead2" stroke="#c9b98f" />)}
        {range(awning).map((i) => <path key={i} d={`M${n1(i * stripe)} 8h${n1(stripe)}v${STAND.roof - 14}q${n1(-stripe / 2)} 13 ${n1(-stripe)} 0z`} fill={i % 2 ? '#fbf3df' : '#d1483a'} />)}
        <rect width={width} height="9" rx="3" fill="#a8362a" />
      </svg>
    </>
  );
}

/** The announcer has the best view, in a box of her own. */
function Announcer({ x, y }) {
  return (
    <svg className="rc-part" viewBox="0 0 120 170" style={{ left: x, top: y, width: 120, height: 170 }}>
      <path d="M22 118h76v52h-76z" fill="#e9dcb9" stroke="#b7a171" strokeWidth="2" /><path d="M22 118h76v9h-76z" fill="#d1483a" />
      <image href={assetUrl(smallArt('/images/characters/Juri.webp'))} x="4" y="0" width="112" height="124" preserveAspectRatio="xMidYMax meet" />
    </svg>
  );
}

const hills = (width, y, high, count, shift) => {
  const wide = width / count;
  return `M0 ${y}V${y - high * 0.6}${range(count).map((i) => `Q${n1((i + 0.5) * wide + shift)} ${n1(y - high * (1.35 + ((i * 7) % 5) * 0.16))} ${n1((i + 1) * wide)} ${n1(y - high * (0.5 + ((i * 3) % 4) * 0.12))}`).join('')}V${y}Z`;
};

function Land({ course, horizon }) {
  const { width, height } = course;
  const stripes = 9;
  return (
    <>
      <rect width={width} height={horizon + 20} fill="url(#rcSky)" />
      {[[0.13, 0.42, 1], [0.47, 0.2, 0.7], [0.86, 0.5, 1.15]].map(([x, y, s]) => (
        <g key={x} fill="#fff" opacity="0.75" transform={`translate(${width * x} ${horizon * y}) scale(${s})`}><ellipse rx="62" ry="13" /><ellipse cx="-14" cy="-11" rx="30" ry="15" /><ellipse cx="22" cy="-8" rx="24" ry="12" /></g>
      ))}
      <path d={hills(width, horizon + 6, 64, 4, 30)} fill="#a7cfae" />
      <path d={hills(width, horizon + 6, 36, 6, -20)} fill="#7fb269" />
      {range(Math.ceil(width / 34) + 1).map((i) => <circle key={i} cx={i * 34 + (i % 3) * 11} cy={horizon - 4 - (i % 4) * 4} r={15 + (i % 5) * 4} fill={['#4a8f38', '#5aa544', '#3f7a2e', '#67b04c'][i % 4]} />)}
      <rect y={horizon} width={width} height={height - horizon} fill="#8fbf5c" />
      {/* Mown in bands, wider the nearer they are. */}
      {range(stripes).filter((i) => i % 2).map((i) => {
        const at = (k) => horizon + (height - horizon) * (k / stripes) ** 1.35;
        return <rect key={i} y={n1(at(i))} width={width} height={n1(at(i + 1) - at(i))} fill="#85b553" />;
      })}
    </>
  );
}

/* ── THE TRACK ───────────────────────────────────────────────────── */

/** A box standing across the track, from its corners on the ground. */
const boxOn = (corners, high) => {
  const top = corners.map(({ x, y }) => ({ x, y: y - high }));
  const all = [...corners, ...top].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (points) => points.reduce((out, p) => {
    while (out.length > 1 && (out.at(-1).x - out.at(-2).x) * (p.y - out.at(-2).y) - (out.at(-1).y - out.at(-2).y) * (p.x - out.at(-2).x) <= 0) out.pop();
    return [...out, p];
  }, []);
  return { body: area([...half(all).slice(0, -1), ...half([...all].reverse()).slice(0, -1)]), top: area(top) };
};
const across = (course, space, thick, reach = EDGE) => [course.at(space - thick, -reach), course.at(space - thick, reach), course.at(space + thick, reach), course.at(space + thick, -reach)];

/** A hedge, or a striped wall where it takes 15. White posts hold both ends. */
function Hedge({ course, space, need }) {
  const hard = need > 10;
  const thick = course.tall ? 1.1 : 0.8;
  const reach = EDGE - 0.14;
  const high = (off) => (hard ? 36 : 26) * course.at(space, off).size;
  const box = boxOn(across(course, space, thick, reach), high(0));
  const pieces = hard ? 9 : 13;
  const off = (k) => -reach + (reach * 2 * k) / pieces;
  const lift = ({ x, y }) => ({ x, y: y - high(0) });
  /** The edge along the front of the top. */
  const front = course.at(space - thick, 0).y > course.at(space + thick, 0).y ? -thick : thick;
  return (
    <g>
      <path d={area(across(course, space + thick * 0.9, thick * 1.2))} fill="#3b2312" opacity="0.24" />
      <path d={box.body} fill={hard ? '#8f2a1e' : '#35702a'} />
      <path d={box.top} fill={hard ? '#fbf3df' : '#57a040'} />
      {range(pieces).map((i) => {
        const corners = [course.at(space - thick, off(i)), course.at(space - thick, off(i + 1)), course.at(space + thick, off(i + 1)), course.at(space + thick, off(i))].map(lift);
        if (hard) {
          // Stripes go over the top and down the front.
          const [from, to] = [course.at(space + front, off(i)), course.at(space + front, off(i + 1))];
          return i % 2 ? null : <g key={i} fill="#d1483a"><path d={area(corners)} />{course.tall && <path d={area([from, to, lift(to), lift(from)])} fill="#fbf3df" />}</g>;
        }
        const [p, , q] = corners;
        const leaf = (4.500 + (i % 3) * 1.800) * course.at(space).size;
        return <g key={i} fill={i % 2 ? '#6fb955' : '#4a9136'}><circle cx={n1(p.x)} cy={n1(p.y)} r={n1(leaf)} /><circle cx={n1(q.x)} cy={n1(q.y)} r={n1(leaf)} /><circle cx={n1((p.x + q.x) / 2)} cy={n1((p.y + q.y) / 2)} r={n1(leaf * 0.8)} fill="#7cc561" /></g>;
      })}
      {[-reach, reach].map((end) => { const { x, y, size } = course.at(space, end); return <rect key={end} x={n1(x - 5 * size)} y={n1(y - high(0) - 12 * size)} width={n1(10 * size)} height={n1(high(0) + 14 * size)} rx="3" fill="#fffaf0" stroke="#b9a77c" />; })}
    </g>
  );
}

/** White rails on posts. */
function Rail({ course, off }) {
  const posts = range(50).map((i) => course.at(i * 3, off));
  const high = (p) => ({ x: p.x, y: p.y - 15 * p.size });
  return (
    <g fill="none" stroke="#fffaf0" strokeLinejoin="round">
      <path d={lap(course, off)} stroke="#3b2312" strokeWidth="7" opacity="0.2" />
      <path d={posts.map((p) => `M${dot(p)}L${dot(high(p))}`).join('')} strokeWidth="4" stroke="#e6dabc" />
      <path d={area(along(course, 0, 149, off).map(high))} strokeWidth="5.5" />
      <path d={area(along(course, 0, 149, off).map((p) => ({ x: p.x, y: p.y - 13 * p.size })))} strokeWidth="1.5" stroke="#c9b98f" />
    </g>
  );
}

/** Upright, a hedge stands in front of these numbers. */
const HIDDEN = [30, 110];

function Track({ course }) {
  const flat = course.tall ? 1 : 0.52;
  return (
    <>
      <path d={`${lap(course, EDGE + 0.3)}${lap(course, -EDGE - 0.3)}`} fillRule="evenodd" fill="#74a347" />
      <path d={`${lap(course, EDGE)}${lap(course, -EDGE)}`} fillRule="evenodd" fill="url(#rcDirt)" stroke="#8f5f35" strokeWidth="3" />
      {TRACK.turns.map(({ start, end }) => <path key={start} d={strip(course, start, end, -EDGE, EDGE)} fill="#c9553c" opacity="0.2" />)}
      <g fill="none" stroke="#a9713f">
        {[-1.42, -0.62, 0.55, 1.35].map((off, i) => <path key={off} d={lap(course, off)} strokeWidth="2" opacity="0.42" strokeDasharray={`${70 + i * 31} ${26 + i * 9} ${150 - i * 17} 40`} />)}
      </g>
      {/* A tick on both sides for every fifth space, and its number for every tenth. */}
      <g stroke="#fff4dc" strokeWidth="2.5" opacity="0.7">
        {range(30).map((i) => i * 5).filter((space) => space && !TRACK.jumps[space]).flatMap((space) => [[-EDGE + 0.1, -EDGE + 0.42], [EDGE - 0.42, EDGE - 0.1]].map(([a, b]) => <path key={`${space}${a}`} d={line([course.at(space, a), course.at(space, b)])} />))}
      </g>
      <g className="rc-numbers" fill="#fff4dc" textAnchor="middle" opacity="0.8">
        {range(15).map((i) => i * 10).filter((space) => space && !TRACK.jumps[space] && !TRACK.turns.some((t) => t.start === space) && !(course.tall && HIDDEN.includes(space))).map((space) => { const { x, y, size } = course.at(space); return <text key={space} transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(size * course.readouts * 10) / 10} ${n1(size * course.readouts * (course.tall ? 0.9 : 0.72) * 10) / 10})`} y="6">{space}</text>; })}
      </g>
      {TRACK.turns.map(({ start }) => <path key={start} d={area(across(course, start, 0.22 / flat))} fill="#fff4dc" />)}
      {/* The start is the finish too. */}
      <path d={area(across(course, 0, 1.25 * (course.tall ? 1.3 : 1)))} fill="#fdf8ec" />
      {range(8).flatMap((i) => [0, 1].map((k) => {
        const wide = 1.25 * (course.tall ? 1.3 : 1);
        const off = (n) => -EDGE + (EDGE * 2 * n) / 8;
        const from = (i + k) % 2 ? 0 : -wide;
        return k ? null : <path key={i} d={area([course.at(from, off(i)), course.at(from, off(i + 1)), course.at(from + wide, off(i + 1)), course.at(from + wide, off(i))])} fill="#2a1d0f" />;
      }))}
    </>
  );
}

/* ── SIGNS AND THE INFIELD ───────────────────────────────────────── */

/** A board that says what is asked of you there. */
function Sign({ x, y, icon, children, tone, zoom }) {
  return (
    <div className={`rc-sign rc-sign--${tone}`} style={{ left: x, top: y, '--z': zoom }}><RaceIcon of={icon} />{children}</div>
  );
}

/** In the infield, or below the track along the near side, where there is no infield in reach. Upright, a hedge is wide enough to carry its own. */
const signAt = (course, space) => {
  const { x, y, size } = course.at(space, -EDGE);
  if (course.tall) return inTurn(space) ? { x, y: y + (y < course.centre ? 40 : -40) } : { x: course.at(space).x, y: course.at(space).y - 12 * size };
  if (inTurn(space)) return { x: x + (x < course.middle ? 1 : -1) * 66, y: course.centre };
  return y < course.centre ? { x, y: y + 48 * size } : { x, y: course.at(space, EDGE).y + 30 };
};

function Statue({ x, y, zoom }) {
  return (
    <svg className="rc-part" viewBox="-110 -150 220 200" style={{ left: x - 110 * zoom, top: y - 150 * zoom, width: 220 * zoom, height: 200 * zoom }}>
      <ellipse cy="12" rx="96" ry="32" fill="#5f8c38" opacity="0.55" />
      <g className="rc-embers"><ellipse cy="8" rx="80" ry="26" fill="none" stroke="#ff9b3d" strokeWidth="7" /><ellipse cy="8" rx="80" ry="26" fill="none" stroke="#ffe08a" strokeWidth="2.500" strokeDasharray="26 18" /></g>
      <ellipse cy="12" rx="62" ry="19" fill="#7c7a75" /><path d="M-62 2v10a62 19 0 0 0 124 0V2z" fill="#8d8b86" /><ellipse cy="2" rx="62" ry="19" fill="#b9b6ae" />
      <image href={assetUrl(smallArt('/images/characters/Reinhart_Statue.webp'))} x="-62" y="-142" width="124" height="150" preserveAspectRatio="xMidYMax meet" />
    </svg>
  );
}

/** `signs` are left out where the course is only a picture. */
function Course({ course, still = false, signs = true }) {
  const { width, height, tall, middle, centre, readouts } = course;
  const horizon = course.at(tall ? 62.5 : 25, EDGE).y - (tall ? 26 : 22);
  const stand = Math.max(100, tall ? width - 260 : Math.min(820, width - 260));
  const standX = tall ? 14 : middle - stand / 2 - 40;
  return (
    <div className="rc-course" aria-hidden="true">
      <svg className="rc-part" viewBox={`0 0 ${width} ${height}`} style={{ left: 0, top: 0, width, height }}>
        <defs>
          <linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#74c4ec" /><stop offset="1" stopColor="#dcf0f4" /></linearGradient>
          <linearGradient id="rcDirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c08a58" /><stop offset="1" stopColor="#d6a06a" /></linearGradient>
        </defs>
        <Land course={course} horizon={horizon} />
      </svg>
      <Stand x={standX} y={horizon - STAND.height + 8} width={stand} still={still} />
      <Announcer x={standX + stand + 8} y={horizon - 152} />
      <svg className="rc-part" viewBox={`0 0 ${width} ${height}`} style={{ left: 0, top: 0, width, height }}>
        <Track course={course} />
        <Rail course={course} off={EDGE} />
        <Rail course={course} off={-EDGE} />
        {Object.entries(TRACK.jumps).sort(([a], [b]) => course.at(Number(a)).y - course.at(Number(b)).y).map(([space, need]) => <Hedge key={space} course={course} space={Number(space)} need={need} />)}
      </svg>
      <Statue x={middle} y={centre + (tall ? 30 : 44)} zoom={tall ? 1.05 : 1} />
      {signs && Object.entries(TRACK.jumps).map(([space, need]) => <Sign key={space} {...signAt(course, Number(space))} icon="jump" tone={need > 10 ? 'hard' : 'jump'} zoom={readouts}>{need}+</Sign>)}
      {signs && TRACK.turns.map(({ start, end }) => <Sign key={start} {...signAt(course, (start + end) / 2)} icon="turning" tone="turn" zoom={readouts}>Turn</Sign>)}
    </div>
  );
}

export default memo(Course);
