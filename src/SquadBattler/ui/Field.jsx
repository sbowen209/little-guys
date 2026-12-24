/** What lies on the sand: the two grids, lit up to show who is acting and who is hit, and Lovey and Dovey's bond. */

import { CELLS, areAdjacent } from '../rules/grid.js';
import { cellCentre, cellCorners, sideOf, unitCentre } from './layout.js';

/** Help is green. Harm is the colour of the side it comes from. */
const HELP = '#2fae6b';
const SIDE = ['#2f8fe0', '#e0523c'];

const isHelp = (beat) => (beat.move ? beat.move.attack === 'support' : Boolean(beat.actor) && sideOf(beat.actor) === beat.cellSide);

export function Floor({ beat, byUid }) {
  const lit = beat.cells && beat.type !== 'round' ? new Set(beat.cells) : new Set();
  const colour = isHelp(beat) ? HELP : SIDE[beat.actor ? sideOf(beat.actor) : 1];
  const target = beat.target ? byUid.get(beat.target).cell : null;
  return (
    <svg className="sq-layer sq-floor" viewBox="0 0 1600 900" style={{ '--c': colour }}>
      {[0, 1].map((side) => CELLS.map((cell) => {
        const unit = beat.units.find((u) => u.side === side && u.cell === cell);
        const on = side === beat.cellSide && lit.has(cell);
        const classes = [
          'sq-tile', side === 0 ? 'sq-tile--own' : 'sq-tile--foe',
          on && 'is-lit', on && cell === target && 'is-target',
          unit && beat.actor === unit.uid && 'is-acting', unit && !unit.alive && 'is-down',
        ].filter(Boolean).join(' ');
        const { x, y } = cellCentre(side, cell);
        return (
          <g key={`${side}${cell}`} className={classes}>
            <polygon points={cellCorners(side, cell)} />
            {unit && !unit.alive && <text x={x} y={y + 52}>KO</text>}
          </g>
        );
      }))}
    </svg>
  );
}

/** The thread between Lovey and Dovey while they stand together. */
export function Bond({ units }) {
  return units.filter((u) => u.alive && u.id === 'lovey').map((lovey) => {
    const dovey = units.find((u) => u.alive && u.id === 'dovey' && u.side === lovey.side && areAdjacent(u.cell, lovey.cell));
    if (!dovey) return null;
    const from = unitCentre(lovey);
    const to = unitCentre(dovey);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    return (
      <svg key={lovey.uid} className="sq-layer sq-bond" viewBox="0 0 1600 900">
        <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} />
        <path className="sq-bond__heart" transform={`translate(${mid.x - 18} ${mid.y - 17})`} d="M18 33C-6 17 1 0 11 1c4 0 6 3 7 6 1-3 3-6 7-6 10-1 17 16-7 32Z" />
      </svg>
    );
  });
}
