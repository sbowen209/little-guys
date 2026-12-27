/**
 * How far a mount has to go: studs in its lane, one for every space up to its next goal, and a sign there
 * with the number that is left. Blue is yours and red is theirs. As the mount runs, the studs go out under
 * its hooves and the number counts down with them. At the goal the sign bursts, and once the mount stands
 * again a new trail runs out to the next one.
 *
 * It lies under the mounts, and what moves only changes transform and opacity. Where everything is: trail.js.
 */

import { memo, useMemo } from 'react';
import RaceIcon from './RaceIcon.jsx';
import { doneAt, goalSpot, signScale, signSpot, studsOf } from './trail.js';

/** A new trail runs out from the mount, one stud after another. */
const STUD = 15;
/** A sign that bursts does it in front of everything on the track. */
const OVER = 5000;
const ICONS = { jump: 'jump', turn: 'turning', straight: 'speed', finish: 'flag' };

/** The studs and the ring at the end. Drawn again when the trail changes, and not when it is another mount's turn. */
const Studs = memo(function Studs({ course, lane, trail }) {
  const end = goalSpot(course, lane, trail);
  return (
    <>
      {studsOf(course, lane, trail).map(({ space, x, y, scale, five, gone, after }, i) => (
        <i key={space} className={`${five ? 'is-five' : ''} ${gone ? 'is-gone' : ''}`} style={{ left: x, top: y, '--k': scale.toFixed(3), '--in': `${trail.wait + i * STUD}ms`, '--after': `${after.toFixed(0)}ms` }} />
      ))}
      <span className="rc-trail__end" style={{ left: end.x, top: end.y, '--k': (end.size * Math.sqrt(signScale(course))).toFixed(3) }} />
    </>
  );
});

/** `trail` is in scenes.js. `acting`: it is this mount's turn. */
function Trail({ course, lane, trail, acting }) {
  const { goal, from, at, journey, done, hit, wait } = trail;
  const [sign, doneIn] = useMemo(() => [signSpot(course, lane, trail), trail.hit ? doneAt(course, lane, trail) : 0], [course, lane, trail]);
  const state = `rc-trail--${lane ? 'foe' : 'own'} ${acting ? 'is-acting' : ''} ${done ? (hit ? 'is-hit' : 'is-off') : ''}`;
  const times = { '--wait': `${wait}ms`, '--laid': `${wait + (goal.at - from) * STUD}ms`, '--run': `${journey?.time ?? 0}ms`, '--ease': journey?.ease ?? 'linear', '--done': `${doneIn.toFixed(0)}ms` };
  return (
    <>
      <span className={`rc-trail ${state}`} style={times}><Studs course={course} lane={lane} trail={trail} /></span>
      <span className={`rc-sign ${state}`} style={{ ...times, transform: `translate(${sign.x.toFixed(1)}px, ${sign.y.toFixed(1)}px) scale(${(sign.size * signScale(course)).toFixed(3)})`, zIndex: Math.round(sign.y) + (hit ? OVER : 0) }}>
        <span className="rc-sign__plate"><RaceIcon of={ICONS[goal.kind]} size={16} /><b style={{ '--spaces': hit ? 0 : goal.at - at }} /></span>
      </span>
    </>
  );
}

export default memo(Trail);
