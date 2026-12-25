/**
 * One unit in the arena. The art and the readout (health, charge, statuses) are separate, so
 * readouts can sit above every sprite and never be covered. Every beat brings ten new units, so
 * both are only drawn again when something about theirs has changed.
 */

import { memo } from 'react';
import { unitDef } from '../rules/simulate.js';
import { STATUSES } from '../data/statuses.js';
import { ACE_TEXT } from './describe.js';
import { Sprite } from './Parts.jsx';
import StatusIcon from './StatusIcon.jsx';

/** Health bars are marked off in steps of this much, so a big pet looks big at a glance. */
const TICK = 50;
/** A name shares its bar with the health, so one with more letters than this is set smaller. */
const LONG_NAME = 11;
/** And one with more than this goes by its last word. The two hellhounds do not look alike. */
const LONGEST_NAME = 14;
/** How tall a pet of size 1 is drawn, if there is room for it. */
const HEIGHT = 158;
/** How far from its target a unit stops when it charges in, side on and from below or above. */
const REACH = { wide: 118, tall: 92 };

const FLAMES = [0, 1, 2].map((i) => (
  <svg key={i} viewBox="-12 -20 24 36"><path d="M0-18C7-9 11-3 11 5A11 11 0 0 1-11 5C-11-3-5-6 0-18Z" fill="#f97316" /><path d="M0-7C4-2 6 2 6 7A6 6 0 0 1-6 7C-6 2-2 0 0-7Z" fill="#ffe07a" /></svg>
));
const STARS = [0, 1, 2].map((i) => <StatusIcon key={i} of="special" size={24} />);

/**
 * `pose` from poses.js. `turn` is a new number whenever it starts to move, so each movement plays
 * from the start. `towards` is the enemy cell it charges at. `aura` lists what it shows on its body:
 * 'burn', 'poison' and 'stun', and 'ready' while its special is.
 */
function FightUnit({ arena, id, side, cell, pose, turn, towards, acting, shielded, aura }) {
  const def = unitDef(id);
  const { x, y, scale, tallest } = arena.centre(side, cell);
  // Never so tall that its head is behind the bars of whoever stands above it.
  const height = Math.min(HEIGHT * (def.size ?? 1), tallest / scale);
  const ahead = arena.ahead(side);

  const vars = { '--dir': side === 0 ? 1 : -1, '--fx': ahead.x, '--fy': ahead.y, '--k': scale };
  if (pose === 'lunge') {
    const to = arena.centre(1 - side, towards);
    const reach = arena.tall ? REACH.tall : REACH.wide;
    vars['--dx'] = `${(to.x - x - ahead.x * reach) / scale}px`;
    vars['--dy'] = `${(to.y - y - ahead.y * reach) / scale}px`;
  }
  const front = pose === 'lunge' || pose === 'charge';

  return (
    <div className={`sq-unit sq-unit--${side === 0 ? 'own' : 'foe'} is-${pose}`} style={{ left: x, top: y, zIndex: front ? 40 : 10 + Math.round(y / 100), ...vars }}>
      {pose !== 'gone' && <span className="sq-unit__shadow" />}
      {aura.includes('ready') && <span className="sq-unit__glow" />}
      {acting && <span className="sq-unit__ring" />}
      <div key={turn} className="sq-unit__body">
        <Sprite def={def} side={side} shown={height * scale * arena.scale} className="sq-unit__art" style={{ height }} />
        {shielded && <span className="sq-unit__bubble" style={{ '--h': `${Math.min(height + 6, 166)}px` }} />}
        {aura.includes('burn') && <span className="sq-flames">{FLAMES}</span>}
        {aura.includes('poison') && <span className="sq-fumes"><i /><i /><i /></span>}
        {aura.includes('stun') && <span className="sq-stars" style={{ bottom: height - 12 }}>{STARS}</span>}
      </div>
    </div>
  );
}

/** The most pressing first, for when there is no room for them all. Punch Drunk is the same for everyone, so it is said once, up in the bar. */
const ORDER = ['stun', 'stunt', 'curse', 'paralyzed', 'burn', 'poison', 'bleed', 'rend', 'sliced', 'damp', 'disadvantage', 'counter', 'fade', 'zaptap', 'powerful', 'advantage', 'energized', 'soul', 'heart'];
/** These count up to three, and show it as studs. */
const STUDDED = ['counter', 'heart'];

