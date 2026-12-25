/**
 * Everything that flies or flashes: projectiles, the marks they leave and the numbers that pop.
 * Drawn once per beat and remounted by key, so each one plays from the start. Only places, turns
 * and fades move, which a phone can do without drawing anything again.
 */

import { memo } from 'react';
import { sideOf } from './layout.js';
import { EDGE_WORD, EVENT_WORDS, effectWord, isHelp, matchupOf, moveColour } from './describe.js';
import { Die } from './Dice.jsx';
import { STATUSES } from '../data/statuses.js';
import StatusIcon from './StatusIcon.jsx';
import { StatusBadge } from './Badge.jsx';
import { DiceCut, Fit, Saber, Severed, Shards, Sharpening, SliceCut } from './Blades.jsx';
import { Flash, Lightning, Uprush } from './Sky.jsx';
import { LOOKS } from './looks.js';
import Moments from './Moments.jsx';
import { Passage, Strike } from './Strikes.jsx';
import { LIGHT, range } from './shapes.js';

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

const PARTY = ['#f472b6', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#fb923c'];

const MARKS = {
  burst: Burst,
  slice: SliceCut,
  dice: DiceCut,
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

/** `strike` is a mark from Strikes.jsx, `kind` one from here. An `aimed` one comes from the attacker's side. */
function Mark({ arena, unit, kind, strike, type, colour, big, aimed }) {
  const { x, y, scale } = arena.unit(unit);
  const size = (big ? 250 : 184) * scale;
  const Shape = MARKS[kind];
  return (
    <svg className={`sq-mark sq-mark--${strike ? 'strike' : kind}`} viewBox="0 0 180 180" width={size} height={size} style={{ left: x - size / 2, top: y - size / 2 - 14, color: colour, ...(aimed && arena.tall ? { '--dir': 1, '--aim': FROM[unit.side] } : { '--dir': unit.side === 0 ? -1 : 1 }) }}>
      {strike ? <Strike kind={strike} /> : <Shape type={type} big={big} />}
    </svg>
  );
}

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

/** A jagged line through the points, always the same for the same points. `lean` makes a second one go its own way. */
const lightning = (points, lean = 1) => points.slice(1).map((to, i) => {
  const from = points[i];
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const steps = Math.max(4, Math.round(long / 62));
  return range(steps + 1).map((s) => {
    const wobble = s === 0 || s === steps ? 0 : (s % 2 ? 1 : -1) * lean * (13 + ((s * 7 + i * 5) % 11));
    const [x, y] = [from.x + (dx * s) / steps - (dy / long) * wobble, from.y + (dy * s) / steps + (dx / long) * wobble];
    return `${i === 0 && s === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}).join(' ');

/** How high the ground breaks open where a tremor comes up. */
const SPIKES = ['M-46 0-34-46-26-24-14-88-4-40 8-104 16-48 28-78 34-28 46 0Z', 'M-30 0-22-30-12-16-6-58 4-26 14-68 20-22 30 0Z'];

/**
 * A stomp: a wave along the ground to the column, then up out of every cell of it, from the target
 * outwards.
 */
function Tremor({ arena, beat, byUid }) {
  const from = arena.unit(byUid.get(beat.actor));
  const cells = beat.cells.map((cell) => arena.centre(beat.cellSide, cell));
  const ground = (at) => ({ x: at.x, y: at.y + 44 });
  const run = lightning([from, cells[0]].map(ground), 0.7);
  // Down the whole column, whichever way it lies on the screen.
  const spine = lightning([...cells].sort((a, b) => a.y - b.y || a.x - b.x).map(ground), 0.8);
  return (
    <>
      {[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--thunder" style={{ left: from.x, top: from.y + 44, '--late': `${i * 0.1}s` }} />)}
      <svg className="sq-tremor" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g><path d={run} stroke="#facc15" strokeWidth="26" opacity="0.4" /><path d={run} stroke="#fff6c2" strokeWidth="8" /></g>
        <g><path d={spine} stroke="#38d6ff" strokeWidth="26" opacity="0.4" /><path d={spine} stroke="#e6fbff" strokeWidth="8" /></g>
      </svg>
      {cells.map(({ x, y, scale }, i) => (
        <svg key={beat.cells[i]} className="sq-spikes" viewBox="-60 -110 120 116" width={190 * scale} height={184 * scale} style={{ left: x - 95 * scale, top: y + 52 * scale - 174 * scale, '--late': `${0.16 + i * 0.07}s` }}>
          <path d={SPIKES[0]} fill="#facc15" stroke="#7a5200" strokeWidth="3" strokeLinejoin="round" /><path d={SPIKES[1]} fill="#fffbe0" />
        </svg>
      ))}
    </>
  );
}

function Travel({ arena, kind, beat, colour, byUid }) {
  if (kind === 'tremor') return <Tremor arena={arena} beat={beat} byUid={byUid} />;
  if (kind === 'saber') return <Saber arena={arena} side={beat.cellSide} />;
  const from = arena.unit(byUid.get(beat.actor));
  const to = arena.unit(byUid.get(beat.target));
  if (kind === 'zap') {
    const stops = ['chain', 'leap', 'fork'].includes(beat.move.shape) ? beat.cells.map((cell) => arena.centre(beat.cellSide, cell)) : [to];
    const [bolt, thin] = [lightning([from, ...stops]), lightning([from, ...stops], -1.7)];
    const { glow, body, core } = LIGHT.cold;
    return (
      <svg className="sq-zapline" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={bolt} stroke={glow} strokeWidth="28" opacity="0.34" /><path d={thin} stroke={body} strokeWidth="4" opacity="0.85" /><path d={bolt} stroke={body} strokeWidth="13" /><path d={bolt} stroke={core} strokeWidth="5.500" />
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
        <path d={`M${from.x} ${from.y - 24}L${to.x} ${to.y - 10}`} pathLength="1" stroke="#fff" strokeWidth="62" opacity="0.55" />
        {PARTY.map((hex, i) => {
          const off = (i - 2.5) * 8;
          const [ox, oy] = [(-dy / long) * off, (dx / long) * off];
          return <path key={hex} d={`M${from.x + ox * 0.4} ${from.y - 24 + oy * 0.4}L${to.x + ox} ${to.y - 10 + oy}`} pathLength="1" stroke={hex} strokeWidth="8.500" />;
        })}
      </svg>
    );
  }
  const vars = { left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x)}rad`, '--c': colour };
  return <span className={`sq-shot sq-shot--${kind}`} style={vars} />;
}

/* ── NUMBERS ─────────────────────────────────────────────────────── */

/** These have a picture of their own (Moments.jsx, Behind.jsx), so the word can go when there is much to say. */
const PICTURED = ['guarded', 'braced', 'softened', 'returned', 'sprung'];
/** More lines than this under a number, and its statuses are pictures side by side instead of words. On a small screen there is room for one. */
const [LINES, LINES_SMALL] = [2, 1];

/** `late` is in seconds, for a hit that lands after the first of its beat. */
function Pop({ arena, hit, unit, tick, late = 0 }) {
  const { x, y } = arena.unit(unit);
  // You can see it move.
  const all = hit.ko ? [] : [...new Set(hit.statuses)].filter((s) => s !== 'moved');
  const [events, statuses] = [all.filter((s) => EVENT_WORDS[s]), all.filter((s) => !EVENT_WORDS[s])];
  const small = arena.readouts > 1.1;
  const matchup = hit.damage || hit.blocked ? effectWord(hit.effect) : null;
  const busy = all.length + (matchup || hit.roll?.edge ? 1 : 0) > (small ? LINES_SMALL : LINES);
  /** The size and colour of the number say most of it. */
  const word = busy && small && all.length ? null : matchup;
  const said = busy ? events.filter((s) => !PICTURED.includes(s)) : events;
  /** The die says it too. */
  const edge = hit.roll?.edge;
  const tone = { 2: 'super', '-2': 'weak' }[matchupOf(hit.effect)] ?? '';
  return (
    <div className={`sq-pop ${tone}`} style={{ left: x, top: y - 84, '--late': `${late}s` }}>
      {/* Every hit rolls, and the bar below shows them all. Out here a die says there was advantage or disadvantage. */}
      {hit.damage > 0 && <span className="sq-pop__damage">{hit.damage}{edge ? <Die value={hit.roll.kept} edge={edge} /> : null}</span>}
      {edge && !word && !busy ? <span className={`sq-pop__edge ${edge > 0 ? 'is-up' : 'is-down'}`}>{EDGE_WORD[edge]}</span> : null}
      {word && <span className="sq-pop__word">{word}</span>}
      {hit.blocked > 0 && <span className="sq-pop__block">{hit.blocked} blocked</span>}
      {hit.broke > 0 && <span className="sq-pop__shield">Shield −{hit.broke}</span>}
      {hit.heal > 0 && <span className="sq-pop__heal">+{hit.heal}</span>}
      {hit.shield > 0 && <span className="sq-pop__shield">+{hit.shield} shield</span>}
      {hit.ko && <span className="sq-pop__ko">Knocked out</span>}
      {said.map((s) => <span key={s} className="sq-pop__status">{EVENT_WORDS[s]}</span>)}
      {busy && statuses.length > 1
        ? <span className="sq-pop__row">{statuses.map((s) => <StatusBadge key={s} id={s} status={STATUSES[s]} />)}</span>
        : statuses.map((s) => <span key={s} className="sq-pop__status" style={{ '--s': STATUSES[s].hex }}><StatusIcon of={s} />{tick ? '' : ` ${STATUSES[s].label}`}</span>)}
    </div>
  );
}

/** Why someone does nothing, and a blow that hits nobody. */
const LOST = { stun: 'Stunned', paralyzed: 'Paralyzed', shunt: 'Shunted' };
function Said({ arena, beat, byUid }) {
  const why = beat.type === 'miss' ? null : beat.shunted ? 'shunt' : beat.paralyzed ? 'paralyzed' : 'stun';
  const { x, y } = why ? arena.unit(byUid.get(beat.actor)) : arena.centre(beat.cellSide, beat.cells[0]);
  return <div className="sq-pop" style={{ left: x, top: why ? y - 48 : y - 20 }}><span className="sq-pop__said" style={why ? { '--s': STATUSES[why].hex } : undefined}>{why ? LOST[why] : 'Miss!'}</span></div>;
}

/* ── FLOURISHES, for a few passives by name ──────────────────────── */

/** Paper confetti for Surprise! Spread by index, so it is the same every time. */
function Confetti() {
  const colours = ['#f472b6', '#facc15', '#38bdf8', '#4ade80', '#a78bfa', '#fb923c'];
  return range(70).map((i) => (
    <span
      key={i}
      className="sq-confetti"
      style={{ left: `${((i * 229) % 1600) / 16}%`, background: colours[i % 6], '--late': `${((i * 37) % 60) / 100}s`, '--spin': `${360 + ((i * 97) % 540)}deg`, '--drift': `${((i * 53) % 160) - 80}px` }}
    />
  ));
}

/** Punch Drunk: a shock wave over the sand, from whoever has it. */
function Shock({ arena, from }) {
  const { x, y } = arena.unit(from);
  return [0, 1].map((i) => <i key={i} className="sq-shock" style={{ left: x, top: y + 44, '--late': `${i * 0.14}s` }} />);
}

/** Soul Toll: the soul leaves whoever fell, and goes to whoever has it. */
function Soul({ arena, from, to }) {
  const [a, b] = [arena.unit(from), arena.unit(to)];
  return <span className="sq-soul" style={{ left: a.x, top: a.y, '--tx': `${b.x - a.x}px` }}><span style={{ '--ty': `${b.y - a.y}px` }}><StatusIcon of="soul" size={50} /></span></span>;
}

/** Moments with a picture of their own do without the usual burst. */
const PLAIN = new Set(['Soul Toll', 'Punch Drunk', 'Cake', 'Present', 'Last Bite', 'Septic Burst', 'Wear Down']);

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
  const lateOf = (unit) => (bolts && type === 'storm' ? Math.max(0, bolts.indexOf(unit.cell)) * 0.055 : 0);
  return <div className="sq-layer sq-numbers">{(type === 'stunned' || type === 'miss') && !gone.includes(beat.actor) && <Said arena={arena} beat={beat} byUid={byUid} />}{hits.map((h) => <Pop key={h.uid} arena={arena} hit={h} unit={byUid.get(h.uid)} tick={type === 'roundEnd' || beat.quick} late={lateOf(byUid.get(h.uid))} />)}</div>;
});

/**
 * Everything else a beat draws. It lies over the units but under their health bars, and it goes when
 * the next beat comes, so two effects are never on top of each other. `fallen` is the uid of whoever
 * was knocked out last.
 */
function Fx({ arena, beat, fallen }) {
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  const { type, move, hits, name } = beat;
  const actor = byUid.get(beat.actor);
  const landing = type === 'impact' || type === 'assist';
  const look = landing ? LOOKS[move.vfx] : null;
  const helping = type === 'effect' ? beat.cellSide === sideOf(beat.actor) : landing && move.attack === 'wild' && isHelp(beat);
  const colour = landing && !helping ? flying(move) : helping ? STATUSES.heart.hex : STATUSES[hits[0]?.statuses[0]]?.hex ?? STATUSES.poison.hex;
  const struck = landing ? hits.filter((h) => sideOf(h.uid) === beat.cellSide) : [];
  const { bolts } = beat;
  /** Celery scraping its blades: its hit says how that went. */
  const honed = name === 'Sharpen' ? hits[0]?.look : null;
  return (
    <div className="sq-layer sq-fx">
      {beat.shuffle && <Confetti />}
      {name === 'Punch Drunk' && <Shock arena={arena} from={actor} />}
      {name === 'Soul Toll' && byUid.has(fallen) && <Soul arena={arena} from={byUid.get(fallen)} to={actor} />}
      {look?.dust && (move.vfx === 'wave' ? beat.cells : [byUid.get(beat.target).cell]).map((cell, i) => <Dust key={cell} arena={arena} side={beat.cellSide} cell={cell} late={0.2 + i * 0.07} />)}
      {look?.travel && beat.target !== beat.actor && <Travel arena={arena} kind={look.travel} beat={beat} colour={colour} byUid={byUid} />}
      {look?.passage && <Passage kind={look.passage} arena={arena} beat={beat} byUid={byUid} />}
      {(look?.mark || look?.strike) && struck.filter((h) => !h.statuses.includes('dodged')).map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind={h.look ?? look.mark} strike={h.look ? null : look.strike} aimed={look.aimed} type={move.type} colour={colour} big={beat.special && struck.length === 1} />)}
      {bolts && <Lightning arena={arena} side={beat.cellSide} cells={bolts} warm={helping} main={type === 'storm'} blessed={actor.alive && helping ? [actor.cell] : []} />}
      {(type === 'storm' || (landing && move.attack === 'storm')) && <Flash strong={beat.full || landing} />}
      {landing && move.attack === 'storm' && <Uprush arena={arena} unit={actor} />}
      {honed && <Sharpening arena={arena} unit={actor} result={honed} />}
      {(type === 'fit' || honed === 'blunt') && <Fit arena={arena} unit={actor} small={type !== 'fit'} />}
      {type === 'fit' && <Saber arena={arena} side={beat.cellSide} missed />}
      {hits.filter((h) => h.stripped).map((h) => <Severed key={h.uid} arena={arena} unit={byUid.get(h.uid)} keys={h.stripped} />)}
      {hits.filter((h) => h.statuses.includes('reopened')).map((h) => <Severed key={h.uid} arena={arena} unit={byUid.get(h.uid)} keys={['heart']} />)}
      {hits.filter((h) => h.broke > 0).map((h) => <Shards key={h.uid} arena={arena} unit={byUid.get(h.uid)} />)}
      <Moments arena={arena} beat={beat} byUid={byUid} look={look} />
      {type === 'effect' && PLAIN.has(name) && !beat.quick && hits.map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind="burst" type="SPIRIT" colour={colour} />)}
      {hits.filter((h) => h.heal > 0).map((h) => <Rising key={h.uid} arena={arena} unit={byUid.get(h.uid)} />)}
    </div>
  );
}

export default memo(Fx);
