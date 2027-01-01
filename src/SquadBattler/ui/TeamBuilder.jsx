/**
 * Building teams out of any pets in the game: one to three grids next to each other, everyone there is right below them, and a
 * bar at the bottom about whoever you point at or chose. The league's teams (LordEditor.jsx) and the free build
 * (FreeBuild.jsx) both use it. It holds no team of its own: every change goes out through onChange. The rules are in
 * rules/builder.js.
 *
 * A click on a pet in the list puts it in the team at once, where a pet like it belongs. After that it is dragged to where you
 * want it, or chosen and sent to another cell. The chosen pet's level, the Ace and the rest are in the bar.
 *
 * On a small screen one grid shows at a time, with tabs above it.
 */

import { useEffect, useState } from 'react';
import { MAX_LEVEL, PICKABLE, adviceFor, moveTo, putIn, quarrelOver, setLevel, spotFor, takeOff } from '../rules/builder.js';
import { aceCellOf, sizeOf } from '../rules/formation.js';
import { averageLevel } from '../rules/levels.js';
import { unitDef } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { levelIn } from '../data/enemies.js';
import { HERO_IDS } from '../data/heroes.js';
import { LORDS, LORD_TEAMS } from '../data/lords.js';
import { PETS } from '../data/pets.js';
import { ROLES, isTank } from '../data/roles.js';
import { useMedia } from './media.js';
import { AttackChip, RoleChip, Sprite } from './Parts.jsx';
import Sheet from './Sheet.jsx';
import { Grid, UnitCard } from './SquadBoard.jsx';

/** Keep in step with build.css. */
const ONE_GRID = '(max-width: 900px)';
const ROOM_FOR_CARD = '(min-width: 1500px)';

const kindOf = (def) => (def.hero ? 'hero' : Object.hasOwn(PETS, def.id) ? 'own' : def.variantOf ? 'variant' : 'wild');
const FILTERS = [['all', 'Everyone'], ['wild', 'Kongan'], ['variant', 'Variants'], ['own', 'Farm'], ['hero', 'Dark Stalkers']];
/** The two kinds of Attacker are one here, and so are the two kinds of Tank. */
const JOBS = [
  ['tank', 'Tanks', ({ role }) => isTank(role)], ['attacker', 'Attackers', ({ role }) => role.endsWith('ATTACKER')], ['stunner', 'Stunners', ({ role }) => role === 'STUNNER'],
  ['healer', 'Healers', ({ role }) => role === 'HEALER'], ['support', 'Supports', ({ role }) => role === 'SUPPORT'],
];
const ROLE_ORDER = ['TANK', 'AFF_TANK', 'ATTACKER', 'AFF_ATTACKER', 'STUNNER', 'HEALER', 'SUPPORT'];
const EVERYONE = PICKABLE.map(unitDef).sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.name.localeCompare(b.name));
/** Who there is to choose from, and in which lists. Another game can have others (src/Redux): `noteOf` is what stands under a name instead of the role, or null. */
const ROSTER = { everyone: EVERYONE, filters: FILTERS, kindOf, noteOf: () => null };
const upper = (text) => text.replace(/^./, (c) => c.toUpperCase());

/** A number with a button on either side. */
export function Stepper({ label, value, least = 1, most = MAX_LEVEL, onChange }) {
  return (
    <span className="sq-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: lower`} disabled={value <= least} onClick={() => onChange(-1)}>−</button>
      <b aria-live="polite">{value}</b>
      <button type="button" aria-label={`${label}: higher`} disabled={value >= most} onClick={() => onChange(1)}>+</button>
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
    <select className="sq-select" aria-label="Load a team" title="Load a team" value="" onChange={(e) => pick(e.target.value)}>
      <option value="">⇩ Load a team</option>
      {teams.length > 0 && <optgroup label="My teams">{teams.map((team, i) => <option key={team.name} value={`m${i}`}>{team.name}</option>)}</optgroup>}
      {LORDS.map((lord) => <optgroup key={lord.id} label={lord.name}>{LORD_TEAMS.filter((team) => team.lord === lord).map((team) => <option key={team.id} value={`l${team.id}`}>{team.name}</option>)}</optgroup>)}
    </select>
  );
}

