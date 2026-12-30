/**
 * The moments that are not a blow: a passive going off, a lost turn, a heal, and specials that hit
 * nobody. Each has a picture of its own, by the name of its beat or the look of its move. What is
 * large, or on the ground, is in Behind.jsx instead, so it hides nobody.
 * A word that is shouted stands over whoever shouts it, never over whoever is hit.
 */

import { Fragment } from 'react';
import { sideOf, skyOver } from './layout.js';
import { BeeSwarm, Crackle, Flower, HoneyPot, Mask, Stars } from './Worn.jsx';
import StatusIcon from './StatusIcon.jsx';
import Twister from './Twister.jsx';
import { Shrapnel, Tide } from './Sea.jsx';
import { Crown, Downpour, Drunk, Lance, Orb, Sip, Siphon } from './Blood.jsx';
import { Barrier, Duster, Gone } from './Sorrow.jsx';
import { GREAT, WAVE_STEP, sweepOf, waveAt, wayOf } from './winds.js';
import { PASSIVES } from '../data/passives.js';
import { areAdjacent } from '../rules/grid.js';
import { BLOOD, BRICK, CHUNK, CRYSTAL, CURL, DROPLET, FEATHER, FIRE, FLAME, FLAME_IN, GEM, GHOST, HEART, HONEY, ICE, INK, KI, LEAF, PARTY, PAW, PLATE, SEA, SPARKLE, TUFT, VENOM, WIND, WOOL, WRATH, range, star } from './shapes.js';

/* ── PIECES ──────────────────────────────────────────────────────── */

/** One big word, over the ears of whoever shouts it, and under the bars of whoever stands above. */
const Shout = ({ at, word, tone = '#ffd23f', small = false, late = 0 }) => <span className={`fx-shout ${small ? 'is-small' : ''}`} style={{ left: at.x, top: Math.max(at.y - 126, at.y + 68 - at.tallest), '--tone': tone, ...(late && { animationDelay: `calc(${late}s / var(--sp))` }) }}>{word}</span>;
/** Little things that fly from one place to another, one after the other: an icon, or whatever is inside. */
function Stream({ from, to, icon, count = 4, size = 34, tone, late = 0, children }) {
  return range(count).map((i) => (
    <span key={i} className="fx-carry" style={{ left: from.x + ((i * 29) % 44) - 22, top: from.y - 10 - ((i * 17) % 30), '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--late': `${late + i * 0.07}s`, color: tone }}><span>{children ?? <StatusIcon of={icon} size={size} />}</span></span>
  ));
}
/** A slice of birthday cake with a candle in it. */
const Slice = ({ size = 74 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} stroke={INK} strokeWidth="3" strokeLinejoin="round" className="fm-slice">
    <path d="M6 34 46 24 58 34V54H6Z" fill="#ffe7b0" /><path d="M6 42H58V47H6Z" fill="#f472b6" /><path d="M6 34 46 24 58 34 56 40C52 44 49 36 45 40 41 45 37 36 33 40 29 45 25 36 21 40 17 44 13 37 6 40Z" fill="#fff" /><path d="M36 10H42V27H36Z" fill="#7dd3fc" /><path d="M39-3C43 2 44 5 42 8 41 10 37 10 36 8 34 5 36 2 39-3Z" fill="#ffc93c" /><circle cx="22" cy="28" r="5" fill="#e11d48" />
  </svg>
);
/** Where two bodies meet: a burst between them, off both their faces. */
const Crash = ({ at, tone, size = 150, late = 0.06 }) => <svg className="fm-crash" viewBox="0 0 180 180" width={size} height={size} style={{ left: at.x - size / 2, top: at.y - size / 2, '--late': `${late}s` }} strokeLinejoin="round"><path d={`${star(11, 86, 54, 0.2)}${star(11, 44, 32, 0.2)}`} fill={tone} fillRule="evenodd" stroke={INK} strokeWidth="7" /></svg>;
/** Small things thrown up from someone's feet, drifting down: petals, leaves, drops or sparks. */
function Petals({ at, tones, count = 12, wide = 120, high = 70, shape = LEAF, edge = INK, spin = true, late = 0 }) {
  return range(count).map((i) => (
    <svg key={i} className="fx-petal" viewBox="-15 -13 30 26" style={{ left: at.x, top: at.y + 24, '--x': `${(((i * 53) % 100) / 100 - 0.5) * wide * 2}px`, '--y': `${-high - ((i * 37) % 80)}px`, '--spin': `${spin ? (i % 2 ? 1 : -1) * (160 + i * 20) : 0}deg`, '--late': `${late + (i % 5) * 0.04}s` }}>
      <path d={shape} fill={tones[i % tones.length]} stroke={edge} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ));
}
/** Flowers that shoot up in front of someone. */
const Blossom = ({ at, count = 5, late = 0 }) => range(count).map((i) => (
  <span key={i} className="fx-bloom" style={{ left: at.x + (i - (count - 1) / 2) * 34, top: at.y + 50 - Math.abs(i - (count - 1) / 2) * 5, '--late': `${late + ((i * 3) % count) * 0.05}s`, '--size': i % 2 ? 0.98 : 0.74 }}><Flower tone={i % 2 ? 'pink' : 'white'} /></span>
));

const HEARTS = ['#ff9fd2', '#ffd6ea', '#f0559f'];
const HEART_EDGE = '#8a1f57';
const byCell = (beat, uid) => beat.units.find((u) => u.uid === uid).cell;
const NINE = PASSIVES.nine_lives.tally.most;

