/**
 * What only the creatures of the swamp bring along (src/Redux/data/creatures.js): what lives in somebody and circles their head, what surrounds a
 * champion, roots, and what they throw, shoot and breathe. Styles are in swamp.css. It keeps to the rules of strikes.css: only places, turns, sizes and
 * fades move, and whoever is hit stays in sight.
 */

import { assetUrl } from '../../utils/assets.js';
import { unitDef } from '../rules/simulate.js';
import { eyesOf } from './poses.js';
import { CHUNK, CRYSTAL, FIRE, FLAME, FLAME_IN, ICE, INK, SPARKLE, VENOM, around, range } from './shapes.js';

const RAY = { edge: '#12330a', body: '#7be021', core: '#f3ffd6' };

/* ── ON A UNIT ───────────────────────────────────────────────────── */

/** The Viralphage inside of somebody, small, round and round their head (the friend). */
export const Rider = ({ id, height }) => <span className="sw-rider" style={{ bottom: height * 0.8 }}><i><img src={assetUrl(unitDef(id).art.replace('/images/', '/images/small/'))} alt="" draggable="false" /></i></span>;

const PIECES = {
  FIRE: (i) => <><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2.2" /><path d={FLAME_IN} transform="translate(0 3)" fill={i % 2 ? FIRE.inner : FIRE.core} /></>,
  WATER: (i) => <path d={CRYSTAL} transform="scale(0.72)" fill={i % 2 ? ICE.light : ICE.body} stroke={ICE.edge} strokeWidth="3" strokeLinejoin="round" />,
  AIR: () => <path d="M3-18-9 2-1 3-6 18 10-3 2-4 8-17Z" fill="#fff27a" stroke="#6b5200" strokeWidth="2.4" strokeLinejoin="round" />,
  EARTH: (i) => <path d={CHUNK} transform={`rotate(${i * 50}) scale(1.15)`} fill={['#a98253', '#7c5a34', '#c9a878'][i % 3]} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />,
};
/** What surrounds a champion at all times: flames, ice, lightning or floating rocks. */
export const Aura = ({ type, height }) => (
  <span className={`sw-aura is-${type.toLowerCase()}`} style={{ '--high': `${height}px` }} aria-hidden="true">
    <b />
    {range(10).map((i) => { const { x, y } = around(i, 10, 1, 0.4); return <i key={i} style={{ '--x': x.toFixed(2), '--y': y.toFixed(2), '--n': i }}><svg viewBox="-20 -24 40 48">{PIECES[type](i)}</svg></i>; })}
  </span>
);

