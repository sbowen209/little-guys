/**
 * Plays a finished simulation back on a fixed 1600x900 stage that scales to fit.
 * Nothing here decides anything: it only draws the current beat.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { CELLS, COLUMNS, COLUMN_LABEL, areAdjacent } from '../rules/grid.js';
import { unitDef } from '../rules/simulate.js';
import { STAGE, cellCentre, cellName, sideOf, unitCentre } from './layout.js';
import { SPEEDS, usePlayback } from './usePlayback.js';
import { EVENT_WORDS, effectWord, moveColour, shapeText } from './describe.js';
import { STATUSES } from '../data/statuses.js';
import { AttackChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import FightUnit, { UnitReadout } from './FightUnit.jsx';
import Fx from './Fx.jsx';

function useStageScale() {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const node = ref.current;
    const fit = () => setScale(Math.min(node.clientWidth / STAGE.width, node.clientHeight / STAGE.height));
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, scale];
}

/** Open grass, and the stream that keeps the squads apart. */
function Backdrop() {
  return (
    <svg className="sq-backdrop" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="sq-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3d3a8" /><stop offset="0.5" stopColor="#a5bd86" /><stop offset="1" stopColor="#7f9c68" />
        </linearGradient>
        <linearGradient id="sq-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d0c6" /><stop offset="1" stopColor="#4f8d86" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#sq-ground)" />
      <path fill="url(#sq-water)" d="M766 90C742 230 790 330 752 470C716 610 762 720 706 900H894C846 730 890 600 852 460C818 330 862 220 834 90Z" />
      <path fill="none" stroke="#e6f4ea" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" d="M784 190h34M770 372h46M776 566h38M750 700h54M786 820h40" />
      <g fill="#6f8f58" opacity="0.55">
        <ellipse cx="40" cy="820" rx="150" ry="46" /><ellipse cx="1560" cy="820" rx="150" ry="46" /><ellipse cx="30" cy="150" rx="80" ry="26" /><ellipse cx="1570" cy="150" rx="80" ry="26" />
      </g>
    </svg>
  );
}

/** Lit cells say help or harm. The move's own colour is on the projectile. */
const HELP_COLOUR = '#4cc38a';
const HURT_COLOUR = '#ff6a3c';

function Cells({ beat, byUid }) {
  const lit = beat.cells && beat.type !== 'round' ? new Set(beat.cells) : new Set();
  const helping = beat.move ? beat.move.attack === 'support' : beat.actor && sideOf(beat.actor) === beat.cellSide;
  const colour = helping ? HELP_COLOUR : HURT_COLOUR;
  const target = beat.target ? byUid.get(beat.target).cell : null;
  const byCell = new Map(beat.units.map((u) => [cellName(u), u]));
  return (
    <div className="sq-layer">
      {[0, 1].map((side) => CELLS.map((cell) => {
        const { x, y } = cellCentre(side, cell);
        const name = cellName({ side, cell });
        const unit = byCell.get(name);
        const on = side === beat.cellSide && lit.has(cell);
        const classes = [
          'sq-cell', side === 0 ? 'sq-cell--own' : 'sq-cell--foe',
          on && 'is-lit', on && cell === target && 'is-target',
          unit && beat.actor === unit.uid && 'is-acting', unit?.alive && unit.acted && 'has-acted', unit && !unit.alive && 'is-down',
        ].filter(Boolean).join(' ');
        return (
          <div key={name} className={classes} style={{ left: x, top: y, '--c': colour }}>
            <span className="sq-cell__id">{name}</span>
            {unit && !unit.alive && <span className="sq-cell__ko">KO</span>}
          </div>
        );
      }))}
      {[0, 1].map((side) => COLUMNS.map((column, depth) => {
        const { x, y } = cellCentre(side, depth * 3 + 3);
        return <span key={`${side}${column}`} className="sq-column-label" style={{ left: x, top: y + 108 }}>{COLUMN_LABEL[column]}</span>;
      }))}
    </div>
  );
}

