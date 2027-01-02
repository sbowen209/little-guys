/**
 * One unit in the arena. The art and the readout (health, charge, statuses) are separate, so
 * readouts can sit above every sprite and never be covered, but by the head of one that `looms` (tuckedBy in poses.js). Every beat brings ten new units, so
 * both are only drawn again when something about theirs has changed.
 */

import { memo } from 'react';
import { unitDef } from '../rules/simulate.js';
import { STATUSES, kindOf, sayOf } from '../data/statuses.js';
import { TUNING } from '../rules/tuning.js';
import { ACE_TEXT, STATUS_ORDER, briefName, typeMeta } from './describe.js';
import { ARMS, HEIGHT, VAST, countsOf, depthAt, heightOf, REACH, shownAs } from './poses.js';
import { depthOf } from '../rules/grid.js';
import Badge from './Badge.jsx';
import { Sprite } from './Parts.jsx';
import { Ascended, Egg, IceBlock, Worn } from './Worn.jsx';
import StatusIcon from './StatusIcon.jsx';
import { Orb, Rider, Vines } from './Swamp.jsx';
import { Coils } from './Mire.jsx';
import { Shroud } from './Sorrow.jsx';
import { TYPES } from './shapes.js';

/** Health bars are marked off in steps of this much, so a big pet looks big at a glance. */
const TICK = 100;
/** A name shares its bar with the health, so one with more letters than this is set smaller: sooner on a `narrow` bar. */
const LONG_NAME = 11;
const LONG_ON_NARROW = 9;
const NARROW = 150;
const [NAME, NAME_LONG] = [16, 13.5];
/** What a bar needs besides the name: its edges, the room for the emblem, and the health with every digit it can have. */
const taken = (maxHp) => 26.5 + 7.2 * String(maxHp).length;
/** How wide a crown is, for letters 1 high. */
const CROWN = 1.2;

const widths = new Map();
/** How wide a name is in letters 1 high. */
const widthOf = (name) => {
  if (!widths.has(name)) {
    const pen = document.createElement('canvas').getContext('2d');
    pen.font = `700 100px ${getComputedStyle(document.querySelector('.sq-root')).fontFamily}`;
    widths.set(name, pen.measureText(name).width / 100);
  }
  return widths.get(name);
};
/**
 * How large a name is on its bar, and whether its crown fits. The health number is never pushed out of it: on a narrow
 * bar the crown goes first, and an Ace still has its gold rim and gold name. Then the letters get smaller.
 */
const fitted = ({ name, ace, plate, maxHp }) => {
  const room = plate - taken(maxHp);
  const long = name.length + (ace ? 2 : 0) > (plate < NARROW ? LONG_ON_NARROW : LONG_NAME);
  const size = Math.min(long ? NAME_LONG : NAME, room / widthOf(name));
  return { crown: ace && (widthOf(name) + CROWN) * size <= room, style: { fontSize: `${size.toFixed(1)}px` }, long };
};
/** Onto a free cell it goes all the way, and so does what floats over somebody. In an ambush it is as far past its target. Whoever is two squares large stops sooner. */
const reachOf = (pose, tall, isVast) => (['leap', 'float'].includes(pose) ? 0 : (tall ? REACH.tall : REACH.wide) * (pose === 'ambush' ? -1 : isVast ? 1.5 : 1));
/** The nearest to the side of the arena an ambush comes down. */
const AMBUSH_EDGE = 165;

/**
 * `pose` from poses.js. `turn` is a new number whenever it starts to move, so each movement plays
 * from the start. `towards` is the enemy cell it charges at. `worn` lists what it wears on its body
 * for its statuses, `flight` is the way it is thrown (flightOf in poses.js), and `fury` is how angry Squash is. `def` is its card, or what a status has made of it (all from
 * poses.js). `out` is the cell of the other grid it is in for a moment. `stone` while it is Petrified, and `ice` while it is Frozen. `fading` while it is on a last turn, or waiting for it, and `egg` when it left one.
 * `light` is 'alone' for only the light round a Super Simian, and 'without' for everything else: the bar above one that `looms` is between the two.
 * `rider` has the Viralphages that live in it, as 'id id', `champion` the type it is a champion of, and `rooted` while it has Ingrain. `also` is the other cell of somebody who
 * stands in two, `wrapped` while somebody of the other side has it over there ('mist' for one of Sorrow's Children), and `veiled` while nobody can see it.
 */
