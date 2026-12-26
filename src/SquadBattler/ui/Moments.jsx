/**
 * The moments that are not a blow: a passive going off, a lost turn, a heal, and specials that hit
 * nobody. Each has a picture of its own, by the name of its beat or the look of its move. What is
 * large, or on the ground, is in Behind.jsx instead, so it hides nobody.
 * A word that is shouted stands over whoever shouts it, never over whoever is hit.
 */

import { sideOf } from './layout.js';
import { Crackle, Flower, Mask, Stars } from './Worn.jsx';
import StatusIcon from './StatusIcon.jsx';
import { PASSIVES } from '../data/passives.js';
import { BRICK, DROPLET, FEATHER, FIRE, FLAME, FLAME_IN, HEART, INK, LEAF, PAW, PLATE, SPARKLE, TUFT, range } from './shapes.js';

/* ── PIECES ──────────────────────────────────────────────────────── */

/** One big word, over the ears of whoever shouts it, and under the bars of whoever stands above. */
const Shout = ({ at, word, tone = '#ffd23f', small = false }) => <span className={`fx-shout ${small ? 'is-small' : ''}`} style={{ left: at.x, top: Math.max(at.y - 126, at.y + 68 - at.tallest), '--tone': tone }}>{word}</span>;
/** Little things that fly from one place to another, one after the other. */
function Stream({ from, to, icon, count = 4, size = 34, tone, late = 0 }) {
  return range(count).map((i) => (
    <span key={i} className="fx-carry" style={{ left: from.x + ((i * 29) % 44) - 22, top: from.y - 10 - ((i * 17) % 30), '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--late': `${late + i * 0.07}s`, color: tone }}><span><StatusIcon of={icon} size={size} /></span></span>
  ));
}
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
const NINE = PASSIVES.nine_lives.tally.most;

/** A low wall in front of everyone here, two courses of what a Block looks like. */
const Walls = ({ struck, late = 0 }) => struck.map(({ uid, place }, n) => (
  <svg key={uid} className="fx-raise" viewBox="0 0 196 40" width="188" height="38" style={{ left: place.x - 94, top: place.y + 4, '--late': `${late + n * 0.06}s` }}>
    {range(2).map((row) => range(row ? 4 : 5).map((i) => <rect key={`${row}${i}`} x={(row ? 26 : 6) + i * 37} y={22 - row * 17} width="35" height="15" rx="3.500" fill={(i + row) % 2 ? BRICK.light : BRICK.dark} stroke={BRICK.edge} strokeWidth="3.500" />))}
  </svg>
));
const STEEL = ['#cbd5e1', '#94a3b8', '#eef4fa'];
const GOLD = ['#ffd23f', '#fff3c4', '#f0a81c'];

/** Which way a unit's back is: -1 for left, 1 for right. */
const rearOf = (uid) => (sideOf(uid) === 0 ? -1 : 1);

/* ── PASSIVES, BY NAME ───────────────────────────────────────────── */

