/**
 * Everything that flies or flashes: projectiles, the marks they leave and the numbers that pop.
 * Drawn once per beat and remounted by key, so each one plays from the start. Only places, turns
 * and fades move, which a phone can do without drawing anything again.
 */

import { memo } from 'react';
import { lineOf, sideOf } from './layout.js';
import { EDGE_WORD, EVENT_WORDS, effectWord, isHelp, matchupOf, moveColour } from './describe.js';
import { Die } from './Dice.jsx';
import { STATUSES } from '../data/statuses.js';
import StatusIcon from './StatusIcon.jsx';
import { StatusBadge } from './Badge.jsx';
import { DiceCut, Fit, Saber, Severed, Shards, Sharpening, SliceCut } from './Blades.jsx';
import { Flash } from './Sky.jsx';
import { LOOKS } from './looks.js';
import Moments from './Moments.jsx';
import { Bounce } from './Swamp.jsx';
import { RUN_STEP } from './Mire.jsx';
import { standsOn } from './poses.js';
import { RedFlash } from './Blood.jsx';
import { Passage, Strike } from './Strikes.jsx';
import { lateOf as delayOf, waitOf } from './timing.js';
import { SWEEP_STEP, WAVE_STEP, sweepOf, waveAt } from './winds.js';
import { HEART, KI, LIGHT, PARTY, SPARKLE, around, lightning, range, star } from './shapes.js';

/** Fire on screen is orange. The colour of its type is closer to pink. */
const flying = (move) => (move.type === 'FIRE' && !move.tint ? '#fb7a1e' : moveColour(move));

/* ── MARKS ───────────────────────────────────────────────────────── */

/** What a hit throws out, by the type of the attack. Each piece points up, and is turned outwards. */
const PIECES = {
  FIRE: 'M0-17C6-8 10-3 10 5A10 10 0 0 1-10 5C-10-3-4-6 0-17Z',
  WATER: 'M0-15S9-4 9 3A9 9 0 0 1-9 3C-9-4 0-15 0-15Z',
  EARTH: 'M-8 8-6-9 4-13 10 2 3 11Z',
  AIR: 'M-14 5Q0-14 14 5 0-4-14 5Z',
  SPIRIT: 'M0-16 4-4 16 0 4 4 0 16-4 4-16 0-4-4Z',
  SHADOW: 'M-9 9C-13-6-1-16 11-12 3-8-1-1 3 8-1 13-7 13-9 9Z',
  PHYSICAL: 'M-4 12 0-20 4 12Z',
};

function Burst({ type = 'PHYSICAL', big }) {
  const count = big ? 11 : 8;
  return (
    <>
      <circle className="sq-hit__ring" cx="90" cy="90" r="50" />
      <circle className="sq-hit__flash" cx="90" cy="90" r="42" />
      <g transform="translate(90 90)">
        {range(count).map((i) => <path key={i} className="sq-hit__piece" d={PIECES[type]} style={{ '--a': `${(i * 360) / count + 14}deg`, '--far': `${-62 - ((i * 5) % 3) * 13}px`, '--big': 0.75 + ((i * 7) % 4) * 0.16 }} />)}
      </g>
    </>
  );
}


