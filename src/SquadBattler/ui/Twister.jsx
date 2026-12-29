/**
 * Garou's tornadoes. The funnel is a stack of bands, each wider than the one below, and streaks of wind run round every one of them,
 * so it turns without ever starting over. The bands sway one after the other, sand comes off the foot, and bits of
 * the arena go round it. Behind.jsx draws the funnel behind the units, and Moments.jsx the wind that passes in front of them.
 */

import { useId } from 'react';
import { CHUNK, INK, LEAF, WIND, range } from './shapes.js';

const BANDS = 8;
/** How high it stands, in arena units, at size 1. */
const TALL = 226;
/** How flat a ring of it looks from here. */
const FLAT = 0.2;
/** How wide it is at a height from 0 at the foot to 1 at the top. */
const wideAt = (t) => 12 + 100 * t ** 1.3;
const near = (n) => n.toFixed(1);

/** One band of the funnel, as seen from the front: both of its edges bulge towards us. */
const STACK = range(BANDS).map((i) => {
  const [low, high] = [i / BANDS, (i + 1) / BANDS];
  // Its foot stands out over the band below it.
  const [foot, rim] = [wideAt(low) * 1.1 + 3, wideAt(high) + 2];
  const [y, top] = [-low * TALL, -high * TALL];
  const shape = `M${near(-rim)} ${near(top)}A${near(rim)} ${near(rim * FLAT)} 0 0 0 ${near(rim)} ${near(top)}L${near(foot)} ${near(y)}A${near(foot)} ${near(foot * FLAT)} 0 0 1 ${near(-foot)} ${near(y)}Z`;
  /** How far the streaks go before they are where they began. */
  const lap = rim * 1.5;
  const streaks = range(5).flatMap((n) => range(3).map((row) => {
    const x = (n - 2.5) * lap + ((row * 37 + i * 23) % 60) / 60 * lap;
    const at = top + rim * FLAT * 0.55 + (row + 0.35) * ((y - top) / 3) + 3;
    const long = lap * [0.5, 0.34, 0.42][row];
    return { key: `${n}${row}`, row, d: `M${near(x)} ${near(at)}q${near(long / 2)} ${near(rim * 0.07)} ${near(long)} 0` };
  }));
  return { shape, rim, top, lap, streaks };
});

/** What goes round it: how far out, how high, what, and how large. */
const BITS = [[40, -34, CHUNK, 0.9], [64, -78, LEAF, 1], [84, -118, CHUNK, 1.1], [104, -160, LEAF, 1.2], [122, -196, CHUNK, 0.8], [58, -58, LEAF, 0.8]];
/** Wind that whips round the front of it, from the foot up. */
const WHIPS = [[46, -18], [72, -62], [96, -112], [122, -168]];

function Funnel() {
  const id = useId();
  return (
    <svg viewBox="-130 -250 260 280" strokeLinejoin="round" strokeLinecap="round">
      {STACK.map(({ shape, rim, top, lap, streaks }, i) => (
        <g key={i} className="hr-band" style={{ '--n': i, '--sway': `${(1.5 + i * 1.5).toFixed(1)}px` }}>
          <clipPath id={`${id}${i}`}><path d={shape} /></clipPath>
          <path d={shape} fill={i % 2 ? WIND.body : WIND.dark} stroke={WIND.edge} strokeWidth="5" />
          <g clipPath={`url(#${id}${i})`}>
            <g className="hr-streaks" style={{ '--lap': `${lap.toFixed(1)}px`, '--n': i }}>
              {streaks.map(({ key, row, d }) => <path key={key} d={d} fill="none" stroke={[WIND.light, WIND.edge, '#fff'][row]} strokeWidth={[6, 2.5, 4][row]} strokeOpacity={row === 1 ? 0.55 : 0.95} />)}
            </g>
          </g>
          {i === BANDS - 1 && (
            <>
              <ellipse cx="0" cy={top} rx={rim} ry={rim * FLAT} fill={WIND.edge} stroke={WIND.edge} strokeWidth="5" />
              <ellipse className="hr-eye" cx="0" cy={top + 2} rx={rim * 0.72} ry={rim * FLAT * 0.62} fill="none" stroke={WIND.dark} strokeWidth="6" strokeDasharray="60 34" />
            </>
          )}
        </g>
      ))}
      {range(7).map((i) => <ellipse key={i} className="hr-puff" cx="0" cy="4" rx="21" ry="12" fill={i % 2 ? '#f3e3c3' : WIND.dust} stroke="#8f6a39" strokeWidth="2.5" style={{ '--x': `${((i * 41) % 13) * 13 - 78}px`, '--y': `${-((i * 7) % 5) * 5}px`, '--n': i }} />)}
    </svg>
  );
}

