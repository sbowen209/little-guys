/**
 * Building teams out of any pets in the game: one or two grids, everyone there is below them, and the card of whoever
 * is selected with its level and the Ace. The league's teams (LordEditor.jsx) and the free build (FreeBuild.jsx) both use
 * it. It holds no team of its own: every change goes out through onChange. The rules are in rules/builder.js.
 */

import { useState } from 'react';
import { MAX_LEVEL, PICKABLE, moveTo, putIn, setLevel, setLevels, takeOff } from '../rules/builder.js';
import { aceCellOf, sizeOf } from '../rules/formation.js';
import { averageLevel } from '../rules/levels.js';
import { unitDef } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { levelIn } from '../data/enemies.js';
import { LORDS, LORD_TEAMS } from '../data/lords.js';
import { PETS } from '../data/pets.js';
import { ROLES } from '../data/roles.js';
import { NO_RAIL, useMedia } from './media.js';
import { Sprite } from './Parts.jsx';
import Sheet from './Sheet.jsx';
import { Grid, UnitCard } from './SquadBoard.jsx';

const kindOf = (def) => (Object.hasOwn(PETS, def.id) ? 'own' : def.variantOf ? 'variant' : 'wild');
const FILTERS = [['all', 'Everyone'], ['wild', 'Kongan'], ['variant', 'Variants'], ['own', 'Farm']];
const ROLE_ORDER = Object.keys(ROLES);
const EVERYONE = PICKABLE.map(unitDef).sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.name.localeCompare(b.name));

