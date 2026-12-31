/* eslint-disable react-refresh/only-export-components -- it has tables of pieces for Behind.jsx, Moments.jsx and Swamp.jsx */
/**
 * What the creatures of the friend's third guide have of their own in a fight (src/Redux/data/creatures.js): the Hydra and the Vile Wurm, who are two
 * squares large, the Blightmaw, who runs through everybody and off the screen, whoever it has wrapped up, grubs that fall out of the sky, a Broodling, and
 * the very large words. Styles are in mire.css. The rules are those of strikes.css: only places, turns, sizes and fades move, and whoever is hit stays in sight.
 */

import { assetUrl } from '../../utils/assets.js';
import { unitDef } from '../rules/simulate.js';
import { lineOf } from './layout.js';
import { eyesOf } from './poses.js';
import { Petals, Rings, Shout, Stream, Tracks } from './Pieces.jsx';
import { CHUNK, DROPLET, INK, LEAF, MIST, SPARKLE, TOXIN, TUFT, VENOM, around, range, star } from './shapes.js';

const small = (id) => assetUrl(unitDef(id).art.replace('/images/', '/images/small/'));
const LARVA = { edge: '#4a3305', body: '#f3dc8a', dark: '#c9a13a', light: '#fff8d8' };
const SLIME = { edge: '#2a3a12', body: '#b8d65a', light: '#eef9b8' };
const GOLD = ['#ffd23f', '#fff3c4', '#f0a81c'];

/* ── VERY LARGE WORDS ────────────────────────────────────────────── */

/** CRIT!, DODGE! and SQUISH!, "in big letters" (the friend), on a burst of their own. Over whoever it is about, and never off the screen. */
export const Loud = ({ at, word, tone, back, late = 0 }) => (
  <span className="mi-loud" style={{ left: at.x, top: Math.max(at.y - 104, 128), '--tone': tone, '--late': `${late}s` }} aria-hidden="true">
    <svg viewBox="0 0 180 180" preserveAspectRatio="none"><path d={star(13, 88, 62, 0.15)} fill={back} stroke={INK} strokeWidth="5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>
    <b>{[...word].map((letter, i) => <i key={i} style={{ '--n': i }}>{letter}</i>)}</b>
  </span>
);

/* ── ON A UNIT ───────────────────────────────────────────────────── */

/** The end of a Blightmaw's tail, three times round whoever it has. The front of each turn lies over them, and the back behind them. */
const TURNS = [[20, 62, -7], [50, 55, 6], [80, 46, -5]];
export const Coils = ({ height, front = false }) => (
  <svg className={`mi-coils ${front ? 'is-front' : ''}`} viewBox="-90 -112 180 120" aria-hidden="true" style={{ '--high': Math.min(1.3, height / 128) }} fill="none" strokeLinecap="round">
    {TURNS.map(([up, wide, lean], n) => {
      const line = front ? `M${-wide} ${-up + lean}C${-wide * 0.7} ${-up + 20} ${wide * 0.7} ${-up + 20} ${wide} ${-up - lean}` : `M${-wide} ${-up + lean}C${-wide * 0.7} ${-up - 16} ${wide * 0.7} ${-up - 16} ${wide} ${-up - lean}`;
      return (
        <g key={n} style={{ '--n': n }}>
          <path d={line} stroke="#141c07" strokeWidth="21" /><path d={line} stroke={front ? '#4d6b22' : '#30430f'} strokeWidth="15" />
          {front && <><path d={line} stroke="#93bb45" strokeWidth="4" strokeDasharray="2 13" /><path d={line} stroke="#141c07" strokeWidth="15" strokeDasharray="1.500 14" opacity="0.65" /></>}
        </g>
      );
    })}
  </svg>
);

/* ── WHAT CROSSES THE FIELD ──────────────────────────────────────── */

