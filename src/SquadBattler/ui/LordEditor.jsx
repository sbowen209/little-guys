/**
 * Changing the league: a lord's name, banner and words, and all three teams next to each other. Every change that leaves the
 * lord complete counts at once, and Undo takes it back. What is not complete yet waits here, also while you look at another lord.
 */

import { useState } from 'react';
import { problemWith, sameLord, shiftLevels } from '../rules/builder.js';
import { ORIGINALS } from '../data/lords.js';
import { ConfirmButton } from './Basics.jsx';
import { Crest } from './Parts.jsx';
import TeamBuilder, { LoadTeam, Stepper } from './TeamBuilder.jsx';

const TIEBREAKER = 2;
const LABELS = ['First team', 'Second team', 'Tiebreaker'];
/** What each team is for, where it would have a name. */
const TIEBREAKER_NAME = 'The best of both, at 1–1';
const MOST_STEPS = 80;
const draftOf = ({ name, style, colour, level, raised, teams }) => ({ name, style, colour, level, raised, teams: teams.map(({ name: title, cells, ace }) => ({ name: title, cells, ace })) });

/** On a phone the row of banners is longer than the screen. */
const intoView = (node) => { if (node) node.parentNode.scrollLeft = node.offsetLeft - node.parentNode.clientWidth / 2 + node.offsetWidth / 2; };

/** Changes that are not complete yet, by lord, until the page is closed. */
const unfinished = new Map();

/**
 *   lords     everyone in the league, to go from one to the next
 *   teams     the ones you saved, to load
 *   playing   when a match against this lord is open
 *   onSave(draft), onRevert(), onPick(lordId), onClose()
 */
export default function LordEditor({ lord, lords, teams, playing, onSave, onRevert, onPick, onClose }) {
  /** Every state this lord was in, the latest last. What is typed into one field is one step. */
  const [steps, setSteps] = useState(() => [{ draft: unfinished.get(lord.id) ?? draftOf(lord) }]);
  const { draft } = steps.at(-1);
  const problem = problemWith(draft);
  const original = draftOf(ORIGINALS.find(({ id }) => id === lord.id));

  const settle = (next) => {
    if (problemWith(next)) { unfinished.set(lord.id, next); return; }
    unfinished.delete(lord.id);
    if (sameLord(next, original)) onRevert(); else onSave(next);
  };
  const change = (patch, field = null) => {
    const next = { ...draft, ...patch };
    setSteps((old) => [...(field && old.length > 1 && old.at(-1).field === field ? old.slice(0, -1) : old.slice(-MOST_STEPS)), { draft: next, field }]);
    settle(next);
  };
  const undo = () => { settle(steps.at(-2).draft); setSteps(steps.slice(0, -1)); };
  const setTeam = (index, patch, field) => change({ teams: draft.teams.map((one, i) => (i === index ? { ...one, ...patch } : one)) }, field);

  const both = [...new Set(draft.teams.slice(0, TIEBREAKER).flatMap(({ cells }) => Object.values(cells)))];
  const boards = draft.teams.map(({ name, cells, ace }, index) => ({
    side: 1,
    label: LABELS[index],
    team: { cells, ace, level: draft.level, raised: draft.raised },
    name: index === TIEBREAKER
      ? <strong className="sq-bteam__name">{TIEBREAKER_NAME}</strong>
      : <input className="sq-bteam__name" aria-label={`Name of the ${LABELS[index].toLowerCase()}`} value={name} placeholder="Name this team" maxLength={40} onChange={(e) => setTeam(index, { name: e.target.value }, `team${index}`)} />,
    tools: <LoadTeam teams={teams} onLoad={(loaded) => setTeam(index, { cells: loaded.cells, ace: loaded.ace })} />,
    first: index === TIEBREAKER && both.length ? { label: 'From both teams', ids: both } : null,
  }));

  return (
    <main className="sq-page sq-page--build">
      <header className="sq-lordbar" style={{ '--crest': draft.colour }}>
        <nav className="sq-lordbar__all" aria-label="Whose teams to edit">
          {lords.map((one) => (
            <button key={one.id} type="button" className={one.id === lord.id ? 'is-here' : ''} ref={one.id === lord.id ? intoView : undefined} aria-current={one.id === lord.id || undefined} title={`${one.name}${unfinished.has(one.id) ? ', not finished' : ''}`} onClick={() => onPick(one.id)}>
              <Crest lord={one.id === lord.id ? draft : one} small />{unfinished.has(one.id) && <i aria-hidden="true" />}
            </button>
          ))}
        </nav>
        <div className="sq-lordbar__fields">
          <input type="color" aria-label="Colour of the banner" title="Colour of the banner" value={draft.colour} onChange={(e) => change({ colour: e.target.value }, 'colour')} />
          <input className="sq-lordbar__name" aria-label="Name" title="Name" placeholder="Name" value={draft.name} maxLength={40} onChange={(e) => change({ name: e.target.value }, 'name')} />
          <input aria-label="About them" title="About them" placeholder="What is said about them" value={draft.style} maxLength={200} onChange={(e) => change({ style: e.target.value }, 'style')} />
          <span className="sq-controls__level" title="Every pet in all three teams goes up or down by one">All levels <Stepper label="Level of everyone" value={draft.level} onChange={(by) => { const { level, raised } = shiftLevels(draft, by); change({ level, raised }); }} /></span>
        </div>
      </header>
      {playing && <p className="sq-build__note">You have a match open against {draft.name}. It goes on against the teams it began with.</p>}
      <TeamBuilder
        key={lord.id}
        boards={boards}
        onChange={(index, { cells, ace, level, raised }) => change({ level, raised, teams: draft.teams.map((one, i) => (i === index ? { ...one, cells, ace } : one)) })}
        status={problem && `${problem} Until then the league goes on with the teams it had.`}
        actions={(
          <>
            <span className={`sq-build__saved ${problem ? 'is-open' : ''}`} role="status">{problem ? 'Not saved yet' : lord.edited ? '✓ Saved' : 'Original teams'}</span>
            <button type="button" className="sq-btn sq-btn--quiet" disabled={steps.length < 2} onClick={undo}>Undo</button>
            {(lord.edited || problem) && <ConfirmButton ask="Really go back?" onConfirm={() => change(original)}>Original</ConfirmButton>}
            <button type="button" className="sq-btn sq-btn--go" onClick={onClose}>Done</button>
          </>
        )}
      />
    </main>
  );
}
