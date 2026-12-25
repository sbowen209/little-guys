/** Choosing two mounts for a quick heat. Click a lane, then a mount for it. Everything about both can be changed. */

import { useState } from 'react';
import { MOUNTS } from '../../data/mounts.js';
import { lookOf } from '../rules/circuit.js';
import { STAT } from '../save/saveData.js';
import { ABILITIES, STATS } from './describe.js';
import Mount from './Mount.jsx';
import { DiceRow, MountCard, OddsBar } from './Parts.jsx';
import RaceIcon from './RaceIcon.jsx';
import { useRaceOdds } from './useRaceOdds.js';

const TONES = ['own', 'foe'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function AbilityPicker({ passives, onToggle }) {
  return (
    <div className="rc-abilities" role="group" aria-label="Abilities">
      {Object.values(ABILITIES).map(({ id, name, text }) => {
        const on = passives.includes(id);
        return <button key={id} type="button" className={on ? 'is-on' : ''} aria-pressed={on} title={text} onClick={() => onToggle(on ? passives.filter((p) => p !== id) : [...passives, id])}><RaceIcon of={id} /><span><strong>{name}</strong><small>{text}</small></span></button>;
      })}
    </div>
  );
}

function Lane({ racer, lane, active, onActive, onChange, onReset }) {
  const { species, skin, stats, passives } = racer;
  const looks = MOUNTS[species].skins;
  const changed = !same(stats, MOUNTS[species].baseStats) || passives.length > 0;
  return (
    <section className={`rc-lane rc-lane--${TONES[lane]} ${active ? 'is-active' : ''}`}>
      <button type="button" className="rc-lane__head" aria-pressed={active} onClick={onActive}>
        <Mount racer={racer} looks={lane ? -1 : 1} shown={200} />
        <span><small>{active ? 'Choosing a mount for' : 'Click to change'}</small><strong>{racer.name}</strong><em>{lane ? 'Outer lane' : 'Inner lane'}</em></span>
      </button>
      <div className="rc-lane__looks">
        {looks.length > 1 && looks.map((s) => <button key={s.id} type="button" className={s.id === skin ? 'is-on' : ''} aria-pressed={s.id === skin} title={s.buttonLabel} onClick={() => onChange(lookOf(species, s.id))}><Mount racer={lookOf(species, s.id)} looks={lane ? -1 : 1} /></button>)}
        <button type="button" className="rc-lane__reset" disabled={!changed} onClick={onReset}>Reset dice and abilities</button>
      </div>
      {Object.entries(STATS).map(([id, { label, hex }]) => (
        <label key={id} className="rc-slider" style={{ '--stat': hex, '--fill': `${((stats[id] - STAT.least) / (STAT.most - STAT.least)) * 100}%` }}>
          <RaceIcon of={id} /><span>{label}</span><input type="range" min={STAT.least} max={STAT.most} value={stats[id]} onChange={(e) => onChange({ stats: { ...stats, [id]: Number(e.target.value) } })} /><b>{stats[id]}</b>
        </label>
      ))}
      <AbilityPicker passives={passives} onToggle={(next) => onChange({ passives: next })} />
    </section>
  );
}

export default function QuickSetup({ racers, onRacers, plain, onStart }) {
  const [lane, setLane] = useState(0);
  const share = useRaceOdds(racers);
  const change = (at, patch) => onRacers(racers.map((r, i) => (i === at ? { ...r, ...patch } : r)));
  const take = (species) => {
    // The other lane has this one already: they change places.
    if (racers[1 - lane].species === species) onRacers([racers[1], racers[0]]);
    else if (racers[lane].species !== species) change(lane, plain(species));
    setLane(1 - lane);
  };
  return (
    <main className="sq-page rc-quick">
      <header className="sq-pagehead"><h1>Quick heat</h1><p>Any two mounts, nothing at stake.</p></header>
      <div className="rc-roster">
        {Object.keys(MOUNTS).map((species) => {
          const at = racers.findIndex((r) => r.species === species);
          return <MountCard key={species} mount={at < 0 ? plain(species) : racers[at]} looks={at === 1 ? -1 : 1} tone={TONES[at < 0 ? lane : at]} chosen={at >= 0} onClick={() => take(species)}><DiceRow stats={at < 0 ? MOUNTS[species].baseStats : racers[at].stats} /></MountCard>;
        })}
      </div>
      <div className="rc-chance">
        <OddsBar share={share} names={racers.map((r) => r.name)} />
        <p className="rc-small">How often each wins, counted over 1,000 races with these dice and abilities.</p>
      </div>
      <div className="rc-lanes">
        {racers.map((racer, i) => <Lane key={i} racer={racer} lane={i} active={lane === i} onActive={() => setLane(i)} onChange={(patch) => change(i, patch)} onReset={() => change(i, { stats: { ...MOUNTS[racer.species].baseStats }, passives: [] })} />)}
      </div>
      <div className="rc-start">
        <p>{racers[0].name} against {racers[1].name}</p>
        <button type="button" className="sq-btn sq-btn--go" onClick={onStart}>Start the race</button>
      </div>
    </main>
  );
}