const vars = (from, to, lift = 0) => ({ left: from.x, top: from.y - lift, '--tx': `${(to.x - from.x).toFixed(0)}px`, '--ty': `${(to.y - from.y + lift).toFixed(0)}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x).toFixed(3)}rad` });
/** Where it spits from: its own mouth, or the middle of it. */
const mouthOf = (arena, unit) => { const spots = eyesOf(arena, unit); return spots[0]; };
const GLOB = 'M20 1C28 8 40 12 38 24 36 38 22 40 13 36 2 32 1 20 7 12 11 7 16 8 20 1Z';
/** A large one has light on it, and no bubbles: two of those look like a face. */
const Blob = ({ tone }) => <svg viewBox="0 0 40 40"><path d={GLOB} fill={tone.body} stroke={tone.edge} strokeWidth="2.800" strokeLinejoin="round" /><path d="M36 21C37 35 24 38 14 34 9 32 6 29 5 25 12 33 28 33 36 21Z" fill={tone.dark} /><path d="M9 17C11 12 15 11 18 6" fill="none" stroke={tone.light} strokeWidth="3.600" strokeLinecap="round" /><circle cx="8.500" cy="22.500" r="1.700" fill={tone.light} /></svg>;

/** The Wurm: "globs of poison lob out in a big slow arc from its mouth" (the friend). One large one, and two that drip off behind it. */
export const GreatLob = ({ arena, beat, byUid, to }) => {
  const from = mouthOf(arena, byUid.get(beat.actor));
  return [[1, 0], [0.46, 0.07], [0.32, 0.13]].map(([size, late], i) => <span key={i} className="mi-lob" style={{ ...vars(from, { x: to.x + (i ? (i - 1.5) * 30 : 0), y: to.y }), '--late': `${late}s`, '--size': size }}><i><Blob tone={VENOM} /></i></span>);
};

/** The Hydra breathes: a cloud that rolls out of its throats and over four squares, dark first and then light. */
export const Breath = ({ arena, beat, byUid }) => {
  const from = mouthOf(arena, byUid.get(beat.actor));
  const cells = beat.cells.map((cell) => arena.centre(beat.cellSide, cell));
  const eye = { x: cells.reduce((n, { x }) => n + x, 0) / cells.length, y: cells.reduce((n, { y }) => n + y, 0) / cells.length };
  return (
    <>
      <i className="mi-throat" style={{ left: from.x, top: from.y }} />
      {range(30).map((i) => {
        const [turn, far] = [i * 2.4, 34 + ((i * 29) % 100)];
        const to = { x: eye.x + Math.cos(turn) * far * 1.5, y: eye.y + 10 + Math.sin(turn) * far * 0.9 };
        return <i key={i} className="mi-fume" style={{ ...vars(from, to), '--late': `${(i * 0.013).toFixed(3)}s`, '--size': 0.8 + ((i * 7) % 5) * 0.16, '--tone': ['#6b1550', '#c02f86', '#f06ab4'][i % 3] }} />;
      })}
    </>
  );
};

