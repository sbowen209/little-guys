/**
 * Everything about one racer: where it is, what is on it, its three dice and its abilities. In a
 * race a mouse brings it up beside the racer (RacerCard), and a tap in a sheet. Before a race it
 * shows the same without a state.
 */

import { TRACK } from '../rules/track.js';
import { ABILITIES, STATS, statusesOf } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

/** The most a die is likely to have, for the length of its bar. */
const HIGHEST = 30;
/** Abilities that work once a race. */
const ONCE = ['headstrong', 'corner_demon', 'jumper', 'tunneling'];

/** Speed, Jump and Turning as dice, with a bar for comparing. */
export function DiceStats({ stats, brief = false }) {
  return (
    <ul className={`rc-stats ${brief ? 'is-brief' : ''}`}>
      {Object.entries(STATS).map(([id, { label, hex, text }]) => (
        <li key={id} style={{ '--stat': hex }} title={`${label}: rolls 1 to ${stats[id]}. ${text}`}>
          <RaceIcon of={id} /><span>{label}</span><i><em style={{ width: `${Math.min(100, (stats[id] / HIGHEST) * 100)}%` }} /></i><b>{stats[id]}</b>
          {!brief && <small>{text}</small>}
        </li>
      ))}
    </ul>
  );
}

export function RacerInfo({ racer, lane = 0, state, other }) {
  const statuses = state ? statusesOf(state, racer.passives) : [];
  const gap = state ? state.position - other.position : 0;
  return (
    <div className={`sq-info sq-info--${lane === 0 ? 'own' : 'foe'} rc-info`}>
      <header>
        <Mount racer={racer} looks={lane === 0 ? 1 : -1} className="sq-panel__art" />
        <div>
          <h2>{racer.name}{racer.level && <small>Level {racer.level}</small>}</h2>
          {state && <p className="sq-info__meters"><span>Space <b>{state.position}</b> of {TRACK.length}</span><span>{gap === 0 ? 'Level' : <><b>{Math.abs(gap)}</b> {gap > 0 ? 'ahead' : 'behind'}</>}</span></p>}
        </div>
      </header>
      <div className="sq-info__body">
        {state && (
          <section>
            <h3>Right now</h3>
            {statuses.length === 0 ? <p>Nothing is affecting it.</p> : (
              <ul className="sq-info__statuses">
                {statuses.map(({ id, label, text, good }) => <li key={id}><span className={`rc-tag ${good ? 'is-good' : 'is-bad'}`}><RaceIcon of={id} /></span><p><b>{label}.</b> {text}</p></li>)}
              </ul>
            )}
          </section>
        )}
        <section>
          <h3>Dice</h3>
          <DiceStats stats={racer.stats} />
        </section>
        <section>
          <h3>Abilities</h3>
          {racer.passives.length === 0 ? <p>None.</p> : racer.passives.map((id) => (
            <p key={id} className={state?.used.includes(id) ? 'rc-spent' : ''}><strong>{ABILITIES[id].name}.</strong> {ABILITIES[id].text}{state && ONCE.includes(id) && <em> {state.used.includes(id) ? 'Used.' : 'Not used yet.'}</em>}</p>
          ))}
        </section>
      </div>
    </div>
  );
}

const WIDE = 340;
const EDGE = 10;

/** The same beside the racer, on the side with more room, for a mouse that rests on it. */
export function RacerCard({ course, at, ...info }) {
  const wide = course.width * course.scale;
  const x = at.x * course.scale;
  const left = x < wide / 2;
  const reach = 72 * course.scale;
  const low = at.y > course.centre;
  return (
    <div className="sq-hovercard rc-hovercard" style={{ justifyContent: low ? 'flex-end' : 'flex-start', width: Math.min(WIDE, (left ? wide - x : x) - reach - EDGE), ...(left ? { left: x + reach } : { right: wide - x + reach }) }}>
      <RacerInfo {...info} />
    </div>
  );
}
