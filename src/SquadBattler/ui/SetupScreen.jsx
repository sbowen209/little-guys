/**
 * The squad screen: choose an enemy team, pick up to five pets and place them.
 * Everything a cell changes about a pet is written on the cell itself; the panel
 * on the right explains whichever unit is selected or hovered.
 */

import { useState } from 'react';
import { COLUMNS, COLUMN_LABEL, columnOf, reachableCells } from '../rules/grid.js';
import { moveFor, statsAt, unitDef } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS, SUGGESTED } from '../data/pets.js';
import { TEAMS } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { exposure, moveEffects, shapeText, ATTACK_LABEL } from './describe.js';
import { AttackChip, AttackIcon, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';

/** Cells in reading order on screen. The enemy grid is mirrored. */
const SCREEN_ORDER = {
  0: [1, 4, 7, 2, 5, 8, 3, 6, 9],
  1: [7, 4, 1, 8, 5, 2, 9, 6, 3],
};
const names = (cells) => Object.fromEntries(Object.entries(cells).map(([cell, id]) => [cell, unitDef(id).name]));
const cellOf = (cells, id) => Number(Object.keys(cells).find((cell) => cells[cell] === id)) || null;

/** Cells on the other side this unit's own move could pick right now. */
const targetsOf = (def, cell, otherCells) => {
  const move = moveFor(def, cell);
  if (move.attack === 'support') return [];
  return reachableCells(move.attack, new Set(Object.keys(otherCells).map(Number)));
};

function Exposure({ info }) {
  const line = (kind, open) => (
    <span className={`sq-reach ${open ? 'is-open' : 'is-safe'}`} title={`Enemy ${kind} attacks ${open ? 'can' : 'cannot'} pick this unit`}>
      <AttackIcon attack={kind} size={12} />{open ? 'Open' : 'Covered'}
    </span>
  );
  return <span className="sq-reach-pair">{line('melee', info.melee)}{line('ranged', info.ranged)}</span>;
}

function SetupCell({ side, cell, id, info, state, onClick, onHover, onDrop }) {
  const def = id ? unitDef(id) : null;
  const move = def ? moveFor(def, cell) : null;
  const [over, setOver] = useState(false);
  const own = side === 0;
  const label = `${own ? 'a' : 'b'}${cell}`;
  const spoken = def
    ? `${label}, ${def.name}: ${move.name}. Enemy melee ${info.melee ? 'can' : 'cannot'} reach it, ranged ${info.ranged ? 'can' : 'cannot'}.`
    : `${label}, empty, ${COLUMN_LABEL[columnOf(cell)]}`;
  return (
    <button
      type="button"
      aria-label={spoken}
      className={`sq-slab sq-slab--${own ? 'own' : 'foe'} ${def ? 'has-unit' : ''} ${state.selected ? 'is-selected' : ''} ${state.targeted ? 'is-targeted' : ''} ${over ? 'is-over' : ''}`}
      onClick={onClick}
      onMouseEnter={() => onHover(id ?? null)}
      onMouseLeave={() => onHover(null)}
      draggable={own && Boolean(def)}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }}
      onDragOver={own ? (e) => { e.preventDefault(); setOver(true); } : undefined}
      onDragLeave={() => setOver(false)}
      onDrop={own ? (e) => { e.preventDefault(); setOver(false); onDrop(e.dataTransfer.getData('text/plain')); } : undefined}
    >
      <span className="sq-slab__id">{label}{def && <b>{def.name}</b>}</span>
      {def && (
        <>
          <Sprite def={def} side={side} className="sq-slab__art" />
          <span className="sq-slab__info">
            <span className="sq-slab__move">{move.name}</span>
            <span className="sq-slab__kind">
              <ShapeIcon shape={move.shape} own={(move.attack === 'support') === own} help={move.attack === 'support'} size={18} />
              {ATTACK_LABEL[move.attack]}
            </span>
            <Exposure info={info} />
          </span>
        </>
      )}
    </button>
  );
}

function Grid({ side, cells, selected, targeted, onCell, onHover, onDrop }) {
  const named = names(cells);
  const columns = side === 0 ? COLUMNS : [...COLUMNS].reverse();
  return (
    <div className={`sq-grid sq-grid--${side === 0 ? 'own' : 'foe'}`}>
      <div className="sq-grid__cells">
        {SCREEN_ORDER[side].map((cell) => (
          <SetupCell
            key={cell}
            side={side}
            cell={cell}
            id={cells[cell]}
            info={cells[cell] ? exposure(cell, named) : null}
            state={{ selected: selected && cells[cell] === selected.id && (side === 0 || cell === selected.cell), targeted: targeted.includes(cell) }}
            onClick={() => onCell(cell)}
            onHover={(id) => onHover(id ? { id, side, cell } : null)}
            onDrop={(id) => onDrop?.(id, cell)}
          />
        ))}
      </div>
      <div className="sq-grid__columns">{columns.map((c) => <span key={c}>{COLUMN_LABEL[c]}</span>)}</div>
    </div>
  );
}

