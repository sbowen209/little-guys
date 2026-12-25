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

/** Health bars are marked off in steps of this much, so a big pet looks big at a glance. */
const TICK = 50;
/** Names with more letters than this are set smaller, to stay over their own cell. */
const LONG_NAME = 13;
/** How far from its target a unit stops when it charges in, side on and from below or above. */
const REACH = { wide: 118, tall: 92 };

/**
 * `pose` from poses.js. `turn` is a new number whenever it starts to move, so each movement plays
 * from the start. `towards` is the enemy cell it charges at.
 */
function FightUnit({ arena, id, side, cell, pose, turn, towards, acting, shielded }) {
  const def = unitDef(id);
  const { x, y, scale } = arena.centre(side, cell);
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
      {acting && <span className="sq-unit__ring" />}
      <div key={turn} className="sq-unit__body">
        <Sprite def={def} side={side} shown={158 * (def.size ?? 1) * scale * arena.scale} className="sq-unit__art" style={{ height: 158 * (def.size ?? 1) }} />
        {shielded && <span className="sq-unit__bubble" />}
      </div>
    </div>
  );
}

/** What a unit's little badges say: ready for its special, guarded, and every status. */
const badgesOf = (unit, guards) => [
  unit.ready && { key: 'special', icon: '★', kind: 'special', title: 'Its next action is its special' },
  ...guards.map(({ icon, title }) => ({ key: title, icon, kind: 'guard', title })),
  ...Object.entries(unit.status).map(([key, amount]) => {
    const { icon, hex, label, text, counted } = STATUSES[key];
    return { key, icon, hex, title: `${label}. ${text}`, count: counted && `${amount}${key === 'counter' || key === 'heart' ? '/3' : ''}` };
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
  const most = arena.readouts > 1.1 ? 3 : 6;
  const shown = badges.length > most ? badges.slice(0, most - 1) : badges;

  return (
    <div className={`sq-unit sq-unit--${unit.side === 0 ? 'own' : 'foe'}`} style={{ left: x, top: y }}>
      <div className="sq-plate" style={{ '--w': `${plate}px` }}>
        <span className={`sq-plate__name ${unit.ace ? 'is-ace' : ''} ${def.name.length > LONG_NAME ? 'is-long' : ''}`} title={unit.ace ? ACE_TEXT : undefined}>{unit.ace && '♛ '}{def.name}</span>
        <span className={`sq-hp ${health < 0.35 ? 'is-low' : ''}`} style={{ '--tick': `${(TICK / unit.maxHp) * 100}%` }} title={`${unit.hp} of ${unit.maxHp} health`}>
          <span className="sq-hp__ghost" style={{ transform: `scaleX(${health})` }} />
          <span className="sq-hp__fill" style={{ transform: `scaleX(${health})` }} />
          {unit.shield > 0 && <span className="sq-hp__shield" style={{ width: `${Math.min(100, (unit.shield / unit.maxHp) * 100)}%` }} />}
          <span className="sq-hp__text">{unit.hp}{unit.shield > 0 && <i>+{unit.shield}</i>}</span>
        </span>
        <span className={`sq-charge ${unit.ready ? 'is-full' : ''}`} title={`Special charge ${Math.floor(unit.charge)} of 100`}><span style={{ transform: `scaleX(${unit.charge / 100})` }} /></span>
      </div>
      {badges.length > 0 && (
        <div className="sq-tags">
          {shown.map(({ key, icon, hex, kind, title, count }) => (
            <span key={key} className={`sq-tag ${kind ? `sq-tag--${kind}` : ''}`} style={hex ? { '--s': hex } : undefined} title={title}>{icon}{count && <b>{count}</b>}</span>
          ))}
          {shown.length < badges.length && <span className="sq-tag sq-tag--more" title={badges.slice(shown.length).map((b) => b.title).join(' ')}>+{badges.length - shown.length}</span>}
        </div>
      )}
    </div>
  );
}, sameReadout);

export default memo(FightUnit);
