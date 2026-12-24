/** Everything around the fight: both sides' health, the round, what is happening now, the log and the controls. */

import { useEffect, useRef } from 'react';
import { SHAPES } from '../rules/grid.js';
import { unitDef } from '../rules/simulate.js';
import { STATUSES } from '../data/statuses.js';
import { EVENT_WORDS, effectWord, shapeText } from './describe.js';
import { AttackChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import { SPEEDS } from './usePlayback.js';

const SIDE = ['own', 'foe'];
const total = (units, key) => units.reduce((n, u) => n + u[key], 0);

/* ── TOP: WHO IS WINNING ─────────────────────────────────────────── */

function Face({ unit, acting }) {
  const def = unitDef(unit.id);
  const state = !unit.alive ? 'is-down' : acting ? 'is-acting' : unit.acted ? 'has-acted' : '';
  const said = !unit.alive ? 'knocked out' : acting ? 'acting now' : unit.acted ? 'has acted this round' : 'still to act this round';
  return <span className={`sq-face sq-face--${SIDE[unit.side]} ${state}`} title={`${def.name}: ${said}`}><Sprite def={def} side={unit.side} /></span>;
}

/** One side's name, its health added up, and who has yet to act this round. */
function SidePanel({ side, name, units, actor }) {
  const [hp, max] = [total(units, 'hp'), total(units, 'maxHp')];
  const width = `${(hp / max) * 100}%`;
  return (
    <div className={`sq-side-panel sq-side-panel--${SIDE[side]}`}>
      <div className="sq-side-panel__main">
        <div className="sq-side-panel__name"><strong>{name}</strong><span>{hp}</span></div>
        <div className="sq-total" role="img" aria-label={`${name}: ${hp} of ${max} health`}>
          <span className="sq-total__ghost" style={{ width }} /><span className="sq-total__fill" style={{ width }} />
        </div>
      </div>
      <div className="sq-side-panel__faces">{units.map((unit) => <Face key={unit.uid} unit={unit} acting={unit.uid === actor} />)}</div>
    </div>
  );
}

export function TopBar({ beat, sides, names }) {
  return (
    <div className="sq-hud">
      <SidePanel side={0} name={names[0]} units={sides[0]} actor={beat.actor} />
      <div className="sq-medal"><span>Round</span><strong>{beat.round}</strong></div>
      <SidePanel side={1} name={names[1]} units={sides[1]} actor={beat.actor} />
    </div>
  );
}

/* ── BOTTOM: WHAT IS HAPPENING ───────────────────────────────────── */

const LINES = {
  round: (beat) => (beat.fatigue > 1 ? `Tempers rise: hits deal ${beat.fatigue.toFixed(1)} times damage` : `Round ${beat.round}`),
  stunned: (beat) => (beat.paralyzed ? 'Paralyzed, and loses its turn' : 'Stunned, and loses its turn'),
  roundEnd: () => 'End of the round',
  end: (beat) => (beat.winner === 0 ? 'Your squad wins!' : 'Your squad is down'),
};
const titleOf = (beat) => LINES[beat.type]?.(beat) ?? beat.move?.name ?? (beat.shuffle ? `${beat.name} Everyone swaps places!` : beat.name);

/** What happened to one unit, as a face and a few words. `brief` leaves out what the field already shows. */
function Outcome({ hit, unit, brief = false }) {
  const def = unitDef(unit.id);
  const word = effectWord(hit.effect);
  return (
    <span className={`sq-outcome sq-outcome--${SIDE[unit.side]}`} title={def.name}>
      <Sprite def={def} side={unit.side} />
      <span>
        <span className="sq-outcome__name">{def.name}</span>
        <b>
          {hit.damage > 0 && <em className="is-damage">−{hit.damage}</em>}
          {hit.blocked > 0 && !(brief && hit.damage) && <em className="is-shield">{hit.blocked} blocked</em>}
          {hit.heal > 0 && <em className="is-heal">+{hit.heal}</em>}
          {hit.shield > 0 && <em className="is-shield">+{hit.shield} shield</em>}
          {hit.ko && <em className="is-ko">KO</em>}
          {!hit.ko && !brief && (hit.damage > 0 || hit.blocked > 0) && word && <em className={hit.effect > 1 ? 'is-super' : 'is-weak'}>{word}</em>}
          {!hit.ko && !brief && [...new Set(hit.statuses)].map((s) => (
            <em key={s} style={{ color: `color-mix(in srgb, ${STATUSES[s]?.hex ?? '#fff'} 60%, #fff)` }}>{STATUSES[s]?.label ?? EVENT_WORDS[s]}</em>
          ))}
        </b>
      </span>
    </span>
  );
}

/** Who is acting, with what, and to whom. The same place for every beat, so your eye can rest there. */
export function ActionBar({ beat, byUid }) {
  const actor = beat.actor ? byUid.get(beat.actor) : null;
  const def = actor && unitDef(actor.id);
  const { move, type } = beat;
  // Two fit side by side in full. More go in two short rows, and a whole field only as faces and numbers.
  const count = beat.hits.length;
  const many = count > 2;
  const target = type === 'windup' && beat.target !== beat.actor ? byUid.get(beat.target) : null;
  return (
    <div className={`sq-now ${actor ? `sq-now--${SIDE[actor.side]}` : ''} ${beat.special ? 'is-special' : ''}`}>
      {def && <Sprite def={def} side={0} className="sq-now__art" />}
      <div className="sq-now__what">
        {def && <span className="sq-now__who">{def.name}{type === 'assist' ? ' joins in' : ''}{beat.special && <i>Special</i>}</span>}
        <strong>{titleOf(beat)}</strong>
        {move && type !== 'assist' && (
          <span className="sq-now__how">
            {move.attack !== 'support' && <TypeChip type={move.type} kind={def.kind} />}
            <AttackChip attack={move.attack} />
            {move.shape !== 'single' && <span className="sq-now__shape" title={shapeText(move)}><ShapeIcon shape={move.shape} own={beat.cellSide === 0} help={move.attack === 'support'} size={22} />{SHAPES[move.shape].label}</span>}
          </span>
        )}
      </div>
      <div className={`sq-now__result ${many ? 'is-many' : ''} ${count > 6 ? 'is-field' : ''}`}>
        {target && (
          <span className={`sq-outcome sq-outcome--${SIDE[target.side]} is-aimed`}>
            <Sprite def={unitDef(target.id)} side={target.side} /><span><span className="sq-outcome__name">{move.attack === 'support' ? 'Helping' : 'Going for'}</span><b><em>{unitDef(target.id).name}</em></b></span>
          </span>
        )}
        {type !== 'windup' && beat.hits.map((hit) => <Outcome key={hit.uid} hit={hit} unit={byUid.get(hit.uid)} brief={many} />)}
      </div>
    </div>
  );
}

/* ── THE LOG ─────────────────────────────────────────────────────── */

const isNews = (beat) => beat.type === 'round' || beat.type === 'stunned' || (beat.type !== 'windup' && beat.hits.length > 0);

/** Everything so far, newest at the bottom. Opening it pauses the fight. */
export function FightLog({ beats, index }) {
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [index]);
  return (
    <aside className="sq-fightlog" aria-label="Fight log">
      <ol>
        {beats.slice(0, index + 1).map((beat, i) => ({ beat, i })).filter(({ beat }) => isNews(beat)).map(({ beat, i }) => {
          if (beat.type === 'round') return <li key={i} className="sq-fightlog__round">Round {beat.round}</li>;
          const byUid = new Map(beat.units.map((u) => [u.uid, u]));
          const actor = beat.actor && byUid.get(beat.actor);
          return (
            <li key={i}>
              <p>{actor && <b className={`is-${SIDE[actor.side]}`}>{unitDef(actor.id).name}</b>} {titleOf(beat)}</p>
              {beat.hits.length > 0 && <div>{beat.hits.map((hit) => <Outcome key={hit.uid} hit={hit} unit={byUid.get(hit.uid)} />)}</div>}
            </li>
          );
        })}
      </ol>
      <span ref={end} />
    </aside>
  );
}

/* ── CONTROLS ────────────────────────────────────────────────────── */

const ICONS = {
  play: 'M7 4l13 8-13 8z',
  pause: 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z',
  skip: 'M4 4l9 8-9 8zM12 4l9 8-9 8z',
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={ICONS[name]} /></svg>;

export function Controls({ paused, onPause, speed, onSpeed, onSkip }) {
  return (
    <div className="sq-pill">
      <button type="button" className="sq-ctl" aria-label={paused ? 'Play' : 'Pause'} title={`${paused ? 'Play' : 'Pause'} (space)`} onClick={onPause}><Icon name={paused ? 'play' : 'pause'} /></button>
      {SPEEDS.map((s) => <button key={s} type="button" className={`sq-ctl ${s === speed ? 'is-on' : ''}`} aria-pressed={s === speed} title={`Speed ${s} (key ${s})`} onClick={() => onSpeed(s)}>{s}×</button>)}
      <button type="button" className="sq-ctl" aria-label="Skip" title="Skip to the end" onClick={onSkip}><Icon name="skip" /></button>
    </div>
  );
}