/** The Wurm: one long jet of poison, down a whole row and out behind it. */
export const Jet = ({ arena, beat, byUid }) => {
  const from = mouthOf(arena, byUid.get(beat.actor));
  const line = lineOf(arena, beat.cellSide, beat.cells, from);
  const far = line.at(-1);
  const [dx, dy] = [far.x - from.x, far.y + 4 - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const end = { x: far.x + (dx / long) * 130, y: far.y + 4 + (dy / long) * 130 };
  const bend = [(-dy / long) * 34, (dx / long) * 34];
  const way = `M${from.x.toFixed(0)} ${from.y.toFixed(0)}C${(from.x + dx * 0.3 - bend[0]).toFixed(0)} ${(from.y + dy * 0.3 - Math.abs(bend[1])).toFixed(0)} ${(from.x + dx * 0.6).toFixed(0)} ${(from.y + dy * 0.6).toFixed(0)} ${end.x.toFixed(0)} ${end.y.toFixed(0)}`;
  return (
    <>
      <svg className="mi-jet" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinecap="round">{[[VENOM.edge, 50], [VENOM.dark, 38], [VENOM.body, 28], [VENOM.light, 9]].map(([tone, wide]) => <path key={wide} d={way} pathLength="1" stroke={tone} strokeWidth={wide} />)}</svg>
      {range(13).map((i) => { const t = (i + 1) / 14; const [x, y] = [from.x + (end.x - from.x) * t, from.y + (end.y - from.y) * t]; return <i key={i} className="mi-knot" style={{ left: x - bend[0] * 0.5 * Math.sin(t * 3.1), top: y - Math.abs(bend[1]) * 0.55 * Math.sin(t * 3.1), '--late': `${(t * 0.21).toFixed(3)}s`, '--off': `${((i * 11) % 5) * 9 - 14}px`, '--size': `${13 + ((i * 7) % 4) * 6}px`, '--drop': `${40 + ((i * 5) % 4) * 16}px` }} />; })}
      {line.map((place, i) => <Petals key={i} at={place} tones={[VENOM.body, VENOM.light, VENOM.dark]} count={8} wide={92} high={64} shape={DROPLET} edge={VENOM.edge} spin={false} late={0.2 + i * 0.07} />)}
    </>
  );
};

/** Spores that swarm to whoever they are for, each by a way of its own. */
export const Swarm = ({ from, to }) => range(11).map((i) => <i key={i} className="mi-spore" style={{ ...vars({ x: from.x, y: from.y - 46 }, { x: to.x + ((i * 31) % 60) - 30, y: to.y + ((i * 17) % 50) - 25 }), '--bow': `${((i % 2 ? 1 : -1) * (24 + ((i * 13) % 60))).toFixed(0)}px`, '--late': `${(i * 0.014).toFixed(3)}s`, '--size': 0.7 + ((i * 7) % 4) * 0.22 }} />);

/** It rains acid on four squares: long drops, one after the other, and each splashes. */
export const AcidRain = ({ arena, beat }) => beat.cells.flatMap((cell, n) => {
  const { x, y, scale } = arena.centre(beat.cellSide, cell);
  return range(7).map((i) => <span key={`${cell}${i}`} className="mi-acid" style={{ left: x + (((i * 47) % 130) - 65) * scale, top: y + 34 + (((i * 29) % 40) - 20) * scale, '--late': `${(((n * 3 + i * 5) % 17) * 0.034).toFixed(3)}s`, '--k': scale }}><i /><b /></span>);
});

/** A grub on its way down, with its shadow under it, growing. */
export const GrubFall = ({ arena, beat }) => {
  const { x, y, scale } = arena.centre(beat.cellSide, beat.cells[0]);
  return (
    <>
      <i className="mi-shade" style={{ left: x, top: y + 44, '--k': scale }} />
      <span className="mi-grub" style={{ left: x, top: y + 26, '--k': scale, '--from': `${-(y + 160)}px`, '--spin': `${beat.swing % 2 ? 400 : -400}deg` }}><img src={small('grub')} alt="" draggable="false" /></span>
      <svg className="mi-blast" viewBox="-110 -110 220 220" style={{ left: x, top: y + 10, '--k': scale }}>
        {range(11).map((i) => { const { x: a, y: b } = around(i, 11, 72 + ((i * 7) % 3) * 13, 0.2); return <path key={i} d={`M0 0L${(a * 0.92 - b * 0.12).toFixed(1)} ${(b * 0.92 + a * 0.12).toFixed(1)}A10 10 0 1 0 ${(a * 0.92 + b * 0.12).toFixed(1)} ${(b * 0.92 - a * 0.12).toFixed(1)}Z`} fill={VENOM.body} stroke={VENOM.edge} strokeWidth="5" strokeLinejoin="round" />; })}
        <circle r="42" fill={VENOM.body} /><circle r="24" fill={VENOM.light} />
      </svg>
      {beat.cells.slice(1).map((cell) => { const to = arena.centre(beat.cellSide, cell); return range(3).map((i) => <i key={`${cell}${i}`} className="mi-spat" style={{ ...vars({ x, y: y + 6 }, { x: to.x + (i - 1) * 24, y: to.y + 12 + (i % 2) * 12 }), '--late': `${i * 0.03}s` }} />); })}
    </>
  );
};

/** Two threads round each other, with rungs between them: a strain that is passed on. */
export const Strand = ({ from, to }) => range(12).map((i) => <span key={i} className="mi-strand" style={{ ...vars({ x: from.x, y: from.y - 20 }, { x: to.x, y: to.y - 30 }), '--late': `${(i * 0.034).toFixed(3)}s`, '--at': `${((i / 12) * -0.5).toFixed(3)}s` }}><i style={{ '--tone': '#e879f9' }} /><i className="is-other" style={{ '--tone': '#67e8f9' }} /></span>);

/** Legs, a great many of them, and what they throw up: along the whole line it runs down. */
export const Stampede = ({ arena, beat, from }) => lineOf(arena, beat.cellSide, beat.cells, from).flatMap(({ x, y, scale }, n) => range(6).map((i) => <i key={`${n}${i}`} className="mi-dust" style={{ left: x + (i - 2.5) * 27 * scale, top: y + 42 * scale + ((i * 7) % 5) * 3, '--k': scale, '--out': `${((i - 2.5) * 11).toFixed(0)}px`, '--late': `${(n * RUN_STEP + i * 0.014).toFixed(3)}s` }} />));
/** It is past one square this much sooner than past the next one, in seconds at 1x. */
export const RUN_STEP = 0.075;

/** A spray that nobody aims any more: out of whoever has just fallen. */
const LastSpray = ({ from, to }) => [...range(12).map((i) => <i key={`f${i}`} className="mi-fume" style={{ ...vars(from, { x: to.x + ((i * 41) % 90) - 45, y: to.y + ((i * 29) % 60) - 24 }, 10), '--late': `${(i * 0.02).toFixed(3)}s`, '--size': 0.5 + ((i * 7) % 4) * 0.14, '--tone': [TOXIN.dark, TOXIN.body, '#d9a6ff'][i % 3] }} />), ...range(20).map((i) => <span key={i} className="mi-last" style={{ ...vars(from, { x: to.x + ((i * 37) % 76) - 38, y: to.y + ((i * 23) % 50) - 20 }, 10), '--late': `${(((i * 7) % 11) * 0.018).toFixed(3)}s`, '--size': 0.42 + ((i * 5) % 4) * 0.2, '--bow': `${((i * 53) % 90) - 60}px` }}><i><Blob tone={TOXIN} /></i></span>)];

/* ── ON THE GROUND, BEHIND EVERYBODY ─────────────────────────────── */

/** Something heavy lands, or roars: rings that run out over the sand, and stones that jump. */
const Quake = ({ at, tone = '#e9cf9c' }) => <>{range(3).map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: at.x, top: at.y + 44, borderColor: tone, '--late': `${i * 0.14}s` }} />)}<Petals at={{ ...at, y: at.y + 24 }} tones={['#a98a56', '#7a5228', '#d8bd84']} count={9} wide={150} high={26} shape={CHUNK} /></>;
/** The trail of a slug. */
const Slime = ({ from, to }) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  return <svg className="mi-slime" viewBox="-130 -46 260 92" preserveAspectRatio="none" style={{ left: from.x + dx / 2, top: from.y + 44 + dy / 2, width: Math.abs(dx) + 230, height: Math.abs(dy) + 78 }}><path d="M-122 4C-118-30-60-40-6-38 60-42 120-26 122 2 118 34 54 42-4 40-62 42-120 32-122 4Z" fill={SLIME.body} stroke={SLIME.edge} strokeWidth="5" /><path d="M-86-8C-60-24-20-26 10-24M30 20C54 20 76 14 88 4" fill="none" stroke={SLIME.light} strokeWidth="8" strokeLinecap="round" /></svg>;
};
/** Vines that shoot up where a Corpse Flower is about to stand, and the bud it comes out of. */
const Sprouting = ({ place: { x, y, scale }, late }) => (
  <svg className="mi-sprout" viewBox="-80 -130 160 140" style={{ left: x, top: y + 50 * scale, '--k': scale, '--late': `${late}s` }} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cy="2" rx="62" ry="11" fill="#3f2a12" stroke={INK} strokeWidth="4" />
    {[[-1, 34], [1, 40], [-0.5, 58], [0.6, 66]].map(([way, tall], i) => <path key={i} d={`M${way * 22} 2C${way * 60} ${-tall * 0.5} ${way * 20} ${-tall * 0.9} ${way * 52} ${-tall - 18}`} fill="none" stroke={i % 2 ? '#4d7c0f' : '#365314'} strokeWidth="8" />)}
    <path d="M0-4C-34-20-34-66 0-92 34-66 34-20 0-4Z" fill="#7e2a6b" stroke={INK} strokeWidth="5" /><path d="M0-4C-14-26-14-62 0-88 14-62 14-26 0-4Z" fill="#c25aa0" />
  </svg>
);

