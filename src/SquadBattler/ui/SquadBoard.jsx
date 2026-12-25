/**
 * The formation board: both grids, your ten pets, and the full card of whichever unit is
 * selected or hovered. The squad screen and league matches both use it. It holds no
 * formation of its own: it asks with onPlace and onRemove, and shows the notice they return.
 */

import { useState } from 'react';
import { COLUMNS, COLUMN_LABEL, columnOf, reachableCells } from '../rules/grid.js';
import { cellOf, sizeOf } from '../rules/formation.js';
import { spcOf, statsAt, unitDef } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { levelIn } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { ROLES } from '../data/roles.js';
import { ACE_TEXT, ATTACK_LABEL, exposure, moveEffects, powerText, shapeText, typeMeta } from './describe.js';
import { SCREEN_ORDER } from './layout.js';
import { AceTag, AttackChip, AttackIcon, DrawnTag, RoleChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';

const names = (cells) => Object.fromEntries(Object.entries(cells).map(([cell, id]) => [cell, unitDef(id).name]));

/** Cells on the other side this unit's attack could pick right now. */
const targetsOf = (def, otherCells) => reachableCells(def.reach, new Set(Object.keys(otherCells).map(Number)));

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
  const [over, setOver] = useState(false);
  const own = side === 0;
  const label = `${own ? 'a' : 'b'}${cell}`;
  const spoken = def
    ? `${label}, ${def.name}${state.ace ? ', Ace' : ''}${state.fixed ? ', has to play' : ''}: ${ATTACK_LABEL[def.reach]} attack. Enemy melee ${info.melee ? 'can' : 'cannot'} reach it, ranged ${info.ranged ? 'can' : 'cannot'}.`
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
      {def && <span className="sq-slab__level" title={`Level ${state.level}`}>Lv {state.level}</span>}
      {(state.ace || state.fixed) && <span className="sq-slab__mark">{state.ace ? <AceTag /> : <DrawnTag />}</span>}
      {def && (
        <>
          <Sprite def={def} side={side} className="sq-slab__art" />
          <span className="sq-slab__info">
            <span className="sq-slab__move">{ATTACK_LABEL[def.reach]} attack</span>
            <span className="sq-slab__kind"><span aria-hidden="true">{typeMeta(def.attackType).icon}</span>{typeMeta(def.attackType).label} {statsAt(def, state.level, state.ace).atk}</span>
            <Exposure info={info} />
          </span>
        </>
      )}
    </button>
  );
}