/** What can be done with the pet you chose on a grid. */
function Controls({ team, focus, swapping, leads, onTeam, onSwap, onOff }) {
  const def = unitDef(focus.id);
  const isAce = focus.cell === aceCellOf(team);
  const several = Object.values(team.cells).filter((id) => id === focus.id).length > 1;
  const level = levelIn(team, focus.id);
  return (
    <div className="sq-controls">
      <button type="button" className={`sq-btn ${isAce ? 'sq-btn--go' : 'sq-btn--quiet'}`} aria-pressed={isAce} disabled={!leads || team.ace === focus.id} title={!leads ? 'A hero is never the Ace' : several ? 'With several of one pet, the one furthest in front is the Ace' : undefined} onClick={() => onTeam({ ...team, ace: focus.id })}>♛ {isAce ? 'Ace' : 'Make Ace'}</button>
      <span className="sq-controls__level"><span>Level</span> <Stepper label={`Level of ${def.name}`} value={level} onChange={(by) => onTeam(setLevel(team, focus.id, level + by))} /></span>
      <button type="button" className={`sq-btn sq-btn--quiet ${swapping ? 'is-on' : ''}`} aria-pressed={swapping} onClick={onSwap}>Swap</button>
      <button type="button" className="sq-btn sq-btn--quiet" onClick={onOff}>Remove</button>
    </div>
  );
}

/**
 *   boards     [{ side, team, label, name, tools, first }]
 *     label    what it is called in a tab and in a sentence, such as "First team"
 *     name     what stands above the grid: the team's name, or a field for it. `tools` stand next to it
 *     first    { label, ids }: a filter of its own for the list, while this grid is the one you work on
 *     called   what it is called in the middle of a sentence, if that is not "the" and its label
 *   onChange(index, team)
 *   actions    the buttons at the end of the bar, and `status` a line about what is missing
 *   roster     who there is to choose from, see ROSTER, `canLead(id)` says who can be the Ace, and `swamp` is for the Redux, where some things last longer
 */