export const MIRE_GROUNDS = {
  roar: ({ at }) => <Quake at={at} />,
  pulse: ({ to, beat }) => <Rings at={to} tone={beat.move.mends ? '#86efac' : '#c026d3'} count={3} late={0.24} />,
  garden: ({ places, at }) => <><Rings at={at} tone="#c084fc" count={3} flat />{places.map((place, i) => <Sprouting key={i} place={place} late={0.1 + i * 0.05} />)}</>,
  stalked: ({ to, at, beat }) => (beat.swing === 0 ? <Tracks from={at} to={{ x: at.x + (to.x - at.x) * 0.62, y: at.y + (to.y - at.y) * 0.62 }} kind="hooves" /> : <i className="sq-shock sq-shock--pound" style={{ left: to.x, top: to.y + 44, borderColor: '#b0379b' }} />),
};

/** Whether it was one of Sorrow's Children who pulled somebody over, and no Blightmaw. */
const inMist = (beat) => beat.units.some(({ uid, wrapped }) => wrapped === 'mist' && beat.hits.some((hit) => hit.uid === uid));
/** By the name of the beat. */
export const MIRE_BEHIND = {
  'Fast Acting Venom': ({ places: [place] }) => <Rings at={place} tone={TOXIN.body} count={2} />,
  // It grows as somebody falls (the emblem of End Times).
  'End Times': ({ at }) => <Rings at={at} tone="#c4b5fd" count={3} flat />,
  'Deadly Last Whisper': ({ places: [place] }) => <Rings at={place} tone={TOXIN.body} count={3} flat late={0.4} />,
  'Skitters back': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="scuff" />,
  'Wrapped up': ({ places: [place], beat }) => <Rings at={place} tone={inMist(beat) ? MIST.body : '#93bb45'} count={2} flat late={0.4} />,
  Unwrapped: ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#e9cf9c" count={2} flat late={0.4} />),
  Hatchlings: ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone={LARVA.dark} count={2} flat />),
  'Floats over': ({ places: [place] }) => <Rings at={place} tone="#c026d3" count={2} flat />,
  'Toxic pools': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone={TOXIN.body} count={2} flat />),
  Grub: ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#8f6a39" count={2} flat />),
  Squish: ({ places: [place], moved }) => <>{moved && <Slime from={moved} to={place} />}<Quake at={place} tone={VENOM.body} /></>,
  'Slides over': ({ places: [place], moved }) => moved && <Slime from={moved} to={place} />,
  'Banner of the Fallen Hero': ({ places: [place] }) => <><span className="mi-light" style={{ left: place.x, top: place.y + 50, '--k': place.scale }} /><Rings at={place} tone="#ffd23f" count={3} flat late={0.3} /></>,
  'Out of the cage': ({ places: [place] }) => <Rings at={place} tone="#ffd23f" count={3} flat late={0.5} />,
};

