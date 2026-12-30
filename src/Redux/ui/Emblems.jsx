/** The emblems you have, standing like flags along the back of your side, off the squares (the friend, 30 December 2026). They only stand there: what each does is with your belongings. */
import StatusIcon from '../../SquadBattler/ui/StatusIcon.jsx';
import { EMBLEMS } from '../data/things.js';

/** The sign on each, from the statuses it has to do with. A ram's horn has none. */
const SIGNS = { fire: 'burn', frost: 'slow', thunder: 'paralyzed', earth: 'block', resist: 'cured' };
export const Sign = ({ id }) => (SIGNS[id] ? <StatusIcon of={SIGNS[id]} /> : <svg viewBox="0 0 24 24" width="1em" height="1em" className="sq-icon" aria-hidden="true"><path d="M12 9c-2-5-10-5-10 2 0 5 6 6 7 2 .6-2.600-2.600-3.400-3-1.400M12 9c2-5 10-5 10 2 0 5-6 6-7 2-.6-2.600 2.600-3.400 3-1.400M12 9v9" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" /></svg>);

/** From one end of the back of your side to the other: the far edge of its last squares. */
const edgeOf = (arena) => {
  const points = [1, 2, 3].flatMap((cell) => arena.corners(0, cell)).toSorted((a, b) => (arena.tall ? b[1] - a[1] : a[0] - b[0])).slice(0, 6);
  const [from, to] = [points.reduce((a, b) => (a[0] + a[1] < b[0] + b[1] ? a : b)), points.reduce((a, b) => (a[0] + a[1] > b[0] + b[1] ? a : b))];
  return { from, to };
};
/** Upright the back of your side is its lower edge, and they stand this far past it, so that no square is behind them. */
const BELOW = 108;
/** With fewer than this they do not stand further apart. */
const LEAST = 5;
export default function Emblems({ arena, list }) {
  const { from, to } = edgeOf(arena);
  const n = Math.max(LEAST, list.length);
  return (
    <div className="sq-layer rx-emblems" aria-hidden="true">
      {list.map((id, i) => {
        const at = (i + 0.6) / n;
        return <span key={i} style={{ left: from[0] + (to[0] - from[0]) * at - (arena.tall ? 0 : 20), top: from[1] + (to[1] - from[1]) * at + (arena.tall ? BELOW : 0), '--hex': EMBLEMS[id].hex, '--n': i, zIndex: i }}><i /><b><Sign id={id} /></b></span>;
      })}
    </div>
  );
}
