/**
 * Where a turn starts and where it ends: a post with a pennant on either rail, as on a racecourse. Gold ones
 * stand at the start, where every move stops, and smaller green ones at the end. The one on the inside rail is
 * yours and the one on the outside rail is the rival's, as their lanes are. On its last spaces before them
 * (markNear in rules/track.js), a mount's pennant lifts, takes its colour and flutters.
 *
 * They stand among the mounts, so one that runs in front of a post hides it.
 */

import { memo } from 'react';
import { MARKS } from '../rules/track.js';
import { RAILS, stepOf } from './course.js';
import Loop from './Loop.jsx';

/** `near` is the mark each mount is coming up to, by its space, or null. */
function TurnFlags({ course, near }) {
  const k = Math.min(course.readouts, 1.35);
  return MARKS.flatMap(({ kind, at }) => RAILS.map((rail, side) => {
    const { x, y, size } = course.spot(stepOf(at, true), rail);
    const up = near[side] === at;
    // They blow to the right, but not off the screen.
    const blows = x > course.width - 60 ? -1 : 1;
    return (
      <span key={`${at}-${side}`} className={`rc-flag rc-flag--${side ? 'foe' : 'own'} is-${kind} ${up ? 'is-up' : ''}`} style={{ left: x, top: y, zIndex: Math.round(y), '--k': size * k * (kind === 'turn' ? 1 : 0.8), '--blows': blows }}>
        <svg className="rc-flag__post" viewBox="-12 -62 24 70" width="24" height="70">
          <ellipse cy="2" rx="9" ry="3.500" fill="#3c240c" opacity="0.35" />
          <path d="M0 1V-54" stroke="#4d3319" strokeWidth="7.500" strokeLinecap="round" /><path d="M0 0V-54" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round" />
          <path d="M0-9V-18M0-31V-40" className="rc-flag__bands" strokeWidth="5" /><circle cy="-56" r="4.500" className="rc-flag__knob" stroke="#4d3319" strokeWidth="1.500" />
        </svg>
        <span className="rc-flag__cloth"><Loop as="svg" of={up ? 'flutter' : null} viewBox="0 0 36 20" width="36" height="20"><path d="M0 1Q12 5 34 10Q12 15 0 19Z" /></Loop></span>
      </span>
    );
  }));
}

export default memo(TurnFlags, (a, b) => a.course === b.course && a.near[0] === b.near[0] && a.near[1] === b.near[1]);
