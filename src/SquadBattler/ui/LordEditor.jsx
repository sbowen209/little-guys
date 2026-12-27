/** Changing someone in the league: their name, what is said about them, and all three teams. Nothing counts until you save it. */

import { useState } from 'react';
import { problemWith } from '../rules/builder.js';
import { sizeOf } from '../rules/formation.js';
import { TUNING } from '../rules/tuning.js';
import { ConfirmButton } from './Basics.jsx';
import { ONE_COLUMN, useMedia } from './media.js';
import { Crest, Faces } from './Parts.jsx';
import TeamBuilder, { LoadTeam } from './TeamBuilder.jsx';

const TIEBREAKER = 2;
const TABS = ['First team', 'Second team', 'Tiebreaker'];
const draftOf = ({ name, style, colour, level, raised, teams }) => ({ name, style, colour, level, raised, teams: teams.map(({ name: title, cells, ace }) => ({ name: title, cells, ace })) });

function Field({ label, children }) {
  return <label className="sq-formfield"><span>{label}</span>{children}</label>;
}

/** `teams` are the ones you saved, to load. `playing` when a match against them is open. */
export default function LordEditor({ lord, teams, playing, onSave, onRevert, onClose }) {
  const [start] = useState(() => draftOf(lord));
  const [draft, setDraft] = useState(start);
  const [tab, setTab] = useState(0);
  const narrow = useMedia(ONE_COLUMN);
  const change = (patch) => setDraft((old) => ({ ...old, ...patch }));
  const team = { ...draft.teams[tab], level: draft.level, raised: draft.raised };
  const setTeam = (patch) => setDraft((old) => ({ ...old, teams: old.teams.map((one, i) => (i === tab ? { ...one, ...patch } : one)) }));

  const changed = JSON.stringify(draft) !== JSON.stringify(start);
  const problem = problemWith(draft);
  const stable = [...new Set(draft.teams.slice(0, TIEBREAKER).flatMap(({ cells }) => Object.values(cells)))];
  const stranger = tab === TIEBREAKER && Object.values(team.cells).some((id) => !stable.includes(id));

  const form = (
    <div className="sq-build__form">
      <Field label="Name"><input value={draft.name} maxLength={40} onChange={(e) => change({ name: e.target.value })} /></Field>
      <Field label="Colour"><input type="color" value={draft.colour} onChange={(e) => change({ colour: e.target.value })} /></Field>
      <Field label="About them"><textarea value={draft.style} rows={3} maxLength={200} onChange={(e) => change({ style: e.target.value })} /></Field>
      {tab !== TIEBREAKER && <Field label={`Name of the ${TABS[tab].toLowerCase()}`}><input value={team.name} maxLength={40} onChange={(e) => setTeam({ name: e.target.value })} /></Field>}
      <p>{tab === TIEBREAKER ? 'For a third game, at 1–1. It is usually five pets out of the other two teams.' : 'A pet has the same level in all three teams.'}</p>
      {stranger && <p className="sq-build__note">Someone in the tiebreaker is in neither of the other two teams. That is allowed.</p>}
      {playing && <p className="sq-build__note">You have a match open against them. It goes on against the teams it began with.</p>}
    </div>
  );

  return (
    <main className="sq-page sq-page--board">
      <header className="sq-pagehead sq-build__head" style={{ '--crest': draft.colour }}>
        {sizeOf(draft.teams[0].cells) > 0 && <Crest lord={draft} small />}
        <h1>Edit {draft.name.trim() || 'this rival'}</h1>
        <div className="sq-build__tabs" role="radiogroup" aria-label="Which team">
          {TABS.map((label, i) => (
            <button key={label} type="button" role="radio" aria-checked={i === tab} className={i === tab ? 'is-chosen' : ''} onClick={() => setTab(i)}>
              <strong>{label}</strong><span>{sizeOf(draft.teams[i].cells)} of {TUNING.MAX_SQUAD}</span>
              <Faces cells={draft.teams[i].cells} ace={draft.teams[i].ace} side={1} />
            </button>
          ))}
        </div>
      </header>
      <TeamBuilder
        key={tab}
        boards={[{
          side: 1, team, title: tab === TIEBREAKER ? 'Tiebreaker' : team.name || 'No name yet',
          tools: <LoadTeam teams={teams} onLoad={({ cells, ace }) => setTeam({ cells, ace })} />,
        }]}
        onChange={(_, { cells, ace, level, raised }) => { setTeam({ cells, ace }); change({ level, raised }); }}
        first={tab === TIEBREAKER && stable.length ? { label: 'From both teams', ids: stable } : null}
        beside={narrow ? <details className="sq-build__more"><summary>Name, colour and words</summary>{form}</details> : form}
        status={problem}
        actions={(
          <>
            <button type="button" className="sq-btn sq-btn--go" disabled={!changed || Boolean(problem)} onClick={() => onSave(draft)}>Save</button>
            {changed ? <ConfirmButton ask="Drop your changes?" onConfirm={onClose}>Cancel</ConfirmButton> : <button type="button" className="sq-btn sq-btn--quiet" onClick={onClose}>Back</button>}
            {lord.edited && <ConfirmButton ask="Really go back?" onConfirm={onRevert}>Original teams</ConfirmButton>}
          </>
        )}
      />
    </main>
  );
}
