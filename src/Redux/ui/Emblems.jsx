/**
 * The emblems of an army, standing like flags along the back of its side, off the squares (the friend, 30 December 2026). They only stand there: what each does is
 * with your belongings. Each is his own red banner, with the cloth in a colour of its own. Behind yours there is always that of the Dark Stalkers, who are our heroes: the white and gold tree the owner chose on 31 December 2026.
 */
import StatusIcon from '../../SquadBattler/ui/StatusIcon.jsx';
import { EMBLEMS } from '../data/things.js';
import { thing } from './looks.js';
import './void.css';

/** Signs that are of no status: a ram's horns, a halo over two wings, a fish, and a chest. */
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
const SIGNS = {
  horns: <path d="M12 9c-2-5-10-5-10 2 0 5 6 6 7 2 .6-2.600-2.600-3.400-3-1.400M12 9c2-5 10-5 10 2 0 5-6 6-7 2-.6-2.600 2.600-3.400 3-1.400M12 9v9" {...line} />,
  halo: <><ellipse cx="12" cy="3.600" rx="4.600" ry="1.900" {...line} strokeWidth="1.900" /><path d="M12 22.500c-1.200-1.500-1.800-3-1.800-4.800C5.500 17.500 3 15.500 2.600 13c1.200.5 2.300.6 3.400.4C3 12.600 1.200 10.300 1 7.500c1.500.9 2.900 1.200 4.300 1.100C3.500 7.700 2.600 6.200 2.500 4.500 6.500 6.300 10.500 8.500 12 13c1.500-4.500 5.500-6.700 9.500-8.500-.1 1.700-1 3.200-2.800 4.100 1.400.1 2.800-.2 4.300-1.100-.2 2.800-2 5.100-5 5.900 1.100.2 2.200.1 3.400-.4-.4 2.500-2.900 4.500-7.600 4.700 0 1.800-.6 3.300-1.800 4.800Z" fill="currentColor" /></>,
  fish: <path d="M1.500 12C4.500 6.500 8.500 5 12 5c3 0 5 1.500 6.500 4L23 5.500v13L18.500 15c-1.500 2.500-3.500 4-6.500 4-3.500 0-7.500-1.500-10.500-7Zm6-3a1.600 1.600 0 1 0 0 3.200A1.600 1.600 0 0 0 7.500 9Z" fill="currentColor" fillRule="evenodd" />,
  chest: <path d="M2 10.500C2 6.500 4.500 4 8 4h8c3.500 0 6 2.500 6 6.500h-7.200V9H9.200v1.500ZM2 12.500h7.200v1.700h5.600v-1.700H22V20H2Z" fill="currentColor" />,
};
/** The sign on each, from the statuses it has to do with, or one of its own ('own:...' in data/things.js). */
export const Sign = ({ id }) => {
  const { sign } = EMBLEMS[id];
  const own = sign ? sign.startsWith('own:') && sign.slice(4) : 'horns';
  return own ? <svg viewBox="0 0 24 24" width="1em" height="1em" className="sq-icon" aria-hidden="true">{SIGNS[own]}</svg> : <StatusIcon of={sign} />;
};

/** One banner, `tall` in pixels. Without an `id` it is that of the Dark Stalkers, with their tree on it. With `n` it is that of the Void: its orb, and the Void Level in the dark of it. */
export function Banner({ id = null, n = null, tall, className = '', style }) {
  const cloth = `url(${thing('banner_cloth')})`;
  return (
    <span className={`rx-banner ${id ? '' : 'is-crest'} ${n ? 'is-void' : ''} ${className}`} style={{ ...(tall !== undefined && { '--tall': `${tall}px` }), '--hex': id ? EMBLEMS[id].hex : '#a3111d', ...style }} aria-hidden="true">
      <i style={{ backgroundImage: cloth, maskImage: cloth }} />
      <img src={thing('banner_pole')} alt="" draggable="false" />
      {id ? n ? <span className="vd-seal"><em>{n}</em></span> : <b><Sign id={id} /></b> : <img src={thing('crest')} alt="" className="rx-banner__crest" draggable="false" />}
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
/** In arena units. That of the Dark Stalkers is a good deal larger. */
const [TALL, CREST] = [150, 196];
export default function Emblems({ arena, list, side = 0, crest = false }) {
  const { from, to } = edgeOf(arena, side);
  // One banner for the Void, however many levels it has.
  const level = list.filter((id) => id === 'void').length;
  const all = [...(crest ? [null] : []), ...(level ? ['void'] : []), ...list.filter((id) => id !== 'void')];
  const n = Math.max(LEAST, all.length);
  const small = arena.tall ? 0.78 : 1;
  const place = (i) => {
    const at = (i + 0.55) / n;
    const [x, y] = [from[0] + (to[0] - from[0]) * at, from[1] + (to[1] - from[1]) * at];
    return arena.tall ? { left: x, top: side === 0 ? y + BELOW : y + 12 } : { left: Math.max(30, Math.min(arena.width - 30, x + (side === 0 ? -BESIDE : BESIDE))), top: y + 6 };
  };
  return <div className="sq-layer rx-emblems">{all.map((id, i) => <Banner key={i} id={id} n={id === 'void' ? level : null} tall={(id ? TALL : CREST) * small} style={{ ...place(i), '--n': i, zIndex: i }} />)}</div>;
}
