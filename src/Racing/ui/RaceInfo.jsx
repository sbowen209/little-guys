/**
 * What you read when you point at something on the track: a mount with everything on it, or a jump, a
 * turn or the finish. A mouse brings it up beside it, a tap in a sheet.
 */

import { PASSIVES } from '../data/passives.js';
import { FEATURE_TEXT, STATS, STAT_IDS, nextJump, percent, spaces, statusesOf } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';
import { StatusTag } from './RaceFx.jsx';

/** Three numbers in a row, the way every page shows them. */
export const StatRow = ({ stats, rolling }) => (
  <dl className="rc-stats">
    {STAT_IDS.map((stat) => <div key={stat} className={rolling === stat ? 'is-on' : ''} style={{ '--stat': STATS[stat].hex }} title={STATS[stat].text}><dt><RaceIcon of={stat} /> {STATS[stat].label}</dt><dd>{stats[stat]}</dd></div>)}
  </dl>
);

export function RacerInfo({ racer, side, state, rolling, bet }) {
  const statuses = statusesOf(state);
  const jump = nextJump(racer, state);
  return (
    <div className={`sq-info rc-info sq-info--${side ? 'foe' : 'own'}`}>
      <header>
        <Mount look={racer.look} faces={side ? -1 : 1} className="sq-panel__art" />
        <div>
          <h2>{racer.name}<small>Level {racer.level}</small></h2>
          <p className="sq-info__meters"><span>Space <b>{state.at}</b> of 150</span>{bet && <span>{bet}</span>}</p>
        </div>
      </header>
      <StatRow stats={racer.racingStats} rolling={rolling} />
      <div className="sq-info__body">
        <section>
          <h3>Right now</h3>
          <ul className="sq-info__statuses">
            {statuses.map((status) => <li key={status.id}><StatusTag status={{ ...status, amount: undefined }} /><p><b>{status.label}{status.amount ? ` +${status.amount}` : ''}.</b> {status.text}</p></li>)}
            {jump && <li><span className="sq-tag rc-next"><RaceIcon of="jump" /></span><p><b>Next jump in {spaces(jump.away)}.</b> {jump.tunnel ? 'It goes under it.' : `Needs ${jump.need}: ${percent(jump.chance)} as it stands.`}</p></li>}
            {!statuses.length && !jump && <li className="rc-info__none"><p>No jumps left, and nothing is affecting it.</p></li>}
          </ul>
        </section>
        <section>
          <h3>Abilities</h3>
          {racer.passives.map((id) => <p key={id}><strong><RaceIcon of={id} /> {PASSIVES[id].name}.</strong> {PASSIVES[id].text}{PASSIVES[id].once && state.used.includes(id) && <em> Used.</em>}</p>)}
          {!racer.passives.length && <p>None.</p>}
        </section>
      </div>
    </div>
  );
}

export function FeatureInfo({ feature }) {
  const { title, text } = FEATURE_TEXT[feature.kind](feature);
  return (
    <div className="sq-info rc-info rc-info--place">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

const WIDEST = 560;
const EDGE = 10;

/** Beside what it is about, on the side with more room. `at` is { x, y } in course units. */
export function HoverCard({ course, at, reach = 84, widest = WIDEST, children }) {
  const wide = course.width * course.scale;
  const x = at.x * course.scale;
  const left = x < wide / 2;
  const away = reach * course.scale;
  const room = (left ? wide - x : x) - away - EDGE;
  const line = course.tall ? 'center' : at.y < course.height * 0.45 ? 'flex-start' : at.y > course.height * 0.68 ? 'flex-end' : 'center';
  return <div className="sq-hovercard" style={{ justifyContent: line, width: Math.min(widest, room), ...(left ? { left: x + away } : { right: wide - x + away }) }}>{children}</div>;
}