/* ── THE PANEL ───────────────────────────────────────────────────── */

function MoveRow({ move, def, tag, active, side }) {
  const help = move.attack === 'support';
  return (
    <div className={`sq-move ${active ? 'is-active' : ''}`}>
      <div className="sq-move__tag">{tag}</div>
      <div className="sq-move__body">
        <div className="sq-move__head">
          <strong>{move.name}</strong>
          {move.power ? <span className="sq-move__power">{move.power}{move.hits > 1 ? ` ×${move.hits}` : ''} power</span> : null}
        </div>
        <div className="sq-move__chips">
          <TypeChip type={move.type} />
          <AttackChip attack={move.attack} />
          <span className="sq-move__shape"><ShapeIcon shape={move.shape} own={help === (side === 0)} help={help} size={20} />{shapeText(move)}</span>
        </div>
        {moveEffects(move, def).length > 0 && <p className="sq-move__effects">{moveEffects(move, def).join('. ')}.</p>}
      </div>
    </div>
  );
}

function ExposureText({ info }) {
  const row = (kind, open, cover, where) => (
    <li className={open ? 'is-open' : 'is-safe'}>
      <AttackIcon attack={kind} size={14} />
      <span>{open ? `Enemy ${kind} attacks can pick it here.` : `Safe from ${kind}: ${cover.join(' and ')} ${cover.length > 1 ? 'stand' : 'stands'} ${where}.`}</span>
    </li>
  );
  return (
    <ul className="sq-exposure">
      {row('melee', info.melee, info.front, 'in front')}
      {row('ranged', info.ranged, info.behind, 'behind')}
      {!info.melee && !info.ranged && <li className="is-note"><span>Only hybrid attacks and shapes can reach it.</span></li>}
    </ul>
  );
}

function Inspector({ focus, cells, team, onRemove }) {
  if (!focus) {
    return (
      <aside className="sq-panel sq-panel--empty">
        <h2>How it works</h2>
        <ol>
          <li>Pick a pet below, then a cell on your grid. You can also drag.</li>
          <li><strong>The column decides the move.</strong> The same pet does different things in front, in the middle and at the back.</li>
          <li><strong>The row decides who gets hit.</strong> Melee picks whoever stands first in a row. Ranged picks whoever stands last.</li>
          <li>Select any unit to light up what it can pick on the other side.</li>
        </ol>
      </aside>
    );
  }
  const { id, side, cell } = focus;
  const def = unitDef(id);
  const stats = statsAt(def, side === 1 ? team.level : 1);
  const placed = cell !== null;
  const passive = def.passive ? PASSIVES[def.passive] : null;
  const moves = def.moves.any ? [['any', 'Any cell']] : [['front', 'Front'], ['mid', 'Mid'], ['back', 'Back']];
  const sideCells = side === 0 ? cells : team.cells;
  return (
    <aside className={`sq-panel sq-panel--${side === 0 ? 'own' : 'foe'}`}>
      <header className="sq-panel__head">
        <Sprite def={def} side={side} className="sq-panel__art" />
        <div>
          <h2>{def.name}</h2>
          <p>{def.role}{side === 1 ? `, level ${team.level}` : ''}</p>
          <div className="sq-move__chips"><TypeChip type={def.defenceType} prefix="Defends as" /></div>
        </div>
      </header>
      <dl className="sq-stats">
        <div><dt>Health</dt><dd>{stats.hp}</dd></div>
        <div><dt>Attack</dt><dd>{stats.atk}</dd></div>
        <div><dt>Defence</dt><dd>{stats.def}</dd></div>
      </dl>
      {placed && <ExposureText info={exposure(cell, names(sideCells))} />}
      {passive && <p className="sq-passive"><strong>{passive.name}.</strong> {passive.text}</p>}
      <div className="sq-moves">
        {moves.map(([key, tag]) => (
          <MoveRow key={key} side={side} tag={tag} move={def.moves[key]} def={def} active={placed && (key === 'any' || columnOf(cell) === key)} />
        ))}
        <MoveRow side={side} tag="Special" move={def.special} def={def} active={false} />
      </div>
      {side === 0 && <p className="sq-likes">Likes: {def.likes}.</p>}
      {side === 0 && placed && <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onRemove(id)}>Take {def.name} off the grid</button>}
    </aside>
  );
}

/* ── THE SCREEN ──────────────────────────────────────────────────── */