export default function TeamBuilder({ boards, onChange, actions, status, roster = ROSTER, canLead = () => true, swamp = false }) {
  const { everyone, filters } = roster;
  const oneGrid = useMedia(ONE_GRID);
  const withCard = useMedia(ROOM_FOR_CARD);
  /** The grid you touched last: whoever you pick from the list goes there. */
  const [active, setActive] = useState(0);
  /** The cell you chose: { board, cell }, with or without a pet in it. */
  const [chosen, setChosen] = useState(null);
  const [swapping, setSwapping] = useState(false);
  /** Whoever the mouse is on: { id }, or { id, board, cell }. */
  const [hovered, setHovered] = useState(null);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');
  const [job, setJob] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const at = ({ board, cell }) => boards[board]?.team.cells[cell];
  /** Whoever stands in the chosen cell. */
  const mine = chosen && at(chosen) ? { ...chosen, id: at(chosen) } : null;
  const focus = hovered ?? mine;
  const { team: current, first } = boards[active];
  const calledOf = ({ label, called }) => called ?? `the ${label.toLowerCase()}`;
  const currentName = calledOf(boards[active]);
  const shown = filter === 'first' && !first ? 'all' : filter;
  const wanted = search.trim().toLowerCase();
  const list = everyone.filter((def) => (shown === 'all' || (shown === 'first' ? first.ids.includes(def.id) : roster.kindOf(def) === shown))
    && (!job || JOBS.find(([key]) => key === job)[2](def)) && def.name.toLowerCase().includes(wanted));

  const settle = (where = null) => { setChosen(where); setSwapping(false); setNotice(''); };
  const change = (index, team) => { setNotice(''); onChange(index, team); };
  const show = (index) => { if (index !== active) { setActive(index); settle(); } };

  const put = (id, index, cell) => {
    const { team } = boards[index];
    const next = putIn(team, id, cell);
    const quarrel = quarrelOver(team, id, cell);
    if (quarrel) { setNotice(`${unitDef(quarrel[0]).name} will not go anywhere with ${unitDef(quarrel[1]).name}.`); return; }
    if (!next) { setNotice(`${upper(calledOf(boards[index]))} already has ${TUNING.MAX_SQUAD} pets. Drop it on one of them to take its place.`); return; }
    change(index, next);
    settle();
    const gone = HERO_IDS.includes(id) && Object.values(team.cells).find((other) => HERO_IDS.includes(other) && !Object.values(next.cells).includes(other));
    if (gone) setNotice(`A team can have ${TUNING.MAX_HEROES} Dark Stalker, so ${unitDef(id).name} takes the place of ${unitDef(gone).name}.`);
  };
  /** From one cell to another. Between two grids it is a copy: the same pet can be in several teams. */
  const move = (from, index, cell) => {
    if (from.board !== index) { put(at(from), index, cell); return; }
    if (from.cell !== cell) change(index, moveTo(boards[index].team, from.cell, cell));
    settle();
  };
  const off = ({ board, cell }) => { change(board, takeOff(boards[board].team, cell)); settle(); setHovered(null); };

  /** From the list: into the chosen cell, or else to where a pet like it belongs. */
  const add = (id) => {
    if (chosen && chosen.board === active) { put(id, active, chosen.cell); return; }
    const cell = spotFor(current, id);
    if (cell) put(id, active, cell);
    else setNotice(`${upper(currentName)} is full. Choose the one ${unitDef(id).name} should replace first.`);
  };
  const click = (index, cell) => {
    const there = boards[index].team.cells[cell];
    setActive(index);
    if (chosen?.board === index && chosen.cell === cell) settle();
    else if (mine && (!there || (swapping && mine.board === index))) move(mine, index, cell);
    else settle({ board: index, cell });
  };
  /** A pet from the list is dragged by its id, one on a grid by its board and cell. */
  const drop = (what, index, cell) => {
    const from = what.match(/^(\d):([1-9])$/);
    setActive(index);
    if (from && at({ board: Number(from[1]), cell: Number(from[2]) })) move({ board: Number(from[1]), cell: Number(from[2]) }, index, cell);
    else if (everyone.some(({ id }) => id === what)) put(what, index, cell);
  };

  useEffect(() => {
    const press = (e) => {
      if (e.target.closest?.('input, textarea, select, dialog')) return;
      if (e.key === 'Escape' && chosen) settle();
      if ((e.key === 'Delete' || e.key === 'Backspace') && mine) { e.preventDefault(); off(mine); }
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  });

  const team = boards[focus?.board ?? active].team;
  const card = focus && <UnitCard key={`${focus.id}${focus.board}${focus.cell}`} focus={{ id: focus.id, side: boards[focus.board ?? active].side, cell: focus.cell ?? null }} team={team} free swamp={swamp} />;
  const hint = notice
    || (swapping && mine ? `Now choose who trades places with ${unitDef(mine.id).name}.`
      : chosen && !mine ? 'Choose a pet from the list for this cell.'
        : status || (sizeOf(current.cells) < TUNING.MAX_SQUAD ? `Click a pet to add it to ${currentName}, then drag it where you want.` : 'Click a pet on a grid to change it, or drag it to another cell.'));
  const about = focus && unitDef(focus.id);

  return (
    <div className="sq-build">
      {oneGrid && boards.length > 1 && (
        <div className="sq-build__tabs" role="radiogroup" aria-label="Which team">
          {boards.map(({ label, team: { cells } }, i) => <button key={label} type="button" role="radio" aria-checked={i === active} onClick={() => show(i)}><strong>{label}</strong><span>{sizeOf(cells)} of {TUNING.MAX_SQUAD}</span></button>)}
        </div>
      )}

      <div className="sq-build__boards" style={{ '--boards': oneGrid ? 1 : boards.length }}>
        {boards.map(({ side, team: { cells, ace }, label, name, tools }, index) => {
          if (oneGrid && index !== active) return null;
          const full = sizeOf(cells) === TUNING.MAX_SQUAD;
          const [advice] = adviceFor({ cells });
          const waiting = mine ? (mine.board === index ? (swapping || !full ? 'all' : 'free') : full ? null : 'free') : null;
          return (
            <section key={label} className={`sq-bteam ${index === active ? 'is-active' : ''}`} aria-label={label} onPointerDown={() => { if (index !== active) setActive(index); }}>
              <header>
                <span className="sq-bteam__label">{label}<i>{sizeOf(cells) > 0 && `Average level ${averageLevel(Object.values(cells), (id) => levelIn(boards[index].team, id))}, `}{sizeOf(cells)} of {TUNING.MAX_SQUAD}</i></span>
                <span className="sq-bteam__top">{name}{tools}</span>
              </header>
              <Grid
                free
                named={swamp}
                board={index}
                side={side}
                cells={cells}
                levelOf={(id) => levelIn(boards[index].team, id)}
                ace={ace}
                selected={chosen?.board === index ? { id: cells[chosen.cell], cell: chosen.cell } : null}
                waiting={waiting}
                onCell={(cell) => click(index, cell)}
                onHover={(what) => setHovered(what && { id: what.id, board: index, cell: what.cell })}
                onDrop={(what, cell) => drop(what, index, cell)}
              />
              <p className={`sq-bteam__advice ${advice ? 'is-warning' : ''}`} title={adviceFor({ cells }).join('\n') || undefined}>{!full ? '' : advice ?? '✓ Everyone frail is covered.'}</p>
            </section>
          );
        })}
      </div>

      <div className={withCard ? 'sq-build__under has-card' : 'sq-build__under'}>
        <section className="sq-build__list" aria-label="Every pet" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const from = e.dataTransfer.getData('text/plain').match(/^(\d):([1-9])$/); if (from) off({ board: Number(from[1]), cell: Number(from[2]) }); }}>
          <div className="sq-build__filters" role="group" aria-label="Which pets to show">
            {[...(first ? [['first', first.label]] : []), ...filters].map(([key, label]) => <button key={key} type="button" aria-pressed={shown === key} onClick={() => setFilter(key)}>{label}</button>)}
            <select className="sq-select" aria-label="Role" value={job} onChange={(e) => setJob(e.target.value)}><option value="">Any role</option>{JOBS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
            <input type="search" placeholder="Search" aria-label="Search for a pet" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="sq-build__pool">
            {list.map((def) => {
              const count = Object.values(current.cells).filter((id) => id === def.id).length;
              return (
                <button
                  key={def.id}
                  type="button"
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', def.id); e.dataTransfer.effectAllowed = 'move'; }}
                  className={`sq-pet ${count ? 'is-in' : ''}`}
                  aria-label={`${def.name}, ${ROLES[def.role].label}${count ? `, ${count} in ${currentName}` : ''}`}
                  onClick={() => add(def.id)}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered({ id: def.id }); }}
                  onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovered(null); }}
                >
                  <Sprite def={def} side={0} />
                  <strong>{def.name}</strong>
                  <span style={{ color: ROLES[def.role].hex }}>{roster.noteOf(def) ?? ROLES[def.role].label.replace('Affinity ', '')}</span>
                  {count > 0 && <em>{count > 1 ? `×${count}` : '✓'}</em>}
                </button>
              );
            })}
            {!list.length && <p>No pet here fits that.</p>}
          </div>
        </section>
        {withCard && <div className="sq-build__card">{card ?? <aside className="sq-panel sq-panel--empty"><h2>Building a team</h2><ol><li>Click a pet to add it. It goes where a pet like it belongs.</li><li>Drag it to another cell, onto another pet to trade places, or down to the list to take it off.</li><li>Dragged to another team, it is copied there.</li><li>Click a pet on a grid for its level and to make it the Ace.</li><li>The same pet can be in a team more than once.</li></ol></aside>}</div>}
      </div>

      <div className="sq-boardbar sq-build__bar">
        <div className="sq-build__about">
          {about && !notice && !swapping ? (
            <>
              <Sprite def={about} side={0} />
              <span><strong>{about.name}</strong> <RoleChip role={about.role} /> <AttackChip attack={about.reach} /><span>{about.about}</span></span>
            </>
          ) : <p role="status" className={notice ? 'is-notice' : ''}>{hint}</p>}
        </div>
        {mine && <Controls team={boards[mine.board].team} focus={mine} leads={canLead(mine.id)} swapping={swapping} onTeam={(next) => change(mine.board, next)} onSwap={() => { setNotice(''); setSwapping(!swapping); }} onOff={() => off(mine)} />}
        {mine && !withCard && <button type="button" className="sq-btn sq-btn--quiet sq-build__more" onClick={() => setOpen(true)}>About</button>}
        <div className="sq-rail__actions">{actions}</div>
      </div>
      {open && mine && !withCard && <Sheet label={unitDef(mine.id).name} onClose={() => setOpen(false)}><UnitCard focus={{ id: mine.id, side: boards[mine.board].side, cell: mine.cell }} team={boards[mine.board].team} free swamp={swamp} /></Sheet>}
    </div>
  );
}