/** The thread between Lovey and Dovey while they stand together. */
function Bond({ units }) {
  return units.filter((u) => u.alive && u.id === 'lovey').map((lovey) => {
    const dovey = units.find((u) => u.alive && u.id === 'dovey' && u.side === lovey.side && areAdjacent(u.cell, lovey.cell));
    if (!dovey) return null;
    const from = unitCentre(lovey);
    const to = unitCentre(dovey);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    return (
      <svg key={lovey.uid} className="sq-layer sq-bond" viewBox="0 0 1600 900">
        <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} />
        <path className="sq-bond__heart" transform={`translate(${mid.x - 18} ${mid.y - 17})`} d="M18 33C-6 17 1 0 11 1c4 0 6 3 7 6 1-3 3-6 7-6 10-1 17 16-7 32Z" />
      </svg>
    );
  });
}

function Tracker({ units, beat }) {
  const face = (unit) => {
    const state = !unit.alive ? 'is-down' : unit.uid === beat.actor ? 'is-acting' : unit.acted ? 'has-acted' : '';
    const def = unitDef(unit.id);
    const said = !unit.alive ? 'knocked out' : unit.acted ? 'has acted' : 'still to act';
    return (
      <span key={unit.uid} className={`sq-face sq-face--${unit.side === 0 ? 'own' : 'foe'} ${state}`} title={`${def.name}: ${said}`}>
        <Sprite def={def} side={unit.side} />
      </span>
    );
  };
  return (
    <div className="sq-tracker">
      <div className="sq-tracker__side">{units.filter((u) => u.side === 0).map(face)}</div>
      <div className="sq-tracker__round"><span>Round</span><strong>{beat.round}</strong></div>
      <div className="sq-tracker__side">{units.filter((u) => u.side === 1).map(face)}</div>
    </div>
  );
}

const nameOf = (uid, byUid) => {
  const unit = byUid.get(uid);
  return <span>{unitDef(unit.id).name} <small>{cellName(unit)}</small></span>;
};

function Outcome({ hit, byUid }) {
  const unit = byUid.get(hit.uid);
  const word = effectWord(hit.effect);
  return (
    <span className={`sq-outcome sq-outcome--${unit.side === 0 ? 'own' : 'foe'}`}>
      <Sprite def={unitDef(unit.id)} side={unit.side} />
      <span>
        {nameOf(hit.uid, byUid)}
        <b>
          {hit.damage > 0 && <em className="is-damage">−{hit.damage}</em>}
          {hit.blocked > 0 && <em className="is-shield">{hit.blocked} blocked</em>}
          {hit.heal > 0 && <em className="is-heal">+{hit.heal}</em>}
          {hit.shield > 0 && <em className="is-shield">+{hit.shield} shield</em>}
          {!hit.ko && [...new Set(hit.statuses)].map((s) => (
            <em key={s} style={{ color: `color-mix(in srgb, ${STATUSES[s]?.hex ?? '#fff'} 60%, #fff)` }}>{STATUSES[s]?.label ?? EVENT_WORDS[s]}</em>
          ))}
          {hit.ko ? <em className="is-ko">KO</em> : (hit.damage > 0 || hit.blocked > 0) && word && <em>{word}</em>}
        </b>
      </span>
    </span>
  );
}

function Caption({ beat, byUid }) {
  const actor = beat.actor ? byUid.get(beat.actor) : null;
  const def = actor && unitDef(actor.id);
  const { move, type } = beat;
  const line = {
    round: beat.fatigue > 1 ? `Round ${beat.round}. Tempers are rising: every hit now deals ${beat.fatigue.toFixed(1)} times damage.` : `Round ${beat.round} begins.`,
    stunned: beat.paralyzed ? 'Paralyzed, and loses its turn.' : 'Stunned, and loses its turn.',
    roundEnd: 'End of the round.',
    end: beat.winner === 0 ? 'Your squad wins!' : 'Your squad is down.',
  }[type];
  return (
    <div className={`sq-caption ${actor ? `sq-caption--${actor.side === 0 ? 'own' : 'foe'}` : ''}`}>
      {def && <Sprite def={def} side={actor.side} className="sq-caption__art" />}
      <div className="sq-caption__who">
        {def && <span className="sq-caption__name">{nameOf(beat.actor, byUid)}{type === 'assist' ? ' joins in' : ''}</span>}
        {move && <strong className="sq-caption__move">{move.name}</strong>}
        {(type === 'effect' || type === 'hearts') && <strong className="sq-caption__move">{beat.name}{beat.shuffle ? ' Everyone swaps places!' : ''}</strong>}
        {line && <strong className="sq-caption__move">{line}</strong>}
      </div>
      {move && type !== 'assist' && (
        <div className="sq-caption__how">
          <span>{move.attack !== 'support' && <TypeChip type={move.type} kind={def.kind} />}<AttackChip attack={move.attack} /></span>
          <span className="sq-caption__shape"><ShapeIcon shape={move.shape} own={beat.cellSide === 0} help={move.attack === 'support'} size={30} />{shapeText(move)}{move.hits > 1 ? ', hits twice' : ''}</span>
        </div>
      )}
      <div className="sq-caption__result">
        {type === 'windup' && <span className="sq-caption__aim">{move.attack === 'support' ? 'Helping ' : 'Aiming at '}{nameOf(beat.target, byUid)}</span>}
        {type !== 'windup' && beat.hits.map((hit) => <Outcome key={hit.uid} hit={hit} byUid={byUid} />)}
      </div>
    </div>
  );
}