export default function SetupScreen({ squad, setSquad, team, setTeamId, record, onFight, onBack }) {
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [notice, setNotice] = useState('');

  const count = Object.keys(squad).length;
  const pickedCell = picked?.side === 0 ? cellOf(squad, picked.id) : picked?.cell ?? null;
  const focus = hovered ?? (picked ? { ...picked, cell: pickedCell } : null);

  const place = (id, cell) => {
    if (!PETS[id]) return;
    const from = cellOf(squad, id);
    const there = squad[cell];
    if (!from && !there && count >= TUNING.MAX_SQUAD) {
      setNotice('Five is the most. Place it on another pet to swap them.');
      return;
    }
    const next = { ...squad };
    if (from) delete next[from];
    if (from && there && there !== id) next[from] = there;
    next[cell] = id;
    setSquad(next);
    setNotice('');
    setPicked(null);
    setHovered(null);
  };

  const remove = (id) => {
    const next = { ...squad };
    delete next[cellOf(squad, id)];
    setSquad(next);
    setPicked(null);
    setHovered(null);
    setNotice('');
  };

  const clickOwn = (cell) => {
    if (picked?.side === 0 && squad[cell] !== picked.id) place(picked.id, cell);
    else if (squad[cell]) setPicked(picked?.id === squad[cell] ? null : { id: squad[cell], side: 0 });
  };
  const clickFoe = (cell) => {
    if (!team.cells[cell]) setPicked(null);
    else setPicked(picked?.side === 1 && picked.cell === cell ? null : { id: team.cells[cell], side: 1, cell });
  };

  const aim = (side) => {
    if (!focus || focus.side === side || focus.cell === null) return [];
    return targetsOf(unitDef(focus.id), focus.cell, side === 0 ? squad : team.cells);
  };

  const hint = picked?.side === 0
    ? pickedCell ? `Choose another cell to move ${PETS[picked.id].name}, or a pet to swap with.` : `Now choose a cell for ${PETS[picked.id].name}.`
    : count ? '' : 'Choose a pet to begin.';

  return (
    <div className="sq-setup">
      <header className="sq-top">
        <button type="button" className="sq-btn sq-btn--quiet" onClick={onBack}>Back to menu</button>
        <h1>Squad Battler</h1>
        <div className="sq-actions">
          <button type="button" className="sq-btn sq-btn--quiet" onClick={() => { setSquad(SUGGESTED); setPicked(null); }}>Suggest a squad</button>
          <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => { setSquad({}); setPicked(null); }}>Clear</button>
          <button type="button" className="sq-btn sq-btn--go" disabled={!count} onClick={onFight}>Fight {team.name}</button>
        </div>
      </header>

      <div className="sq-teams" role="radiogroup" aria-label="Enemy team">
        {TEAMS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={t.id === team.id}
            className={`sq-team ${t.id === team.id ? 'is-chosen' : ''}`}
            onClick={() => { setTeamId(t.id); setPicked(null); }}
          >
            <span className="sq-team__faces">
              {Object.values(t.cells).map((id, i) => <Sprite key={i} def={unitDef(id)} side={1} />)}
            </span>
            <span className="sq-team__text">
              <strong>{t.name}</strong>
              <span>{t.label}{record[t.id] ? ` · won ${record[t.id].won} of ${record[t.id].fought}` : ''}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="sq-main">
        <section className="sq-field">
          <div className="sq-field__sides">
            <div>
              <h2 className="sq-side sq-side--own">Your squad <span>{count} of {TUNING.MAX_SQUAD}</span></h2>
              <Grid side={0} cells={squad} selected={picked?.side === 0 ? picked : null} targeted={aim(0)} onCell={clickOwn} onHover={setHovered} onDrop={place} />
            </div>
            <div>
              <h2 className="sq-side sq-side--foe">{team.name}</h2>
              <Grid side={1} cells={team.cells} selected={picked?.side === 1 ? picked : null} targeted={aim(1)} onCell={clickFoe} onHover={setHovered} />
            </div>
          </div>
          <p className="sq-lesson"><strong>{team.lesson}</strong> {team.tip}</p>

          <div
            className="sq-roster"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (cellOf(squad, id)) remove(id); }}
          >
            {PET_IDS.map((id) => {
              const def = PETS[id];
              const cell = cellOf(squad, id);
              return (
                <button
                  key={id}
                  type="button"
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }}
                  className={`sq-pet ${cell ? 'is-placed' : ''} ${picked?.id === id ? 'is-selected' : ''}`}
                  onClick={() => { setNotice(''); setPicked(picked?.id === id ? null : { id, side: 0 }); }}
                  onMouseEnter={() => setHovered({ id, side: 0, cell })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Sprite def={def} side={0} />
                  <strong>{def.name}</strong>
                  <span>{cell ? `In a${cell}` : def.role}</span>
                </button>
              );
            })}
          </div>

          <p className="sq-notice" role="status">{notice || hint}</p>
        </section>
        <Inspector focus={focus} cells={squad} team={team} onRemove={remove} />
      </div>
    </div>
  );
}