/* ── IN FRONT OF THEM ────────────────────────────────────────────── */

/** The torn red banner over the grave of a hero: it is planted, it glows, and it falls to dust. */
const Banner = ({ at }) => <span className="mi-banner" style={{ left: at.x - 66 * at.scale, top: at.y + 46, '--k': at.scale }}><img src={assetUrl('/images/redux/banner.webp')} alt="" draggable="false" /></span>;
/** A larva that eats its way out. */
const Larva = ({ place, late }) => <svg className="mi-larva" viewBox="-40 -40 80 80" style={{ left: place.x, top: place.y + 16, '--late': `${late}s` }} strokeLinejoin="round"><path d="M0-34C20-34 30-12 30 6A30 30 0 0 1-30 6C-30-12-20-34 0-34Z" fill={LARVA.body} stroke={LARVA.edge} strokeWidth="5" /><path d="M-28 0-12-10-4 4 8-8 16 4 29-4" fill="none" stroke={LARVA.edge} strokeWidth="4" /></svg>;

/** Out of its emblem, which stands behind the middle of the last row: one fish that turns over and over in the air, and lands with a smack (the friend). */
const FlyingFish = ({ arena, beat, to }) => {
  const side = 1 - beat.cellSide;
  const [back, next] = [arena.centre(side, 2), arena.centre(side, 5)];
  const from = { x: back.x - (next.x - back.x) * 0.8, y: back.y - (next.y - back.y) * 0.8 - 40 };
  return <><span className="mi-fish" style={{ ...vars(from, { x: to.x, y: to.y - 4 }), '--k': to.scale, '--spin': side ? '-1080deg' : '1080deg' }}><i><img src={assetUrl(`/images/adventure/items/${beat.fish}.webp`)} alt="" draggable="false" /></i></span><Petals at={{ ...to, y: to.y + 14 }} tones={['#7dd3fc', '#38bdf8', '#e0f2fe']} count={11} wide={104} high={84} shape={DROPLET} edge="#0c4a6e" spin={false} late={0.66} /></>;
};

