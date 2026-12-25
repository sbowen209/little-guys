/** A picture of a mount, turned to face the way you ask. `faces` is 1 for right and -1 for left. */

import { artOf, drawnFacing } from './looks.js';

export default function Mount({ look, faces = 1, className = '', style }) {
  return <img src={artOf(look)} alt="" draggable={false} className={className} style={{ ...style, transform: drawnFacing(look) === faces ? undefined : 'scaleX(-1)' }} />;
}
