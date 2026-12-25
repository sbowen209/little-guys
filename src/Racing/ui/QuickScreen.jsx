/** A quick race: any two mounts with any numbers. Click a mount to put it in the place that is lit. */

import { useState } from 'react';
import { MOUNTS, entrantOf, lookId, lookOf } from '../data/mounts.js';
import { PASSIVES, PASSIVE_IDS, withPassive } from '../data/passives.js';
import { STATS, STAT_IDS } from './describe.js';
import { OddsBar, Stepper } from './Parts.jsx';
import { useUmbra } from './useUmbra.js';
import HowItWorks from './HowItWorks.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

function Place({ entrant, side, lit, onLight, onChange }) {
  const { mountId } = lookOf(entrant.look);
  const mount = MOUNTS[mountId];
  const base = mount.baseStats;
  const changed = entrant.passives.length > 0 || STAT_IDS.some((stat) => entrant.racingStats[stat] !== base[stat]);
  return (
    <section className={`rc-place rc-place--${side ? 'foe' : 'own'} ${lit ? 'is-lit' : ''}`} aria-label={side ? 'Second mount' : 'First mount'}>
      <button type="button" className="rc-place__pick" aria-pressed={lit} onClick={onLight}>
        <Mount look={entrant.look} faces={side ? -1 : 1} shown={230} />
        <strong>{entrant.name}</strong>
        <span>{lit ? 'Choose below' : 'Change'}</span>
      </button>
      <div className="rc-place__set">
        <div className="rc-place__looks">
          {mount.skins.length > 1
            ? mount.skins.map((skin) => { const look = lookId(mountId, skin.id); return <button key={skin.id} type="button" aria-pressed={look === entrant.look} className={look === entrant.look ? 'is-chosen' : ''} title={skin.buttonLabel} onClick={() => onChange({ ...entrant, look, name: skin.name })}><Mount look={look} /></button>; })
            : <span>One look</span>}
          <button type="button" className="rc-place__reset" disabled={!changed} onClick={() => onChange({ ...entrant, racingStats: { ...base }, passives: [] })}>Reset</button>
        </div>
        {STAT_IDS.map((stat) => (
          <div key={stat} className="rc-place__stat" style={{ '--stat': STATS[stat].hex }} title={STATS[stat].text}>
            <span><RaceIcon of={stat} /> {STATS[stat].label}</span>
            <input type="range" min="1" max="40" value={entrant.racingStats[stat]} aria-label={STATS[stat].label} style={{ '--at': `${((entrant.racingStats[stat] - 1) / 39) * 100}%` }} onChange={(e) => onChange({ ...entrant, racingStats: { ...entrant.racingStats, [stat]: Number(e.target.value) } })} />
            <Stepper label={STATS[stat].label} value={entrant.racingStats[stat]} min={1} max={40} onChange={(n) => onChange({ ...entrant, racingStats: { ...entrant.racingStats, [stat]: n } })} />
          </div>
        ))}
        <div className="rc-place__abilities">
          {PASSIVE_IDS.map((id) => { const on = entrant.passives.includes(id); return <button key={id} type="button" aria-pressed={on} className={`rc-ability is-up ${on ? 'is-on' : ''}`} onClick={() => onChange({ ...entrant, passives: withPassive(entrant.passives, id, !on) })}><RaceIcon of={id} /> {PASSIVES[id].name}<span role="tooltip"><b>{PASSIVES[id].name}.</b> {PASSIVES[id].text}</span></button>; })}
        </div>
      </div>
    </section>
  );
}

/** `pair` is the two entrants, as rules/race.js wants them. */
export default function QuickScreen({ pair, onPair, onStart }) {
  const [lit, setLit] = useState(0);
  const share = useUmbra(pair);
  const change = (side) => (entrant) => onPair(pair.map((e, i) => (i === side ? entrant : e)));
  const choose = (mountId) => { change(lit)(entrantOf(mountId)); setLit(1 - lit); };
  return (
    <main className="sq-page rc-quick">
      <header className="sq-pagehead"><h1>Quick race</h1><p>Any two mounts, with any numbers. Nothing is counted.</p><HowItWorks /></header>
      <div className="rc-places">{pair.map((entrant, side) => <Place key={side} entrant={entrant} side={side} lit={lit === side} onLight={() => setLit(side)} onChange={change(side)} />)}</div>
      <div className="rc-chance">
        <OddsBar share={share} names={pair.map((e) => e.name)} />
        <p>How often each wins, over 1,500 Umbra timelines.</p>
      </div>
      <div className="rc-all">
        {Object.values(MOUNTS).map(({ id, baseStats }) => {
          const sides = [0, 1].filter((side) => lookOf(pair[side].look).mountId === id);
          return (
            <button key={id} type="button" className={sides.map((side) => (side ? 'is-foe' : 'is-own')).join(' ')} onClick={() => choose(id)}>
              <Mount look={id} />
              <strong>{lookOf(id).name}</strong>
              <span>{STAT_IDS.map((stat) => <span key={stat} style={{ '--stat': STATS[stat].hex }} title={STATS[stat].label}><RaceIcon of={stat} />{baseStats[stat]}</span>)}</span>
            </button>
          );
        })}
      </div>
      <footer className="rc-bar">
        <p><b>{pair[0].name}</b> against <b>{pair[1].name}</b></p>
        <button type="button" className="sq-btn sq-btn--go" onClick={onStart}>Start race</button>
      </footer>
    </main>
  );
}
