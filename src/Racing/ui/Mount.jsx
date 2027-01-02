/** A picture of a mount, turned to face the way you ask. `faces` is 1 for right and -1 for left, `shown` and `alone` as in looks.js. */

import { artOf, drawnFacing } from './looks.js';

export default function Mount({ look, faces = 1, shown, alone, className = '', style }) {
  return <img src={artOf(look, shown, alone)} alt="" draggable={false} className={className} style={{ ...style, transform: drawnFacing(look, alone) === faces ? undefined : 'scaleX(-1)' }} />;
}