/** What a unit's little badges say: ready for its special, shielded, guarded, and every status. */
const badgesOf = (unit, guards) => [
  unit.ready && { key: 'special', title: 'Its next action is its special' },
  ...guards.map(({ title }) => ({ key: 'guard', title })),
  unit.shield > 0 && { key: 'shield', count: unit.shield, title: `Shield. Blocks ${unit.shield} damage` },
  ...ORDER.filter((key) => key in unit.status).map((key) => {
    const { hex, label, text, counted, good } = STATUSES[key];
    const amount = unit.status[key];
    return { key, hex, good, title: `${label}${counted ? ` ${amount}` : ''}. ${text}`, studs: STUDDED.includes(key) ? amount : 0, count: counted && !STUDDED.includes(key) && amount > 1 && amount };
  }),
].filter(Boolean);

const SHOWN = ['cell', 'hp', 'shield', 'charge', 'ready', 'alive'];
const sameReadout = (a, b) => a.arena === b.arena && a.falling === b.falling && a.guards.length === b.guards.length
  && SHOWN.every((key) => a.unit[key] === b.unit[key]) && JSON.stringify(a.unit.status) === JSON.stringify(b.unit.status);

/** `falling` keeps the readout up while its unit is being knocked out. */
export const UnitReadout = memo(function UnitReadout({ arena, unit, falling, guards }) {
  const def = unitDef(unit.id);
  const { x, y, plate } = arena.unit(unit);
  if (!unit.alive && !falling) return null;
  const health = unit.hp / unit.maxHp;
  const badges = unit.alive ? badgesOf(unit, guards) : [];
  // Readouts are drawn larger on a small screen, so fewer badges fit beside a unit. A tap shows them all.
  const most = arena.readouts > 1.1 ? 3 : 4;
  const name = def.name.length > LONGEST_NAME ? def.name.split(' ').at(-1) : def.name;
  const shown = badges.length > most ? badges.slice(0, most - 1) : badges;

  return (
    <div className={`sq-unit sq-unit--${unit.side === 0 ? 'own' : 'foe'}`} style={{ left: x, top: y }}>
      <div className={`sq-plate ${unit.ace ? 'is-ace' : ''}`} style={{ '--w': `${plate}px` }} title={unit.ace ? ACE_TEXT : undefined}>
        <span className={`sq-hp ${health < 0.35 ? 'is-low' : ''}`} style={{ '--tick': `${(TICK / unit.maxHp) * 100}%` }}>
          <span className="sq-hp__ghost" style={{ transform: `scaleX(${health})` }} />
          <span className="sq-hp__fill" style={{ transform: `scaleX(${health})` }} />
          {unit.shield > 0 && <span className="sq-hp__shield" style={{ width: `${Math.min(100, (unit.shield / unit.maxHp) * 100)}%` }} />}
          <span className={`sq-hp__name ${name.length + (unit.ace ? 2 : 0) > LONG_NAME ? 'is-long' : ''}`}>{unit.ace && <i aria-hidden="true">♛</i>}{name}</span>
          <span className="sq-hp__number" title={`${unit.hp} of ${unit.maxHp} health`}>{unit.hp}</span>
        </span>
        <span className={`sq-charge ${unit.ready ? 'is-full' : ''}`} title={`Special charge ${Math.floor(unit.charge)} of 100`}><span style={{ transform: `scaleX(${unit.charge / 100})` }} /></span>
      </div>
      {badges.length > 0 && (
        <div className="sq-tags">
          {shown.map(({ key, hex, good, title, count, studs }) => (
            <span key={key} className={`sq-tag ${hex ? (good ? 'is-good' : 'is-bad') : `sq-tag--${key}`}`} style={hex ? { '--s': hex } : undefined} title={title}>
              <StatusIcon of={key} />
              {count && <b>{count}</b>}
              {studs > 0 && <span className="sq-tag__studs">{[1, 2, 3].map((n) => <i key={n} className={n <= studs ? 'is-on' : ''} />)}</span>}
            </span>
          ))}
          {shown.length < badges.length && <span className="sq-tag sq-tag--more" title={badges.slice(shown.length).map((b) => b.title).join(' ')}>+{badges.length - shown.length}</span>}
        </div>
      )}
    </div>
  );
}, sameReadout);

export default memo(FightUnit);