/** A low wall in front of everyone here, two courses of what a Block looks like. */
const Walls = ({ struck, late = 0 }) => struck.map(({ uid, place }, n) => (
  <svg key={uid} className="fx-raise" viewBox="0 0 196 40" width="188" height="38" style={{ left: place.x - 94, top: place.y + 4, '--late': `${late + n * 0.06}s` }}>
    {range(2).map((row) => range(row ? 4 : 5).map((i) => <rect key={`${row}${i}`} x={(row ? 26 : 6) + i * 37} y={22 - row * 17} width="35" height="15" rx="3.500" fill={(i + row) % 2 ? BRICK.light : BRICK.dark} stroke={BRICK.edge} strokeWidth="3.500" />))}
  </svg>
));
const STEEL = ['#cbd5e1', '#94a3b8', '#eef4fa'];
const GOLD = ['#ffd23f', '#fff3c4', '#f0a81c'];
const STONE = ['#a8a29e', '#78716c', '#d6d3d1'];

/** Which way a unit's back is: -1 for left, 1 for right. */
const rearOf = (uid) => (sideOf(uid) === 0 ? -1 : 1);

/* ── PASSIVES, BY NAME ───────────────────────────────────────────── */

/** Everything a moment can use: where its actor is, whoever it touched, and any cell. */
const MOMENTS = {
  /** Honey Buddy Bear: never mind the fight, there is honey. */
  'Snack Time': ({ at, beat, arena }) => (
    <>
      {/* Clear of its face, and with the squads one above the other of its badges too. */}
      <Shout at={{ ...at, x: at.x + rearOf(beat.actor) * (arena.tall ? -58 : 58), y: at.y + 18 }} word="YUM!" tone={HONEY.light} small />
      <span className="fm-snack" style={{ left: at.x - rearOf(beat.actor) * 46, top: at.y + 6 }}><HoneyPot size={84} /></span>
      <Petals at={{ ...at, x: at.x - rearOf(beat.actor) * 46 }} tones={[HONEY.body, HONEY.light, HONEY.dark]} count={9} wide={64} high={60} shape={DROPLET} edge={HONEY.edge} spin={false} late={0.22} />
      <Petals at={at} tones={HEARTS} count={4} wide={90} high={96} shape={HEART} edge={HEART_EDGE} spin={false} late={0.4} />
    </>
  ),
  /** Its special again: whoever is covered in honey by now has bees on it. The bear only watches. */
  'Here Come the Bees': ({ struck }) => struck.map(({ uid, place }) => <BeeSwarm key={uid} at={place} late={0.1} />),
  /** Its honey, off an enemy and into whoever hit that one. */
  Honeycoat: ({ struck, cellAt, beat }) => struck.map(({ uid, place }) => <span key={uid}><Stream from={cellAt(beat.cells[0])} to={place} count={5} size={34} tone={HONEY.body}><svg viewBox="-13 -13 26 28" width="30" height="33"><path d={DROPLET} fill={HONEY.body} /></svg></Stream><Petals at={place} tones={[HONEY.light, HONEY.shine, HONEY.body]} count={7} wide={76} shape={SPARKLE} edge={HONEY.edge} late={0.3} /></span>),
  /** Honey again, with somebody else's honey: it comes off the friend and goes where honey goes. */
  'Sticky Paws': ({ at, beat, struck, arena }) => (
    <>
      <Shout at={{ ...at, x: at.x + rearOf(beat.actor) * (arena.tall ? -58 : 58), y: at.y + 18 }} word="YUM!" tone={HONEY.light} small />
      {struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }) => <span key={uid}><Stream from={place} to={at} count={6} size={34} tone={HONEY.body}><svg viewBox="-13 -13 26 28" width="30" height="33"><path d={DROPLET} fill={HONEY.body} /></svg></Stream><Petals at={place} tones={[HONEY.light, HONEY.shine, HONEY.body]} count={7} wide={76} shape={SPARKLE} edge={HONEY.edge} /></span>)}
    </>
  ),
  /** Clay Pigeon: come on, then. */
  'Target Practice': ({ at, struck }) => <><Shout at={at} word="COO!" tone="#ffb070" small />{struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="taunt" count={2} size={40} tone="#ff8a5c" />)}</>,
  Crumbles: ({ cellAt, beat }) => <Petals at={cellAt(beat.cells[0])} tones={STONE} count={10} wide={84} high={46} shape={CHUNK} />,
  /** Stellar Peacock: a little light for someone. */
  Bright: ({ at, struck }) => struck.map(({ uid, place }) => <span key={uid}><Stream from={at} to={place} icon="special" count={1} size={34} tone="#8be9ff" /><Petals at={place} tones={['#8be9ff', '#fff', '#f0abfc']} count={5} wide={64} shape={SPARKLE} edge="#12476b" late={0.14} /></span>),
  /** Whoever sets foot on it. */
  'Rainbow Road': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={PARTY} count={7} wide={76} shape={SPARKLE} />),
  /** Emboar: sparks off the fire behind them. */
  'Flame Geyser': ({ cellAt, beat }) => range(5).map((i) => { const { x, y } = cellAt(beat.cells[0]); return <svg key={i} className="fx-petal" viewBox="-13 -20 26 38" style={{ left: x, top: y + 10, '--x': `${(i - 2) * 46}px`, '--y': `${-80 - ((i * 31) % 60)}px`, '--spin': `${(i - 2) * 24}deg`, '--late': `${0.1 + (i % 3) * 0.05}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; }),
  /** Gnollbacabra: the laugh lands on both of them. */
  Laughter: ({ at, struck }) => struck.flatMap(({ uid, place }, n) => range(2).map((i) => <span key={`${uid}${i}`} className="fx-ha" style={{ left: at.x, top: at.y - 40 + n * 26, '--tx': `${place.x - at.x}px`, '--ty': `${place.y - at.y - n * 26 - 10}px`, '--late': `${n * 0.08 + i * 0.2}s` }}>HA!</span>)),
  /** Weasler: a ball and chain for the strongest of them, at its heels. */
  Handicap: ({ struck }) => struck.map(({ uid, place }) => (
    <svg key={uid} className="fx-heavy" viewBox="0 0 160 260" style={{ left: place.x - 46 + rearOf(uid) * 50, top: place.y - 98 }}><path d="M80 0v150" stroke={INK} strokeWidth="16" strokeDasharray="20 9" /><path d="M80 0v150" stroke="#8d93a8" strokeWidth="8" strokeDasharray="20 9" /><circle cx="80" cy="196" r="46" fill="#3a3f52" stroke={INK} strokeWidth="6" /><path d="M54 178c8-14 18-18 28-18" fill="none" stroke="#a3abc4" strokeWidth="8" strokeLinecap="round" /><text x="80" y="212" textAnchor="middle" fill="#fff">99</text></svg>
  )),
  /** Balto: ready before anyone else is. */
  'Bulky Beast': ({ at }) => <Shout at={at} word="GRRR!" tone="#fcd34d" small />,
  /** Mosstiff's last gift. */
  'Shedded Moss': ({ cellAt, beat }) => <Petals at={cellAt(beat.cells[0])} tones={['#7ed957', '#3f8f2f', '#b6ef8a']} count={16} edge="#1f4a17" />,
  Lifebloom: ({ at }) => <Petals at={at} tones={['#ffd1ec', '#f472b6', '#86efac']} count={8} wide={80} />,
  'Charge passed on': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="energized" count={4} size={42} tone="#22b8e6" />),
  /** Everyone, while Squash is in the fight. */
  'Fight Never Ends': ({ at }) => <Shout at={at} word="NOT YET!" tone="#ff6b81" />,
  /** Squash: gravel floats up, and the gold comes off it in sparks. */
  'Super Simian': ({ at }) => (
    <>
      <Shout at={at} word="RAAAAGH!" tone={KI.inner} />
      {[0, 0.45, 0.9].map((late, n) => <Petals key={late} at={at} tones={[KI.inner, KI.core, KI.outer]} count={9} wide={90 + n * 26} high={110} shape={SPARKLE} edge={KI.edge} late={late} />)}
      <Petals at={at} tones={['#8f6a39', '#c79a5c']} count={7} wide={104} high={64} shape={CHUNK} late={0.2} />
    </>
  ),
  'Not Done Yet': ({ at }) => <><Shout at={at} word="NOT DONE YET!" tone="#f2b441" /><Petals at={at} tones={['#8f6a39', '#c79a5c', '#f2b441']} count={10} wide={104} high={70} shape={CHUNK} late={0.15} /></>,
  Transformed: ({ at }) => (
    <>
      <Shout at={at} word="STILL NOT DONE!" tone={WRATH.inner} />
      {[0, 0.45, 0.9].map((late, n) => <Petals key={late} at={at} tones={[WRATH.outer, WRATH.inner, WRATH.core]} count={9} wide={90 + n * 26} high={110} shape={FLAME} edge={WRATH.edge} late={late} />)}
    </>
  ),
  /** Garou: what the wind takes along from whoever it goes over. */
  'Master of the Winds': ({ cellAt, beat }) => <Twister {...wayOf(sweepOf(beat.cells).map(cellAt))} front />,
  /** Renekton: welcome to the swamp. */
  Minefield: ({ at }) => <><Shout at={at} word="MIND YOUR STEP!" tone={SEA.light} small /><Petals at={at} tones={[SEA.body, SEA.light, SEA.foam]} count={10} wide={120} high={56} shape={DROPLET} edge={SEA.edge} spin={false} late={0.12} /></>,
  'Sea Mine': ({ cellAt, beat }) => beat.cells.map((cell) => <Shrapnel key={cell} at={cellAt(cell)} />),
  'Knocked back': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#e9cf9c', SEA.light, '#c79a5c']} count={6} wide={80} high={36} shape={TUFT} late={0.06} />),
  /** Marinska: out of every one of them, up over the cell she is not in yet, and then she is. */
  'Pool of Blood': ({ arena, at, beat, struck }) => <Siphon arena={arena} to={skyOver(at)} from={struck.filter(({ uid }) => uid !== beat.actor).map(({ place }) => place)} />,
  Descends: ({ at, beat }) => <><Orb at={skyOver(at)} bursts />{beat.hits.some((hit) => hit.heal) && <Drunk at={at} late={1.3} />}</>,
  'Takes to the air': ({ at }) => <Petals at={at} tones={[BLOOD.bright, BLOOD.body, BLOOD.light]} count={10} wide={120} high={110} shape={DROPLET} edge={BLOOD.edge} spin={false} late={0.1} />,
  'Blood Drinker': ({ at, beat, arena, byUid }) => <>{byUid.has(beat.from) && <Sip from={arena.unit(byUid.get(beat.from))} to={at} />}<Drunk at={at} late={0.1} /></>,
  /** Remielle: from now on nobody touches her. */
  'Ram Force': ({ at }) => <><Shout at={{ ...at, y: at.y - 34 }} word="RAM FORCE!" tone={GHOST.light} />{[0.2, 0.7, 1.15].map((late, n) => <Petals key={late} at={at} tones={[WOOL.body, WOOL.shade, GHOST.light]} count={9} wide={100 + n * 22} high={120} shape={CURL} edge={WOOL.edge} late={late} />)}</>,
  'Comes down': ({ at }) => <Petals at={at} tones={[WOOL.body, WOOL.shade]} count={10} wide={110} high={54} shape={CURL} edge={WOOL.edge} late={0.5} />,
  'Thrown aside': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#e9cf9c', '#c79a5c']} count={6} wide={80} high={40} shape={TUFT} late={0.3} />),
  /** Where it ran into something: on the far side of whoever she rammed. */
  Collision: ({ cellAt, beat, byUid }) => { const { out } = byUid.get(beat.actor); return beat.cells.filter((cell) => out && areAdjacent(cell, out)).map((cell, i) => { const [a, from] = [cellAt(cell), cellAt(out)]; const spot = { x: a.x + (a.x - from.x) * 0.45, y: a.y + (a.y - from.y) * 0.45 }; return <Fragment key={cell}><Crash at={spot} tone="#fff27a" size={118} late={0.04 + i * 0.05} /><Petals at={spot} tones={['#fff27a', WOOL.body]} count={5} wide={64} high={46} shape={SPARKLE} late={0.08 + i * 0.05} /></Fragment>; }); },
  'Head Maid': ({ struck }) => struck.map(({ uid, place }, i) => <Duster key={uid} at={place} late={i * 0.1} />),
  'Sorrow lets go': ({ arena, beat, byUid }) => { const by = byUid.get(beat.actor); return beat.hits.map(({ uid }, i) => <Gone key={uid} at={arena.unit({ held: { side: by.side, cell: by.cell, hand: i % 2 } })} late={i * 0.06} />); },
  'Spat out': ({ cellAt, struck }) => <><Twister at={cellAt(5)} size={GREAT} className="is-leaving" front />{struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={[WIND.light, WIND.body, WIND.dust]} count={6} wide={70} high={50} shape={LEAF} edge={WIND.edge} late={0.42} />)}</>,
  'Blown into': ({ cellAt, beat }) => { const [a, b] = beat.cells.map(cellAt); const between = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; return <><Crash at={{ x: between.x, y: between.y + 12 }} tone={WIND.light} /><Petals at={between} tones={[WIND.light, WIND.body, WIND.dust]} count={7} wide={80} high={60} shape={LEAF} edge={WIND.edge} late={0.1} /></>; },
  /** Between whoever flew and whoever was in the way. */
  'Knocked into': ({ cellAt, beat }) => { const [a, b] = beat.cells.map(cellAt); return <><Crash at={{ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 12 }} tone="#fff27a" /><Petals at={{ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }} tones={['#fff27a', '#fffaf0']} count={7} wide={80} high={60} shape={SPARKLE} late={0.1} /></>; },
  /** Fluffy: whoever burned out leaves their fire to it. */
  'Flames of Hades': ({ at, cellAt, beat }) => <Stream from={cellAt(beat.cells[0])} to={at} count={7} late={0.04}><svg viewBox="-13 -20 26 38" width="42" height="60"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} className="fm-plain" fill={FIRE.inner} /></svg></Stream>,
  'Back from Perdition': ({ cellAt, beat }) => <Petals at={cellAt(beat.cells[0])} tones={[FIRE.outer, FIRE.inner, '#4a1206']} count={12} wide={120} high={90} shape={FLAME} edge={FIRE.edge} late={0.1} />,
  /** Sprinkles: a slice for whoever it healed. */
  Cake: ({ at, struck }) => struck.map(({ uid, place }) => <span key={uid}><Stream from={at} to={place} count={1}><Slice /></Stream><Petals at={place} tones={PARTY} count={12} wide={104} high={86} shape={SPARKLE} late={0.36} /></span>),
  /** A present for everyone, itself too. */
  'Surprise Party': ({ at, struck, beat }) => struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }, i) => <Stream key={uid} from={at} to={place} count={1} size={40} icon="special" tone={PARTY[i % PARTY.length]} late={0.2 + i * 0.05} />),
  'Leaves an egg': ({ at }) => <Petals at={at} tones={['#7dd3fc', '#a78bfa', '#f9a8d4', '#fde68a']} count={12} wide={110} high={60} shape={FEATHER} />,
  /** And there it is again. Everyone gets something, wanted or not. */
  'Rainbow Reincarnation': ({ at, struck, beat }) => (
    <>
      <Shout at={{ ...at, y: at.y - 92, tallest: at.tallest + 92 }} word="TA-DAAA!" tone="#ffd23f" />
      {[0, 0.3].map((late) => <Petals key={late} at={at} tones={PARTY} count={12} wide={150} high={120} shape={FEATHER} late={late} />)}
      {struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }, i) => <Stream key={uid} from={at} to={place} count={1} size={40} icon="special" tone={PARTY[i % PARTY.length]} late={0.35 + i * 0.05} />)}
    </>
  ),
  /** Man Boar Pig: a look across the sand, from its eyes to theirs. */
  'Locks eyes': ({ at, cellAt, beat, arena }) => {
    const to = cellAt(beat.cells[0]);
    const line = `M${at.x} ${at.y - 44}L${to.x} ${to.y - 44}`;
    return <svg className="sq-layer nw-gaze" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinecap="round"><path d={line} stroke="#5b0f1e" strokeWidth="15" /><path d={line} stroke="#ff4d3d" strokeWidth="7" /><path d={line} stroke="#fff" strokeWidth="2.500" />{[at, to].map(({ x, y }) => <path key={x} transform={`translate(${x} ${y - 44}) scale(2.2)`} d={SPARKLE} fill="#fff" stroke="#5b0f1e" strokeWidth="1.500" strokeLinejoin="round" />)}</svg>;
  },
  Grabs: ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#e9cf9c', '#c79a5c']} count={7} wide={90} high={40} shape={TUFT} late={0.12} />),
  Throws: ({ at, struck, beat }) => { const [{ uid, place }] = struck; return <Shout at={sideOf(uid) === sideOf(beat.actor) ? at : place} word="YEET!" tone="#ffb36b" />; },
  'Bounces back': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={{ ...place, y: place.y + 30 }} tones={['#e9cf9c', '#c79a5c']} count={9} wide={110} high={44} shape={TUFT} late={0.52} />),
  /** Cavacabra: that was a friend. */
  'Friendly Fire': ({ at, struck }) => <><Shout at={at} word="OOPS!" tone="#e9c8f5" small />{struck.map(({ uid, place }) => <Crash key={uid} at={{ x: place.x + rearOf(uid) * 14, y: place.y + 14 }} tone="#e9c8f5" size={128} late={0.16} />)}</>,
  /** Foxy: it was never there, and the one who fell for it hits a friend. */
  Outfoxed: ({ at, beat, struck, arena, byUid }) => (
    <>
      <Shout at={at} word="HEE HEE!" tone="#ff9fd2" small />
      <Stream from={at} to={arena.unit(byUid.get(beat.fooled))} count={4}><svg viewBox="-13 -17 26 34" width="32" height="42"><path d={GEM} fill="#ff4fa0" fillRule="evenodd" /></svg></Stream>
      {struck.map(({ uid, place }) => <Crash key={uid} at={{ x: place.x + rearOf(uid) * 14, y: place.y + 14 }} tone="#ff4fa0" size={128} late={0.3} />)}
    </>
  ),
  /** Cream Hog: a few hearts from whoever it looks after. */
  'Caring Heart': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={HEARTS} count={6} wide={70} shape={HEART} edge={HEART_EDGE} spin={false} />),
  /** Thunder Mane: every Stun Counter on its team comes to it. */
  'Gathers Stun Counters': ({ at, struck, beat }) => struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }, i) => <Stream key={uid} from={place} to={at} icon="counter" count={3} size={40} tone="#fff06a" late={i * 0.06} />),
  /** Fish Sticks: its last song goes to whoever did it. */
  'Sonic Swan Song': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="note" count={5} size={42} tone="#7dd3fc" late={0.1} />),
  /** Turned round and round, over its back. */
  Disoriented: ({ at, beat }) => <svg className="fx-lost" viewBox="0 0 24 24" style={{ left: at.x + rearOf(beat.actor) * 40, top: at.y - 62 }} fill="none" strokeLinecap="round">{[['#0b3f3a', 5.6], ['#5eead4', 2.6]].map(([tone, wide]) => <path key={tone} d="M12 12c1.600 0 2 2.200.4 2.700-2.600.8-4.700-1.500-4.200-3.900C8.900 7.400 13 6 16 8c3.600 2.400 3.600 7.600.7 10.300-3.500 3.200-9.200 2.500-12-1.200" stroke={tone} strokeWidth={wide} />)}</svg>,
  /** Mad Puss: the lives it has left, and those it has just lost. */
  'Nine Lives': ({ at, beat, before }) => {
    const left = beat.units.find((u) => u.uid === beat.actor).tallies?.nine_lives ?? 0;
    const had = before ?? NINE;
    return (
      <span className="fx-lives" style={{ left: at.x, top: Math.max(at.y - 104, at.y + 92 - at.tallest) }}>
        {range(NINE).map((i) => {
          const off = i - (NINE - 1) / 2;
          const kind = i < left ? '' : i < had ? 'is-going' : 'is-lost';
          return <svg key={i} viewBox="-16 -16 32 32" className={kind} style={{ left: off * 23, top: off * off * 1.7, '--n': i - left }}><path d={PAW} transform={`rotate(${off * 5})`} fill={i < had ? '#ffb347' : '#a89a86'} stroke={INK} strokeWidth="3" paintOrder="stroke" strokeLinejoin="round" /></svg>;
        })}
      </span>
    );
  },
  /** Lovey's bubbles go to Dovey, in his blue, and hers to him, in her pink. */
  'Protecting Husband': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="shield" count={2} size={36} tone="#7dd3fc" />),
  'Protecting Wife': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="shield" count={2} size={36} tone="#ff9fd2" />),
  'Loving Wife': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="heart" count={6} size={38} tone="#ff7fbf" />),
  /** Ironback Badger: another plate or two. */
  Ironback: ({ at }) => <Petals at={at} tones={STEEL} count={6} wide={66} high={46} shape={PLATE} edge="#334155" />,
  'Steel Curtain': ({ struck }) => <Walls struck={struck} />,
  'Honeycomb Curtain': ({ struck }) => <Walls struck={struck} />,
  /** Honey Badger: honey runs off its back when it is laid, and off whoever wades through it. */
  /** Ice Mane: snow all round it, and everyone knows who is first. */
  'First Frost': ({ at }) => <><Shout at={at} word="WE GO FIRST!" tone={ICE.light} />{[0, 0.3].map((late) => <Petals key={late} at={at} tones={[ICE.light, ICE.body, ICE.dark]} count={13} wide={150} high={110} shape={CRYSTAL} edge={ICE.edge} late={late} />)}</>,
  'Honey Trap': ({ at, struck }) => (struck.length ? struck : [{ uid: 'own', place: at }]).map(({ uid, place }) => <Petals key={uid} at={place} tones={[HONEY.body, HONEY.light, HONEY.dark]} count={struck.length ? 7 : 14} wide={struck.length ? 76 : 130} shape={DROPLET} edge={HONEY.edge} spin={false} />),
  /** Royal Grouse: two geese, at once. */
  'Goose Goon': ({ at, struck }) => <><Shout at={at} word="HONK!" tone="#ffd23f" />{struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={['#fff', '#f3e6da', '#c81e33']} count={8} wide={80} shape={FEATHER} />)}</>,
  /** A sword for one, and a shield for another. */
  'Sword and Shield': ({ at, struck }) => struck.map(({ uid, hit, place }) => { const sword = hit.statuses.includes('strength'); return <Stream key={uid} from={at} to={place} icon={sword ? 'strength' : 'block'} count={2} size={38} tone={sword ? '#4ade80' : '#a9c8ea'} />; }),
  /** Hearts from whoever heals to whoever needs it. */
  'Heal Charges': ({ at, struck, beat }) => struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="heart" count={5} tone="#4ade80" />),
};

/* ── A LOST TURN ─────────────────────────────────────────────────── */

/** Why it does nothing: what held it back shows once more, larger than before, over its back. */
function Lost({ at, beat }) {
  const back = at.x + rearOf(beat.actor) * 32;
  // It is stone from head to foot: a little dust comes off it, and that is all.
  if (beat.petrified) return <Petals at={at} tones={STONE} count={5} wide={52} high={24} shape={CHUNK} />;
  // The ice holds for this turn, and falls off it.
  if (beat.frozen) return <Petals at={at} tones={[ICE.light, ICE.body, ICE.dark]} count={14} wide={120} high={90} shape={CRYSTAL} edge={ICE.edge} />;
  if (beat.shunted) return <span className="fx-lock" style={{ left: back, top: at.y - 74 }}><StatusIcon of="shunt" size={56} /></span>;
  return <span className={beat.paralyzed ? 'fx-jolt' : 'fx-dazed'} style={{ left: beat.paralyzed ? back : at.x, top: beat.paralyzed ? at.y + 44 : at.y - 96 }}>{beat.paralyzed ? <Crackle /> : <Stars />}</span>;
}
/** A blow at nobody: it hits the sand. */
const Missed = ({ at }) => range(5).map((i) => <i key={i} className="sq-dust" style={{ left: at.x + (i - 2) * 26, top: at.y + 40, '--out': `${(i - 2) * 26}px`, '--s': 0.9 + ((i * 3) % 4) * 0.2, '--late': '0.2s' }} />);

/* ── SPECIALS THAT DO NOT HIT, BY THEIR LOOK ─────────────────────── */

const CASTS = {
  /** Scruffy: the howl raises a low wall in front of everyone. */
  howl: ({ struck }) => <Walls struck={struck} late={0.14} />,
  /** Garou: the wind that passes in front of whoever is in the great one. */
  tornado: ({ cellAt }) => <Twister at={cellAt(5)} size={GREAT} className="is-standing" front />,
  /** Renekton: one wave, over all of them. */
  tidalwave: ({ arena, beat, struck }) => <><Tide arena={arena} side={beat.cellSide} flow={beat.flow} />{struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={[SEA.body, SEA.light, SEA.foam]} count={7} wide={96} high={76} shape={DROPLET} edge={SEA.edge} spin={false} late={0.3 + waveAt(beat.flow, byCell(beat, uid)) * WAVE_STEP} />)}</>,
  /** Marinska: the sky opens. */
  bloodrain: ({ arena, at, beat }) => <><Downpour arena={arena} side={beat.cellSide} />{beat.hits.filter(({ uid }) => sideOf(uid) === beat.cellSide).map(({ uid }, i) => <Sip key={uid} from={arena.unit(beat.units.find((u) => u.uid === uid))} to={at} count={4} late={0.66 + i * 0.05} />)}</>,
  /** Honey Buddy Bear: honey for everyone over there. It hurts nobody, and the bees come after it. */
  hunny: ({ at, struck }) => (
    <>
      <Petals at={at} tones={[HONEY.body, HONEY.light, HONEY.dark]} count={14} wide={130} high={120} shape={DROPLET} edge={HONEY.edge} spin={false} />
      {struck.map(({ uid, place }, i) => (
        <span key={uid}>
          <svg className="fm-dollop" viewBox="0 0 180 150" style={{ left: place.x + rearOf(uid) * 40 - 62, top: place.y - 62, '--late': `${0.08 + i * 0.07}s` }} stroke={HONEY.edge} strokeWidth="6" strokeLinejoin="round"><path d="M8 40C8 8 172 8 172 40V62A11 11 0 0 1 150 62V54A9 9 0 0 0 132 54V104A12 12 0 0 1 108 104V60A9 9 0 0 0 90 60V84A11 11 0 0 1 68 84V56A9 9 0 0 0 50 56V116A11 11 0 0 1 28 116V60A10 10 0 0 1 8 58Z" fill={HONEY.body} fillOpacity="0.86" /><path d="M30 30C52 22 78 20 100 21" fill="none" stroke={HONEY.shine} strokeWidth="7" strokeLinecap="round" /></svg>
        </span>
      ))}
    </>
  ),
  /** Mosstiff: everything flowers. */
  bloom: ({ struck }) => struck.map(({ uid, place }, i) => <span key={uid}><Blossom at={place} late={i * 0.08} /><Petals at={place} tones={['#ffd1ec', '#f472b6', '#86efac', '#fff']} count={8} wide={110} high={90} late={0.15} /></span>),
  /** Jackalope: leaves and sand, caught in the wind. */
  gale: ({ at }) => <Petals at={at} tones={['#e2fbff', '#e9cf9c', '#b6ef8a']} count={12} wide={150} high={80} shape={TUFT} />,
  /** Clay Pigeon: it came down hard. */
  thud: ({ cells, arena, beat }) => <><Petals at={arena.centre(beat.cellSide, cells[0])} tones={['#c79a5c', '#8f6a39', '#a8a29e']} count={12} wide={120} high={50} shape={CHUNK} late={0.08} /><Shout at={arena.centre(beat.cellSide, cells[0])} word="THUD" tone="#d6d3d1" small /></>,
  /** Stellar Peacock: stars off its tail. */
  road: ({ at }) => <Petals at={at} tones={PARTY} count={16} wide={150} high={110} shape={SPARKLE} late={0.1} />,
  /** Hunting Fox: a splash, and there it lies. */
  plop: ({ cells, arena, beat }) => <Petals at={arena.centre(beat.cellSide, cells[0])} tones={['#a5e3ff', '#d7f3ff']} count={10} wide={110} shape={DROPLET} edge="#1f6f96" spin={false} late={0.06} />,
  /** Gnollbacabra: the mask comes down over the back of one of them, and stays. */
  mask: ({ struck }) => struck.map(({ uid, place }) => <span key={uid} className="fx-mask" style={{ left: place.x + rearOf(uid) * 30, top: place.y - 70 }}><Mask /></span>),
  /** Cream Hog: hearts from everyone who gets some. */
  puff: ({ struck }) => struck.map(({ uid, place }, i) => <Petals key={uid} at={place} tones={HEARTS} count={i ? 6 : 9} wide={96} high={90} shape={HEART} edge={HEART_EDGE} spin={false} late={i ? 0.16 : 0.06} />),
  /** Royal Grouse: arise. The blade comes down over the back, clear of the face. */
  knight: ({ struck }) => struck.map(({ uid, place }) => (
    <span key={uid}>
      <svg className="fx-sword" viewBox="0 0 60 170" style={{ left: place.x + rearOf(uid) * 40, top: place.y + 4, '--lean': `${rearOf(uid) * 16}deg` }} stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d="M22 44H38V148L30 168 22 148Z" fill="#eef4fa" /><path d="M30 48V150" stroke="#94a3b8" strokeWidth="4" /><path d="M6 34H54V46H6Z" fill="#ffd23f" /><path d="M25 8H35V34H25Z" fill="#c81e33" /><circle cx="30" cy="7" r="6" fill="#ffd23f" /></svg>
      <Petals at={place} tones={GOLD} count={12} wide={100} high={90} shape={SPARKLE} edge="#7a5200" late={0.24} />
    </span>
  )),
  /** A Goose Goon gives its all: everything it has goes to the Grouse. */
  salute: ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="heart" count={7} size={42} tone="#ffd23f" late={0.05} />),
  /** Milk Truck: a round for everyone near it. */
  pour: ({ struck }) => struck.map(({ uid, place }, i) => <Petals key={uid} at={place} tones={['#fff', '#dbe6ff']} count={7} wide={76} shape={DROPLET} edge="#7f8fb8" spin={false} late={i ? 0.14 : 0} />),
};

/* ── WHAT AN ANSWER TO A BLOW LOOKS LIKE ─────────────────────────── */

/** By the word on the hit (EVENT_WORDS in describe.js). A sprung trap is in Behind.jsx. */
const ANSWERS = {
  /** A Block: the top course breaks. */
  guarded: ({ place }) => range(5).map((i) => <i key={i} className="fx-brick" style={{ left: place.x + (i - 2) * 30, top: place.y + 34, background: i % 2 ? BRICK.light : BRICK.dark, '--x': `${(i - 2) * 34}px`, '--y': `${-22 - ((i * 23) % 26)}px`, '--spin': `${(i - 2) * 60}deg` }} />),
  /** Impenetrable: it glances off the shell. */
  braced: ({ place }) => <svg className="fx-guard" viewBox="0 0 160 160" style={{ left: place.x - 98, top: place.y - 100, width: 196, height: 196 }} fill="none" strokeLinejoin="round"><path d="M80 8 142 44V116L80 152 18 116V44Z" stroke={INK} strokeWidth="9" /><path d="M80 8 142 44V116L80 152 18 116V44Z" stroke="#a78bfa" strokeWidth="4.500" /></svg>,
  /** Lightning Reflexes: only the air it left behind is hit. */
  sidestepped: ({ place }) => <svg className="fx-guard" viewBox="0 0 200 160" style={{ left: place.x - 104, top: place.y - 84, width: 208, height: 166 }} fill="none" strokeLinecap="round">{[['#0c4a6e', 12], ['#e2fbff', 5.5]].map(([tone, wide]) => <path key={tone} d="M12 46C60 28 120 28 170 50M4 84C58 70 128 70 188 86M22 122C70 110 118 110 158 122" stroke={tone} strokeWidth={wide} />)}</svg>,
  /** Out of the stone, the hard way. */
  shattered: ({ place }) => <Petals at={place} tones={STONE} count={12} wide={112} high={64} shape={CHUNK} late={0.18} />,
  /** Protector: it takes the edge off for everyone. */
  softened: ({ place }) => <svg className="fx-guard" viewBox="0 0 240 150" style={{ left: place.x - 124, top: place.y - 106, width: 248, height: 155 }} fill="none" strokeLinecap="round"><path d="M12 138C12 60 60 12 120 12S228 60 228 138" stroke="#4d453c" strokeWidth="10" /><path d="M12 138C12 60 60 12 120 12S228 60 228 138" stroke="#efe9df" strokeWidth="5.500" /></svg>,
  /** Big Softy: it takes this one to heart. */
  stepped_in: ({ place }) => <svg className="fx-guard" viewBox="-20 -18 40 36" style={{ left: place.x - 104, top: place.y - 112, width: 208, height: 187 }} fill="none" strokeLinejoin="round"><path d={HEART} stroke={HEART_EDGE} strokeWidth="2.200" /><path d={HEART} stroke="#ff9fd2" strokeWidth="1.100" /></svg>,
  /** Unphased: straight back to where they came from. */
  returned: ({ place, at }) => <Stream from={place} to={at} icon="counter" count={3} size={38} tone="#a78bfa" late={0.18} />,
  /** Loving Husband: he takes the edge off it, wherever he is. */
  sheltered: ({ place }) => <svg className="fx-guard" viewBox="0 0 200 200" style={{ left: place.x - 104, top: place.y - 118, width: 208, height: 208 }} fill="none" strokeLinecap="round"><path d="M20 146A92 92 0 0 1 100 8M180 54A92 92 0 0 1 100 192" stroke="#12324a" strokeWidth="11" /><path d="M20 146A92 92 0 0 1 100 8M180 54A92 92 0 0 1 100 192" stroke="#7dd3fc" strokeWidth="5.500" /></svg>,
  /** Heat Shield: out before it caught. */
  doused: ({ place }) => <Petals at={place} tones={['#e2e8f0', '#94a3b8']} count={5} wide={56} high={60} shape={TUFT} edge="#475569" late={0.16} />,
  /** Poison Barbs: the thorns come out all round it. */
  barbed: ({ place }) => <svg className="fx-guard" viewBox="-110 -110 220 220" style={{ left: place.x - 112, top: place.y - 118, width: 224, height: 224 }} fill="none" strokeLinejoin="round">{[[INK, 13], [VENOM.dark, 7]].map(([tone, wide]) => <circle key={tone} r="84" stroke={tone} strokeWidth={wide} strokeDasharray="62 26" />)}{range(12).map((i) => <path key={i} transform={`rotate(${i * 30 + 8}) translate(0 -88)`} d="M-9 6 0-20 9 6Z" fill={i % 2 ? VENOM.body : VENOM.light} stroke={VENOM.edge} strokeWidth="4" />)}</svg>,
  /** Remielle: Sorrow holds up a hand, and that is that. */
  shrugged: ({ place, dir }) => <Barrier at={place} dir={dir} />,
  /** Double damage. */
  crit: ({ mouth }) => <Shout at={mouth} word="CRUNCH!" tone="#ff5a5a" small />,
};

/**
 * Where an attacker's shout stands while it hits someone here: in front of them, on its own side. With the squads one
 * above the other it is next to the attacker instead, towards the middle, or it would lie on whoever is hit.
 */
const beside = (arena, side, { x, y, tallest }) => {
  const ahead = arena.ahead(side);
  if (!arena.tall) return { x: x - ahead.x * 150, y: y - 26, tallest: tallest - 26 };
  return { x: x + (x < arena.width / 2 ? 96 : -96), y: y - ahead.y * 112 + 108, tallest: Infinity };
};

/** `lives` is how many Mad Puss had before this beat. */

export default function Moments({ arena, beat, byUid, look, lives }) {
  const actor = byUid.get(beat.actor);
  const at = actor && arena.unit(actor);
  const cellAt = (cell) => arena.centre(beat.cellSide, cell);
  const { type } = beat;
  if (type === 'stunned') return <Lost at={at} beat={beat} />;
  if (type === 'miss') return <Missed at={cellAt(beat.cells[0])} />;
  if (type === 'surrender') return <><svg className="fx-flag" viewBox="0 0 96 130" style={{ left: at.x + rearOf(actor.uid) * 50, top: at.y + 20 }} stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d="M16 4H24V128H16Z" fill="#8f6a39" /><path d="M24 8C46-2 62 22 92 10V62C62 74 46 50 24 60Z" fill="#fff" /></svg><Shout at={at} word="I YIELD!" tone="#fff" /></>;
  /** What falls from the red clouds, on everyone, and goes to whoever drinks it. */
  const drinkers = beat.lances ? beat.hits.filter((hit) => hit.heal > 0 && sideOf(hit.uid) !== beat.cellSide) : [];
  if (beat.lances) {
    const bled = beat.hits.filter((hit) => sideOf(hit.uid) === beat.cellSide).map(({ uid }) => ({ uid, place: arena.unit(byUid.get(uid)) }));
    return (
      <>
        {beat.lances.map((cell, i) => <Lance key={cell} at={cellAt(cell)} late={i * 0.06} />)}
        {bled.map(({ uid, place }, i) => <Crown key={uid} at={place} size={0.8} late={0.24 + i * 0.05} />)}
        {drinkers.map((hit, n) => { const to = arena.unit(byUid.get(hit.uid)); return <span key={hit.uid}>{bled.map(({ uid, place }, i) => <Sip key={uid} from={place} to={to} count={n ? 2 : 4} late={0.42 + i * 0.05} />)}<Drunk at={to} late={0.5} /></span>; })}
      </>
    );
  }
  const struck = beat.hits.map((hit) => ({ uid: hit.uid, hit, place: hit.uid === beat.actor ? at : arena.unit(byUid.get(hit.uid)) }));
  const Moment = type === 'effect' || type === 'hearts' ? MOMENTS[beat.name] : type === 'impact' && beat.special ? CASTS[beat.move.vfx] : null;
  const onSide = struck.filter(({ uid }) => sideOf(uid) === beat.cellSide);
  /** A shout comes from where they are: some have left their cell by then. */
  const mouth = type === 'impact' && beat.target && beat.target !== beat.actor ? beside(arena, actor.side, arena.unit(byUid.get(beat.target))) : at;
  return (
    <>
      {Moment && <Moment arena={arena} byUid={byUid} beat={beat} cells={beat.cells ?? []} at={at} cellAt={cellAt} before={lives} struck={type === 'impact' ? onSide : struck} />}
      {type === 'impact' && (look?.word || look?.words) && <Shout at={look.pose === 'ambush' ? arena.unit(byUid.get(beat.target)) : ['swoop', 'haymaker'].includes(look.pose) ? mouth : at} word={look.words?.[beat.nth ?? 0] ?? look.word} late={look.pose === 'ambush' ? 0.34 : 0} />}
      {type === 'impact' && struck.flatMap(({ uid, hit, place }) => [...new Set(hit.statuses)].filter((word) => ANSWERS[word]).map((word) => { const Answer = ANSWERS[word]; return <Answer key={`${uid}${word}`} place={place} at={at} mouth={mouth} dir={-rearOf(uid)} />; }))}
    </>
  );
}