function CutIn({ beat, byUid }) {
  const actor = byUid.get(beat.actor);
  const def = unitDef(actor.id);
  return (
    <div className={`sq-cutin sq-cutin--${actor.side === 0 ? 'own' : 'foe'}`} style={{ '--c': moveColour(beat.move) }}>
      <div className="sq-cutin__band" />
      <Sprite def={def} side={actor.side} className="sq-cutin__art" />
      <div className="sq-cutin__text"><span>{def.name}</span><strong>{beat.move.name}</strong></div>
    </div>
  );
}

export default function FightScreen({ fight, team, startSpeed, onDone, onLeave }) {
  const { index, beat, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(fight.beats, { startSpeed });
  const [ref, scale] = useStageScale();
  const byUid = useMemo(() => new Map(beat.units.map((u) => [u.uid, u])), [beat]);
  const sides = useMemo(() => [0, 1].map((s) => beat.units.filter((u) => u.side === s)), [beat]);

  useEffect(() => { if (finished) onDone(speed); }, [finished, onDone, speed]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      if (SPEEDS.includes(Number(e.key))) setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaused, setSpeed]);

  const shake = beat.type === 'impact' && beat.special && beat.move.attack !== 'support';

  return (
    <div ref={ref} className={`sq-fight ${paused ? 'is-paused' : ''}`} style={{ '--sp': speed }}>
      <div className="sq-stage" style={{ transform: `scale(${scale})` }}>
        <div key={shake ? `s${index}` : 'still'} className={`sq-layer ${shake ? 'sq-shake' : ''}`}>
          <Backdrop />
          <Cells beat={beat} byUid={byUid} />
          <Bond units={beat.units} />
          <div className="sq-layer sq-units">
            {beat.units.map((unit) => <FightUnit key={unit.uid} unit={unit} beat={beat} index={index} target={byUid.get(beat.target)} />)}
          </div>
          <div className="sq-layer">
            {beat.units.map((unit) => <UnitReadout key={unit.uid} unit={unit} beat={beat} allies={sides[unit.side]} />)}
          </div>
        </div>
        {/* The last beat's numbers stay up while the next one starts, or a quick fight is hard to read. */}
        {[index - 1, index].filter((i) => i >= 0).map((i) => <Fx key={i} beat={fight.beats[i]} />)}

        {beat.type === 'round' && <div key={index} className="sq-round"><span>Round</span><strong>{beat.round}</strong></div>}
        {beat.type === 'windup' && beat.special && !beat.again && <CutIn key={index} beat={beat} byUid={byUid} />}
        {beat.type === 'end' && <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'}`}><strong>{beat.winner === 0 ? 'Victory' : 'Defeat'}</strong></div>}

        <div className="sq-bar">
          <div className="sq-controls">
            <button type="button" className="sq-ctl" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Play' : 'Pause'}</button>
            {SPEEDS.map((s) => (
              <button key={s} type="button" className={`sq-ctl ${s === speed ? 'is-on' : ''}`} aria-pressed={s === speed} onClick={() => setSpeed(s)}>{s}x</button>
            ))}
            <button type="button" className="sq-ctl" onClick={skip}>Skip</button>
          </div>
          <Tracker units={beat.units} beat={beat} />
          <div className="sq-bar__right"><span>{team.name}</span><button type="button" className="sq-ctl" onClick={onLeave}>Leave</button></div>
        </div>
        <Caption beat={beat} byUid={byUid} />
      </div>
    </div>
  );
}
