/** Changing a mount: its level and numbers, its abilities and its record. Nothing changes until you save. */

import { useState } from 'react';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { PASSIVE_IDS, withPassive } from '../data/passives.js';
import { STATS, STAT_IDS } from './describe.js';
import { AbilityToggle, Stepper } from './Parts.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

const Row = ({ label, icon, children }) => <div className="rc-edit__row"><span>{icon && <RaceIcon of={icon} className={`rc-is-${icon}`} />} {label}</span>{children}</div>;

export default function MountEditor({ mount, onSave, onClose }) {
  const [now, setNow] = useState(mount);
  const set = (key) => (value) => setNow((old) => ({ ...old, [key]: value }));
  return (
    <Sheet
      label={`Edit ${mount.name}`} onClose={onClose} className="rc-edit"
      footer={<><button type="button" className="sq-btn sq-btn--quiet" onClick={onClose}>Cancel</button><button type="button" className="sq-btn sq-btn--go" onClick={() => onSave({ ...now, name: now.name.trim() || mount.name })}>Save</button></>}
    >
      <header>
        <Mount look={mount.look} className="sq-panel__art" />
        <label>Name<input type="text" maxLength={20} value={now.name} onChange={(e) => set('name')(e.target.value)} /></label>
      </header>
      <div className="rc-edit__columns">
        <section>
          <h3>Level and numbers</h3>
          <Row label="Level"><Stepper label="Level" value={now.level} min={1} max={20} onChange={set('level')} /></Row>
          {STAT_IDS.map((stat) => <Row key={stat} label={STATS[stat].label} icon={stat}><Stepper label={STATS[stat].label} value={now[stat]} min={1} max={60} onChange={set(stat)} /></Row>)}
        </section>
        <section>
          <h3>Record</h3>
          <Row label="Won"><Stepper label="Won" value={now.won} onChange={set('won')} /></Row>
          <Row label="Lost"><Stepper label="Lost" value={now.lost} onChange={set('lost')} /></Row>
          <Row label="Winnings"><Stepper label="Winnings" prefix="$" value={now.earned} min={-9_999_999} max={9_999_999} step={10} onChange={set('earned')} /></Row>
        </section>
      </div>
      <section>
        <h3>Abilities</h3>
        <div className="rc-edit__abilities">{PASSIVE_IDS.map((id) => <AbilityToggle key={id} id={id} on={now.passives.includes(id)} onChange={(on) => set('passives')(withPassive(now.passives, id, on))} />)}</div>
      </section>
    </Sheet>
  );
}