const MARKS = {
  burst: Burst,
  slice: SliceCut,
  dice: DiceCut,
  /** Cupig: whatever it was, it lands like a cushion. */
  bonk: () => (
    <>
      <g className="fx-pow nw-bonk" strokeLinejoin="round">
        {[['#8a1f57', 33], ['#ffd6ea', 26.5]].map(([tone, r]) => <g key={tone} fill={tone}>{range(8).map((i) => { const { x, y } = around(i, 8, 50, 0.2); return <circle key={i} cx={90 + x} cy={90 + y} r={r * 0.82} />; })}</g>)}
        <circle cx="90" cy="90" r="37" fill="none" stroke="#ff9fd2" strokeWidth="6" strokeDasharray="17 12" strokeLinecap="round" />
      </g>
      <g transform="translate(90 90)">{range(6).map((i) => { const { x, y } = around(i, 6, 88, 0.5); return <path key={i} className="fx-bit" d={HEART} fill={i % 2 ? '#ff7fbf' : '#ffd6ea'} stroke="#8a1f57" strokeWidth="2.6" strokeLinejoin="round" style={{ '--x': `${x.toFixed(0)}px`, '--y': `${(y - 14).toFixed(0)}px`, '--spin': `${i % 2 ? 24 : -24}deg`, '--size': 1.1 }} />; })}</g>
    </>
  ),
  /** Punchadillo Creed: everything goes dark, and there are stars. */
  lightsout: () => (
    <>
      <g className="fx-pow nw-bonk" strokeLinejoin="round">
        <path d={star(12, 100, 66, 0.1)} fill="#14101f" />
        <path d={star(12, 86, 56, 0.1)} fill="#e0262c" />
        <path d={star(12, 68, 46, 0.1)} fill="#fff27a" />
      </g>
      <g transform="translate(90 90)">{range(8).map((i) => { const { x, y } = around(i, 8, 104, 0.4); return <path key={i} className="fx-bit" d={SPARKLE} fill={['#fff27a', '#fff', '#3b6fe0'][i % 3]} stroke="#14101f" strokeWidth="2.6" strokeLinejoin="round" style={{ '--x': `${x.toFixed(0)}px`, '--y': `${(y - 10).toFixed(0)}px`, '--spin': '200deg', '--size': 1.7 }} />; })}</g>
    </>
  ),
  /** Birthday Beam: stars in every colour. */
  party: () => (
    <>
      <circle className="sq-hit__flash" cx="90" cy="90" r="54" />
      <g transform="translate(90 90)">
        {range(12).map((i) => <path key={i} className="sq-hit__piece" d={PIECES.SPIRIT} style={{ '--a': `${i * 30 + 8}deg`, '--far': `${-58 - ((i * 5) % 4) * 11}px`, '--big': 0.7 + ((i * 7) % 4) * 0.2, fill: PARTY[i % 6] }} />)}
      </g>
    </>
  ),
  slash: () => (
    <g className="sq-cuts">
      <path d="M14 34Q102 58 168 150 82 88 14 34Z" /><path d="M46 12Q120 44 174 112 104 66 46 12Z" /><path d="M6 72Q74 92 132 170 58 122 6 72Z" />
    </g>
  ),
  bite: ({ type }) => (
    <>
      <Burst type={type} />
      <g className="sq-jaws">
        <path d="M22 84 34 40 52 72 66 28 82 72 90 34 98 72 114 28 128 72 146 40 158 84Q90 42 22 84Z" />
        <path d="M22 96 34 140 52 108 66 152 82 108 90 146 98 108 114 152 128 108 146 140 158 96Q90 138 22 96Z" />
      </g>
    </>
  ),
  zap: () => (
    <>
      <circle className="sq-hit__flash" cx="90" cy="90" r="48" />
      <path className="sq-spark" d="M100 8 60 84 88 86 70 172 128 74 100 72 122 10Z" />
      <path className="sq-spark sq-spark--late" d="M30 60 62 74 46 90 78 104M150 118 120 104 136 92 104 80" fill="none" strokeWidth="6" strokeLinejoin="round" />
    </>
  ),
  ring: () => <g fill="none" className="sq-rings"><circle cx="90" cy="90" r="78" strokeWidth="9" /><circle cx="90" cy="90" r="78" strokeWidth="6" /><circle cx="90" cy="90" r="78" strokeWidth="4" /></g>,
  bubble: () => (
    <g className="sq-bubble">
      <circle cx="90" cy="90" r="80" fillOpacity="0.24" strokeWidth="4" />
      <path d="M42 68Q54 38 86 30" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <circle cx="128" cy="128" r="7" fill="#fff" stroke="none" fillOpacity="0.8" />
    </g>
  ),
};

/** Where a blow comes from when the squads stand one above the other. */
const FROM = { 0: '90deg', 1: '-90deg' };

/** These go round whoever it is about. */
const ROUND = ['bubble', 'ring'];
/** How large a mark is: smaller than a pet, so that you see who was hit. A special with a single target leaves a larger one. */
const SIZE = { round: 184, usual: 134, big: 176 };
/** It lies on the body, a little to the back, away from the face. */
const BACK = 12;

/** `strike` is a mark from Strikes.jsx, `kind` one from here. An `aimed` one comes from the attacker's side. */
function Mark({ arena, unit, kind, strike, type, colour, big, aimed, late = 0, swing = 0 }) {
  const { x: middle, y: waist, scale } = arena.unit(unit);
  const round = ROUND.includes(kind);
  const size = SIZE[round ? 'round' : big ? 'big' : 'usual'] * scale;
  const [x, y] = round ? [middle, waist] : [middle + (unit.side === 0 ? -BACK : BACK) * scale, waist + 16 * scale];
  const Shape = MARKS[kind];
  return (
    <svg className={`sq-mark sq-mark--${strike ? 'strike' : kind} ${late ? 'is-late' : ''}`} viewBox="0 0 180 180" width={size} height={size} style={{ left: x - size / 2, top: y - size / 2 - 14, color: colour, ...(late && { '--at': `calc(${0.2 + late}s / var(--sp))` }), ...(aimed && arena.tall ? { '--dir': 1, '--aim': FROM[unit.side] } : { '--dir': unit.side === 0 ? -1 : 1 }) }}>
      {strike ? <Strike kind={strike} late={late} swing={swing} /> : <Shape type={type} big={big} />}
    </svg>
  );
}

