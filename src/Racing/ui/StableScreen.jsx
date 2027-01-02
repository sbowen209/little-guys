/** Your mounts: what they can do and what they have won. */

import { useState } from 'react';
import { PASSIVES } from '../data/passives.js';
import { TOP_LEVEL } from '../rules/levels.js';
import { percent } from './describe.js';
import { Money } from './Parts.jsx';
import { StatRow } from './RaceInfo.jsx';
import LevelUp from './LevelUp.jsx';
import Mount from './Mount.jsx';
import MountEditor from './MountEditor.jsx';
import RaceIcon from './RaceIcon.jsx';

function MountCard({ mount, onEdit, onRise }) {
  const races = mount.won + mount.lost;
  return (
    <article className="rc-mount">
      <Mount look={mount.look} shown={230} className="rc-mount__art" />
      <header>
        <h2>{mount.name}</h2>
        <span className="rc-badge">Level {mount.level}</span>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={onEdit}><RaceIcon of="pencil" /> Edit<span className="sq-hidden"> {mount.name}</span></button>
      </header>
      <StatRow stats={mount} />
      {mount.level < TOP_LEVEL && <button type="button" className="sq-btn rc-mount__rise" onClick={onRise}>Level up<span className="sq-hidden"> {mount.name}</span></button>}
      <dl className="rc-mount__record">
        <div><dt>Won</dt><dd>{mount.won}</dd></div>
        <div><dt>Lost</dt><dd>{mount.lost}</dd></div>
        <div><dt>Win rate</dt><dd>{races ? percent(mount.won / races) : '–'}</dd></div>
        <div><dt>Winnings</dt><dd><Money of={mount.earned} /></dd></div>
      </dl>
      <h3>Abilities</h3>
      {mount.passives.map((id) => <p key={id}><strong><RaceIcon of={id} /> {PASSIVES[id].name}.</strong> {PASSIVES[id].text}</p>)}
      {!mount.passives.length && <p>None yet.</p>}
    </article>
  );
}

export default function StableScreen({ mounts, onEdit }) {
  const [editing, setEditing] = useState(null);
  const [rising, setRising] = useState(null);
  return (
    <main className="sq-page">
      <header className="sq-pagehead"><h1>Stable</h1><p>Circuits count here. Quick races and practice do not.</p></header>
      <div className="rc-mounts">{Object.entries(mounts).map(([id, mount]) => <MountCard key={id} mount={mount} onEdit={() => setEditing(id)} onRise={() => setRising(id)} />)}</div>
      {editing && <MountEditor mount={mounts[editing]} onClose={() => setEditing(null)} onSave={(mount) => { onEdit(editing, mount); setEditing(null); }} />}
      {rising && <LevelUp mount={mounts[rising]} onClose={() => setRising(null)} onSave={(mount) => onEdit(rising, mount)} />}
    </main>
  );
}