/** A number with a button on either side. */
export function Stepper({ label, value, onChange }) {
  return (
    <span className="sq-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: lower`} disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <b aria-live="polite">{value}</b>
      <button type="button" aria-label={`${label}: higher`} disabled={value >= MAX_LEVEL} onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

/** Copies a team you saved, or one of the league's. `onLoad` gets the whole team. */
export function LoadTeam({ teams, onLoad }) {
  const pick = (value) => {
    const [from, key] = [value.slice(0, 1), value.slice(1)];
    const team = from === 'm' ? teams[Number(key)] : LORD_TEAMS.find(({ id }) => id === key);
    if (team) onLoad(team);
  };
  return (
    <select className="sq-select" aria-label="Load a team" value="" onChange={(e) => pick(e.target.value)}>
      <option value="">Load a team…</option>
      {teams.length > 0 && <optgroup label="My teams">{teams.map((team, i) => <option key={team.name} value={`m${i}`}>{team.name}</option>)}</optgroup>}
      {LORDS.map((lord) => <optgroup key={lord.id} label={lord.name}>{LORD_TEAMS.filter((team) => team.lord === lord).map((team) => <option key={team.id} value={`l${team.id}`}>{team.name}</option>)}</optgroup>)}
    </select>
  );
}

/** `onAbout` opens its card, where that is not beside the grid. */
function Controls({ team, focus, onTeam, onOff, onAbout }) {
  const def = unitDef(focus.id);
  const isAce = focus.cell === aceCellOf(team);
  const several = Object.values(team.cells).filter((id) => id === focus.id).length > 1;
  return (
    <div className="sq-controls">
      <button type="button" className={`sq-btn ${isAce ? 'sq-btn--go' : 'sq-btn--quiet'}`} aria-pressed={isAce} disabled={team.ace === focus.id} title={several ? 'With several of one pet, the one furthest in front is the Ace' : undefined} onClick={() => onTeam({ ...team, ace: focus.id })}>♛ {isAce ? 'Ace' : 'Make Ace'}</button>
      <span className="sq-controls__level"><span>Level</span> <Stepper label={`Level of ${def.name}`} value={levelIn(team, focus.id)} onChange={(level) => onTeam(setLevel(team, focus.id, level))} /></span>
      <button type="button" className="sq-btn sq-btn--quiet" onClick={onOff}>Take off</button>
      {onAbout && <button type="button" className="sq-btn sq-btn--quiet" onClick={onAbout}>About</button>}
    </div>
  );
}

/**
 *   boards     [{ side, team, title, tools }], one or two. `title` and `tools` stand above its grid
 *   onChange(index, team)
 *   beside     what stands beside the grid when there is only one
 *   first      { label, ids }: a filter of its own that the list of pets starts on
 *   actions    the buttons above the card, and `status` a line about what is missing
 */
export default function TeamBuilder({ boards, onChange, beside, first, actions, status }) {
  const inSheet = useMedia(NO_RAIL);
  const [open, setOpen] = useState(false);
  /** Whoever you chose: { id } from the list, or { id, board, cell } on a grid. */
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState(first ? 'first' : 'all');

  /** What was chosen can be gone, when a team was loaded over it. */
  const chosen = picked && (picked.board === undefined || boards[picked.board].team.cells[picked.cell] === picked.id) ? picked : null;
  const focus = hovered ?? chosen;
  const board = boards[focus?.board ?? 0];
  const shownIds = filter === 'first' ? first.ids : null;
  const list = EVERYONE.filter((def) => (shownIds ? shownIds.includes(def.id) : filter === 'all' || kindOf(def) === filter));

  const change = (index, team) => { setNotice(''); onChange(index, team); };
  const put = (id, index, cell) => {
    const next = putIn(boards[index].team, id, cell);
    if (!next) { setNotice(`${TUNING.MAX_SQUAD} is the most. Put it on another pet to take its place.`); return; }
    change(index, next);
    setPicked({ id, board: index, cell });
  };
  const move = (from, index, cell) => {
    if (from.board !== index) { put(from.id, index, cell); return; }
    if (from.cell === cell) return;
    change(index, moveTo(boards[index].team, from.cell, cell));
    setPicked({ ...from, cell });
  };
  const off = ({ board: index, cell }) => { change(index, takeOff(boards[index].team, cell)); setPicked(null); setHovered(null); setOpen(false); };

  const click = (index, cell) => {
    const there = boards[index].team.cells[cell];
    if (chosen && chosen.board === undefined) put(chosen.id, index, cell);
    else if (chosen && chosen.board === index && chosen.cell !== cell) move(chosen, index, cell);
    else if (there && !(chosen?.board === index && chosen.cell === cell)) { setNotice(''); setPicked({ id: there, board: index, cell }); } else setPicked(null);
  };
  /** A pet from the list is dragged by its id, one on a grid by its side and cell. */
  const drop = (what, index, cell) => {
    const at = what.match(/^([01]):([1-9])$/);
    if (at) {
      const from = boards.findIndex(({ side }) => side === Number(at[1]));
      const id = boards[from]?.team.cells[at[2]];
      if (id) move({ id, board: from, cell: Number(at[2]) }, index, cell);
    } else if (PICKABLE.includes(what)) put(what, index, cell);
  };

  const controls = chosen?.board !== undefined
    && <Controls team={boards[chosen.board].team} focus={chosen} onTeam={(team) => change(chosen.board, team)} onOff={() => off(chosen)} onAbout={inSheet ? () => setOpen(true) : null} />;
  const hint = notice || (chosen
    ? chosen.board === undefined ? `Now choose a cell for ${unitDef(chosen.id).name}.` : `Choose another cell to move ${unitDef(chosen.id).name}, or a pet to swap with.`
    : status || 'Choose a pet below, then a cell. The same pet can be in a team more than once.');
  const card = focus && (
    <UnitCard key={`${focus.id}${focus.board}${focus.cell}`} focus={{ id: focus.id, side: board.side, cell: focus.cell ?? null }} team={board.team} free />
  );

  return (
    <div className="sq-main sq-build">
      <section className="sq-field">
        <div className="sq-field__sides">
          {beside}
          {boards.map(({ side, team, title, tools }, index) => (
            <div key={side} className={side === 0 ? 'sq-field__own' : ''}>
              <h2 className={`sq-side sq-side--${side === 0 ? 'own' : 'foe'}`}>{title} <span>{sizeOf(team.cells) > 0 && <>Average level <b>{averageLevel(Object.values(team.cells), (id) => levelIn(team, id))}</b><i /></>}{sizeOf(team.cells)} of {TUNING.MAX_SQUAD}</span></h2>
              <Grid
                free
                side={side}
                cells={team.cells}
                levelOf={(id) => levelIn(team, id)}
                ace={team.ace}
                selected={chosen?.board === index ? chosen : null}
                waiting={chosen && (chosen.board === undefined || chosen.board === index) ? (chosen.board === index || sizeOf(team.cells) < TUNING.MAX_SQUAD ? 'all' : 'swap') : null}
                onCell={(cell) => click(index, cell)}
                onHover={(what) => setHovered(what && { id: what.id, board: index, cell: what.cell })}
                onDrop={(what, cell) => drop(what, index, cell)}
              />
              <div className="sq-build__tools">
                {tools}
                <span className="sq-controls__level">Everyone at level <Stepper label="Level of everyone" value={team.level} onChange={(level) => change(index, setLevels(team, level))} /></span>
              </div>
            </div>
          ))}
        </div>

        <div className="sq-build__filters" role="group" aria-label="Which pets to show">
          {[...(first ? [['first', first.label]] : []), ...FILTERS].map(([key, label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
          <p role="status">{inSheet ? '' : hint}</p>
        </div>
        <div className="sq-roster sq-build__pool">
          {list.map((def) => (
            <button
              key={def.id}
              type="button"
              draggable
              onDragStart={(e) => { e.dataTransfer.setData('text/plain', def.id); e.dataTransfer.effectAllowed = 'move'; }}
              className={`sq-pet ${chosen?.board === undefined && chosen?.id === def.id ? 'is-selected' : ''}`}
              onClick={() => { setNotice(''); setPicked(chosen?.board === undefined && chosen?.id === def.id ? null : { id: def.id }); }}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered({ id: def.id }); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovered(null); }}
            >
              <Sprite def={def} side={0} />
              <strong>{def.name}</strong>
              <span style={{ color: ROLES[def.role].hex }}>{ROLES[def.role].label}</span>
              {def.draft && <em>New</em>}
            </button>
          ))}
        </div>
      </section>
      {inSheet ? (
        <div className="sq-boardbar sq-build__bar">
          <p role="status" className={controls && !notice ? 'is-spare' : ''}>{hint}{focus && !controls && <button type="button" className="sq-peek__button" onClick={() => setOpen(true)}>About {unitDef(focus.id).name}</button>}</p>
          {controls}
          <div className="sq-rail__actions">{actions}</div>
        </div>
      ) : (
        <div className="sq-rail">
          <div className="sq-rail__actions">{actions}</div>
          {controls}
          {card || (
            <aside className="sq-panel sq-panel--empty">
              <h2>Building a team</h2>
              <ol>
                <li>Choose a pet from the list and then a cell, or drag it there. On another pet, it takes that one&apos;s place.</li>
                <li>Select a pet on the grid to set its level, make it the Ace, move it or take it off.</li>
                <li>The same pet can be in a team more than once. All of them have the same level, and if it is the Ace, the one furthest in front is.</li>
                <li>Pets marked New are not finished. They fight like the pet they come from until their own abilities are in.</li>
              </ol>
            </aside>
          )}
        </div>
      )}
      {inSheet && open && focus && <Sheet label={unitDef(focus.id).name} onClose={() => setOpen(false)}>{card}</Sheet>}
    </div>
  );
}