/** What is seen in front of whoever is in it: wind and things that fly, and nothing to hide them. */
const Whips = () => (
  <svg viewBox="-130 -250 260 280" strokeLinejoin="round" strokeLinecap="round" fill="none">
    {WHIPS.map(([r, y], i) => {
      const d = `M${-r} ${y}A${r} ${r * 0.24} 0 0 0 ${r} ${y}`;
      return <g key={y} className="hr-whip" style={{ '--n': i }}><path d={d} pathLength="1" stroke={WIND.edge} strokeWidth="11" /><path d={d} pathLength="1" stroke={WIND.light} strokeWidth="6" /></g>;
    })}
    {BITS.map(([r, y, shape, size], i) => (
      <g key={y} className="hr-orbit" style={{ '--r': `${r}px`, '--n': i }}><g><path d={shape} transform={`translate(0 ${y}) scale(${size})`} fill={shape === LEAF ? '#a3c14a' : '#a97c45'} stroke={INK} strokeWidth="2.8" /></g></g>
    ))}
  </svg>
);

/**
 * `at` is a place in the arena, and `size` is 1 for one that is half as tall again as a pet. With `to` it goes there in the course of the
 * beat. `front` is only the wind in front of it, for the layer over the units.
 */
export default function Twister({ at: { x, y, scale }, to, size = 1, className = '', front = false }) {
  const way = to && { '--tx': `${(to.x - x).toFixed(1)}px`, '--ty': `${(to.y - y).toFixed(1)}px`, '--lean': `${Math.sign(Math.round(to.x - x)) * 7}deg` };
  return <span className={`hr-twister ${className}`} style={{ left: x, top: y + 50, '--k': scale * size, ...way }}><span>{front ? <Whips /> : <Funnel />}</span></span>;
}

/** Wind that turns flat on the sand under all of them. `wide` and `tall` are how much of it there is. */
export const Whirl = ({ at: { x, y }, wide, tall }) => (
  <span className="hr-whirl" style={{ left: x, top: y + 40, scale: `${(wide / 400).toFixed(3)} ${(tall / 400).toFixed(3)}` }}>
    <svg viewBox="-200 -200 400 400" fill="none" strokeLinecap="round">
      {range(9).map((i) => {
        const far = 1 - (i % 3) * 0.2;
        const d = `M${near(46 * far)} 0C${near(84 * far)} ${near(-84 * far)} ${near(24 * far)} ${near(-172 * far)} ${near(-104 * far)} ${near(-158 * far)}`;
        return <g key={i} transform={`rotate(${i * 40})`}><path d={d} stroke={WIND.edge} strokeWidth={17 - (i % 3) * 3} strokeOpacity="0.4" /><path d={d} stroke={['#fff', WIND.body, '#fbe7bd'][i % 3]} strokeWidth={11 - (i % 3) * 3} /></g>;
      })}
    </svg>
  </span>
);

/** Sand that is left in the air where it went by. */
export const Trail = ({ places }) => places.flatMap(({ x, y, scale }, n) => range(4).map((i) => <i key={`${n}${i}`} className="sq-dust" style={{ left: x + (i - 1.5) * 34 * scale, top: y + 46, '--out': `${(i - 1.5) * 40}px`, '--s': 1.1 + (i % 2) * 0.4, '--late': `${0.16 + n * 0.22 + i * 0.03}s` }} />));
