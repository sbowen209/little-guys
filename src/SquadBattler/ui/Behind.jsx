/**
 * What comes out of the ground or lies on it: cracks, pillars of fire, bones, a pool of milk, rings
 * of sound, and the tracks of whoever is moved. It is drawn on the sand but behind every unit, so it
 * can be large and still hide nobody. Lightning comes down behind whoever it strikes, for the same reason. What lands
 * on a unit is in Strikes.jsx and Moments.jsx.
 */

import { memo } from 'react';
import { sideOf, skyOver } from './layout.js';
import { REACH } from './poses.js';
import { LOOKS } from './looks.js';
import { Lightning, Uprush } from './Sky.jsx';
import Twister, { Trail, Whirl } from './Twister.jsx';
import { Blast, Splash, Wake, Wet } from './Sea.jsx';
import { Crown, Descent, Wings } from './Blood.jsx';
import { Horns, Landing, Lift, Streaks } from './Sorrow.jsx';
import { AxeWhirl, Called, Inhale } from './Swamp.jsx';
import { GREAT, sweepOf, wayOf } from './winds.js';
import { BLOOD, CRYSTAL, FIRE, FLAME, FLAME_IN, GHOST, HEX, HONEY, ICE, INK, KI, PARTY, QUILL, SEA, VENOM, WIND, WRATH, around, lightning, range } from './shapes.js';

/* ── PIECES ──────────────────────────────────────────────────────── */

