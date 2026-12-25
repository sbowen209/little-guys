/** Small pieces shared by racing's pages. */

import { OWN, lookOf, money, signed } from '../rules/circuit.js';
import { ABILITIES, STATS } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';
import { useRaceOdds } from './useRaceOdds.js';

/** What a mount can do, as names you can point at. */
export function Abilities({ passives }) {
  if (!passives.length) return <span className="rc-chips"><span className="rc-chip is-none">No abilities</span></span>;
  return <span className="rc-chips">{passives.map((id) => <span key={id} className="rc-chip" title={ABILITIES[id].text}><RaceIcon of={id} />{ABILITIES[id].name}</span>)}</span>;
}

/** Three dice in a row: an icon and a number each. */
export function DiceRow({ stats }) {
  return <span className="rc-dicerow">{Object.entries(STATS).map(([id, { label, hex }]) => <span key={id} style={{ '--stat': hex }} title={`${label}: rolls 1 to ${stats[id]}`}><RaceIcon of={id} />{stats[id]}</span>)}</span>;
}

/** A mount to choose. `note` goes in its corner. */
export function MountCard({ mount, chosen, tone = 'own', note, looks = 1, onClick, children }) {
  return (
    <button type="button" className={`rc-card rc-card--${tone} ${chosen ? 'is-chosen' : ''}`} aria-pressed={chosen} onClick={onClick}>
      {note && <span className="rc-card__note">{note}</span>}
      <Mount racer={mount} looks={looks} shown={150} className="rc-card__art" />
      <span className="rc-card__text">
        <strong>{mount.name}</strong>
        {children}
      </span>
    </button>
  );
}

/** Both mounts' dice against each other, the better number of each in bold. */
export function Compare({ own, foe }) {
  return (
    <table className="rc-compare">
      <tbody>
        {Object.entries(STATS).map(([id, { label, hex, text }]) => {
          const [a, b] = [own.stats[id], foe.stats[id]];
          return (
            <tr key={id} style={{ '--stat': hex }} title={text}>
              <td className={a > b ? 'is-better' : ''}><i style={{ '--share': a / 40 }} /><b>{a}</b></td>
              <th scope="row"><RaceIcon of={id} />{label}</th>
              <td className={b > a ? 'is-better' : ''}><b>{b}</b><i style={{ '--share': b / 40 }} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Two shares of a bar, for odds. */
export function OddsBar({ share, names }) {
  const known = share !== null;
  return (
    <div className={`rc-odds ${known ? '' : 'is-counting'}`}>
      <span className="rc-odds__own" style={{ flexGrow: known ? Math.max(8, share) : 50 }}><b>{known ? `${share}%` : '…'}</b> {names[0]}</span>
      <span className="rc-odds__foe" style={{ flexGrow: known ? Math.max(8, 100 - share) : 50 }}>{names[1]} <b>{known ? `${100 - share}%` : '…'}</b></span>
    </div>
  );
}

/** How a race would usually go. The words are the Squad Battler's. */
export function Timelines({ racers }) {
  const share = useRaceOdds(racers);
  const [ahead, wins] = share === null || share >= 50 ? [racers[0], share] : [racers[1], 100 - share];
  return (
    <p className={`sq-odds ${share === null ? 'is-counting' : ''}`} title="The same two mounts raced 1,000 times, with other dice each time. It says how good they are for each other, whatever happened in this race.">
      {share === null ? 'Looking into other Umbra timelines…' : <><b>{ahead.name}</b> wins this race in <b>{wins}%</b> of Umbra timelines</>}
    </p>
  );
}

/** One heat that was run: who, how far each got, and the money. */
export function HeatRow({ number, heat, onWatch }) {
  const { mount, level, foe, won, ends, profit } = heat;
  const side = (racer, looks, at, wonIt, lv) => (
    <span className={`rc-heatrow__side ${wonIt ? 'is-winner' : ''} ${looks === 1 ? 'is-own' : 'is-foe'}`}>
      <Mount racer={racer} looks={looks} />
      <span><strong>{racer.name}</strong><small>Level {lv} · {at >= 150 ? 'finished' : `reached ${at}`}</small></span>
    </span>
  );
  return (
    <div className="rc-heatrow">
      <span className="rc-heatrow__number">Heat {number}</span>
      {side(OWN[mount], 1, ends[0], won, level)}
      <span className="rc-heatrow__result">{won ? 'beat' : 'lost to'}</span>
      {side(lookOf(foe.species, foe.skin), -1, ends[1], !won, foe.level)}
      <b className={`rc-money ${profit >= 0 ? 'is-up' : 'is-down'}`} title={heat.wager ? `Wager ${money(heat.wager)}` : undefined}>{signed(profit)}</b>
      {onWatch && <button type="button" className="rc-heatrow__watch" onClick={onWatch} title="Watch this race again"><RaceIcon of="again" size={18} /><span>Watch</span></button>}
    </div>
  );
}

/** A choice between a few, all in sight. */
export function Choice({ label, options, value, onChoose }) {
  return (
    <div className="rc-choice" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([key, text = key]) => <button key={key} type="button" className={key === value ? 'is-on' : ''} aria-pressed={key === value} onClick={() => onChoose(key)}>{text}</button>)}
    </div>
  );
}

