/** Red and blue orbs that fly out of a chest: health and special charge, each to whoever has use for it (the friend). Those that nobody needs fade away. When each of them lands: useOrbs.js. */
import { ORBS } from '../data/finds.js';
import { chestAt } from './looks.js';
import { EACH, WAY } from './useOrbs.js';

export default function Orbs({ arena, orbs, mine, nth = 1 }) {
  const from = chestAt(arena, nth);
  return (
    <div className="sq-layer rx-orbs" aria-hidden="true">
      {orbs.map(({ id, tone }, i) => {
        const to = id && mine.find((unit) => unit.id === id);
        const { x, y } = to ? arena.unit(to) : { x: from.x + ((i * 53) % 160) - 80, y: from.y - 260 };
        // Not all into the same spot, and what it brought goes up from there.
        const [dx, dy] = to ? [((i * 41) % 60) - 30, ((i * 29) % 50) - 30] : [0, 0];
        const late = { '--late': `${i * EACH}ms`, '--way': `${WAY}ms` };
        return (
          <span key={i} className={`is-${tone} ${to ? '' : 'is-lost'}`} style={late}>
            <i style={{ left: from.x, top: from.y - 20, '--sx': `${((i * 67) % 200) - 100}px`, '--sy': `${-110 - ((i * 41) % 90)}px`, '--tx': `${(x + dx - from.x).toFixed(0)}px`, '--ty': `${(y + dy + 20 - from.y).toFixed(0)}px` }} />
            {to && <><u style={{ left: x + dx, top: y + dy }} /><b style={{ left: x + dx, top: y + dy - 18 }}>+{tone === 'red' ? Math.round(to.maxHp * ORBS.heals) : ORBS.charges}</b></>}
          </span>
        );
      })}
    </div>
  );
}