/** The picture it had, while it turns from one into another: up into the air, and down again. */
const beforeOf = (pose, { id }) => (pose === 'levitate' ? unitDef(id) : pose === 'touchdown' ? shownAs({ id, status: { aloft: 1 } }) : null);

function FightUnit({ arena, def, side, cell, out = null, pose, turn, towards, flight, acting, shielded, ready, worn, fury, ascended, stone, ice, fading, egg, rider = null, champion = null, rooted = false, also = null, wrapped = false, veiled = false, light = null }) {
  const place = arena.unit({ side, cell, also, out });
  const { x, y, scale, tallest } = place;
  const isVast = Boolean(def.spans);
  const hovers = pose !== 'gone' && (def.hovers === true || (def.hovers === 'backline' && depthOf(cell) === 0));
  const high = hovers && def.hovers === 'backline';
  const before = beforeOf(pose, def);
  const sink = def.sink ?? 0;
  const height = heightOf(def, place, high);
  const ahead = arena.ahead(side);

  const vars = { '--dir': side === 0 ? 1 : -1, '--fx': ahead.x, '--fy': ahead.y, '--k': scale };
  if (towards) {
    const to = towards < 0 ? arena.centre(side, -towards) : arena.centre(1 - side, towards);
    const reach = reachOf(pose, arena.tall, isVast);
    // Behind somebody at the back there is little room: whoever ambushes them stays on the screen.
    const lands = pose === 'ambush' ? Math.max(AMBUSH_EDGE, Math.min(arena.width - AMBUSH_EDGE, to.x - ahead.x * reach)) : to.x - ahead.x * reach;
    vars['--dx'] = `${(lands - x) / scale}px`;
    vars['--dy'] = `${(to.y - y - ahead.y * reach) / scale}px`;
  }
  if (flight) {
    const way = flight.split(' ').map((n) => `${(Number(n) / scale).toFixed(1)}px`);
    ['--ax', '--ay', '--bx', '--by', '--cx', '--cy'].slice(0, way.length).forEach((key, i) => { vars[key] = way[i]; });
    vars['--arms'] = `${ARMS}px`;
  }
  const front = Boolean(towards || flight) || pose === 'charge';
  const raging = worn.includes('tantrum');

  if (light === 'alone') {
    return (
      <div className={`sq-unit sq-unit--${side === 0 ? 'own' : 'foe'} is-${pose} ${towards ? 'is-out' : ''} ${fading ? 'is-fading' : ''}`} style={{ left: x, top: y, zIndex: flight || front ? 40 : depthAt(y) - 2, ...vars }}>
        <div key={turn} className="sq-unit__body"><Ascended height={height} /></div>
      </div>
    );
  }

  return (
    <div className={`sq-unit sq-unit--${side === 0 ? 'own' : 'foe'} is-${pose} ${raging ? 'is-raging' : ''} ${towards ? 'is-out' : ''} ${stone ? 'is-stone' : ''} ${ice ? 'is-ice' : ''} ${fading ? 'is-fading' : ''} ${hovers ? 'is-hovering' : ''} ${high ? 'is-high' : ''} ${isVast ? 'is-vast' : ''} ${wrapped ? 'is-wrapped' : ''} ${veiled ? 'is-veiled' : ''}`} style={{ left: x, top: y, zIndex: flight || (out && !wrapped) ? 45 : front ? 40 : depthAt(y), ...vars }}>
      {pose !== 'gone' && <span className="sq-unit__shadow" />}
      {ready && <span className="sq-unit__glow" />}
      {acting && <span className="sq-unit__ring" />}
      {egg && <Egg />}
      {rooted && <Vines />}
      <div key={turn} className="sq-unit__body">
        {raging && <span className="sq-unit__fury" />}
        {ascended && light !== 'without' && <Ascended height={height} />}
        {wrapped && (wrapped === 'mist' ? <Shroud height={height} /> : <Coils height={height} />)}
        {fading && <span className="fm-spite" />}
        <Sprite def={def} side={side} shown={height * scale * arena.scale} className="sq-unit__art" style={{ height, marginBottom: -sink, ...((def.wide || def.tall) && { scale: `${def.wide ?? 1} ${def.tall ?? 1}`, transformOrigin: '50% 100%' }), ...(isVast && { maxWidth: VAST }), ...(def.looms && { maxWidth: 'none' }) }} />
        {before && <Sprite def={before} side={side} shown={height * scale * arena.scale} className="sq-unit__art gy-before" style={{ height: Math.min(HEIGHT * before.size, tallest / scale) }} />}
        {rider?.split(' ').map((id, i) => <Rider key={id} id={id} nth={i} height={height} />)}
        {champion && <Orb type={champion} height={height} />}
        {wrapped && (wrapped === 'mist' ? <Shroud height={height} front /> : <Coils height={height} front />)}
        {ice && <IceBlock height={Math.min(height - sink, 172)} />}
        {shielded && <span className="sq-unit__bubble" style={{ '--h': `${Math.max(height - sink, Math.min(height + 6, 166))}px` }} />}
        {(worn || fury > 0) && <Worn wears={worn} fury={fury} height={height - sink} room={Math.min(16, Math.round(tallest / scale + sink + (def.looms ? place.over / scale : 0) - height))} />}
      </div>
      {rooted && <Vines front />}
    </div>
  );
}

