/**
 * What a passive does to the sand itself. Toxic Terrain turns it into a swamp for as long as the
 * pet that has it stands, and it wells up each time the poison spreads.
 */

import { memo } from 'react';
import { unitDef } from '../rules/simulate.js';

/** Pools as [across, down, width, height]: shares of the sand, then arena units. */
const POOLS = [
  [0.05, 0.3, 190, 58], [0.19, 0.93, 250, 66], [0.3, 0.05, 170, 40], [0.5, 0.52, 150, 74],
  [0.71, 0.05, 160, 38], [0.83, 0.94, 240, 64], [0.955, 0.34, 180, 56], [0.5, 1.02, 210, 52],
];
/** Where reeds grow, clear of both grids. */
const REEDS = [[0.02, 0.4], [0.47, 0.6], [0.985, 0.44], [0.53, 0.98]];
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

const Pools = memo(function Pools({ arena, at }) {
  return (
    <svg className="sq-layer" viewBox={`0 0 ${arena.width} ${arena.height}`} aria-hidden="true">
      <defs>
        <linearGradient id="sq-murk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d7a26" stopOpacity="0" /><stop offset="0.25" stopColor="#5d7a26" stopOpacity="0.42" /><stop offset="1" stopColor="#3f5a1b" stopOpacity="0.55" /></linearGradient>
        <linearGradient id="sq-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c6a1f" /><stop offset="1" stopColor="#87ad35" /></linearGradient>
      </defs>
      <rect x="0" y={arena.sand} width={arena.width} height={arena.height - arena.sand} fill="url(#sq-murk)" />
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

/** `surge` is the beat in which the poison last spread, or -1 if it has not yet. */
function Terrain({ arena, units, surge }) {
  if (surge < 0) return null;
  const standing = units.some((u) => u.alive && unitDef(u.id).passives.includes('toxic_terrain'));
  const foot = Math.min(arena.height, arena.ring.y + arena.ring.height);
  const at = (u, v) => [u * arena.width, arena.sand + 20 + v * (foot - arena.sand - 40)];
  return (
    <div className={`sq-layer sq-swamp ${standing ? '' : 'is-dry'}`}>
      <Pools arena={arena} at={at} />
      <div key={surge} className="sq-layer sq-swamp__surge" style={{ '--top': `${arena.sand}px` }}>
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

const sameGround = (a, b) => a.arena === b.arena && a.surge === b.surge && a.units.every((u, i) => u.alive === b.units[i].alive);
export default memo(Terrain, sameGround);
