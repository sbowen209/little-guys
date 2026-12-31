/**
 * The formation board: both grids, your pets, and the full card of whichever unit is
 * selected or hovered. The squad screen and league matches both use it. It holds no
 * formation of its own: it asks with onPlace and onRemove, and shows the notice they return.
 *
 * With room to spare the card and the buttons stand in a column beside the grids. Without, they
 * are a bar along the bottom that never leaves the screen, and the card opens in a sheet. On an
 * upright screen the grids stand one above the other, turned the way the fight is (layout.js).
 *
 * The team builder (TeamBuilder.jsx) borrows the grid and the card. Its grids are `free`: on either side anyone can be put
 * anywhere, the same pet more than once, so there a cell counts and not a pet. `board` tells several of them apart.
 */

import { useState } from 'react';
import { CELLS, COLUMNS, COLUMN_LABEL, columnOf, depthOf, reachableCells, rowOf } from '../rules/grid.js';
import { PAGES } from '../routes.js';
import { aceCellOf, cellOf, sizeOf } from '../rules/formation.js';
import { groundUnder } from '../rules/home.js';
import { averageLevel, statsAt } from '../rules/levels.js';
import { unitDef } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { levelIn } from '../data/enemies.js';
import { PASSIVES, textOf } from '../data/passives.js';
import { ROLES, roleText } from '../data/roles.js';
import { ACE_TEXT, ATTACK_LABEL, ATTACK_TEXT, briefName, chargeText, exposure, isHit, moveEffects, percent, powerText, shapeText, typeMeta } from './describe.js';
import { SCREEN_ORDER } from './layout.js';
import { NO_RAIL, useMedia } from './media.js';
import { AceTag, AttackChip, AttackIcon, DrawnTag, RoleChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import Sheet from './Sheet.jsx';
import Badge from './Badge.jsx';
import './badge.css';

const names = (cells) => Object.fromEntries(Object.entries(cells).map(([cell, id]) => [cell, unitDef(id).name]));

/** Cells on the other side this unit's attack could pick right now. One that cannot see can hit any of them. */
const targetsOf = (def, otherCells) => (def.passives.some((key) => PASSIVES[key].flails) ? CELLS : reachableCells(def.reach, new Set(Object.keys(otherCells).map(Number))));

function Exposure({ info }) {
  const line = (kind, open) => (
    <span className={`sq-reach ${open ? 'is-open' : 'is-safe'}`} title={`Enemy ${kind} attacks ${open ? 'can' : 'cannot'} pick this unit`}>
      <AttackIcon attack={kind} size={12} /><span>{open ? 'Open' : 'Covered'}</span>
    </span>
  );
  return <span className="sq-reach-pair">{line('melee', info.melee)}{line('ranged', info.ranged)}</span>;
}

/** Only a mouse hovers. A finger would leave its last cell hovered for good. */
const hovering = (onHover, what) => ({
  onPointerEnter: (e) => { if (e.pointerType === 'mouse') onHover(what); },
  onPointerLeave: (e) => { if (e.pointerType === 'mouse') onHover(null); },
});

/** The badge of a special square. */
const GroundBadge = ({ ground }) => <Badge icon={ground.icon} hex={ground.hex} kind={ground.good ? 'good' : 'weak'} />;

function SetupCell({ side, cell, id, info, state, onClick, onHover, onDrop }) {
  const def = id ? unitDef(id) : null;
  const [over, setOver] = useState(false);
  const own = side === 0;
  /** Can pets be put here? */
  const open = own || state.free;
  const label = `${own ? 'a' : 'b'}${cell}`;
  const { ground } = state;
  const about = ground ? ` ${ground.name}: ${ground.text}` : '';
  const spoken = def
    ? `${label}, ${def.name}${state.ace ? ', Ace' : ''}${state.fixed ? ', has to play' : ''}: ${ATTACK_LABEL[def.reach]} attack. Enemy melee ${info.melee ? 'can' : 'cannot'} reach it, ranged ${info.ranged ? 'can' : 'cannot'}.${about}`
    : `${label}, empty, ${COLUMN_LABEL[columnOf(cell)]}${ground ? '.' : ''}${about}`;
  return (
    <button
      type="button"
      aria-label={spoken}
      title={ground ? `${ground.name}: ${ground.text}` : undefined}
      className={`sq-slab sq-slab--${own ? 'own' : 'foe'} ${ground ? (ground.good ? 'is-good' : 'is-bad') : ''} ${def ? 'has-unit' : ''} ${state.ace ? 'is-ace' : ''} ${state.selected ? 'is-selected' : ''} ${state.targeted ? 'is-targeted' : ''} ${state.waiting ? 'is-waiting' : ''} ${over ? 'is-over' : ''} ${state.free ? 'is-free' : ''}`}
      style={{ '--row': rowOf(cell) + 1, '--depth': depthOf(cell) + 1 }}
      onClick={onClick}
      {...hovering(onHover, id ?? null)}
      draggable={open && Boolean(def)}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', state.free ? `${state.board}:${cell}` : id); e.dataTransfer.effectAllowed = 'move'; }}
      onDragOver={open ? (e) => { e.preventDefault(); setOver(true); } : undefined}
      onDragLeave={() => setOver(false)}
      onDrop={open ? (e) => { e.preventDefault(); setOver(false); onDrop(e.dataTransfer.getData('text/plain')); } : undefined}
    >
      {!def && <span className="sq-slab__id">{label}</span>}
      {!def && ground && <span className="sq-slab__ground"><GroundBadge ground={ground} /><strong>{ground.name}</strong><span>{ground.brief}</span></span>}
      {def && (
        <>
          <Sprite def={def} side={side} className="sq-slab__art" />
          <span className="sq-slab__tags">
            <span className="sq-slab__level" title={`Level ${state.level}`}>Lv {state.level}</span>
            {state.ace && <AceTag />}
            {state.fixed && !state.ace && <DrawnTag />}
          </span>
          <Exposure info={info} />
          <span className="sq-slab__info">
            {ground && <GroundBadge ground={ground} />}
            <span className="sq-slab__name">{state.named ? def.name : briefName(def.name)}</span>
            <span className="sq-slab__kind"><AttackIcon attack={def.reach} size={12} />{ATTACK_LABEL[def.reach]}<i style={{ '--type': typeMeta(def.attackType).hex }} />{typeMeta(def.attackType).label} {statsAt(def, state.level, state.ace).atk}</span>
          </span>
        </>
      )}
    </button>
  );
}

/** `named` has whole names on it, where two of them would be the same if they were shorter (src/Redux). */
export function Grid({ side, cells, levelOf, ace, home, fixed = [], selected, targeted = [], waiting = null, free = false, named: isNamed = false, board = 0, onCell, onHover, onDrop }) {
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
            state={{ ground: groundUnder(home, cell), free, named: isNamed, board, selected: Boolean(selected) && cells[cell] === selected.id && ((side === 0 && !free) || cell === selected.cell), targeted: targeted.includes(cell), waiting: waiting === 'all' || (waiting === 'swap' && Boolean(cells[cell])) || (waiting === 'free' && !cells[cell]), level: cells[cell] && levelOf(cells[cell]), ace: cell === aceCellOf({ cells, ace }), fixed: fixed.includes(cells[cell]) }}
            onClick={() => onCell(cell)}
            onHover={(id) => onHover(id ? { id, side, cell } : null)}
            onDrop={(id) => onDrop?.(id, cell)}
          />
        ))}
      </div>
      <div className="sq-grid__columns">{columns.map((c) => <span key={c} style={{ '--depth': COLUMNS.indexOf(c) + 1 }}>{COLUMN_LABEL[c]}</span>)}</div>
    </div>
  );
}