function Grid({ side, cells, levelOf, ace, fixed = [], selected, targeted, onCell, onHover, onDrop }) {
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
            state={{ selected: selected && cells[cell] === selected.id && (side === 0 || cell === selected.cell), targeted: targeted.includes(cell), level: cells[cell] && levelOf(cells[cell]), ace: Boolean(ace) && cells[cell] === ace, fixed: fixed.includes(cells[cell]) }}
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

function SpecialText({ move, def, side, charge }) {
  const help = move.attack === 'support';
  const boosted = charge > def.spc;
  return (
    <>
      <div className="sq-special"><strong>{move.name}</strong>{powerText(move) && <span>{powerText(move)}</span>}</div>
      <div className="sq-move__chips">
        {!help && <TypeChip type={move.type} kind={def.kind} />}
        <AttackChip attack={move.attack} />
        <span className="sq-move__shape"><ShapeIcon shape={move.shape} own={help === (side === 0)} help={help} size={20} />{shapeText(move)}</span>
      </div>
      {moveEffects(move).length > 0 && <p>{moveEffects(move).join('. ')}.</p>}
      <p className={boosted ? 'is-up' : ''}>Charges {charge} an action{boosted ? `, up from ${def.spc}` : ''}, and fires at 100.</p>
    </>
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

function Inspector({ focus, cells, ace, fixed, team, onRemove }) {
  if (!focus) {
    return (
      <aside className="sq-panel sq-panel--empty">
        <h2>How it works</h2>
        <ol>
          <li>Pick a pet below, then a cell on your grid. You can also drag.</li>
          <li><strong>Where a pet stands decides who can hit it.</strong> Melee picks whoever stands first in a row. Ranged picks whoever stands last.</li>
          <li><strong>Tanks draw attacks.</strong> Enemies that have a choice usually go for them.</li>
          <li><strong>Neighbours matter.</strong> Splash hits, shields and some passives reach adjacent cells.</li>
          <li><strong>Attacks are physical or affinity.</strong> Each meets its own defence, so match your tanks to the threat.</li>
          <li><strong>Special charge fills a meter.</strong> At 100 the pet uses its special.</li>
          <li>Select any unit to light up what it can pick on the other side.</li>
        </ol>
      </aside>
    );
  }
  const { id, side, cell } = focus;
  const def = unitDef(id);
  const isAce = (side === 0 ? ace : team.ace) === id;
  const level = side === 1 ? levelIn(team, id) : def.level;
  const stats = statsAt(def, level, isAce);
  const placed = cell !== null;
  const sideCells = side === 0 ? cells : team.cells;
  const squadmates = Object.entries(sideCells).map(([c, other]) => ({ cell: Number(c), passives: unitDef(other).passives }));
  const charge = placed ? spcOf({ ...def, cell }, squadmates) : stats.spc;
  const row = (label, value) => <div><dt>{label}</dt><dd>{value}</dd></div>;
  return (
    <aside className={`sq-panel sq-panel--${side === 0 ? 'own' : 'foe'}`}>
      <header className="sq-panel__head">
        <Sprite def={def} side={side} className="sq-panel__art" />
        <div>
          <h2>{def.name}</h2>
          <p>{side === 0 ? `${def.species} from ` : def.boss ? 'Boss from ' : 'From '}{def.region}, level {level}</p>
          {isAce && <p className="sq-panel__ace"><AceTag /> {ACE_TEXT}, counted in below</p>}
        </div>
      </header>
      {placed && <ExposureText info={exposure(cell, names(sideCells))} />}
      <dl className="sq-card">
        {row('Role', <><RoleChip role={def.role} /><p>{ROLES[def.role].text}</p></>)}
        {row('Defensive affinity', <TypeChip type={def.defenceType} />)}
        {row('Health', <b>{stats.hp}</b>)}
        {row('Attack', <><b>{stats.atk}</b> <TypeChip type={def.attackType} kind={def.kind} /></>)}
        {row('Melee or ranged', <AttackChip attack={def.reach} />)}
        {row('Physical defence', <b>{stats.physDef}</b>)}
        {row('Affinity defence', <b>{stats.affDef}</b>)}
        {row('Special', <SpecialText move={def.special} def={def} side={side} charge={charge} />)}
        {row(def.passives.length > 1 ? 'Passives' : 'Passive', def.passives.map((key) => (
          <p key={key}><strong>{PASSIVES[key].name}.</strong> {PASSIVES[key].text}</p>
        )))}
      </dl>
      {side === 0 && placed && !fixed.includes(id) && <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onRemove(id)}>Take {def.name} off the grid</button>}
    </aside>
  );
}

/* ── THE BOARD ───────────────────────────────────────────────────── */

/**
 *   cells, ace, fixed   your formation, its Ace, and the pets that cannot leave it
 *   team                { name, level, cells, ace } on the other side
 *   elsewhere           { petId: label } for pets another squad of yours is using
 *   onPlace(id, cell), onRemove(id)   return a notice when it is not allowed
 *   actions             the buttons above the unit card
 */
export default function SquadBoard({ title = 'Your squad', cells, ace, fixed = [], team, elsewhere = {}, onPlace, onRemove, actions, children }) {
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  /** Kept with the formation it was about, so it goes away as soon as anything moves. */
  const [notice, setNotice] = useState(null);

  const count = sizeOf(cells);
  const pickedCell = picked?.side === 0 ? cellOf(cells, picked.id) : picked?.cell ?? null;
  const focus = hovered ?? (picked ? { ...picked, cell: pickedCell } : null);

  const settle = (text) => {
    setNotice(text ? { text, cells } : null);
    if (text) return;
    setPicked(null);
    setHovered(null);
  };
  const place = (id, cell) => { if (PETS[id]) settle(onPlace(id, cell)); };
  const remove = (id) => settle(onRemove(id));

  const clickOwn = (cell) => {
    if (picked?.side === 0 && cells[cell] !== picked.id) place(picked.id, cell);
    else if (cells[cell]) setPicked(picked?.id === cells[cell] ? null : { id: cells[cell], side: 0 });
  };
  const clickFoe = (cell) => {
    if (!team.cells[cell]) setPicked(null);
    else setPicked(picked?.side === 1 && picked.cell === cell ? null : { id: team.cells[cell], side: 1, cell });
  };

  const aim = (side) => {
    if (!focus || focus.side === side || focus.cell === null) return [];
    return targetsOf(unitDef(focus.id), side === 0 ? cells : team.cells);
  };

  const hint = picked?.side === 0
    ? pickedCell ? `Choose another cell to move ${PETS[picked.id].name}, or a pet to swap with.` : `Now choose a cell for ${PETS[picked.id].name}.`
    : Object.values(cells).some((id) => PETS[id].passives.some((key) => PASSIVES[key].shuffles))
      ? 'Surprise! Sprinkles will shuffle both squads when the fight starts. The cells you fill stay the same.'
      : count ? '' : 'Choose a pet to begin.';

  const standing = (id, cell) => {
    if (cell) return `In a${cell}`;
    return elsewhere[id] ?? ROLES[PETS[id].role].label;
  };

  return (
    <div className="sq-main">
      <section className="sq-field">
        <div className="sq-field__sides">
          <div>
            <h2 className="sq-side sq-side--own">{title} <span>{count} of {TUNING.MAX_SQUAD}</span></h2>
            <Grid side={0} cells={cells} levelOf={(id) => unitDef(id).level} ace={ace} fixed={fixed} selected={picked?.side === 0 ? picked : null} targeted={aim(0)} onCell={clickOwn} onHover={setHovered} onDrop={place} />
          </div>
          <div>
            <h2 className="sq-side sq-side--foe">{team.name}</h2>
            <Grid side={1} cells={team.cells} levelOf={(id) => levelIn(team, id)} ace={team.ace} selected={picked?.side === 1 ? picked : null} targeted={aim(1)} onCell={clickFoe} onHover={setHovered} />
          </div>
        </div>
        <p className="sq-lesson">{children}</p>

        <div
          className="sq-roster"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (cellOf(cells, id)) remove(id); }}
        >
          {PET_IDS.map((id) => {
            const def = PETS[id];
            const cell = cellOf(cells, id);
            const away = !cell && elsewhere[id];
            return (
              <button
                key={id}
                type="button"
                draggable
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }}
                className={`sq-pet ${cell ? 'is-placed' : ''} ${away ? 'is-away' : ''} ${picked?.id === id ? 'is-selected' : ''}`}
                onClick={() => { setNotice(null); setPicked(picked?.id === id ? null : { id, side: 0 }); }}
                onMouseEnter={() => setHovered({ id, side: 0, cell })}
                onMouseLeave={() => setHovered(null)}
              >
                <Sprite def={def} side={0} />
                <strong>{def.name}</strong>
                <span style={cell || away ? undefined : { color: ROLES[def.role].hex }}>{standing(id, cell)}</span>
              </button>
            );
          })}
        </div>

        <p className="sq-notice" role="status">{notice?.cells === cells ? notice.text : hint}</p>
      </section>
      <div className="sq-rail">
        <div className="sq-rail__actions">{actions}</div>
        <Inspector focus={focus} cells={cells} ace={ace} fixed={fixed} team={team} onRemove={remove} />
      </div>
    </div>
  );
}