/** When a Blightmaw gets to somebody on its way down the line, in seconds after the first. */
const passedAt = (arena, beat, unit) => {
  const line = lineOf(arena, beat.cellSide, beat.cells, arena.unit(beat.units.find(({ uid }) => uid === beat.actor)));
  const { x, y } = arena.unit(unit);
  return line.reduce((best, one, i) => { const far = Math.hypot(one.x - x, one.y - y); return far < best.far ? { far, i } : best; }, { far: Infinity, i: 0 }).i * RUN_STEP;
};

/** Sand kicked up round someone's feet. A wave of it rolls along the cells in turn. */
function Dust({ arena, side, cell, late = 0 }) {
  const { x, y, scale } = arena.centre(side, cell);
  return range(5).map((i) => (
    <i key={i} className="sq-dust" style={{ left: x + (i - 2) * 26 * scale, top: y + 44 * scale, '--out': `${(i - 2) * 24}px`, '--s': (0.7 + ((i * 3) % 4) * 0.2) * scale, '--late': `${late}s` }} />
  ));
}

/** Little crosses rising off someone who was healed. */
function Rising({ arena, unit }) {
  const { x, y, scale } = arena.unit(unit);
  return range(5).map((i) => <i key={i} className="sq-rising" style={{ left: x + (((i * 47) % 100) - 50) * scale, top: y + (30 - ((i * 31) % 40)) * scale, '--s': (0.7 + ((i * 3) % 4) * 0.16) * scale, '--late': `${i * 0.05}s` }} />);
}

/* ── WHAT TRAVELS ────────────────────────────────────────────────── */


