/** A mount's picture, turned the way it should look. */

import { assetUrl } from '../../utils/assets.js';
import { artFor } from '../../SquadBattler/ui/art.js';

/** `looks` is 1 for right and -1 for left. `shown` is about how large it is on screen, in CSS pixels. */
export default function Mount({ racer, looks = 1, shown = 96, className = '', style }) {
  const flip = (racer.faces === 'right') !== (looks === 1);
  return <img src={assetUrl(artFor(racer.art, shown))} alt="" draggable={false} className={className} style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }} />;
}
