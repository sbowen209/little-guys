/**
 * The little badge that says what is on a unit. Its shape says what kind of thing it is, before you
 * have read the picture on it:
 *
 *   an octagon, like a stop sign   it can cost the unit a turn
 *   a drop                         it hurts every round
 *   a square                       it makes the unit weaker, or easier to hurt
 *   a round one with a pale rim    it helps
 *
 * `count` sits in the corner, from 2 up unless it is `always` there. `of` draws it as a ring instead, for what counts up to something.
 */

import { kindOf } from '../data/statuses.js';
import StatusIcon from './StatusIcon.jsx';

export default function Badge({ icon, hex, kind = 'good', count = 0, of = 0, always = false, title, className = '' }) {
  return (
    <span className={`sq-badge sq-badge--${kind} ${of > 0 ? 'sq-badge--counts' : ''} ${className}`} style={{ '--s': hex }} title={title}>
      {of > 0 && <span className="sq-badge__ring" style={{ '--part': `${(count / of) * 100}%`, '--each': `${360 / of}deg` }} />}
      <StatusIcon of={icon} />
      {!of && (always || count > 1) && <b>{count}</b>}
    </span>
  );
}

/** The badge of a status, by its key. */
export const StatusBadge = ({ id, status, ...rest }) => <Badge icon={id} hex={status.hex} kind={kindOf(id)} {...rest} />;
