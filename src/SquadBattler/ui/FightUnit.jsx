/**
 * One unit on the fight stage. The art and the readout (health, charge, statuses)
 * are separate, so readouts can sit above every sprite and never be covered.
 */

import { memo } from 'react';
import { unitDef } from '../rules/simulate.js';
import { tagsOf } from '../data/passives.js';
import { STATUSES } from '../data/statuses.js';
import { cellCentre, unitCentre } from './layout.js';
import { rowOf } from '../rules/grid.js';
import { ACE_TEXT } from './describe.js';
import { Sprite } from './Parts.jsx';

/** Health bars are marked off in steps of this much, so a big pet looks big at a glance. */
const TICK = 50;

const poseFor = (unit, beat, hit) => {
  if (hit?.ko) return 'fall';
  if (!unit.alive) return 'gone';
  if (beat.actor === unit.uid) {
    if (beat.type === 'windup') return beat.special ? 'charge' : 'ready';
    if (beat.type === 'impact') return beat.move.attack === 'support' ? 'cast' : beat.move.attack === 'melee' || beat.move.vfx === 'bite' ? 'lunge' : 'shoot';
    if (beat.type === 'assist') return 'shoot';
    if (beat.type === 'stunned') return 'dizzy';
    if (beat.type === 'effect' || beat.type === 'hearts') return 'cast';
  }
  if (hit && (hit.damage || hit.blocked)) return 'hurt';
  if (hit && (hit.heal || hit.shield)) return 'cast';
  return 'idle';
};

function FightUnit({ unit, beat, index, target }) {
  const def = unitDef(unit.id);
  const { x, y, scale } = cellCentre(unit.side, unit.cell);
  const hit = beat.hits.find((h) => h.uid === unit.uid);
  const pose = poseFor(unit, beat, hit);
  const dir = unit.side === 0 ? 1 : -1;

  const vars = { '--dir': dir, '--k': scale };
  if (pose === 'lunge') {
    const to = unitCentre(target);
    vars['--dx'] = `${(to.x - x - dir * 118) / scale}px`;
    vars['--dy'] = `${(to.y - y) / scale}px`;
  }
  const front = pose === 'lunge' || pose === 'charge';

  return (
    <div className={`sq-unit sq-unit--${unit.side === 0 ? 'own' : 'foe'} is-${pose}`} style={{ left: x, top: y, zIndex: front ? 40 : 10 + rowOf(unit.cell), ...vars }}>
      {pose !== 'gone' && <span className="sq-unit__shadow" />}
      {unit.alive && beat.actor === unit.uid && <span className="sq-unit__ring" />}
      <div key={pose === 'idle' || pose === 'gone' ? pose : index} className="sq-unit__body">
        <Sprite def={def} side={unit.side} className="sq-unit__art" style={{ height: 158 * (def.size ?? 1) }} />
        {unit.shield > 0 && unit.alive && <span className="sq-unit__bubble" />}
      </div>
    </div>
  );
}

export const UnitReadout = memo(function UnitReadout({ unit, beat, allies }) {
  const def = unitDef(unit.id);
  const { x, y } = cellCentre(unit.side, unit.cell);
  const falling = beat.hits.some((h) => h.uid === unit.uid && h.ko);
  const full = unit.ready;
  const health = `${(unit.hp / unit.maxHp) * 100}%`;
  const badges = tagsOf({ ...unit, passives: def.passives }, allies);
  if (!unit.alive && !falling) return null;

  return (
    <div className={`sq-unit sq-unit--${unit.side === 0 ? 'own' : 'foe'}`} style={{ left: x, top: y }}>
      <div className="sq-plate">
        <span className={`sq-plate__name ${unit.ace ? 'is-ace' : ''}`} title={unit.ace ? ACE_TEXT : undefined}>{unit.ace && '♛ '}{def.name}</span>
        <span className={`sq-hp ${unit.hp / unit.maxHp < 0.35 ? 'is-low' : ''}`} style={{ '--tick': `${(TICK / unit.maxHp) * 100}%` }} title={`${unit.hp} of ${unit.maxHp} health`}>
          <span className="sq-hp__ghost" style={{ width: health }} />
          <span className="sq-hp__fill" style={{ width: health }} />
          {unit.shield > 0 && <span className="sq-hp__shield" style={{ width: `${Math.min(100, (unit.shield / unit.maxHp) * 100)}%` }} />}
          <span className="sq-hp__text">{unit.hp}{unit.shield > 0 && <i>+{unit.shield}</i>}</span>
        </span>
        <span className={`sq-charge ${full ? 'is-full' : ''}`} title={`Special charge ${Math.floor(unit.charge)} of 100`}><span style={{ width: `${unit.charge}%` }} /></span>
      </div>
      {unit.alive && (
        <div className="sq-tags">
          {full && <span className="sq-tag sq-tag--special" title="Its next action is its special">★</span>}
          {badges.map((badge) => <span key={badge.title} className="sq-tag sq-tag--guard" title={badge.title}>{badge.icon}</span>)}
          {Object.entries(unit.status).map(([key, amount]) => (
            <span key={key} className="sq-tag" style={{ '--s': STATUSES[key].hex }} title={`${STATUSES[key].label}. ${STATUSES[key].text}`}>
              {STATUSES[key].icon}{STATUSES[key].counted && <b>{amount}{key === 'counter' || key === 'heart' ? '/3' : ''}</b>}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

export default memo(FightUnit);