/** Everything a moment can use: where its actor is, whoever it touched, and any cell. */
const MOMENTS = {
  /** Emboar: sparks off the fire behind them. */
  'Flame Geyser': ({ cellAt, beat }) => range(5).map((i) => { const { x, y } = cellAt(beat.cells[0]); return <svg key={i} className="fx-petal" viewBox="-13 -20 26 38" style={{ left: x, top: y + 10, '--x': `${(i - 2) * 46}px`, '--y': `${-80 - ((i * 31) % 60)}px`, '--spin': `${(i - 2) * 24}deg`, '--late': `${0.1 + (i % 3) * 0.05}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; }),
  /** Gnollbacabra: the laugh lands on both of them. */
  Laughter: ({ at, struck }) => struck.flatMap(({ uid, place }, n) => range(2).map((i) => <span key={`${uid}${i}`} className="fx-ha" style={{ left: at.x, top: at.y - 40 + n * 26, '--tx': `${place.x - at.x}px`, '--ty': `${place.y - at.y - n * 26 - 10}px`, '--late': `${n * 0.08 + i * 0.2}s` }}>HA!</span>)),
  /** Weasel Wheeler: a ball and chain for the strongest of them, at its heels. */
  Handicap: ({ struck }) => struck.map(({ uid, place }) => (
    <svg key={uid} className="fx-heavy" viewBox="0 0 160 260" style={{ left: place.x - 46 + rearOf(uid) * 50, top: place.y - 98 }}><path d="M80 0v150" stroke={INK} strokeWidth="16" strokeDasharray="20 9" /><path d="M80 0v150" stroke="#8d93a8" strokeWidth="8" strokeDasharray="20 9" /><circle cx="80" cy="196" r="46" fill="#3a3f52" stroke={INK} strokeWidth="6" /><path d="M54 178c8-14 18-18 28-18" fill="none" stroke="#a3abc4" strokeWidth="8" strokeLinecap="round" /><text x="80" y="212" textAnchor="middle" fill="#fff">99</text></svg>
  )),
  /** Balto: ready before anyone else is. */
  'Bulky Beast': ({ at }) => <Shout at={at} word="GRRR!" tone="#fcd34d" small />,
  /** Mosstiff's last gift. */
  'Shedded Moss': ({ cellAt, beat }) => <Petals at={cellAt(beat.cells[0])} tones={['#7ed957', '#3f8f2f', '#b6ef8a']} count={16} edge="#1f4a17" />,
  Lifebloom: ({ at }) => <Petals at={at} tones={['#ffd1ec', '#f472b6', '#86efac']} count={8} wide={80} />,
  'Charge passed on': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="energized" count={4} size={42} tone="#22b8e6" />),
  /** Cream Hog: a few hearts from whoever it looks after. */
  'Caring Heart': ({ struck }) => struck.map(({ uid, place }) => <Petals key={uid} at={place} tones={HEARTS} count={6} wide={70} shape={HEART} edge={HEART_EDGE} spin={false} />),
  /** Thunder Mane: every Stun Counter on its team comes to it. */
  'Gathers Stun Counters': ({ at, struck, beat }) => struck.filter(({ uid }) => uid !== beat.actor).map(({ uid, place }, i) => <Stream key={uid} from={place} to={at} icon="counter" count={3} size={40} tone="#fff06a" late={i * 0.06} />),
  /** Fish Sticks: its last song goes to whoever did it. */
  'Sonic Swan Song': ({ at, struck }) => struck.map(({ uid, place }) => <Stream key={uid} from={at} to={place} icon="note" count={5} size={42} tone="#7dd3fc" late={0.1} />),
  /** Turned round and round, over its back. */
  Disoriented: ({ at, beat }) => <svg className="fx-lost" viewBox="0 0 24 24" style={{ left: at.x + rearOf(beat.actor) * 40, top: at.y - 62 }} fill="none" strokeLinecap="round">{[['#0b3f3a', 5.6], ['#5eead4', 2.6]].map(([tone, wide]) => <path key={tone} d="M12 12c1.600 0 2 2.200.4 2.700-2.600.8-4.700-1.500-4.200-3.900C8.900 7.400 13 6 16 8c3.600 2.400 3.600 7.600.7 10.300-3.500 3.200-9.200 2.500-12-1.200" stroke={tone} strokeWidth={wide} />)}</svg>,
  /** Caracalamity: the lives it has left, and those it has just lost. */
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
  if (beat.shunted) return <span className="fx-lock" style={{ left: back, top: at.y - 74 }}><StatusIcon of="shunt" size={56} /></span>;
  return <span className={beat.paralyzed ? 'fx-jolt' : 'fx-dazed'} style={{ left: beat.paralyzed ? back : at.x, top: beat.paralyzed ? at.y + 44 : at.y - 96 }}>{beat.paralyzed ? <Crackle /> : <Stars />}</span>;
}
/** A blow at nobody: it hits the sand. */
const Missed = ({ at }) => range(5).map((i) => <i key={i} className="sq-dust" style={{ left: at.x + (i - 2) * 26, top: at.y + 40, '--out': `${(i - 2) * 26}px`, '--s': 0.9 + ((i * 3) % 4) * 0.2, '--late': '0.2s' }} />);

/* ── SPECIALS THAT DO NOT HIT, BY THEIR LOOK ─────────────────────── */

const CASTS = {
  /** Scruffy: the howl raises a low wall in front of everyone. */
  howl: ({ struck }) => <Walls struck={struck} late={0.14} />,
  /** Mosstiff: everything flowers. */
  bloom: ({ struck }) => struck.map(({ uid, place }, i) => <span key={uid}><Blossom at={place} late={i * 0.08} /><Petals at={place} tones={['#ffd1ec', '#f472b6', '#86efac', '#fff']} count={8} wide={110} high={90} late={0.15} /></span>),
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

/** `lives` is how many Caracalamity had before this beat. */
export default function Moments({ arena, beat, byUid, look, lives }) {
  const actor = byUid.get(beat.actor);
  const at = actor && arena.unit(actor);
  const cellAt = (cell) => arena.centre(beat.cellSide, cell);
  const { type } = beat;
  if (type === 'stunned') return <Lost at={at} beat={beat} />;
  if (type === 'miss') return <Missed at={cellAt(beat.cells[0])} />;
  if (type === 'surrender') return <><svg className="fx-flag" viewBox="0 0 96 130" style={{ left: at.x + rearOf(actor.uid) * 50, top: at.y + 20 }} stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d="M16 4H24V128H16Z" fill="#8f6a39" /><path d="M24 8C46-2 62 22 92 10V62C62 74 46 50 24 60Z" fill="#fff" /></svg><Shout at={at} word="I YIELD!" tone="#fff" /></>;
  const struck = beat.hits.map((hit) => ({ uid: hit.uid, hit, place: hit.uid === beat.actor ? at : arena.unit(byUid.get(hit.uid)) }));
  const Moment = type === 'effect' || type === 'hearts' ? MOMENTS[beat.name] : type === 'impact' && beat.special ? CASTS[beat.move.vfx] : null;
  const onSide = struck.filter(({ uid }) => sideOf(uid) === beat.cellSide);
  /** A shout comes from where they are: some have left their cell by then. */
  const mouth = type === 'impact' && beat.target && beat.target !== beat.actor ? beside(arena, actor.side, arena.unit(byUid.get(beat.target))) : at;
  return (
    <>
      {Moment && <Moment arena={arena} beat={beat} cells={beat.cells ?? []} at={at} cellAt={cellAt} before={lives} struck={type === 'impact' ? onSide : struck} />}
      {type === 'impact' && look?.word && <Shout at={look.pose === 'swoop' ? mouth : at} word={look.word} />}
      {type === 'impact' && struck.flatMap(({ uid, hit, place }) => [...new Set(hit.statuses)].filter((word) => ANSWERS[word]).map((word) => { const Answer = ANSWERS[word]; return <Answer key={`${uid}${word}`} place={place} at={at} mouth={mouth} />; }))}
    </>
  );
}
