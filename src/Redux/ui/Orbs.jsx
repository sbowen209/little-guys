/** Red and blue orbs that fly out of a chest: health and special charge, each to whoever has use for it (the friend). Those that nobody needs fade away. */
import { amidThem } from './looks.js';

/** How long all of them take, in milliseconds. */
export const ORBS_FLY = 2300;
const EACH = 70;
export default function Orbs({ arena, orbs: { red, blue }, mine }) {
  const from = amidThem(arena);
  const all = red.flatMap((id, i) => [{ id, tone: 'red' }, ...(blue[i] !== undefined ? [{ id: blue[i], tone: 'blue' }] : [])]).concat(blue.slice(red.length).map((id) => ({ id, tone: 'blue' })));
  return (
    <div className="sq-layer rx-orbs" aria-hidden="true">
      {all.map(({ id, tone }, i) => {
        const to = id && mine.find((unit) => unit.id === id);
        const { x, y } = to ? arena.unit(to) : { x: from.x + ((i * 53) % 160) - 80, y: from.y - 260 };
        return <i key={i} className={`is-${tone} ${to ? '' : 'is-lost'}`} style={{ left: from.x, top: from.y - 20, '--sx': `${((i * 67) % 200) - 100}px`, '--sy': `${-110 - ((i * 41) % 90)}px`, '--tx': `${(x - from.x).toFixed(0)}px`, '--ty': `${(y - from.y).toFixed(0)}px`, animationDelay: `${i * EACH}ms` }} />;
      })}
    </div>
  );
}
