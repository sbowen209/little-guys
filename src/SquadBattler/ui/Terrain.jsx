/**
 * What a special does to the sand itself. Toxic Terrain turns it into a swamp under the squad it is cast on, which stays for as
 * long as anyone there is poisoned or Syrup stands, and it wells up each time it is cast.
 */

import { memo } from 'react';

/** Pools as [across, down, width, height]: shares of the sand it covers, then arena units. */
const POOLS = [
  [0.05, 0.3, 190, 58], [0.19, 0.93, 250, 66], [0.3, 0.05, 170, 40], [0.5, 0.52, 150, 74],
  [0.71, 0.05, 160, 38], [0.83, 0.94, 240, 64], [0.955, 0.34, 180, 56], [0.5, 1.02, 210, 52],
];
/** Where reeds grow, clear of both grids. */
const REEDS = [[0.02, 0.4], [0.985, 0.44], [0.5, 1.02]];
const BUBBLES = 16;

/** A soft, uneven outline round a point, always the same for the same pool. */
const blob = (x, y, w, h, n) => {
  const points = Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 9) * Math.PI * 2;
    const far = 0.84 + (((i * 5 + n * 7) % 9) / 9) * 0.3;
    return [x + (Math.cos(angle) * w * far) / 2, y + (Math.sin(angle) * h * far) / 2];
  });
  const halfway = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${halfway(points.at(-1), points[0])}${points.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${halfway(p, points[(i + 1) % 9])}`).join('')}Z`;
};

const Pools = memo(function Pools({ arena, box, at }) {
  return (
    <svg className="sq-layer" viewBox={`0 0 ${arena.width} ${arena.height}`} aria-hidden="true">
      <defs>
        <linearGradient id="sq-murk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d7a26" stopOpacity="0" /><stop offset="0.25" stopColor="#5d7a26" stopOpacity="0.42" /><stop offset="1" stopColor="#3f5a1b" stopOpacity="0.55" /></linearGradient>
        <linearGradient id="sq-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c6a1f" /><stop offset="1" stopColor="#87ad35" /></linearGradient>
      </defs>
      <ellipse cx={box.left + box.width / 2} cy={box.top + box.height * 0.56} rx={box.width * 0.62} ry={box.height * 0.66} fill="url(#sq-murk)" />
      {POOLS.map(([u, v, w, h], i) => {
        const [x, y] = at(u, v);
        return (
          <g key={i}>
            <path d={blob(x, y, w + 16, h + 12, i)} fill="#33471a" opacity="0.5" />
            <path d={blob(x, y + 2, w, h, i)} fill="url(#sq-pool)" opacity="0.85" />
            <path d={blob(x - w * 0.14, y - h * 0.12, w * 0.36, h * 0.24, i + 3)} fill="#d3ee7c" opacity="0.38" />
          </g>
        );
      })}
      {REEDS.map(([u, v], i) => {
        const [x, y] = at(u, v);
        return (
          <g key={i} transform={`translate(${x} ${y})`} fill="none" stroke="#48631f" strokeWidth="5" strokeLinecap="round">
            <path d="M0 0q-3-34-15-56M6 0q2-40 8-72M13 0q5-28 19-46" /><path d="M14-72v-17M-15-56l-4-13" stroke="#6b4a22" strokeWidth="9" />
          </g>
        );
      })}
    </svg>
  );
});

/** The sand under a squad, or all of it. */
const boxOf = (arena, side) => {
  const foot = Math.min(arena.height, arena.ring.y + arena.ring.height);
  const all = { left: 0, top: arena.sand + 20, width: arena.width, height: foot - arena.sand - 40 };
  if (side === null) return all;
  const corners = [1, 3, 7, 9].flatMap((cell) => arena.corners(side, cell));
  const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
  return { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
};

/** `surge` is the beat in which the swamp last welled up, and the side it is under: { at, side }. Null if there is none yet. */
function Terrain({ arena, units, surge }) {
  if (!surge) return null;
  const { side } = surge;
  const stays = units.some((u) => u.alive && (u.id === 'syrup' ? u.side !== side : side !== null && u.side === side && u.status.poison));
  const box = boxOf(arena, side);
  const at = (u, v) => [box.left + u * box.width, box.top + v * box.height];
  return (
    <div className={`sq-layer sq-swamp ${stays ? '' : 'is-dry'}`}>
      <Pools arena={arena} box={box} at={at} />
      <div key={surge.at} className="sq-layer sq-swamp__surge" style={{ '--left': `${box.left - 40}px`, '--top': `${box.top - 40}px`, '--wide': `${box.width + 80}px`, '--high': `${box.height + 80}px` }}>
        {Array.from({ length: BUBBLES }, (_, i) => {
          const [u, v, w, h] = POOLS[i % POOLS.length];
          const [x, y] = at(u, v);
          const size = 12 + ((i * 7) % 5) * 5;
          return <i key={i} style={{ left: x + ((((i * 37) % 100) / 100) - 0.5) * w * 0.8, top: y + ((((i * 61) % 100) / 100) - 0.5) * h * 0.6, width: size, height: size, '--late': `${((i * 29) % 90) / 100}s` }} />;
        })}
      </div>
    </div>
  );
}

const sameGround = (a, b) => a.arena === b.arena && a.surge === b.surge && a.units.every((u, i) => u.alive === b.units[i].alive && Boolean(u.status.poison) === Boolean(b.units[i].status.poison));
export default memo(Terrain, sameGround);