/** Rings of sound, or of something dropped in water: those lie `flat`. */
const Rings = ({ at, tone, count = 3, flat, late = 0 }) => range(count).map((i) => <i key={i} className={`fx-sound ${flat ? 'fx-sound--flat' : ''}`} style={{ left: at.x, top: at.y + (flat ? 42 : -14), '--late': `${late + i * 0.13}s`, '--tone': tone, ...(late && { opacity: 0, animationFillMode: 'forwards' }) }} />);
/** Poison that a Bog Bug drinks up. It lies before it, `dir` says on which side. */
const SipPool = ({ at, dir }) => (
  <span className="fx-sip" style={{ left: at.x + dir * 90, top: at.y + 27, '--dir': dir, '--tone': VENOM.body }}>
    <svg viewBox="-60 -22 120 44"><path d="M-56 2C-50-14-26-20 0-20 28-20 52-13 56 1 52 14 28 20 0 20-28 20-52 15-56 2Z" fill={VENOM.dark} stroke={INK} strokeWidth="3" /><path d="M-42 2C-36-9-18-13 2-13 24-13 38-8 42 1 38 9 20 13 0 13-22 13-38 10-42 2Z" fill={VENOM.body} /></svg>
    {range(5).map((i) => <i key={i} style={{ '--late': `${0.42 + i * 0.16}s` }} />)}
  </span>
);
/** A pillar of fire out of a cell. `tall` is 1 for one that stands as high as a unit. */
const Pillar = ({ place: { x, y, scale }, tall, late = 0, tone = FIRE, slow = false }) => (
  <svg className={`fx-pillar ${slow ? 'is-slow' : ''}`} viewBox="0 0 160 300" preserveAspectRatio="none" width={172 * scale} height={190 * tall * scale} style={{ left: x - 86 * scale, top: y + 54 * scale - 190 * tall * scale, '--late': `${late}s` }}>
    <path d="M84 2C98 44 90 78 112 116 120 100 128 92 130 70 148 108 156 160 150 214 148 250 142 276 134 294H26C16 270 6 242 8 204 10 172 24 152 24 116 36 128 42 136 48 152 58 108 48 60 84 2Z" fill={tone.outer} stroke={tone.edge} strokeWidth="6" strokeLinejoin="round" /><path d="M82 82C94 122 92 142 108 176 116 168 120 160 122 150 132 180 130 220 122 292H38C30 254 26 222 34 192 42 198 48 204 52 212 62 174 60 126 82 82Z" fill={tone.inner} /><path d="M80 176C94 210 100 240 98 292H60C56 244 66 210 80 176Z" fill={tone.core} />
  </svg>
);
/** What someone burns with who should be down, and is not. */
const SPITE = { edge: '#1c0509', outer: '#7f0d24', inner: '#e11d48', core: '#ffb3c1' };
/** A hole in the sand with fire at the bottom. `small` once it is only smoking. */
export const Pit = () => (
  <svg viewBox="-120 -52 240 104" strokeLinejoin="round"><path d="M-112 4C-104-30-62-46-8-46 52-48 104-32 112 0 108 32 58 46 0 46-60 46-106 36-112 4Z" fill="#7a5228" stroke={INK} strokeWidth="6" /><path d="M-94 6C-86-20-48-32-4-32 46-34 88-22 94 2 88 26 48 36 0 36-50 36-88 28-94 6Z" fill={FIRE.edge} /><path d="M-78 12C-66-8-36-16-2-16 36-18 70-6 78 10 66 28 36 32 0 32-40 32-68 28-78 12Z" fill={FIRE.outer} /><path d="M-52 16C-40 4-20 0 0 0 24-2 44 6 52 16 40 28 22 28 0 28-24 28-42 26-52 16Z" fill={FIRE.inner} /></svg>
);
const Gate = ({ place: { x, y, scale }, className = '' }) => <span className={`fm-pit ${className}`} style={{ left: x, top: y + 44, '--k': scale }}><Pit /></span>;
/** Flames in a ring on the sand. */
const FireRing = ({ at, count = 11, wide = 104, late = 0 }) => range(count).map((i) => { const { x, y } = around(i, count, 1, 0.3); return <svg key={i} className="fx-ember fm-ringfire" viewBox="-13 -20 26 38" style={{ left: at.x + x * wide, top: at.y + 46 + y * wide * 0.36, zIndex: y > 0 ? 1 : 0, '--late': `${late + i * 0.025}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="1.500" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; });
/** Venom that boils over: a crown of it, with drops at the tips. */
const Geyser = ({ place: { x, y, scale }, late = 0 }) => (
  <svg className="fm-geyser" viewBox="-120 -190 240 200" width={250 * scale} height={208 * scale} style={{ left: x - 125 * scale, top: y + 54 * scale - 198 * scale, '--late': `${late}s` }} stroke={VENOM.edge} strokeWidth="6" strokeLinejoin="round">
    <path d="M-92 4C-116-20-112-88-96-92-78-96-86-44-70-42-54-40-72-134-50-138-28-142-44-60-28-58-12-56-24-164 0-166 24-164 12-56 28-58 44-60 28-142 50-138 72-134 54-40 70-42 86-44 78-96 96-92 112-88 116-20 92 4Z" fill={VENOM.body} />
    <path d="M-62 2C-76-12-66-30-50-26-40-52-26-46-22-30-12-50 12-50 22-30 26-46 40-52 50-26 66-30 76-12 62 2Z" fill={VENOM.light} stroke="none" />
    <g fill={VENOM.light} strokeWidth="4.500">{[[-102, -118, 10], [-50, -164, 12], [2, -186, 8], [54, -160, 11], [102, -116, 9]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy + 6} r={r} />)}</g>
  </svg>
);
/** A rainbow behind someone, colour after colour. */
const Arch = ({ place: { x, y, scale }, size = 1, late = 0 }) => (
  <svg className="fm-arch" viewBox="-170 -166 340 170" width={340 * scale * size} height={170 * scale * size} style={{ left: x - 170 * scale * size, top: y + 50 * scale - 166 * scale * size }} fill="none">
    {[{ hex: INK, r: 160, wide: 8 }, ...PARTY.map((hex, i) => ({ hex, r: 149 - i * 14, wide: 15 })), { hex: INK, r: 70, wide: 8 }].map(({ hex, r, wide }, i) => <path key={i} d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`} pathLength="1" stroke={hex} strokeWidth={wide} style={{ '--late': `${late + i * 0.025}s` }} />)}
  </svg>
);
/** Light from behind someone, in turning rays. */
const Rays = ({ at, tones, late = 0 }) => <span className="fm-rays" style={{ left: at.x, top: at.y - 20, '--late': `${late}s` }}><svg viewBox="-260 -260 520 520">{range(12).map((i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 0-34-252H34Z" fill={tones[i % tones.length]} />)}</svg></span>;
const SPUR = 'M-9 0C-13-34-8-74 2-112 0-122 8-132 16-124 26-126 28-114 20-108 18-70 18-34 12 0Z';
/** Quills on every side of someone. */
const Quills = ({ at, burst }) => (
  <svg className={`fx-bristle ${burst ? 'fx-bristle--burst' : ''}`} viewBox="0 0 320 320" style={{ left: at.x - 160, top: at.y - 164 }}>{range(18).map((i) => <path key={i} transform={`rotate(${i * 20 + (burst ? 10 : 0)} 160 160)`} d={i % 2 ? 'M160 4 172 92 160 108 148 92Z' : 'M160 26 171 96 160 108 149 96Z'} fill={i % 2 ? QUILL.light : QUILL.dark} stroke={QUILL.edge} strokeWidth="5" strokeLinejoin="round" />)}</svg>
);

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
function Tracks({ from, to, kind, bend = 0 }) {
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

/** How high the ground breaks open where a tremor comes up. */
const SPIKES = ['M-46 0-34-46-26-24-14-88-4-40 8-104 16-48 28-78 34-28 46 0Z', 'M-30 0-22-30-12-16-6-58 4-26 14-68 20-22 30 0Z'];
/**
 * Peanut's stomp: a wave along the ground to the column, then up out of every cell of it, from the target
 * outwards.
 */
function Tremor({ arena, places, at }) {
  const ground = ({ x, y }) => ({ x, y: y + 44 });
  const run = lightning([at, places[0]].map(ground), 0.7);
  // Down the whole column, whichever way it lies on the screen.
  const spine = lightning([...places].sort((a, b) => a.y - b.y || a.x - b.x).map(ground), 0.8);
  return (
    <>
      {[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--thunder" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.1}s` }} />)}
      <svg className="sq-tremor" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g><path d={run} stroke="#facc15" strokeWidth="26" opacity="0.4" /><path d={run} stroke="#fff6c2" strokeWidth="8" /></g>
        <g><path d={spine} stroke="#38d6ff" strokeWidth="26" opacity="0.4" /><path d={spine} stroke="#e6fbff" strokeWidth="8" /></g>
      </svg>
      {places.map(({ x, y, scale }, i) => (
        <svg key={i} className="sq-spikes" viewBox="-60 -110 120 116" width={216 * scale} height={196 * scale} style={{ left: x - 108 * scale, top: y + 52 * scale - 186 * scale, '--late': `${0.16 + i * 0.07}s` }}>
          <path d={SPIKES[0]} fill="#facc15" stroke="#7a5200" strokeWidth="3" strokeLinejoin="round" /><path d={SPIKES[1]} fill="#fffbe0" />
        </svg>
      ))}
    </>
  );
}

/* ── ATTACKS, BY THEIR LOOK ──────────────────────────────────────── */

const GROUNDS = {
  tremor: Tremor,
  /** Squash: the sand breaks open all round whoever it hits. */
  shatter: ({ to, tone }) => {
    const ground = { x: to.x, y: to.y + 42 };
    const cracks = range(9).map((i) => { const [near, mid, far] = [30, 96, 150 + (i % 3) * 34].map((r, n) => around(i, 9, r, 0.2 + (n === 1 ? 0.16 : 0))); const at = (p) => `${(ground.x + p.x).toFixed(0)} ${(ground.y + p.y * 0.42).toFixed(0)}`; return `M${at(near)}L${at(mid)}L${at(far)}`; }).join('');
    return (
      <>
        <svg className="fx-crack" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={cracks} stroke={INK} strokeWidth="20" /><path d={cracks} stroke={tone} strokeWidth="8" /></svg>
        {[0, 1, 2].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: ground.x, top: ground.y, borderColor: tone, '--late': `${i * 0.09}s` }} />)}
      </>
    );
  },
  /** Fluffy: the way down opens under whoever it is. */
  hellgate: ({ to, away }) => <><Gate place={to} className={away ? 'is-left-open' : ''} /><FireRing at={to} late={0.1} /></>,
  /** Syrup: a pool in every cell, and it boils over under everyone it hits. */
  swamp: ({ places, struck }) => (
    <>
      {places.map(({ x, y, scale }, i) => <svg key={i} className="fx-pool" viewBox="0 0 360 150" style={{ left: x, top: y + 46, '--size': 0.56 * scale, '--late': `${(i % 4) * 0.05}s` }}><path d="M180 20C226 6 250 34 292 32 340 32 352 66 332 88 344 118 292 134 254 126 222 146 166 142 140 130 96 142 44 132 40 104 6 96 14 54 56 50 78 22 132 30 180 20Z" fill={VENOM.dark} stroke={VENOM.edge} strokeWidth="9" /><path d="M176 48C230 40 288 56 292 78S242 112 184 110 74 104 78 80 124 54 176 48Z" fill={VENOM.body} /></svg>)}
      {struck.map(({ place }, i) => <Geyser key={i} place={place} late={0.14 + i * 0.06} />)}
    </>
  ),
  /** Sprinkles: wherever its beam ends. */
  arch: ({ to }) => <><Rays at={to} tones={['rgb(255 250 224 / 0.75)', 'rgb(255 214 234 / 0.6)', 'rgb(200 240 255 / 0.6)']} /><Arch place={to} late={0.12} /></>,
  /** Emboar: flames left along the way of its charge. */
  trail: ({ at, to }) => {
    const [dx, dy] = [to.x - at.x, to.y - at.y];
    const long = Math.hypot(dx, dy) || 1;
    return range(6).map((i) => { const t = 0.12 + i * 0.13; const off = i % 2 ? 15 : -15; return <svg key={i} className="fx-ember" viewBox="-13 -20 26 38" style={{ left: at.x + dx * t - (dy / long) * off, top: at.y + dy * t + (dx / long) * off * 0.6 + 34, '--late': `${0.1 + i * 0.03}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; });
  },
  /** Garou: one tornado in the middle of them all, and they are drawn into it. */
  twister: ({ arena, beat, places }) => {
    const [xs, ys] = ['x', 'y'].map((key) => places.map((place) => place[key]));
    const eye = arena.centre(beat.cellSide, 5);
    return <><Whirl at={eye} wide={(Math.max(...xs) - Math.min(...xs)) * 1.55} tall={(Math.max(...ys) - Math.min(...ys)) * 1.3} /><Twister at={eye} size={GREAT} className="is-standing" /></>;
  },
  /** Renekton: what the wave leaves on the sand. */
  wet: ({ places }) => <Wet places={places} />,
  /** Marinska: wings of blood behind her, and it springs up under everyone it comes down on. */
  bloodwings: ({ at, struck }) => <><Wings at={at} />{struck.filter(({ place }) => place !== at).map(({ place }, i) => <Crown key={i} at={place} late={0.5 + i * 0.05} />)}</>,
  /** Remielle: in the middle of them, with the horns of something far larger behind her. */
  landing: ({ at, arena, actor, beat }) => <><Streaks from={beat.sprang ? arena.centre(1 - actor.side, beat.sprang) : arena.centre(actor.side, actor.cell)} to={at} /><Landing at={at} /><Horns at={at} size={1.12 + (beat.nth ?? 0) * 0.24} />{beat.nth === 2 && <Rays at={at} tones={['rgb(217 208 255 / 0.75)', 'rgb(244 237 226 / 0.6)']} />}</>,
  /** Shiva: the way she goes, over its head and down behind it. */
  vault: ({ arena, actor, at, to, tone }) => {
    const ahead = arena.ahead(actor.side);
    const back = { ...to, x: to.x + ahead.x * REACH.wide, y: to.y + ahead.y * REACH.tall };
    const way = `M${at.x.toFixed(0)} ${(at.y - 20).toFixed(0)}Q${((at.x + back.x) / 2).toFixed(0)} ${(Math.min(at.y, back.y) - 330).toFixed(0)} ${back.x.toFixed(0)} ${(back.y - 10).toFixed(0)}`;
    return (
      <>
        <svg className="sq-layer hr-vault" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinecap="round"><path d={way} pathLength="100" stroke={tone} strokeWidth="30" opacity="0.45" /><path d={way} pathLength="100" stroke="#fff6df" strokeWidth="9" /></svg>
        <Rings at={back} tone="#e9cf9c" count={2} flat late={0.36} /><i className="sq-shock sq-shock--pound" style={{ left: to.x, top: to.y + 44, borderColor: tone, '--late': '0.6s' }} />
      </>
    );
  },
  /** A Poacher among them, axe and all. */
  axes: ({ places }) => <><AxeWhirl places={places} /><Rings at={places[0]} tone="#e9cf9c" count={2} flat late={0.2} /></>,
  /** Thunder Mane: lightning on whoever it bites, and once, as Thunder Lion, on every enemy. */
  bolts: ({ arena, beat }) => <Lightning arena={arena} side={beat.cellSide} cells={beat.cells.filter((cell) => beat.units.some((u) => u.side === beat.cellSide && u.cell === cell))} />,
  /** Squash, when it was Fruit Punch: the ground splits all along the column. */
  crack: ({ places }) => {
    const cells = [...places].sort((a, b) => a.y - b.y || a.x - b.x);
    const line = cells.flatMap(({ x, y }, i) => {
      const next = cells[i + 1];
      return [`${x - 34} ${y + 30}`, `${x + 24} ${y + 50}`, next && `${(x + next.x) / 2 - 26} ${(y + next.y) / 2 + 34}`, next && `${(x + next.x) / 2 + 16} ${(y + next.y) / 2 + 48}`].filter(Boolean);
    }).join('L');
    const splits = cells.map(({ x, y }) => `M${x - 34} ${y + 30}L${x - 70} ${y + 52}L${x - 88} ${y + 40}L${x - 118} ${y + 58}M${x + 24} ${y + 50}L${x + 62} ${y + 30}L${x + 84} ${y + 44}L${x + 120} ${y + 28}`).join('');
    return (
      <>
        <svg className="fx-crack" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={`M${line}${splits}`} stroke={INK} strokeWidth="24" /><path d={`M${line}${splits}`} stroke="#f43f5e" strokeWidth="10" /></svg>
        {[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: places[0].x, top: places[0].y + 44, '--late': `${i * 0.1}s` }} />)}
      </>
    );
  },
  /** Emboar's lance leaves fire in every cell it went through. */
  pillars: ({ places, at }) => [...places].sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).map((place, i) => <Pillar key={i} place={place} tall={1.18} late={0.16 + i * 0.07} />),
  /** Gore Boar: bones break out of the ground in every cell, one after another. */
  bones: ({ places }) => places.map((place, i) => {
    const { x, y, scale } = place;
    return (
      <svg key={i} className="fx-bones" viewBox="-100 -156 200 162" width={248 * scale} height={201 * scale} style={{ left: x - 124 * scale, top: y + 56 * scale - 194 * scale, '--late': `${0.08 + i * 0.08}s` }}>
        <g fill="#fff6df" stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d={SPUR} transform="translate(-6 0) scale(1.16)" /><path d={SPUR} transform="translate(-44 2) rotate(-26) scale(1)" /><path d={SPUR} transform="translate(42 2) rotate(20) scale(0.96)" /><path d={SPUR} transform="translate(-62 4) rotate(-48) scale(0.6)" /><path d={SPUR} transform="translate(60 4) rotate(42) scale(0.6)" /></g>
      </svg>
    );
  }),
  /** Weasler: everyone's special charge goes down the drain, a whirlpool flat on the sand under it. */
  vortex: ({ at }) => <svg className="fx-vortex" viewBox="0 0 160 160" style={{ left: at.x - 145, top: at.y - 103 }}><g stroke={INK} strokeWidth="3" strokeLinejoin="round">{range(6).map((i) => <path key={i} transform={`rotate(${i * 60} 80 80)`} d="M80 80C88 44 118 26 154 38 122 50 104 66 80 80Z" fill={i % 2 ? '#38bdf8' : '#7c3aed'} />)}</g></svg>,
  /** Chupacabra: a light on whoever stands alone. */
  light: ({ to }) => <svg className="fx-spot" viewBox="0 0 240 560" style={{ left: to.x - 120, top: to.y - 500 }}><path d="M96 0h48l92 520c-20 22-212 22-232 0Z" fill="#fffbe0" opacity="0.72" /><ellipse cx="120" cy="522" rx="116" ry="32" fill="#fffef2" stroke="#ffe27a" strokeWidth="5" /></svg>,
  /** Quillbacabra: every quill stands up. */
  bristle: ({ at }) => <Quills at={at} />,
  /** Milk Truck: a pool of it under everyone who gets some. */
  puddle: ({ at, struck }) => struck.map(({ place }, i) => <svg key={i} className="fx-pool" viewBox="0 0 360 150" style={{ left: place.x, top: place.y + 46, '--size': place === at ? 1 : 0.62, '--late': `${place === at ? 0 : 0.14}s` }}><path d="M180 20C226 6 250 34 292 32 340 32 352 66 332 88 344 118 292 134 254 126 222 146 166 142 140 130 96 142 44 132 40 104 6 96 14 54 56 50 78 22 132 30 180 20Z" fill="#fff" stroke="#7f8fb8" strokeWidth="8" /><path d="M176 48C230 40 288 56 292 78S242 112 184 110 74 104 78 80 124 54 176 48Z" fill="#e8eefc" /></svg>),
  /** Cream Hog: a heap of cream behind everyone who gets some, the largest behind the one it is for. */
  cream: ({ struck, to }) => struck.map(({ place }, i) => {
    const main = place.x === to.x && place.y === to.y;
    const size = (main ? 1 : 0.7) * place.scale;
    return (
      <svg key={i} className="fx-cream" viewBox="0 0 200 180" width={262 * size} height={236 * size} style={{ left: place.x - 131 * size, top: place.y + 56 * place.scale - 232 * size, '--late': `${main ? 0 : 0.14}s` }} strokeLinejoin="round" strokeLinecap="round">
        <g stroke="#a3386f" strokeWidth="6"><path d="M22 176C0 170 2 136 28 132 60 122 140 122 172 132 198 136 200 170 178 176Z" fill="#fff3f8" /><path d="M44 134C24 128 28 98 52 94 76 86 124 86 148 94 172 98 176 128 156 134 130 142 70 142 44 134Z" fill="#ffc2de" /><path d="M66 96C50 90 54 66 74 62 88 58 112 58 126 62 146 66 150 90 134 96 116 102 84 102 66 96Z" fill="#fff3f8" /><path d="M84 64C74 44 92 34 92 12 112 22 128 44 116 64 108 70 92 70 84 64Z" fill="#ffc2de" /></g>
        <path d="M34 154C70 164 130 164 166 154M62 114C84 122 116 122 138 114" fill="none" stroke="#f7a1c8" strokeWidth="6" />
      </svg>
    );
  }),
  /** Hunting Fox: what it throws lands with a splash. */
  ripple: ({ places }) => <Rings at={places[0]} tone="#7dd3fc" flat />,
  rings: ({ at, tone }) => <Rings at={at} tone={tone} />,
  /** Lovey: the bubble comes down between them and bursts. */
  splash: ({ places }) => <Rings at={places[0]} tone="#38bdf8" count={3} flat />,
  /** Solar Mane: a sun on the sand, round the cell it leaps into. */
  sun: ({ places: [{ x, y, scale }] }) => <span className="fx-sun" style={{ left: x, top: y + 30, scale: `${scale} ${scale * 0.62}` }}><svg viewBox="-230 -230 460 460" strokeLinejoin="round"><path d={`M${range(32).map((i) => { const { x: px, y: py } = around(i, 32, i % 2 ? 150 : i % 4 ? 200 : 226); return `${px.toFixed(0)} ${py.toFixed(0)}`; }).join('L')}Z`} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="8" /><circle r="138" fill={FIRE.inner} /><circle r="92" fill={FIRE.core} /></svg></span>,
  /** Jackalope: the wind gets up round it, and does not lie down again. */
  gale: ({ at }) => <svg className="nw-gale" viewBox="-170 -80 340 160" style={{ left: at.x - 170, top: at.y - 40 }} fill="none" strokeLinecap="round">{range(4).map((i) => <g key={i} style={{ '--n': i }}><path d={`M${-150 + i * 18} ${34 - i * 26}C-60 ${66 - i * 26} 60 ${66 - i * 26} ${150 - i * 18} ${30 - i * 26}`} stroke="#0c4a6e" strokeWidth="13" /><path d={`M${-150 + i * 18} ${34 - i * 26}C-60 ${66 - i * 26} 60 ${66 - i * 26} ${150 - i * 18} ${30 - i * 26}`} stroke={i % 2 ? '#e2fbff' : '#7dd3fc'} strokeWidth="6.500" /></g>)}</svg>,
  /** Clay Pigeon: something heavy lands. */
  thud: ({ places: [place] }) => <>{[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: place.x, top: place.y + 44, borderColor: '#d9b77a', '--late': `${i * 0.1}s` }} />)}</>,
  /** Cockatrice: light from behind it, and a ring of dust under everyone it looks at. */
  stare: ({ at, places }) => <><Rays at={at} tones={['rgb(250 204 21 / 0.75)', 'rgb(190 242 100 / 0.55)']} />{places.map((place, i) => <Rings key={i} at={place} tone="#d6d3d1" count={1} flat />)}</>,
  /** Stellar Peacock: a rainbow, before it is laid down. */
  road: ({ at }) => <Arch place={at} size={0.9} />,
  /** Ice Mane: crystals break out of the ground round whoever it bites. */
  icicles: ({ to }) => <svg className="fx-cream" viewBox="-150 -170 300 200" width="300" height="200" style={{ left: to.x - 150, top: to.y - 112, '--late': '0.06s' }} stroke={ICE.edge} strokeWidth="4" strokeLinejoin="round"><ellipse cx="0" cy="8" rx="128" ry="20" fill={ICE.body} opacity="0.85" />{[[-104, 2.6, -24], [-66, 4.4, -12], [66, 4.6, 12], [106, 2.8, 24], [-34, 5.2, -4], [34, 5.4, 5]].map(([x, tall, lean], i) => <path key={x} transform={`translate(${x} ${tall * -12 + 14}) rotate(${lean}) scale(${tall * 0.62} ${tall})`} d={CRYSTAL} fill={[ICE.body, ICE.light, ICE.dark][i % 3]} strokeWidth={4 / tall} />)}</svg>,
  /** Darkwing Duck: night falls behind it, and under everyone it comes for. */
  wings: ({ at, struck }) => <><Rays at={at} tones={['rgb(59 26 99 / 0.85)', 'rgb(124 58 237 / 0.6)']} />{struck.filter(({ place }) => place !== at).map(({ place }, i) => <Rings key={i} at={place} tone="#7c3aed" count={1} flat />)}</>,
  /** Honey Badger: the same curtain, of honeycomb. */
  comb: ({ places }) => places.map(({ x, y, scale }, i) => (
    <svg key={i} className="fx-steel" viewBox="0 0 200 190" width={210 * scale} height={200 * scale} style={{ left: x - 105 * scale, top: y + 52 * scale - 200 * scale, '--late': `${0.04 + i * 0.06}s` }} stroke={HONEY.edge} strokeWidth="5" strokeLinejoin="round">
      {range(5).map((row) => range(row % 2 ? 5 : 4).map((n) => <path key={`${row}${n}`} transform={`translate(${(row % 2 ? 20 : 40) + n * 40} ${20 + row * 35})`} d={HEX} fill={[HONEY.body, HONEY.light, HONEY.dark][(n * 2 + row) % 3]} />))}
      {[34, 92, 150].map((left, n) => <path key={left} d={`M${left} 176v${10 + n * 5}a7 7 0 0 0 14 0v-${10 + n * 5}Z`} fill={HONEY.body} />)}
    </svg>
  )),
  /** Ironback Badger: a curtain of steel scales comes down behind everyone in the column. */
  curtain: ({ places }) => places.map(({ x, y, scale }, i) => (
    <svg key={i} className="fx-steel" viewBox="0 0 200 190" width={210 * scale} height={200 * scale} style={{ left: x - 105 * scale, top: y + 52 * scale - 200 * scale, '--late': `${0.04 + i * 0.06}s` }} stroke="#334155" strokeWidth="5" strokeLinejoin="round">
      {range(4).map((row) => range(row % 2 ? 5 : 4).map((n) => <path key={`${row}${n}`} transform={`translate(${(row % 2 ? 20 : 40) + n * 40} ${22 + row * 42})`} d="M-21-20H21V10L0 30-21 10Z" fill={(n + row) % 2 ? '#94a3b8' : '#cbd5e1'} />))}
    </svg>
  )),
};

/* ── PASSIVES, BY NAME ───────────────────────────────────────────── */

const MOMENTS = {
  /** Clay Pigeon has somebody's attention. */
  'Target Practice': ({ places: [place] }) => <Rings at={place} tone="#ff8a5c" count={2} flat />,
  Crumbles: ({ places: [place] }) => <Rings at={place} tone="#d6d3d1" count={2} flat />,
  /** Everyone, while Squash is in the fight: up once more, on nothing but spite. */
  'Fight Never Ends': ({ at }) => <><Pillar place={at} tall={1.35} tone={SPITE} slow /><Rings at={at} tone="#ff4d6d" count={3} flat /></>,
  /** Squash: the first of its friends is down. */
  'Super Simian': ({ at }) => <><Rays at={at} tones={['rgb(255 226 89 / 0.85)', 'rgb(255 251 224 / 0.7)']} /><Pillar place={at} tall={1.75} tone={KI} slow />{range(4).map((i) => <i key={i} className="sq-shock fm-shock--gold" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.24}s` }} />)}</>,
  /** Shiva: up again, with nothing but sand and stubbornness. And the second time, in a blaze. */
  'Not Done Yet': ({ at }) => <><Pillar place={at} tall={1.3} tone={KI} slow /><Rings at={at} tone="#f2b441" count={3} flat /></>,
  Transformed: ({ at }) => <><Rays at={at} tones={['rgb(225 29 46 / 0.8)', 'rgb(255 138 92 / 0.65)']} /><Pillar place={at} tall={1.85} tone={WRATH} slow />{range(4).map((i) => <i key={i} className="sq-shock hr-shock" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.24}s` }} />)}</>,
  /** Garou: a small one goes along the row or the column, from end to end. */
  'Master of the Winds': ({ arena, beat }) => { const path = sweepOf(beat.cells).map((cell) => arena.centre(beat.cellSide, cell)); return <><Trail places={path} /><Twister {...wayOf(path)} /></>; },
  /** Garou: a gust behind every blow. It takes them along, or throws them against whoever is next to them. */
  'Blown away': ({ places: [place], moved }) => <>{moved && <><Tracks from={moved} to={place} kind="scuff" /><Rings at={moved} tone={WIND.body} count={2} flat /></>}<Rings at={place} tone={WIND.light} count={1} flat /></>,
  /** Renekton: up they come, and there they go. */
  Minefield: ({ places, at }) => <>{places.map((place, i) => <Splash key={i} at={place} late={0.12 + i * 0.12} />)}{[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: at.x, top: at.y + 44, borderColor: SEA.light, '--late': `${i * 0.1}s` }} />)}</>,
  'More mines': ({ places }) => places.map((place, i) => <Splash key={i} at={place} late={0.08} />),
  'Carried by the tide': ({ places }) => places.map((place, i) => <Wake key={i} at={place} late={0.2} />),
  'Sea Mine': ({ arena, beat, places }) => <>{places.map((place, i) => <Blast key={i} at={place} />)}{beat.hits.map(({ uid }) => beat.units.find((u) => u.uid === uid)).filter((u) => u.side === beat.cellSide && !beat.cells.includes(u.cell)).map((u, i) => <Splash key={u.uid} at={arena.unit(u)} late={0.2 + i * 0.04} />)}</>,
  'Knocked back': ({ places: [place], moved }) => <>{moved && <><Tracks from={moved} to={place} kind="skid" /><Rings at={moved} tone={SEA.light} count={2} flat /></>}</>,
  /** Marinska: the pool reaches up under everyone, and later she comes down in a red light with her wings wide. */
  'Pool of Blood': ({ struck }) => struck.map(({ place }, i) => <Crown key={i} at={place} late={0.42 + i * 0.05} />),
  Descends: ({ at }) => <><Descent at={at} sky={skyOver(at)} /><Rings at={at} tone={BLOOD.bright} count={3} flat late={1.35} /></>,
  'Takes to the air': ({ places: [place], moved }) => <>{moved && <Rings at={moved} tone={BLOOD.bright} count={3} flat />}<Rings at={place} tone={BLOOD.light} count={2} flat late={0.62} /></>,
  /** Remielle: off the ground, down again, and through the lot of them. */
  'Ram Force': ({ at }) => <><Rays at={at} tones={['rgb(217 208 255 / 0.7)', 'rgb(244 237 226 / 0.6)']} late={0.7} /><Lift at={at} /></>,
  'Comes down': ({ at }) => <Rings at={at} tone={GHOST.light} count={3} flat />,
  'Thrown aside': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#e9cf9c" count={2} flat />),
  Collision: ({ places }) => places.map((place, i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: place.x, top: place.y + 44, borderColor: '#fff27a', '--late': `${i * 0.05}s` }} />),
  'Back to her place': ({ places: [place] }) => <Rings at={place} tone={GHOST.light} count={1} flat />,
  Sorrow: ({ places: [place] }) => <Rings at={place} tone={GHOST.body} count={3} flat />,
  'Sorrow lets go': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#e9cf9c" count={2} flat />),
  'Blown into': ({ places }) => places.map((place, i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: place.x, top: place.y + 44, borderColor: WIND.dark, '--late': `${i * 0.06}s` }} />),
  /** The large one lets go of them. */
  'Spat out': ({ arena, beat, places }) => <><Twister at={arena.centre(beat.cellSide, 5)} size={GREAT} className="is-leaving" />{places.map((place, i) => <Rings key={i} at={place} tone={WIND.body} count={1} flat />)}</>,
  /** Man Boar Pig: up to the front, and later whoever it threw hops once on the sand on the way back. */
  'Comes forward': ({ at, moved }) => moved && <Tracks from={moved} to={at} kind="hooves" />,
  'Bounces back': ({ places: [place], struck }) => <Rings at={{ x: place.x + (struck[0].place.x - place.x) * 0.52, y: place.y + (struck[0].place.y - place.y) * 0.52 }} tone="#e9cf9c" count={2} flat />,
  'Sent flying': ({ places: [place], moved }) => <>{moved && <Tracks from={moved} to={place} kind="skid" />}<Rings at={place} tone="#f3e3c3" count={2} flat /></>,
  'Knocked into': ({ places: [place] }) => [0, 1].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: place.x, top: place.y + 44, borderColor: '#fff27a', '--late': `${i * 0.1}s` }} />),
  /** Fluffy: whoever burned out feeds the fire. */
  'Flames of Hades': ({ at }) => <FireRing at={at} wide={96} late={0.3} />,
  /** Out of the ground again, and not alone. */
  'Back from Perdition': ({ places: [place], struck }) => <><Gate place={place} />{struck.map(({ place: spot }, i) => <Pillar key={i} place={spot} tall={spot.x === place.x && spot.y === place.y ? 1.5 : 0.8} late={spot.x === place.x && spot.y === place.y ? 0.04 : 0.22} />)}</>,
  /** Sprinkles: an egg first, and then everything at once. */
  'Leaves an egg': ({ at }) => PARTY.slice(0, 3).map((hex, i) => <Rings key={hex} at={{ x: at.x, y: at.y - i * 3 }} tone={hex} count={1} flat />),
  'Rainbow Reincarnation': ({ at }) => <><Rays at={at} tones={PARTY.map((hex) => `${hex}88`)} /><Arch place={at} size={1.25} /></>,
  /** Foxy: they never see it coming. */
  /** Cavacabra: it calls, and gets the wrong answer. */
  'Friendly Fire': ({ at }) => <Rings at={at} tone="#e9c8f5" />,
  Outfoxed: ({ places: [place] }) => <Rings at={place} tone="#ff4fa0" count={2} />,
  /** Squash, when it was Fruit Punch: a shock wave over the sand. */
  'Punch Drunk': ({ at }) => [0, 1].map((i) => <i key={i} className="sq-shock" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.14}s` }} />),
  /** Emboar: fire out of one cell, whether anyone stood there or not. */
  'Flame Geyser': ({ places: [place] }) => <Pillar place={place} tall={1.6} late={0.04} />,
  /** Cerberus: across the sand in a streak of fire. */
  Rivalry: ({ at, moved }) => <>{moved && <Tracks from={moved} to={at} kind="skid" />}{range(5).map((i) => <svg key={i} className="fx-ember fx-ember--big" viewBox="-13 -20 26 38" style={{ left: at.x + (i - 2) * 38, top: at.y + 40 - Math.abs(i - 2) * 4, '--late': `${i * 0.05}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="1.500" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>)}</>,
  /** Balto: ready before anyone else is. */
  'Bulky Beast': ({ at }) => <Rings at={at} tone="#fcd34d" count={2} />,
  Laughter: ({ at }) => <Rings at={at} tone="#f5c26b" count={2} />,
  /** The fish that nobody can ignore. */
  'Red Herring': ({ at }) => <Rings at={at} tone="#ff6fae" flat />,
  /** Mad Puss: off it goes, for the eighth time or the first. */
  'Nine Lives': ({ places: [place], moved }) => <>{moved && <Tracks from={moved} to={place} kind="paws" />}<Rings at={moved ?? place} tone="#ffd9a3" count={2} flat /></>,
  /** Somewhere else, and not in a straight line. */
  Disoriented: ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="scuff" bend={46} />,
  /** Fish Sticks: through the sand as if it were water. */
  'Lines up': ({ places: [place], moved }) => <>{moved && <Rings at={moved} tone="#7dd3fc" count={2} flat />}<Rings at={place} tone="#7dd3fc" count={2} flat /></>,
  /** Ironback Badger: over to where its ally fell. */
  'Follows its nose': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="paws" />,
  'Hold the Line': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="paws" />,
  /** Royal Grouse calls, and there they are. */
  'Goose Goon': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#ffd23f" count={2} flat />),
  'Sonic Swan Song': ({ at }) => <Rings at={at} tone="#38bdf8" count={4} />,
  'Swapped places': ({ places: [a, b] }) => <><Tracks from={a} to={b} kind="scuff" bend={34} /><Tracks from={b} to={a} kind="scuff" bend={34} /></>,
  /* The swamp of the Redux */
  'Takes cover': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="scuff" bend={46} />,
  'Corpse Plant': ({ places: [place], moved }) => <>{moved && <Tracks from={moved} to={place} kind="scuff" />}<Rings at={place} tone="#65a30d" count={3} flat /></>,
  /** Bog Bug: a pool where its sucker goes in, and drops that go up it. */
  'Sips the swamp': ({ at, dir }) => <SipPool at={at} dir={dir} />,
  'Poison Stench': ({ places, struck }) => <>{places.map((place, i) => <Rings key={i} at={place} tone={VENOM.dark} count={2} flat />)}{struck.map(({ place }, i) => <Geyser key={i} place={place} late={0.1 + i * 0.06} />)}</>,
  'Paralyzed Prey': ({ places: [place] }) => <Rings at={place} tone="#b04ff7" count={3} />,
  'Toxic Burst': ({ places: [place] }) => <Rings at={place} tone="#b04ff7" count={3} />,
  'Toxic Swamp': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#b04ff7" count={3} flat />),
  'Toxic puddle': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#b04ff7" count={3} flat />),
  'Snot everywhere': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone={VENOM.body} count={2} flat />),
  'Out of the swamp': ({ places: [place] }) => <><Geyser place={place} late={0.02} /><Rings at={place} tone={VENOM.body} count={3} flat /></>,
  'Gone for good': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone={VENOM.dark} count={4} flat />),
  /** Bog Bat, Bog Bully, the Entropy Elemental and all the others of 30 December 2026. */
  'Breathes it all in': ({ at, places }) => <Inhale at={at} places={places} />,
  'Snot Glob': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone={VENOM.body} count={2} flat late={0.42} />),
  'Toxic Boils': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#b04ff7" count={2} flat />),
  'Toxic Clusters': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#b04ff7" count={3} flat />),
  'Entropy Unleashed': ({ places }) => <><Called places={places} />{places.map((place, i) => <Rings key={i} at={place} tone="#7be021" count={3} flat />)}</>,
  'Entropy Infusion': ({ places: [place] }) => <><Called places={[place]} /><Rings at={place} tone="#7be021" count={2} /></>,
  Juggernaut: ({ at }) => <><Pillar place={at} tall={1.35} tone={SPITE} slow /><Rings at={at} tone="#ff4d6d" count={3} flat /></>,
  Deadly: ({ places: [place] }) => <><Rings at={place} tone="#a855f7" count={4} /><Pillar place={place} tall={1.1} tone={SPITE} /></>,
  'Springs out': ({ at }) => <><Rings at={at} tone="#ffd23f" count={3} flat /><i className="sq-shock sq-shock--pound" style={{ left: at.x, top: at.y + 44, borderColor: '#fff27a' }} /></>,
  'Found out': ({ at }) => <Rings at={at} tone="#ffd23f" count={2} flat />,
  'Dragged away': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="skid" />,
  'Carried to the backline': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="paws" />,
};

/** `moved` is the cell someone was just moved out of. */
function Behind({ arena, beat, moved }) {
  const { type, name, bolts } = beat;
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  const actor = byUid.get(beat.actor);
  if (!actor || !(type === 'impact' || type === 'effect' || type === 'storm')) return null;
  const at = arena.unit(actor);
  const centre = (cell) => arena.centre(beat.cellSide, cell);
  const look = type === 'impact' ? LOOKS[beat.move.vfx] : null;
  const Piece = look ? GROUNDS[look.behind] : type === 'effect' ? MOMENTS[name] : null;
  const sprung = type === 'impact' ? beat.hits.filter((h) => h.statuses.includes('sprung')) : [];
  /** Peanut calls its storm with a bolt that goes up. */
  const calls = type === 'impact' && beat.move.attack === 'storm' && !beat.move.storm.blood;
  /** Lightning that helps strikes its own squad, and whoever called it hardest. */
  const helping = type === 'effect' && beat.cellSide === sideOf(beat.actor);
  if (!Piece && !sprung.length && !bolts && !calls) return null;
  const struck = beat.hits.map(({ uid }) => ({ place: uid === beat.actor ? at : arena.unit(byUid.get(uid)) }));
  const target = byUid.get(beat.target);
  return (
    <div className="sq-layer sq-behind">
      {bolts && <Lightning arena={arena} side={beat.cellSide} cells={bolts} warm={helping} main={type === 'storm'} blessed={actor.alive && helping ? [actor.cell] : []} />}
      {calls && <Uprush arena={arena} unit={actor} />}
      {Piece && <Piece arena={arena} beat={beat} actor={actor} at={at} dir={actor.side === 0 ? 1 : -1} to={target ? arena.unit(target) : at} places={(beat.cells ?? []).map(centre)} struck={struck} tone={look?.tone ?? (actor.status.simian ? KI.outer : beat.move?.tint)} away={target?.away} moved={moved && centre(moved)} />}
      {sprung.map((h) => <Quills key={h.uid} at={arena.unit(byUid.get(h.uid))} burst />)}
    </div>
  );
}

export default memo(Behind);
