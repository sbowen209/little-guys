/**
 * What several files draw with: a shouted word, things that fly from one place to another or up from somebody's feet, rings, tracks, pillars, light. What a
 * single move or creature has of its own is with that one (Moments.jsx, Behind.jsx, Mire.jsx). Styles are in strikes.css and farm.css.
 */

import StatusIcon from './StatusIcon.jsx';
import { FIRE, INK, LEAF, VENOM, range, star } from './shapes.js';

/** One big word, over the ears of whoever shouts it, and under the bars of whoever stands above. */
export const Shout = ({ at, word, tone = '#ffd23f', small = false, late = 0 }) => <span className={`fx-shout ${small ? 'is-small' : ''}`} style={{ left: at.x, top: Math.max(at.y - 126, at.y + 68 - at.tallest), '--tone': tone, ...(late && { animationDelay: `calc(${late}s / var(--sp))` }) }}>{word}</span>;
/** Little things that fly from one place to another, one after the other: an icon, or whatever is inside. */
export function Stream({ from, to, icon, count = 4, size = 34, tone, late = 0, children }) {
  return range(count).map((i) => (
    <span key={i} className="fx-carry" style={{ left: from.x + ((i * 29) % 44) - 22, top: from.y - 10 - ((i * 17) % 30), '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--late': `${late + i * 0.07}s`, color: tone }}><span>{children ?? <StatusIcon of={icon} size={size} />}</span></span>
  ));
}
/** Where two bodies meet: a burst between them, off both their faces. */
export const Crash = ({ at, tone, size = 150, late = 0.06 }) => <svg className="fm-crash" viewBox="0 0 180 180" width={size} height={size} style={{ left: at.x - size / 2, top: at.y - size / 2, '--late': `${late}s` }} strokeLinejoin="round"><path d={`${star(11, 86, 54, 0.2)}${star(11, 44, 32, 0.2)}`} fill={tone} fillRule="evenodd" stroke={INK} strokeWidth="7" /></svg>;
/** Small things thrown up from someone's feet, drifting down: petals, leaves, drops or sparks. */
export function Petals({ at, tones, count = 12, wide = 120, high = 70, shape = LEAF, edge = INK, spin = true, late = 0 }) {
  return range(count).map((i) => (
    <svg key={i} className="fx-petal" viewBox="-15 -13 30 26" style={{ left: at.x, top: at.y + 24, '--x': `${(((i * 53) % 100) / 100 - 0.5) * wide * 2}px`, '--y': `${-high - ((i * 37) % 80)}px`, '--spin': `${spin ? (i % 2 ? 1 : -1) * (160 + i * 20) : 0}deg`, '--late': `${late + (i % 5) * 0.04}s` }}>
      <path d={shape} fill={tones[i % tones.length]} stroke={edge} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ));
}
/** Rings of sound, or of something dropped in water: those lie `flat`. */
export const Rings = ({ at, tone, count = 3, flat, late = 0 }) => range(count).map((i) => <i key={i} className={`fx-sound ${flat ? 'fx-sound--flat' : ''}`} style={{ left: at.x, top: at.y + (flat ? 42 : -14), '--late': `${late + i * 0.13}s`, '--tone': tone, ...(late && { opacity: 0, animationFillMode: 'forwards' }) }} />);
/** A pillar of fire out of a cell. `tall` is 1 for one that stands as high as a unit. */
export const Pillar = ({ place: { x, y, scale }, tall, late = 0, tone = FIRE, slow = false }) => (
  <svg className={`fx-pillar ${slow ? 'is-slow' : ''}`} viewBox="0 0 160 300" preserveAspectRatio="none" width={172 * scale} height={190 * tall * scale} style={{ left: x - 86 * scale, top: y + 54 * scale - 190 * tall * scale, '--late': `${late}s` }}>
    <path d="M84 2C98 44 90 78 112 116 120 100 128 92 130 70 148 108 156 160 150 214 148 250 142 276 134 294H26C16 270 6 242 8 204 10 172 24 152 24 116 36 128 42 136 48 152 58 108 48 60 84 2Z" fill={tone.outer} stroke={tone.edge} strokeWidth="6" strokeLinejoin="round" /><path d="M82 82C94 122 92 142 108 176 116 168 120 160 122 150 132 180 130 220 122 292H38C30 254 26 222 34 192 42 198 48 204 52 212 62 174 60 126 82 82Z" fill={tone.inner} /><path d="M80 176C94 210 100 240 98 292H60C56 244 66 210 80 176Z" fill={tone.core} />
  </svg>
);
/** Venom that boils over: a crown of it, with drops at the tips. */
export const Geyser = ({ place: { x, y, scale }, late = 0 }) => (
  <svg className="fm-geyser" viewBox="-120 -190 240 200" width={250 * scale} height={208 * scale} style={{ left: x - 125 * scale, top: y + 54 * scale - 198 * scale, '--late': `${late}s` }} stroke={VENOM.edge} strokeWidth="6" strokeLinejoin="round">
    <path d="M-92 4C-116-20-112-88-96-92-78-96-86-44-70-42-54-40-72-134-50-138-28-142-44-60-28-58-12-56-24-164 0-166 24-164 12-56 28-58 44-60 28-142 50-138 72-134 54-40 70-42 86-44 78-96 96-92 112-88 116-20 92 4Z" fill={VENOM.body} />
    <path d="M-62 2C-76-12-66-30-50-26-40-52-26-46-22-30-12-50 12-50 22-30 26-46 40-52 50-26 66-30 76-12 62 2Z" fill={VENOM.light} stroke="none" />
    <g fill={VENOM.light} strokeWidth="4.500">{[[-102, -118, 10], [-50, -164, 12], [2, -186, 8], [54, -160, 11], [102, -116, 9]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy + 6} r={r} />)}</g>
  </svg>
);
/** Light from behind someone, in turning rays. */
export const Rays = ({ at, tones, late = 0 }) => <span className="fm-rays" style={{ left: at.x, top: at.y - 20, '--late': `${late}s` }}><svg viewBox="-260 -260 520 520">{range(12).map((i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 0-34-252H34Z" fill={tones[i % tones.length]} />)}</svg></span>;
/**
 * The tracks of whoever is moved from one cell to another, each mark after the last. `bend` leads
 * them round to one side, so that two who trade places do not walk over each other.
 */
const PRINTS = {
  /** Carried off by a cat. */
  paws: { step: 48, side: 17, fill: '#6b4218', d: 'M-9 6C-9-2 9-2 9 6 9 14-9 14-9 6ZM-13-5a4.500 5.500 0 1 0 .1 0ZM-4.500-12a4.500 5.500 0 1 0 .1 0ZM5-12a4.500 5.500 0 1 0 .1 0ZM13.500-5a4.500 5.500 0 1 0 .1 0Z' },
  /** Dragged off by the scruff: two lines in the sand. */
  skid: { step: 26, side: 17, fill: '#7a5228', d: 'M-5-15H5V15H-5Z', pairs: true },
  /** Man Boar Pig, on two feet. */
  hooves: { step: 40, side: 20, fill: '#6b4218', d: 'M-2-14C-12-12-13 4-9 13L-2 8ZM2-14C12-12 13 4 9 13L2 8Z' },
  /** Thrown to where the other one stood. */
  scuff: { step: 34, side: 6, fill: '#e9cf9c', d: 'M-14 8C-20-2-10-12-2-9 4-17 17-11 14-2 20 6 10 13 4 9-2 14-11 14-14 8Z' },
};
export function Tracks({ from, to, kind, bend = 0 }) {
  const { step, side, fill, d, pairs } = PRINTS[kind];
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const count = Math.max(2, Math.round(long / step));
  return range(count).flatMap((i) => {
    const t = (i + 0.5) / count;
    const off = Math.sin(t * Math.PI) * bend;
    return (pairs ? [-1, 1] : [i % 2 ? 1 : -1]).map((way) => (
      <svg key={`${i}${way}`} className="fx-print" viewBox="-22 -22 44 44" style={{ left: from.x + dx * t - (dy / long) * (off + way * side), top: from.y + 44 + dy * t + (dx / long) * (off + way * side) * 0.6, '--late': `${t * 0.34}s` }}>
        <path transform={`rotate(${turn})`} d={d} fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    ));
  });
}
