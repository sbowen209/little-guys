/**
 * Everything about one unit at this moment of a fight: what is on it and what that does, its
 * special, and its passives. A mouse brings it up beside the unit (UnitCard), a tap in a sheet.
 */

import { unitDef } from '../rules/simulate.js';
import { flat, statsAt } from '../rules/levels.js';
import { rowOf } from '../rules/grid.js';
import { STATUSES, kindOf, sayOf } from '../data/statuses.js';
import { PASSIVES, textOf } from '../data/passives.js';
import { ROLES, roleText } from '../data/roles.js';
import { ATTACK_TEXT, STATUS_ORDER, isHit, moveEffects, percent, powerText, shapeText } from './describe.js';
import { AceTag, AttackChip, RoleChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import Badge from './Badge.jsx';
import { countsOf, shownAs } from './poses.js';

/** With a high Void Level somebody can be far above what you meet otherwise. */
const HIGHEST_LEVEL = 40;
/** A fight's beats do not carry levels, but only one level gives this much health. A pet that was knighted
 * says what it had at first. Old recordings may match none. */
const levelOf = (def, { maxHp, firstHp = maxHp, ace }) => {
  for (let level = 1; level <= HIGHEST_LEVEL; level += 1) if (statsAt(def, level, ace).hp === firstHp) return level;
  return null;
};

function Status({ id, icon = id, hex, kind = 'good', label, amount, children }) {
  return (
    <li>
      <Badge icon={icon} hex={hex} kind={kind} className={icon === 'special' ? 'sq-badge--special' : ''} />
      <p><b>{label}{amount ? ` ${amount}` : ''}</b> {children}</p>
    </li>
  );
}

/** `guards` are the badges its passives earn it where it stands (poses.js), and `ground` is the special square it stands on. */
export function UnitInfo({ unit, guards = [], ground = null }) {
  const def = unitDef(unit.id);
  const level = def.decoy ? null : levelOf(def, unit);
  const { might } = statsAt(def, level ?? 1, unit.ace);
  const { special: move } = def;
  const statuses = STATUS_ORDER.filter((key) => key in unit.status);
  const nothing = !statuses.length && !unit.shield && !guards.length && !unit.ready && !countsOf(unit).length && !ground;
  return (
    <div className={`sq-info sq-info--${unit.side === 0 ? 'own' : 'foe'}`}>
      <header>
        <Sprite def={shownAs(unit)} side={unit.side} className="sq-panel__art" />
        <div>
          <h2>{def.name}{level && <small>Level {level}</small>}</h2>
          <p className="sq-move__chips">{def.role && <RoleChip role={def.role} />}<TypeChip type={def.defenceType} />{unit.ace && <AceTag />}</p>
          <p className="sq-info__meters"><span>Health <b>{unit.hp}</b> of {unit.maxHp}</span>{!def.decoy && !def.special?.none && <span>Special charge <b>{Math.floor(unit.charge)}</b> of 100</span>}</p>
        </div>
      </header>

      <div className="sq-info__body">
        <section>
          <h3>Right now</h3>
          {!unit.alive ? <p>{unit.fading ? 'Knocked out, with one last turn to come.' : 'Knocked out.'}</p> : unit.fading ? <p>On its last turn. It goes down when that is over.</p> : nothing ? <p>Nothing is affecting it.</p> : (
            <ul className="sq-info__statuses">
              {unit.ready && <Status id="special" hex="#d9940f" label="Special ready.">Its next action is {move.name}.</Status>}
              {ground && <Status id={ground.icon} hex={ground.hex} kind={ground.good ? 'good' : 'weak'} label={`${ground.name}.`}>{ground.text}</Status>}
              {unit.shield > 0 && <Status id="shield" hex="#2f9fe0" label="Shield" amount={unit.shield}>Blocks that much damage.</Status>}
              {countsOf(unit).map(({ id: key, count, tally: { icon, hex, label, most, say } }) => {
                return <Status key={key} id={key} icon={icon} hex={hex} label={label} amount={`${count}${most ? ` of ${most}` : ''}.`}>{say(count, (n) => flat({ might }, n))}.</Status>;
              })}
              {guards.map(({ title, icon }) => <Status key={title} id={icon} hex="#c2410c" label={`${title.split(':')[0]}.`}>{title.split(': ')[1]?.replace(/^./, (c) => c.toUpperCase())}.</Status>)}
              {statuses.map((key) => {
                const { label, hex, counted } = STATUSES[key];
                return <Status key={key} id={key} hex={hex} kind={kindOf(key)} label={counted ? label : `${label}.`} amount={counted ? `${unit.status[key]}.` : ''}>{sayOf(key, unit)}</Status>;
              })}
            </ul>
          )}
        </section>

        {def.specials && <section>
          <h3>Specials</h3>
          <p>One of these every turn, at random, after its basic attack. Never the same one twice in a row.</p>
          {def.specials.map((one) => <p key={one.name}><strong>{one.name}.</strong> {powerText(one)}, {shapeText(one).replace(/^./, (c) => c.toLowerCase())}. {moveEffects(one, might).join('. ')}.</p>)}
        </section>}
        {def.special?.none && !def.decoy ? null : def.decoy ? <section><h3>Decoy</h3><p>Covers whoever stands in front of or behind it, but takes no turns. A squad with nothing else standing has lost.</p></section> : <section>
          <h3>Special</h3>
          <p className="sq-special"><strong>{move.name}</strong>{powerText(move) && <span>{powerText(move)}</span>}</p>
          <div className="sq-move__chips">
            {isHit(move) && <TypeChip type={move.type} kind={def.kind} />}<AttackChip attack={move.attack} />
            {move.attack === 'wild'
              ? <span className="sq-move__shape">{ATTACK_TEXT.wild}</span>
              : <span className="sq-move__shape"><ShapeIcon shape={move.shape} own={(move.attack === 'support') === (unit.side === 0)} help={move.attack === 'support'} size={18} />{shapeText(move)}</span>}
          </div>
          {moveEffects(move, might).length > 0 && <p>{moveEffects(move, might).join('. ')}.</p>}
          {unit.alive && unit.odds > 0 && unit.odds < 1 && <p>If it rolls enough charge, its next action is its special. The chance is {percent(unit.odds)}.</p>}
        </section>}

        {def.minion && <section><h3>Minion</h3><p>It takes turns and can be hit, but it is not a pet: heals that pick someone pass it by, and a squad with nobody else standing has lost.</p></section>}
        {def.passives.length > 0 && <section>
          <h3>Passives</h3>
          {def.passives.map((key) => <p key={key}><strong>{PASSIVES[key].name}{PASSIVES[key].name.endsWith('!') ? '' : '.'}</strong> {textOf(key, might, unit.swamp)}</p>)}
          {def.role && <p className="sq-info__role"><strong>{ROLES[def.role].label}.</strong> {roleText(def, might)}</p>}
        </section>}
      </div>
    </div>
  );
}

/** Room for two columns, so even a pet with a lot on it fits. */
const WIDEST = 610;
const EDGE = 10;

/** The same beside the unit, on the side with more room, for a mouse that rests on it. */
export function UnitCard({ arena, unit, guards, ground }) {
  const wide = arena.width * arena.scale;
  const x = arena.unit(unit).x * arena.scale;
  const left = x < wide / 2;
  const reach = 88 * arena.scale;
  const room = (left ? wide - x : x) - reach - EDGE;
  const line = arena.tall ? 'center' : ['flex-start', 'center', 'flex-end'][rowOf(unit.cell)];
  return (
    <div className="sq-hovercard" style={{ justifyContent: line, width: Math.min(WIDEST, room), ...(left ? { left: x + reach } : { right: wide - x + reach }) }}>
      <UnitInfo unit={unit} guards={guards} ground={ground} />
    </div>
  );
}
