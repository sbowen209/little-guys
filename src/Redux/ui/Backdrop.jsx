/** The friend's own three pictures of the swamp behind the field, instead of the coliseum. */
import { memo } from 'react';
import { backOf } from './looks.js';
import Emblems from './Emblems.jsx';

/** How far down the picture the clearing begins, and its shape. */
const [CLEARING, SHAPE] = [0.56, 1672 / 941];
function Backdrop({ arena, ground, emblems = null }) {
  // Large enough to fill the field, and the clearing where the squares are.
  const high = 18 + Math.max((arena.height - arena.sand) / (1 - CLEARING), (arena.width * 1.02) / SHAPE);
  const top = Math.min(0, arena.sand - high * CLEARING);
  return (<>
    <div className="rx-back" aria-hidden="true">
      <img src={backOf(ground)} alt="" draggable="false" style={{ width: high * SHAPE, height: high, top: Math.max(top, arena.height - high) + 18 }} />
      <span style={{ top: arena.sand - 60 }} />
    </div>
    {emblems?.length > 0 && <Emblems arena={arena} list={emblems} />}
  </>);
}
export default memo(Backdrop);