/* ── THE PANEL ───────────────────────────────────────────────────── */

function SpecialText({ move, def, side, might }) {
  const help = move.attack === 'support';
  return (
    <>
      <div className="sq-special"><strong>{move.name}</strong>{powerText(move) && <span>{powerText(move)}</span>}</div>
      <div className="sq-move__chips">
        {isHit(move) && <TypeChip type={move.type} kind={def.kind} />}
        <AttackChip attack={move.attack} />
        {move.attack === 'wild'
          ? <span className="sq-move__shape">{ATTACK_TEXT.wild}. {shapeText(move)}</span>
          : <span className="sq-move__shape"><ShapeIcon shape={move.shape} own={help === (side === 0)} help={help} size={20} />{shapeText(move)}</span>}
      </div>
      {moveEffects(move, might).length > 0 && <p>{moveEffects(move, might).join('. ')}.</p>}
      {!def.specials && <p>{chargeText(def.role, def.spc)}. Fires at {TUNING.CHARGE_MAX}.</p>}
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

function HowItWorks() {
  return (
    <aside className="sq-panel sq-panel--empty">
      <h2>How it works</h2>
      <ol>
        <li>Pick a pet below, then a cell on your grid. With a mouse you can also drag.</li>
        <li><strong>Where a pet stands decides who can hit it.</strong> Melee picks whoever stands first in a row. Ranged picks whoever stands last.</li>
        <li><strong>Tanks cover who stands next to them.</strong> When an enemy could pick either, the tank takes over half of its neighbour's chance.</li>
        <li><strong>Neighbours matter.</strong> Splash hits, shields and some passives reach adjacent cells.</li>
        <li><strong>Attacks are physical or affinity.</strong> Each meets its own defence. A super effective type adds {percent(TUNING.TYPE_EDGE.affinity)} to affinity damage and {percent(TUNING.TYPE_EDGE.physical)} to physical, and a resisted one takes off as much.</li>
        <li><strong>Every hit rolls a die.</strong> It has {TUNING.DAMAGE_ROLL.SIDES} sides. {TUNING.DAMAGE_ROLL.EVEN} is normal damage, more is better.</li>
        <li><strong>Special charge fills a meter.</strong> A pet rolls for some every turn, and at 100 it uses its special.</li>
        <li><strong>Levels count.</strong> Each one adds Health and Attack, and makes heals, shields, burns and poison stronger.</li>
        <li><strong>Long fights stagnate.</strong> After round {TUNING.STAGNATION.AFTER}, healing and shields fade a little more every round, and hits grow.</li>
        <li><strong>Three of your squares are special.</strong> Two help whoever stands on them and one does harm. They change from fight to fight, and the enemy has none.</li>
        <li>Select any unit to light up what it can pick on the other side.</li>
        <li>Everything else is on the <a href={PAGES.rules}>rules page</a>.</li>
      </ol>
    </aside>
  );
}

/** `known` is its level where that is not the one of its card, and `swamp` for the Redux, where some things last longer. */
export function UnitCard({ focus, cells, ace, team, home, free = false, known = null, swamp = false, children }) {
  const { id, side, cell } = focus;
  const def = unitDef(id);
  /** Its level and Ace come from a team, and not from your farm. */
  const inTeam = side === 1 || free;
  const placed = cell !== null;
  const isAce = inTeam ? placed && cell === aceCellOf(team) : ace === id;
  const level = known ?? (inTeam ? levelIn(team, id) : def.level);
  const stats = statsAt(def, level, isAce);
  const ground = side === 0 && placed ? groundUnder(home, cell) : null;
  const stat = (label, value) => <div><dt>{label}</dt><dd>{value}</dd></div>;
  return (
    <aside className={`sq-panel sq-panel--${side === 0 ? 'own' : 'foe'}`}>
      <header className="sq-panel__head">
        <Sprite def={def} side={side} className="sq-panel__art" />
        <div>
          <h2>{def.name}</h2>
          <p>{def.hero ? 'Dark Stalker' : `${!inTeam ? `${def.species} from ` : def.variantOf ? `Variant of ${unitDef(def.variantOf).name} from ` : def.boss ? 'Boss from ' : 'From '}${def.region}`}, level {level}</p>
          {isAce && <p className="sq-panel__ace"><AceTag /> {ACE_TEXT}, counted in below</p>}
        </div>
      </header>
      <p className="sq-move__chips sq-panel__chips"><RoleChip role={def.role} /><AttackChip attack={def.reach} /><TypeChip type={def.attackType} prefix="Attacks as" kind={def.kind} /><TypeChip type={def.defenceType} prefix="Defends as" /></p>
      <dl className="sq-stats">
        {stat('Health', stats.hp)}
        {stat('Attack', stats.atk)}
        {stat('Physical defence', stats.physDef)}
        {stat('Affinity defence', stats.affDef)}
      </dl>
      {placed && <ExposureText info={exposure(cell, names(inTeam ? team.cells : cells))} />}
      {ground && <p className={`sq-panel__ground ${ground.good ? 'is-good' : 'is-bad'}`}><GroundBadge ground={ground} /><span><strong>{ground.name}.</strong> {ground.text}</span></p>}
      {def.specials && (
        <section>
          <h3>Specials</h3>
          <p>One of these every turn, at random, after the basic attack. Never the same one twice in a row.</p>
          {def.specials.map((move) => <SpecialText key={move.name} move={move} def={def} side={side} might={stats.might} />)}
        </section>
      )}
      {!def.special.none && (
        <section>
          <h3>Special</h3>
          <SpecialText move={def.special} def={def} side={side} might={stats.might} />
        </section>
      )}
      <section>
        <h3>{def.passives.length > 1 ? 'Passives' : 'Passive'}</h3>
        {def.passives.map((key) => (
          <p key={key}><strong>{PASSIVES[key].name}{PASSIVES[key].name.endsWith('!') ? '' : '.'}</strong> {textOf(key, stats.might, swamp)}</p>
        ))}
        <p className="sq-panel__role"><strong>{ROLES[def.role].label}.</strong> {roleText(def, stats.might)}</p>
      </section>
      {children}
    </aside>
  );
}

/** What is selected or hovered, in one line above the buttons, or what to do next. */
function Peek({ focus, level, isAce, text, warning, onOpen, onRemove }) {
  if (!focus) {
    return (
      <div className="sq-peek">
        <p>{text}</p>
        <button type="button" className="sq-peek__button" onClick={onOpen}>How it works</button>
      </div>
    );
  }
  const def = unitDef(focus.id);
  const stats = statsAt(def, level, isAce);
  return (
    <div className={`sq-peek sq-peek--${focus.side === 0 ? 'own' : 'foe'}`}>
      <button type="button" className="sq-peek__unit" aria-label={`Everything about ${def.name}`} onClick={onOpen}>
        <Sprite def={def} side={focus.side} />
        <span>
          <strong>{def.name}</strong>
          {warning || text ? <span className={warning ? 'is-open' : ''}>{warning || text}</span> : <span>{ROLES[def.role].label}, {stats.hp} health, {stats.atk} attack</span>}
        </span>
      </button>
      <button type="button" className="sq-peek__button" onClick={onOpen}>Details</button>
      {onRemove && <button type="button" className="sq-peek__button" onClick={onRemove}>Take off</button>}
    </div>
  );
}

/* ── THE BOARD ───────────────────────────────────────────────────── */

/**
 *   cells, ace, fixed   your formation, its Ace, and the pets that cannot leave it
 *   team                { name, level, cells, ace } on the other side
 *   home                the special squares on your side (rules/home.js)
 *   elsewhere           { petId: label } for pets another squad of yours is using
 *   onPlace(id, cell), onRemove(id)   return a notice when it is not allowed
 *   actions             the buttons above the unit card
 *   status              how far along your squad is, in a sentence or two
 *   children            a lesson about the other side
 */
export default function SquadBoard({ title = 'Your squad', cells, ace, fixed = [], team, home, elsewhere = {}, onPlace, onRemove, actions, status, children }) {
  const inSheet = useMedia(NO_RAIL);
  /** Is the card, or how it works, open in its sheet? */
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  /** The last one a mouse was on. The panel keeps showing it, so it does not flicker between two pets. */
  const [seen, setSeen] = useState(null);
  const hover = (what) => { setHovered(what); if (what) setSeen(what); };
  /** Kept with the formation it was about, so it goes away as soon as anything moves. */
  const [notice, setNotice] = useState(null);

  const count = sizeOf(cells);
  const pickedCell = picked?.side === 0 ? cellOf(cells, picked.id) : picked?.cell ?? null;
  const focus = hovered ?? (picked ? { ...picked, cell: pickedCell } : null);
  const last = seen && { ...seen, cell: seen.side === 0 ? cellOf(cells, seen.id) : seen.cell };
  /** Whose card it is. In a sheet, only someone you chose. */
  const about = focus ?? (inSheet ? null : last);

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
    else if (groundUnder(home, cell)) setNotice({ text: `${groundUnder(home, cell).name}: ${groundUnder(home, cell).text}`, cells });
  };
  const clickFoe = (cell) => {
    if (!team.cells[cell]) setPicked(null);
    else setPicked(picked?.side === 1 && picked.cell === cell ? null : { id: team.cells[cell], side: 1, cell });
  };

  const aim = (side) => {
    if (!focus || focus.side === side || focus.cell === null) return [];
    return targetsOf(unitDef(focus.id), side === 0 ? cells : team.cells);
  };

  const waiting = picked?.side === 0;
  const hint = waiting
    ? pickedCell ? `Choose another cell to move ${PETS[picked.id].name}, or a pet to swap with.` : `Now choose a cell for ${PETS[picked.id].name}.`
    : count ? '' : 'Choose a pet to begin.';

  const standing = (id, cell) => {
    if (cell) return `In a${cell}`;
    return elsewhere[id] ?? ROLES[PETS[id].role].label;
  };

  const ownLevel = (id) => unitDef(id).level;
  const foeLevel = (id) => levelIn(team, id);
  const warning = notice?.cells === cells ? notice.text : '';
  const removable = focus?.side === 0 && focus.cell !== null && !fixed.includes(focus.id) ? () => { setOpen(false); remove(focus.id); } : null;
  const card = about
    ? <UnitCard key={`${about.side}${about.id}`} focus={about} cells={cells} ace={ace} team={team} home={home}>{!inSheet && removable && <button type="button" className="sq-btn sq-btn--quiet" onClick={removable}>Take {unitDef(focus.id).name} off the grid</button>}</UnitCard>
    : <HowItWorks />;

  return (
    <div className="sq-main">
      <section className="sq-field">
        <div className="sq-field__sides">
          <div className="sq-field__own">
            <h2 className="sq-side sq-side--own">{title} <span>{count > 0 && <>Average level <b>{averageLevel(Object.values(cells), ownLevel)}</b><i /></>}{count} of {TUNING.MAX_SQUAD}</span></h2>
            <Grid side={0} cells={cells} levelOf={ownLevel} ace={ace} home={home} fixed={fixed} selected={picked?.side === 0 ? picked : null} targeted={aim(0)} waiting={waiting && (pickedCell || count < TUNING.MAX_SQUAD ? 'all' : 'swap')} onCell={clickOwn} onHover={hover} onDrop={place} />
          </div>
          <div>
            <h2 className="sq-side sq-side--foe">{team.name} <span>Average level <b>{averageLevel(Object.values(team.cells), foeLevel)}</b></span></h2>
            <Grid side={1} cells={team.cells} levelOf={foeLevel} ace={team.ace} selected={picked?.side === 1 ? picked : null} targeted={aim(1)} onCell={clickFoe} onHover={hover} />
          </div>
        </div>
        {(children || !inSheet) && <p className="sq-lesson">{children ?? status}</p>}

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
                {...hovering(hover, { id, side: 0, cell })}
              >
                <Sprite def={def} side={0} />
                <strong>{briefName(def.name)}</strong>
                <span style={cell || away ? undefined : { color: ROLES[def.role].hex }}>{standing(id, cell)}</span>
              </button>
            );
          })}
        </div>

        <p className={inSheet ? 'sq-hidden' : 'sq-notice'} role="status">{warning || hint}</p>
      </section>
      {inSheet ? (
        <div className="sq-boardbar">
          <Peek
            focus={focus}
            level={focus && (focus.side === 1 ? levelIn(team, focus.id) : unitDef(focus.id).level)}
            isAce={focus && (focus.side === 0 ? ace === focus.id : focus.cell === aceCellOf(team))}
            text={focus ? (hovered ? '' : focus.side === 0 ? (focus.cell ? 'Tap a cell to move it' : 'Tap a cell to place it') : '') : warning || hint || status || 'Tap a pet to move it or to read about it.'}
            warning={warning}
            onOpen={() => setOpen(true)}
            onRemove={removable}
          />
          <div className="sq-rail__actions">{actions}</div>
        </div>
      ) : (
        <div className="sq-rail">
          <div className="sq-rail__actions">{actions}</div>
          {card}
          <button type="button" className="sq-rail__help" disabled={!about} onClick={() => { setPicked(null); setSeen(null); }}>How it works</button>
        </div>
      )}
      {inSheet && open && (
        <Sheet
          label={focus ? unitDef(focus.id).name : 'How it works'}
          onClose={() => setOpen(false)}
          footer={removable && <button type="button" className="sq-btn sq-btn--quiet" onClick={removable}>Take {unitDef(focus.id).name} off the grid</button>}
        >
          {card}
        </Sheet>
      )}
    </div>
  );
}
