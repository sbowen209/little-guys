/** Your own mounts: what they can do, how they have done, and everything you can set by hand. */

import { useState } from 'react';
import { OWN_IDS, signed } from '../rules/circuit.js';
import { LEVEL, STAT, ownMount } from '../save/saveData.js';
import { ABILITIES, STATS } from './describe.js';
import Mount from './Mount.jsx';
import { AbilityPicker } from './QuickSetup.jsx';
import RaceIcon from './RaceIcon.jsx';
import { DiceStats } from './RacerInfo.jsx';

/** A number with a button on both sides, as large as a finger. It can be typed too. */
function Stepper({ label, icon, hex, value, least, most, onChange }) {
  const set = (n) => { if (Number.isFinite(n)) onChange(Math.min(most, Math.max(least, Math.round(n)))); };
  return (
    <div className="rc-step" style={{ '--stat': hex }}>
      <span>{icon && <RaceIcon of={icon} />}{label}</span>
      <button type="button" aria-label={`Less ${label}`} disabled={value <= least} onClick={() => set(value - 1)}>−</button>
      <input type="number" inputMode="numeric" aria-label={label} min={least} max={most} value={value} onChange={(e) => set(parseInt(e.target.value, 10))} />
      <button type="button" aria-label={`More ${label}`} disabled={value >= most} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

function Editor({ mount, onEdit, onDone }) {
  const { stats, level, record, passives } = mount;
  return (
    <div className="rc-editor">
      <div className="rc-editor__numbers">
        <Stepper label="Level" value={level} least={LEVEL.least} most={LEVEL.most} onChange={(n) => onEdit({ level: n })} />
        {Object.entries(STATS).map(([id, { label, hex }]) => <Stepper key={id} label={label} icon={id} hex={hex} value={stats[id]} least={STAT.least} most={STAT.most} onChange={(n) => onEdit({ [id]: n })} />)}
        <Stepper label="Won" value={record.won} least={0} most={99_999} onChange={(won) => onEdit({ record: { ...record, won } })} />
        <Stepper label="Lost" value={record.lost} least={0} most={99_999} onChange={(lost) => onEdit({ record: { ...record, lost } })} />
      </div>
      <AbilityPicker passives={passives} onToggle={(next) => onEdit({ passives: next })} />
      <button type="button" className="sq-btn sq-btn--go" onClick={onDone}>Done</button>
    </div>
  );
}

function Reader({ mount, onOpen }) {
  const { stats, passives } = mount;
  return (
    <div className="rc-reader">
      <DiceStats stats={stats} />
      <h3>Abilities</h3>
      {passives.length ? passives.map((id) => <p key={id}><strong><RaceIcon of={id} />{ABILITIES[id].name}.</strong> {ABILITIES[id].text}</p>) : <p>None.</p>}
      <button type="button" className="sq-btn sq-btn--quiet" onClick={onOpen}>Change {mount.name}</button>
    </div>
  );
}

export default function StablePage({ device, onEdit, shared }) {
  const [open, setOpen] = useState(null);
  return (
    <main className="sq-page rc-stable">
      <header className="sq-pagehead"><h1>Stable</h1><p>Your three mounts. A circuit adds to their records by itself.{shared && ' Everyone who plays here shares them.'}</p></header>
      <div className={`rc-stalls ${open ? 'has-open' : ''}`}>
        {OWN_IDS.map((id) => {
          const mount = ownMount(device, id);
          const { won, lost } = mount.record;
          const ran = device.tally[id].won + device.tally[id].lost;
          return (
            <section key={id} className="rc-stall">
              <div className="rc-stall__art"><Mount racer={mount} looks={1} shown={300} /></div>
              <h2>{mount.name}<small>Level {mount.level}</small></h2>
              <dl className="rc-facts">
                <div title="Everything on its record: what you typed in, and every circuit heat since"><dt>Record</dt><dd>{won}–{lost}</dd></div>
                <div title="Heats run in circuits here"><dt>Heats here</dt><dd>{ran}</dd></div>
                <div title="Everything it has won and lost in circuits here"><dt>Winnings</dt><dd className={device.tally[id].earned < 0 ? 'is-down' : ''}>{signed(device.tally[id].earned)}</dd></div>
              </dl>
              {open === id ? <Editor mount={mount} onEdit={(change) => onEdit(id, change)} onDone={() => setOpen(null)} /> : <Reader mount={mount} onOpen={() => setOpen(id)} />}
            </section>
          );
        })}
      </div>
    </main>
  );
}
