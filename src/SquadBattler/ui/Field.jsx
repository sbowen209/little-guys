/** What lies on the sand: the two grids, lit up to show who is acting and who is hit, and Lovey and Dovey's bond. */

import { memo } from 'react';
import { CELLS, areAdjacent } from '../rules/grid.js';
import { groundUnder } from '../rules/home.js';
import { isHelp } from './describe.js';
import { sideOf } from './layout.js';
import StatusIcon from './StatusIcon.jsx';

/** Help is green. Harm is the colour of the side it comes from. */
const HELP = '#2fae6b';
const SIDE = ['#2f8fe0', '#e0523c'];
/** Room round a lit cell for its thick outline. */
const RIM = 6;

const helps = (beat) => (beat.move ? isHelp(beat) : Boolean(beat.actor) && sideOf(beat.actor) === beat.cellSide);
const sideClass = (side) => (side === 0 ? 'sq-tile--own' : 'sq-tile--foe');
const pointsOf = (corners) => corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** A special square's picture, painted on the sand in the near corner behind the pet: anywhere else the pet or its bars would hide it. */
const PAINTED = 44;
const paintAt = (corners) => {
  const [near, far, farLow, nearLow] = corners;
  const across = (a, b, u) => [0, 1].map((i) => a[i] + (b[i] - a[i]) * u);
  return across(across(near, far, 0.84), across(nearLow, farLow, 0.84), 0.83);
};

/** The slabs themselves. `down` lists the cells of knocked-out units, the only thing that changes them. `home` are your special squares. */
const Slabs = memo(function Slabs({ arena, down, home }) {
  const fallen = down.split(' ');
  return (
    <svg className="sq-layer sq-floor" viewBox={`0 0 ${arena.width} ${arena.height}`}>
      {[0, 1].map((side) => CELLS.map((cell) => {
        const key = `${side}${cell}`;
        const { x, y } = arena.centre(side, cell);
        const corners = arena.corners(side, cell);
        const ground = side === 0 ? groundUnder(home, cell) : null;
        const [px, py] = paintAt(corners);
        return (
          <g key={key} className={`sq-tile ${sideClass(side)} ${fallen.includes(key) ? 'is-down' : ''} ${ground ? (ground.good ? 'is-good' : 'is-bad') : ''}`}>
            <polygon points={pointsOf(corners)} />
            {ground && <g className="sq-tile__ground" transform={`translate(${(px - PAINTED / 2).toFixed(1)} ${(py - PAINTED * 0.36).toFixed(1)}) scale(1 0.72)`}><StatusIcon of={ground.icon} size={PAINTED} /></g>}
            {fallen.includes(key) && <text x={x} y={y + 40}>KO</text>}
          </g>
        );
      }))}
    </svg>
  );
});

/** One cell lit up, as a small picture of its own laid over its slab: lighting it redraws nothing else. */
const Light = memo(function Light({ arena, side, cell, kind, colour }) {
  const corners = arena.corners(side, cell);
  const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
  const [left, top] = [Math.min(...xs) - RIM, Math.min(...ys) - RIM];
  const [width, height] = [Math.max(...xs) + RIM - left, Math.max(...ys) + RIM - top];
  return (
    <svg className={`sq-light ${sideClass(side)} ${kind}`} viewBox={`${left} ${top} ${width} ${height}`} style={{ left, top, width, height, '--c': colour }}>
      <polygon points={pointsOf(corners)} />
    </svg>
  );
});

export function Floor({ arena, beat, byUid, home }) {
  const down = beat.units.filter((u) => !u.alive).map((u) => `${u.side}${u.cell}`).sort().join(' ');
  const colour = helps(beat) ? HELP : SIDE[beat.actor ? sideOf(beat.actor) : 1];
  const target = beat.target ? byUid.get(beat.target).cell : null;
  const actor = beat.actor && byUid.get(beat.actor);
  const lit = beat.type === 'round' ? [] : beat.cells ?? [];
  return (
    <>
      <Slabs arena={arena} down={down} home={home} />
      {actor?.alive && !(actor.side === beat.cellSide && lit.includes(actor.cell)) && <Light arena={arena} side={actor.side} cell={actor.cell} kind="is-acting" />}
      {[...new Set(lit)].map((cell) => <Light key={`${beat.cellSide}${cell}`} arena={arena} side={beat.cellSide} cell={cell} kind={cell === target ? 'is-lit is-target' : 'is-lit'} colour={colour} />)}
    </>
  );
}

/** What joins Lovey and Dovey while they stand together: a thread on the sand, or the `heart` on it, in front of the two. */
export function Bond({ arena, units, heart = false }) {
  return units.filter((u) => u.alive && u.id === 'lovey').map((lovey) => {
    const dovey = units.find((u) => u.alive && u.id === 'dovey' && u.side === lovey.side && areAdjacent(u.cell, lovey.cell));
    if (!dovey) return null;
    const Piece = heart ? Heart : Thread;
    return <Piece key={lovey.uid} arena={arena} side={lovey.side} from={lovey.cell} to={dovey.cell} />;
  });
}

const Thread = memo(function Thread({ arena, side, from, to }) {
  const [a, b] = [arena.centre(side, from), arena.centre(side, to)];
  return <svg className="sq-layer sq-bond" viewBox={`0 0 ${arena.width} ${arena.height}`}><path d={`M${a.x} ${a.y} L${b.x} ${b.y}`} /></svg>;
});

/** With one above the other it hangs beside the crown of the lower one, on the side without badges. */
const ASIDE = 62;
const Heart = memo(function Heart({ arena, side, from, to }) {
  const [a, b] = [arena.centre(side, from), arena.centre(side, to)];
  const stacked = Math.abs(a.x - b.x) < Math.abs(a.y - b.y);
  const mid = { x: (a.x + b.x) / 2 + (stacked ? (side === 0 ? ASIDE : -ASIDE) : 0), y: (a.y + b.y) / 2 + (stacked ? 14 : 0) };
  return <svg className="sq-layer sq-bond" viewBox={`0 0 ${arena.width} ${arena.height}`}><path className="sq-bond__heart" transform={`translate(${mid.x - 18} ${mid.y - 17})`} d="M18 33C-6 17 1 0 11 1c4 0 6 3 7 6 1-3 3-6 7-6 10-1 17 16-7 32Z" /></svg>;
});