function Travel({ arena, kind, beat, colour, byUid }) {
  if (kind === 'saber') return <Saber arena={arena} side={beat.cellSide} />;
  const from = arena.unit(byUid.get(beat.actor));
  const to = arena.unit(byUid.get(beat.target));
  if (kind === 'zap') {
    const stops = ['chain', 'leap', 'fork'].includes(beat.move.shape) ? beat.cells.map((cell) => arena.centre(beat.cellSide, cell)) : [to];
    const [bolt, thin] = [lightning([from, ...stops]), lightning([from, ...stops], -1.7)];
    const { glow, body, core } = LIGHT.cold;
    return (
      <svg className="sq-zapline" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={bolt} stroke={glow} strokeWidth="22" opacity="0.34" /><path d={thin} stroke={body} strokeWidth="3.500" opacity="0.85" /><path d={bolt} stroke={body} strokeWidth="10" /><path d={bolt} stroke={core} strokeWidth="4.500" />
      </svg>
    );
  }
  if (kind === 'rain') {
    return beat.cells.map((cell, i) => {
      const at = arena.centre(beat.cellSide, cell);
      return [-46, 8, 50, -14].map((dx, n) => (
        <i key={`${cell}-${n}`} className="sq-drop" style={{ left: at.x + dx, top: at.y - 20 + n * 14, '--c': colour, '--late': `${(i * 0.02 + n * 0.035).toFixed(3)}s` }} />
      ));
    });
  }
  if (kind === 'beam') {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const long = Math.hypot(dx, dy) || 1;
    return (
      <svg className="sq-beam" viewBox={`0 0 ${arena.width} ${arena.height}`} strokeLinecap="round">
        <path d={`M${from.x} ${from.y - 24}L${to.x} ${to.y - 10}`} pathLength="1" stroke="#fff" strokeWidth="44" opacity="0.55" />
        {PARTY.map((hex, i) => {
          const off = (i - 2.5) * 5.6;
          const [ox, oy] = [(-dy / long) * off, (dx / long) * off];
          return <path key={hex} d={`M${from.x + ox * 0.4} ${from.y - 24 + oy * 0.4}L${to.x + ox} ${to.y - 10 + oy}`} pathLength="1" stroke={hex} strokeWidth="6" />;
        })}
      </svg>
    );
  }
  const vars = { left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x)}rad`, '--c': colour };
  return <span className={`sq-shot sq-shot--${kind}`} style={vars} />;
}

/* ── NUMBERS ─────────────────────────────────────────────────────── */

/** These have a picture of their own (Moments.jsx, Behind.jsx), so the word can go when there is much to say. */
const PICTURED = ['guarded', 'braced', 'softened', 'sheltered', 'doused', 'returned', 'sprung', 'relieved', 'stepped_in', 'too_cute', 'shattered', 'sidestepped'];
/** And these are there in very large letters already (Mire.jsx). */
const LOUD = ['critical', 'evaded', 'squished', 'wrapped'];
/** More than one thing to say with a number, and its statuses are badges side by side instead of words. */
const LINES = 1;
/** Everything stands on the health bar, this far below the middle of a unit. */
const ON_BAR = 36;

/** `late` is in seconds, for a hit that lands after the first of its beat. */
function Pop({ arena, hit, unit, tick, late = 0 }) {
  const { x, y } = arena.unit(unit);
  // You can see it move.
  const all = hit.ko ? [] : [...new Set(hit.statuses)].filter((s) => s !== 'moved' && !LOUD.includes(s) && (s !== 'summoned' || unit.decoy));
  const [events, statuses] = [all.filter((s) => EVENT_WORDS[s]), all.filter((s) => !EVENT_WORDS[s])];
  const small = arena.readouts > 1.1;
  const matchup = hit.damage || hit.blocked ? effectWord(hit.effect) : null;
  const busy = all.length + (matchup || hit.roll?.edge ? 1 : 0) > LINES;
  /** The size and colour of the number say most of it. */
  const word = busy && small && all.length ? null : matchup;
  const said = busy ? events.filter((s) => !PICTURED.includes(s)) : events;
  /** The die says it too. */
  const edge = hit.roll?.edge;
  const tone = { 2: 'super', '-2': 'weak' }[matchupOf(hit.effect)] ?? '';
  const matched = word && <span className={`sq-pop__word ${matchupOf(hit.effect) > 0 ? 'is-super' : 'is-resisted'}`}>{word}</span>;
  const heal = hit.heal > 0 && <span className="sq-pop__heal">+{hit.heal}</span>;
  /** Next to a heal there is only room for its icon. */
  const shield = hit.shield > 0 && <span className="sq-pop__shield">+{hit.shield} {heal ? <StatusIcon of="shield" /> : 'shield'}</span>;
  return (
    <div className={`sq-pop ${tone}`} style={{ left: x, top: y + ON_BAR, '--late': `${late}s` }}>
      {/* Every hit rolls, and the bar below shows them all. Out here a die says there was advantage or disadvantage. */}
      {hit.damage > 0 && <span className="sq-pop__damage">{hit.damage}{edge ? <Die value={hit.roll.kept} edge={edge} /> : null}</span>}
      {edge && !word && !busy ? <span className={`sq-pop__edge ${edge > 0 ? 'is-up' : 'is-down'}`}>{EDGE_WORD[edge]}</span> : null}
      {!busy && matched}
      {hit.blocked > 0 && <span className="sq-pop__block">{hit.blocked} blocked</span>}
      {hit.broke > 0 && <span className="sq-pop__shield">Shield −{hit.broke}</span>}
      {heal && shield ? <span className="sq-pop__row">{heal}{shield}</span> : heal || shield}
      {hit.ko && <span className="sq-pop__ko">Knocked out</span>}
      {said.map((s) => <span key={s} className="sq-pop__status">{EVENT_WORDS[s]}</span>)}
      {busy
        ? (word || statuses.length > 0) && <span className="sq-pop__row">{matched}{statuses.map((s) => <StatusBadge key={s} id={s} status={STATUSES[s]} />)}</span>
        : statuses.map((s) => <span key={s} className="sq-pop__status" style={{ '--s': STATUSES[s].hex }}><StatusIcon of={s} />{tick ? '' : ` ${STATUSES[s].label}`}</span>)}
    </div>
  );
}

/** Why someone does nothing, and a blow that hits nobody. */
const LOST = { petrify: 'Turned to stone', frozen: 'Frozen', stun: 'Stunned', paralyzed: 'Paralyzed', shunt: 'Shunted' };
function Said({ arena, beat, byUid }) {
  const why = beat.type === 'miss' ? null : beat.petrified ? 'petrify' : beat.frozen ? 'frozen' : beat.shunted ? 'shunt' : beat.paralyzed ? 'paralyzed' : 'stun';
  const { x, y } = why ? arena.unit(byUid.get(beat.actor)) : arena.centre(beat.cellSide, beat.cells[0]);
  return <div className="sq-pop" style={{ left: x, top: y + ON_BAR }}><span className="sq-pop__said" style={why ? { '--s': STATUSES[why].hex } : undefined}>{why ? LOST[why] : 'Miss!'}</span></div>;
}

/* ── FLOURISHES, for a few passives by name ──────────────────────── */

/** A Surprise Party: paper confetti, balloons that go up behind it, and what everyone shouts. Spread by index, so it is the same every time. */
function Party({ arena }) {
  const word = 'SURPRISE!';
  return (
    <>
      {range(9).map((i) => (
        <svg key={i} className="fm-balloon" viewBox="0 0 60 130" style={{ left: `${6 + i * 11}%`, top: arena.height, '--up': `${-arena.height - 200}px`, '--late': `${((i * 5) % 9) * 0.07}s`, '--sway': `${i % 2 ? 26 : -26}px` }} strokeLinejoin="round"><path d="M30 72Q38 92 28 128" fill="none" stroke="#2a1d0d" strokeWidth="3" /><path d="M30 4C48 4 56 18 54 34 52 50 40 62 34 66L38 74H22L26 66C20 62 8 50 6 34 4 18 12 4 30 4Z" fill={PARTY[i % 6]} stroke="#2a1d0d" strokeWidth="4" /><path d="M17 30C17 20 22 15 28 14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" /></svg>
      ))}
      {range(70).map((i) => (
        <span
          key={i}
          className="sq-confetti"
          style={{ left: `${((i * 229) % 1600) / 16}%`, background: PARTY[i % 6], '--late': `${((i * 37) % 60) / 100}s`, '--spin': `${360 + ((i * 97) % 540)}deg`, '--drift': `${((i * 53) % 160) - 80}px` }}
        />
      ))}
      <span className="fm-surprise" style={{ left: arena.width / 2, top: arena.ring.y - 40, '--wide': Math.min(1, arena.width / 900) }} aria-hidden="true">{[...word].map((letter, i) => <b key={i} style={{ '--n': i, color: PARTY[i % 6] }}>{letter}</b>)}</span>
    </>
  );
}


/** Soul Toll: the soul leaves whoever fell, and goes to whoever has it. */
function Soul({ arena, from, to }) {
  const [a, b] = [arena.unit(from), arena.unit(to)];
  return <span className="sq-soul" style={{ left: a.x, top: a.y, '--tx': `${b.x - a.x}px` }}><span style={{ '--ty': `${b.y - a.y}px` }}><StatusIcon of="soul" size={50} /></span></span>;
}

/** Moments with a picture of their own do without the usual burst. */
const PLAIN = new Set(['Soul Toll', 'Punch Drunk', 'Present', 'Last Bite', 'Septic Burst', 'Wear Down']);

/** Everyone a beat says something about. */
const spokenOf = (beat) => (beat.type === 'stunned' ? [beat.actor] : beat.type === 'windup' ? [] : beat.hits.map((h) => h.uid));

/**
 * The numbers and words of a beat. They lie over everything, health bars too, and stay a little into
 * the next beat, `after`. Only whoever has something new to show then loses the old one at once.
 */
export const Numbers = memo(function Numbers({ arena, beat, after }) {
  const { type, bolts } = beat;
  if (type === 'windup') return null;
  const gone = after ? spokenOf(after) : [];
  const hits = beat.hits.filter((h) => !gone.includes(h.uid));
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  /** Lightning ripples from cell to cell, and the numbers go with it. */
  const lateOf = (unit) => waitOf(beat) + (beat.flow && type === 'impact' ? waveAt(beat.flow, unit.cell) * WAVE_STEP : 0) + (beat.name === 'Master of the Winds' ? sweepOf(beat.cells).indexOf(unit.cell) * SWEEP_STEP : 0) + (type === 'impact' && beat.move.vfx === 'skitter' && beat.cells.length > 1 && unit.uid !== beat.actor ? passedAt(arena, beat, unit) : 0) + (bolts && type === 'storm' ? Math.max(0, bolts.indexOf(unit.cell)) * 0.055 : 0);
  return <div className="sq-layer sq-numbers">{(type === 'stunned' || type === 'miss') && !gone.includes(beat.actor) && <Said arena={arena} beat={beat} byUid={byUid} />}{hits.map((h) => <Pop key={h.uid} arena={arena} hit={h} unit={byUid.get(h.uid)} tick={type === 'roundEnd' || beat.quick} late={lateOf(byUid.get(h.uid))} />)}</div>;
});

/**
 * Everything else a beat draws. It lies over the units but under their health bars, and it goes when
 * the next beat comes, so two effects are never on top of each other. `fallen` is the uid of whoever
 * was knocked out last, and `lives` how many whoever has nine of them had before this.
 */
function Fx({ arena, beat, fallen, lives }) {
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  const { type, move, hits, name } = beat;
  const actor = byUid.get(beat.actor);
  const landing = type === 'impact' || type === 'assist';
  const look = landing ? LOOKS[move.vfx] : null;
  const helping = type === 'effect' ? beat.cellSide === sideOf(beat.actor) : landing && move.attack === 'wild' && isHelp(beat);
  const colour = landing && !helping ? (actor.status.simian ? KI.outer : flying(move)) : helping ? STATUSES.heart.hex : STATUSES[hits[0]?.statuses[0]]?.hex ?? STATUSES.poison.hex;
  /** Whoever was saved by an ally that stepped in took nothing: only a blow that landed has a roll. */
  const saved = hits.some((h) => h.statuses.includes('stepped_in'));
  const struck = landing ? hits.filter((h) => standsOn(byUid.get(h.uid)) === beat.cellSide && (!saved || h.roll) && (h.uid !== beat.thrown || beat.thrown === beat.target)) : [];
  /** Celery scraping its blades: its hit says how that went. */
  const honed = name === 'Sharpen' ? hits[0]?.look : null;
  return (
    <div className="sq-layer sq-fx">
      {/* Until 2026-12-27 a party moved everyone, and it had another name once. Recordings of those still show it. */}
      {(name === 'Surprise Party' || beat.shuffle) && <Party arena={arena} />}

      {name === 'Soul Toll' && byUid.has(fallen) && <Soul arena={arena} from={byUid.get(fallen)} to={actor} />}
      {look?.dust && (move.vfx === 'wave' ? beat.cells : [byUid.get(beat.target).cell]).map((cell, i) => <Dust key={cell} arena={arena} side={beat.cellSide} cell={cell} late={0.2 + i * 0.07} />)}
      {look?.travel && beat.target !== beat.actor && <Travel arena={arena} kind={look.travel} beat={beat} colour={colour} byUid={byUid} />}
      {name === 'Snot Glob' && <Bounce arena={arena} beat={beat} byUid={byUid} />}
      {look?.passage && <Passage kind={look.passage} arena={arena} beat={beat} byUid={byUid} />}
      {(look?.mark || look?.strike) && !move.mends && struck.filter((h) => !['dodged', 'evaded', 'shrugged'].some((word) => h.statuses.includes(word))).map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind={h.look ?? look.mark} strike={h.look ? null : look.strike} aimed={look.aimed} late={delayOf(beat) + (move.vfx === 'skitter' ? passedAt(arena, beat, byUid.get(h.uid)) : 0)} swing={beat.swing} type={move.type} colour={colour} big={beat.special && struck.length === 1} />)}

      {(type === 'storm' || (landing && move.attack === 'storm')) && (beat.lances || move?.storm.blood ? <RedFlash /> : <Flash strong={beat.full || landing} />)}

      {honed && <Sharpening arena={arena} unit={actor} result={honed} />}
      {(type === 'fit' || honed === 'blunt') && <Fit arena={arena} unit={actor} small={type !== 'fit'} />}
      {type === 'fit' && <Saber arena={arena} side={beat.cellSide} missed />}
      {hits.filter((h) => h.stripped).map((h) => <Severed key={h.uid} arena={arena} unit={byUid.get(h.uid)} keys={h.stripped} />)}
      {hits.filter((h) => h.statuses.includes('reopened')).map((h) => <Severed key={h.uid} arena={arena} unit={byUid.get(h.uid)} keys={['heart']} />)}
      {hits.filter((h) => h.broke > 0).map((h) => <Shards key={h.uid} arena={arena} unit={byUid.get(h.uid)} />)}
      <Moments arena={arena} beat={beat} byUid={byUid} look={look} lives={lives} />
      {type === 'effect' && PLAIN.has(name) && !beat.quick && hits.map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind="burst" type="SPIRIT" colour={colour} />)}
      {name !== 'Descends' && hits.filter((h) => h.heal > 0).map((h) => <Rising key={h.uid} arena={arena} unit={byUid.get(h.uid)} />)}
    </div>
  );
}

export default memo(Fx);
