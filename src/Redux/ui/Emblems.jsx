/**
 * The emblems of an army, standing like flags along the back of its side, off the squares (the friend, 30 December 2026). They only stand there: what each does is
 * with your belongings. Each is his own red banner, with the cloth in a colour of its own. Behind yours there is always that of the Darkstalkers, who are our heroes (the owner).
 */
import StatusIcon from '../../SquadBattler/ui/StatusIcon.jsx';
import { EMBLEMS } from '../data/things.js';
import { thing } from './looks.js';

/** The sign on each, from the statuses it has to do with. A ram's horns are drawn. */
export const Sign = ({ id }) => (EMBLEMS[id].sign ? <StatusIcon of={EMBLEMS[id].sign} /> : <svg viewBox="0 0 24 24" width="1em" height="1em" className="sq-icon" aria-hidden="true"><path d="M12 9c-2-5-10-5-10 2 0 5 6 6 7 2 .6-2.600-2.600-3.400-3-1.400M12 9c2-5 10-5 10 2 0 5-6 6-7 2-.6-2.600 2.600-3.400 3-1.400M12 9v9" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" /></svg>);

/** One banner, `tall` in pixels. Without an `id` it is that of the Darkstalkers, with their crest on it. */
export function Banner({ id = null, tall, className = '', style }) {
  const cloth = `url(${thing('banner_cloth')})`;
  return (
    <span className={`rx-banner ${id ? '' : 'is-crest'} ${className}`} style={{ '--tall': `${tall}px`, '--hex': id ? EMBLEMS[id].hex : '#a3111d', ...style }} aria-hidden="true">
      <i style={{ backgroundImage: cloth, maskImage: cloth }} />
      <img src={thing('banner_pole')} alt="" draggable="false" />
      {id ? <b><Sign id={id} /></b> : <img src={thing('crest')} alt="" className="rx-banner__crest" draggable="false" />}
    </span>
  );
}

/** From one end of the back of a side to the other: the far edge of its last squares, from the top down, or from left to right. */
const edgeOf = (arena, side) => {
  const points = [1, 2, 3].flatMap((cell) => arena.corners(side, cell));
  const out = side === 0 ? 1 : -1;
  const back = points.toSorted((a, b) => (arena.tall ? out * (b[1] - a[1]) : out * (a[0] - b[0]))).slice(0, 6);
  const by = arena.tall ? 0 : 1;
  return { from: back.reduce((a, b) => (a[by] < b[by] ? a : b)), to: back.reduce((a, b) => (a[by] > b[by] ? a : b)) };
};
/** Upright the back of your side is its lower edge, and they stand this far past it, so that no square is behind them. That of the others is at the top, and there they stand on it. */
const BELOW = 116;
/** How far they stand off the squares when these are beside each other. */
const BESIDE = 26;
/** With fewer than this they do not stand further apart. */
const LEAST = 5;
/** In arena units. That of the Darkstalkers is a good deal larger. */
const [TALL, CREST] = [150, 196];
export default function Emblems({ arena, list, side = 0, crest = false }) {
  const { from, to } = edgeOf(arena, side);
  const all = crest ? [null, ...list] : list;
  const n = Math.max(LEAST, all.length);
  const small = arena.tall ? 0.78 : 1;
  const place = (i) => {
    const at = (i + 0.55) / n;
    const [x, y] = [from[0] + (to[0] - from[0]) * at, from[1] + (to[1] - from[1]) * at];
    return arena.tall ? { left: x, top: side === 0 ? y + BELOW : y + 12 } : { left: Math.max(30, Math.min(arena.width - 30, x + (side === 0 ? -BESIDE : BESIDE))), top: y + 6 };
  };
  return <div className="sq-layer rx-emblems">{all.map((id, i) => <Banner key={i} id={id} tall={(id ? TALL : CREST) * small} style={{ ...place(i), '--n': i, zIndex: i }} />)}</div>;
}