/** By the name of the beat, with everything a moment can use (Moments.jsx). */
export const MIRE_MOMENTS = {
  'Flying Fish': ({ arena, beat, cellAt }) => <FlyingFish arena={arena} beat={beat} to={cellAt(beat.cells[0])} />,
  'Fast Acting Venom': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={[TOXIN.body, TOXIN.light, TOXIN.dark]} count={9} wide={60} high={92} shape={DROPLET} edge={TOXIN.edge} spin={false} />),
  'Deadly Last Whisper': ({ at, cellAt, beat }) => <LastSpray from={at} to={cellAt(beat.cells[0])} />,
  'Skitters back': ({ at }) => <Petals at={at} tones={['#e9cf9c', '#c79a5c']} count={7} wide={96} high={28} shape={TUFT} />,
  'Wrapped up': ({ arena, beat, struck }) => struck.map(({ uid, place }) => <Shout key={uid} at={{ ...place, x: place.x, tallest: arena.height }} word="GOTCHA!" tone={inMist(beat) ? MIST.light : '#c5e86c'} small late={0.42} />),
  Unwrapped: ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#e9cf9c', '#93bb45']} count={8} wide={96} high={46} shape={TUFT} late={0.4} />),
  Hatchlings: ({ cellAt, beat }) => beat.cells.map((cell, i) => <span key={cell}><Larva place={cellAt(cell)} late={i * 0.08} /><Petals at={cellAt(cell)} tones={[LARVA.body, LARVA.light, LARVA.dark]} count={9} wide={80} high={70} shape={CHUNK} edge={LARVA.edge} late={0.4 + i * 0.08} /></span>),
  Grub: ({ cellAt, beat }) => beat.cells.map((cell) => <Petals key={cell} at={{ ...cellAt(cell), y: cellAt(cell).y + 18 }} tones={['#7a5228', '#a98a56', SLIME.body]} count={10} wide={74} high={44} shape={CHUNK} late={0.06} />),
  'Last Shot': ({ at, struck }) => struck.map(({ uid, place }) => <span key={uid} className="mi-shot" style={vars({ x: at.x, y: at.y + 14 }, place)}><Blob tone={VENOM} /></span>),
  Squish: ({ arena, struck }) => struck.filter(({ hit }) => hit.statuses.includes('squished')).map(({ uid, place }, i) => <span key={uid}><Petals at={{ ...place, y: place.y + 20 }} tones={[SLIME.body, SLIME.light, VENOM.body]} count={14} wide={120} high={56} shape={DROPLET} edge={SLIME.edge} spin={false} late={0.44 + i * 0.05} /><Loud at={{ ...place, y: place.y + (arena.tall ? 10 : 0) }} word="SQUISH!" tone="#d9f99d" back="#3f6212" late={0.04 + i * 0.12} /></span>),
  'Banner of the Fallen Hero': ({ at }) => <><Banner at={at} /><Petals at={at} tones={GOLD} count={14} wide={110} high={130} shape={SPARKLE} edge="#7a5200" late={0.35} /><Petals at={at} tones={['#b91c1c', '#7f1d1d', '#ef4444']} count={9} wide={90} high={70} shape={LEAF} edge="#3b0a0a" late={1} /></>,
  'Out of the cage': ({ at, arena, beat, cellAt }) => (
    <>
      <Petals at={at} tones={['#8b5a2b', '#a9713a', '#5b3a1a', '#8d93a8']} count={16} wide={150} high={96} shape="M-14-4H14V4H-14Z" />
      <Shout at={{ ...cellAt(beat.cells[0]), tallest: arena.height }} word="FREE!" tone="#ffd23f" small late={0.5} />
    </>
  ),
};

/** By the look of a special that hits nobody. */
export const MIRE_CASTS = {
  hive: ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="special" count={5} size={38} tone="#facc15" late={0.04} />),
  modify: ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#e879f9', '#67e8f9', '#fff']} count={12} wide={84} high={96} shape={SPARKLE} edge="#4a044e" late={0.42} />),
  garden: ({ cellAt, beat }) => beat.cells.map((cell, i) => <Petals key={cell} at={cellAt(cell)} tones={['#c25aa0', '#7e2a6b', '#84cc16']} count={7} wide={76} high={74} late={0.48 + i * 0.05} />),
};