/** Vines round the feet of whoever has taken root. */
export const Vines = () => (
  <svg className="sw-vines" viewBox="-90 -52 180 74" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[['#274d12', 13], ['#65a30d', 7]].map(([tone, wide]) => <g key={tone} stroke={tone} strokeWidth={wide}><path d="M-80 12C-62-14-40 14-22-8-8-26 8 8 24-8 42-26 58 10 80 8" /><path d="M-56 14C-52-18-66-30-54-44M50 12C46-14 60-24 52-40" /></g>)}
    <g fill="#8fce2f" stroke="#274d12" strokeWidth="2.6">{[[-62, -34, -30], [-36, -2, 20], [4, -8, -16], [40, -14, 24], [60, -30, 30], [70, 2, -10]].map(([x, y, turn]) => <path key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(0.95)`} d="M-10 0C-5-8 5-8 10 0 5 8-5 8-10 0Z" />)}</g>
  </svg>
);

/* ── WHAT CROSSES THE FIELD ──────────────────────────────────────── */

const vars = (from, to, lift = 24) => ({ left: from.x, top: from.y - lift, '--tx': `${(to.x - from.x).toFixed(0)}px`, '--ty': `${(to.y - from.y).toFixed(0)}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x).toFixed(3)}rad` });
const GLOB = 'M20 1C28 8 40 12 38 24 36 38 22 40 13 36 2 32 1 20 7 12 11 7 16 8 20 1Z';
const Drop = ({ tone }) => <g stroke={tone.edge} strokeWidth="4" strokeLinejoin="round"><path d={GLOB} fill={tone.body} /><circle cx="15" cy="17" r="5" fill={tone.light} strokeWidth="2.5" /><circle cx="27" cy="27" r="3.5" fill={tone.light} strokeWidth="2.5" /></g>;
/** Lobbed high, so that it is in the air for longer than most (the friend). */
const HighLob = ({ from, to, tone = VENOM, late = 0 }) => <span className="sw-lob" style={{ ...vars(from, to), '--late': `${late}s` }}><svg viewBox="0 0 40 40"><Drop tone={tone} /></svg></span>;
/** Whoever or whatever stands there, thrown at one enemy. */
const Heap = ({ arena, beat, to }) => {
  const side = 1 - beat.cellSide;
  return (beat.from ?? []).map((cell, i) => <span key={cell} className="sw-lob" style={{ ...vars(arena.centre(side, cell), to), '--late': `${i * 0.05}s` }}><img src={assetUrl('/images/small/redux/units/toxic_cluster.webp')} alt="" draggable="false" /></span>);
};
/** A sneeze: a cone that opens over the whole enemy side. */
const Sneeze = ({ arena, beat, from }) => {
  const cells = beat.cells.map((cell) => arena.centre(beat.cellSide, cell));
  return range(26).map((i) => { const to = cells[i % cells.length]; const [dx, dy] = [((i * 37) % 70) - 35, ((i * 23) % 50) - 25]; return <span key={i} className="sw-spray" style={{ ...vars(from, { x: to.x + dx, y: to.y + dy }, 40), '--late': `${((i * 7) % 11) * 0.02}s`, '--size': 0.55 + ((i * 5) % 4) * 0.2 }}><svg viewBox="0 0 40 40"><Drop tone={VENOM} /></svg></span>; });
};
/** Spores that burst out all round it, and reach whoever it hits. */
const Nova = ({ arena, beat, byUid, from }) => (
  <>
    {range(18).map((i) => { const { x, y } = around(i, 18, 190 + ((i * 7) % 4) * 26); return <i key={i} className="sw-spore" style={{ ...vars(from, { x: from.x + x, y: from.y + y * 0.7 }, 20), '--late': `${(i % 3) * 0.03}s`, '--tone': beat.move.tint }} />; })}
    {beat.hits.filter(({ uid }) => byUid.get(uid).side === beat.cellSide).flatMap(({ uid }) => range(3).map((i) => { const to = arena.unit(byUid.get(uid)); return <i key={`${uid}${i}`} className="sw-spore" style={{ ...vars(from, { x: to.x + (i - 1) * 22, y: to.y - 10 + (i % 2) * 18 }, 20), '--late': `${i * 0.04}s`, '--tone': beat.move.tint }} />; }))}
  </>
);
/** Into its new host. */
const MoveIn = ({ beat, byUid, from, to }) => <span className="sw-movein" style={vars(from, to, 30)}><img src={assetUrl(unitDef(byUid.get(beat.actor).id).art.replace('/images/', '/images/small/'))} alt="" draggable="false" /></span>;
/** Green light out of one of its eyes, straight, and gone at once. The next one comes out of another eye, and with ten of them that is a different one every time (the owner). */
const Beam = ({ arena, beat, byUid, to, wide = 1 }) => {
  const eyes = eyesOf(arena, byUid.get(beat.actor));
  const eye = eyes[((beat.swing ?? 0) + beat.round) % eyes.length];
  const line = `M${eye.x.toFixed(0)} ${eye.y.toFixed(0)}L${to.x.toFixed(0)} ${(to.y + 6).toFixed(0)}`;
  return <svg className="sw-beam" viewBox={`0 0 ${arena.width} ${arena.height}`} strokeLinecap="round" fill="none">{[[RAY.body, 32, 0.35], [RAY.edge, 16], [RAY.body, 11], [RAY.core, 4.6]].map(([tone, thick, opacity]) => <path key={thick} d={line} pathLength="1" stroke={tone} strokeWidth={thick * wide} style={opacity && { '--full': opacity }} />)}</svg>;
};
const Arrow = ({ from, to }) => <svg className="sw-arrow" viewBox="-96 -14 112 28" style={vars(from, to)}><path d="M-92 0H4" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path d="M-90 0H4" stroke="#b98a52" strokeWidth="3.6" strokeLinecap="round" /><path d="M14 0-6-9-1 0-6 9Z" fill="#e8eef5" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" /><path d="M-94-9-78-2-94 0ZM-94 9-78 2-94 0Z" fill="#c8453a" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /></svg>;
/** A whip that uncoils on its way to them. */
const Whip = ({ arena, from, to }) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const line = `M${from.x.toFixed(0)} ${(from.y - 30).toFixed(0)}c${(dx * 0.25).toFixed(0)} ${(dy * 0.25 - 96).toFixed(0)} ${(dx * 0.55).toFixed(0)} ${(dy * 0.55 + 84).toFixed(0)} ${dx.toFixed(0)} ${(dy + 24).toFixed(0)}`;
  return <svg className="sw-whip" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinecap="round"><path d={line} pathLength="1" stroke="#3a1c0b" strokeWidth="13" /><path d={line} pathLength="1" stroke="#b56a34" strokeWidth="7" /></svg>;
};

/** A puff of smoke over every square, large enough to hide what happens in it. */
const Poofs = ({ arena, beat }) => beat.cells.map((cell, n) => { const { x, y, scale } = arena.centre(beat.cellSide, cell); return <svg key={cell} className="sw-poof" viewBox="-110 -110 220 220" style={{ left: x, top: y - 8, '--k': scale, '--late': `${(n % 3) * 0.03}s` }}><g fill="#efe6cf" stroke="#6f6246" strokeWidth="5">{range(8).map((i) => { const { x: cx, y: cy } = around(i, 8, 58, 0.3 + n); return <circle key={i} cx={cx} cy={cy} r={34 + ((i * 7) % 3) * 6} />; })}</g><circle r="66" fill="#fffaf0" /></svg>; });

const PASSAGES = {
  highlob: ({ from, to }) => <HighLob from={from} to={to} />,
  poofs: Poofs, heap: Heap, sneeze: Sneeze, nova: Nova, movein: MoveIn,
  ray: (props) => <Beam {...props} wide={0.7} />, beam: Beam,
  arrow: Arrow,
  arrows: ({ arena, beat, from }) => beat.cells.map((cell) => <Arrow key={cell} from={from} to={arena.centre(beat.cellSide, cell)} />),
  whip: Whip,
};
/** Every passage here, by the name in looks.js. */
export function SwampPassage({ kind, ...props }) { const Piece = PASSAGES[kind]; return <Piece {...props} />; }

/* ── ON THE GROUND, AND PASSIVES ─────────────────────────────────── */

/** An axe that goes round and round over the cell it came down in. */
export const AxeWhirl = ({ places: [{ x, y, scale }] }) => <svg className="sw-axes" viewBox="-190 -190 380 380" style={{ left: x, top: y + 20, '--k': scale }}><g fill="none" strokeLinecap="round">{range(3).map((i) => <g key={i} transform={`rotate(${i * 120})`}><path d="M0-160A160 160 0 0 1 139-80" stroke={INK} strokeWidth="26" /><path d="M0-160A160 160 0 0 1 139-80" stroke="#dfe7ef" strokeWidth="16" /></g>)}</g></svg>;
/** Puddles on their way into a very large nose. */
export const Inhale = ({ at, places }) => places.map((place, i) => <img key={i} className="sw-inhale" src={assetUrl('/images/redux/puddle_poison.webp')} alt="" draggable="false" style={{ ...vars({ x: place.x, y: place.y + 40 }, { x: at.x, y: at.y - 20 }, 0), '--k': place.scale, '--late': `${i * 0.09}s` }} />);
/** The shot of a Bog Bat goes on from whoever it hit. */
export const Bounce = ({ arena, beat, byUid }) => { const from = beat.from && byUid.get(beat.from); return from ? <HighLob from={arena.unit(from)} to={arena.centre(beat.cellSide, beat.cells[0])} /> : null; };
/** Sparks of the Void where something is called up. */
export const Called = ({ places }) => places.flatMap(({ x, y, scale }, n) => range(8).map((i) => { const { x: dx, y: dy } = around(i, 8, 74 * scale, 0.2); return <svg key={`${n}${i}`} className="sw-void" viewBox="-14 -14 28 28" style={{ left: x, top: y + 24, '--x': `${dx.toFixed(0)}px`, '--y': `${(dy * 0.5 - 30).toFixed(0)}px`, '--late': `${i * 0.03}s` }}><path d={SPARKLE} fill={i % 2 ? RAY.body : RAY.core} stroke={RAY.edge} strokeWidth="2" /></svg>; }));