/** The type a unit attacks with, on a coin at the near end of its bars. */
const Emblem = ({ type }) => {
  const { hex, from, d, line } = TYPES[type];
  return <span className="sq-emblem" style={{ '--type': hex, '--type-from': from }} title={`Attacks as ${typeMeta(type).label}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} className={line ? 'is-line' : ''} fillRule="evenodd" /></svg></span>;
};

/** Punch Drunk is the same for everyone, so it is said once, up in the bar. */
const ORDER = STATUS_ORDER.filter((key) => key !== 'punch_drunk');
/** These count up to something, and show how far along they are as a ring. */
const RINGS = { counter: TUNING.STUN_COUNTERS, heart: TUNING.HEART_COUNTERS };

/** What a unit's badges say: ready for its special, what its passives count up, shielded, guarded, and every status. */
const badgesOf = (unit, guards) => [
  unit.ready && { key: 'special', icon: 'special', look: 'sq-badge--special', title: 'Its next action is its special' },
  ...countsOf(unit).filter(({ tally }) => !tally.quiet)
    .map(({ id, count, tally: { icon, hex, label, most, ring } }) => ({ key: id, icon, hex, count: ring ? count : Math.max(count, 0), of: ring ? most : 0, always: true, title: `${label}: ${count}${most ? ` of ${most}` : ''}` })),
  ...guards.map(({ title, icon }) => ({ key: icon, icon, hex: '#c2410c', title })),
  unit.shield > 0 && { key: 'shield', icon: 'shield', hex: '#2f9fe0', count: unit.shield, title: `Shield. Blocks ${unit.shield} damage` },
  ...ORDER.filter((key) => key in unit.status).map((key) => {
    const { hex, label, counted } = STATUSES[key];
    const amount = unit.status[key];
    return { key, icon: key, hex, kind: kindOf(key), title: `${label}${counted ? ` ${amount}` : ''}. ${sayOf(key, unit)}`, of: key === 'counter' ? unitDef(unit.id).stunsAt ?? RINGS.counter : RINGS[key], count: counted ? amount : 0 };
  }),
].filter(Boolean);

/**
 * The badges stand between the bars of whoever is above and the unit's own, as high as they can: the space over a pet's
 * tail is free, and lower down is its body. The size of one, with the gap under it, how high they start at most, and how
 * much larger they get on a small screen (.sq-tags in fight.css).
 */
const BADGE = { step: 31, gap: 3, high: 124, foot: 35, grown: 1.4 };
/** How far from the middle of a unit they stand, with one column and with two, and how wide two are. */
const [BESIDE, BESIDE_TWO, TWO_WIDE] = [70, 64, 70];
/** And how much further out next to somebody who is two squares large. */
const ASIDE_VAST = 62;
/**
 * How many fit under each other, where they start and how far out they stand. With the squads one
 * above the other there is room for a second column, that stays on the screen.
 */
const roomFor = (arena, side, { x, tallest }, isVast) => {
  const more = isVast ? ASIDE_VAST : 0;
  const grown = Math.min(arena.readouts, BADGE.grown);
  const high = Math.min(BADGE.high, tallest - 50);
  const rows = Math.max(1, Math.floor(((high + BADGE.foot) / grown + BADGE.gap) / BADGE.step));
  if (!arena.tall) return { high, rows, most: Math.min(4, rows), out: BESIDE + more };
  return { high, rows, most: Math.min(4, rows * 2), out: Math.min(BESIDE_TWO + more, (side === 0 ? x : arena.width - x) - TWO_WIDE * grown) };
};

const SHOWN = ['phage', 'cell', 'also', 'out', 'entering', 'hp', 'shield', 'charge', 'ready', 'alive', 'away', 'fading'];
const sameReadout = (a, b) => a.arena === b.arena && a.pace === b.pace && a.falling === b.falling && a.guards.length === b.guards.length
  && SHOWN.every((key) => a.unit[key] === b.unit[key]) && JSON.stringify([a.unit.status, a.unit.tallies]) === JSON.stringify([b.unit.status, b.unit.tallies]);

/** `falling` keeps the readout up while its unit is being knocked out, and `pace` moves it as fast as its unit when that is not the usual way. */
export const UnitReadout = memo(function UnitReadout({ arena, unit, falling, guards, pace = '' }) {
  const def = unitDef(unit.id);
  const place = arena.unit(unit);
  const { x, y, plate } = place;
  if (unit.away === 'host' || (unit.entering && unit.alive) || (!unit.alive && !unit.fading && !falling)) return null;
  const health = unit.hp / unit.maxHp;
  const badges = unit.alive && !unit.away ? badgesOf(unit, guards) : [];
  // Where they do not all fit, the last one says how many more there are. The card has them all.
  const { high, rows, most, out } = roomFor(arena, unit.side, place, Boolean(def.spans));
  const name = def.brief ?? briefName(def.name);
  const { crown, long, style } = fitted({ name, ace: unit.ace, plate, maxHp: unit.maxHp });
  const shown = badges.length > most ? badges.slice(0, most - 1) : badges;
  /** Its attack and its special have the same type. */
  const type = unit.decoy ? null : unit.champion ?? def.special.type;
  const charging = unit.status.tantrum ? 'is-spent' : unit.status.shunt ? 'is-locked' : unit.ready ? 'is-full' : unit.status.energized ? 'is-doubled' : '';

  return (
    <div className={`sq-unit sq-unit--${unit.side === 0 ? 'own' : 'foe'} ${unit.fading ? 'is-fading' : ''} ${unit.away ? 'is-away-for-now' : ''} ${pace}`} style={{ left: x, top: y }}>
      <div className={`sq-plate ${unit.ace ? 'is-ace' : ''} ${unit.phage ? 'is-infested' : ''} ${type ? 'has-emblem' : ''}`} style={{ '--w': `${plate}px` }} title={unit.phage ? `${unitDef(unit.phage).name} lives in it` : unit.ace ? ACE_TEXT : undefined}>
        <span className={`sq-hp ${health < 0.35 ? 'is-low' : ''}`} style={{ '--tick': `${(TICK / unit.maxHp) * 100}%` }}>
          <span className="sq-hp__ghost" style={{ transform: `scaleX(${health})` }} />
          <span className="sq-hp__fill" style={{ transform: `scaleX(${health})` }} />
          {unit.shield > 0 && <span className="sq-hp__shield" style={{ width: `${Math.min(100, (unit.shield / unit.maxHp) * 100)}%` }} />}
          <span className={`sq-hp__name ${long ? 'is-long' : ''}`} style={style}>{crown && <i aria-hidden="true">♛</i>}{name}</span>
          <span className="sq-hp__number" title={`${unit.hp} of ${unit.maxHp} health`}>{unit.hp}</span>
        </span>
        {!unit.decoy && !def.special?.none && (
          <span className={`sq-charge ${charging}`} title={unit.status.tantrum ? 'No more special charge in this fight' : `Special charge ${Math.floor(unit.charge)} of 100`}><span style={{ transform: `scaleX(${unit.charge / 100})` }} /></span>
        )}
        {type && <Emblem type={type} />}
        {unit.status.shunt && <span className="sq-padlock" title={`Shunt. ${STATUSES.shunt.text}`}><StatusIcon of="shunt" /></span>}
      </div>
      {badges.length > 0 && (
        <div className="sq-tags" style={{ top: -high, [unit.side === 0 ? 'right' : 'left']: out, '--rows': rows }}>
          {shown.map(({ key, look, ...badge }) => <Badge key={key} className={look} {...badge} />)}
          {shown.length < badges.length && <span className="sq-badge sq-badge--weak sq-badge--more" title={badges.slice(shown.length).map((b) => b.title).join(' ')}><span>+{badges.length - shown.length}</span></span>}
        </div>
      )}
    </div>
  );
}, sameReadout);

export default memo(FightUnit);
