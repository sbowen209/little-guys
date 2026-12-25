/** What lies on the sand: the two grids, lit up to show who is acting and who is hit, and Lovey and Dovey's bond. */

import { memo } from 'react';
import { CELLS, areAdjacent } from '../rules/grid.js';
import { sideOf } from './layout.js';

/** Help is green. Harm is the colour of the side it comes from. */
const HELP = '#2fae6b';
const SIDE = ['#2f8fe0', '#e0523c'];

const isHelp = (beat) => (beat.move ? beat.move.attack === 'support' : Boolean(beat.actor) && sideOf(beat.actor) === beat.cellSide);

/** `classes` is a plain string, so a cell is only drawn again when something about it changes. */
const Tile = memo(function Tile({ arena, side, cell, classes, down }) {
  const { x, y } = arena.centre(side, cell);
  return (
    <g className={classes}>
      <polygon points={arena.corners(side, cell).map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')} />
      {down && <text x={x} y={y + 40}>KO</text>}
    </g>
  );
});

export function Floor({ arena, beat, byUid }) {
  const lit = beat.cells && beat.type !== 'round' ? new Set(beat.cells) : new Set();
  const colour = isHelp(beat) ? HELP : SIDE[beat.actor ? sideOf(beat.actor) : 1];
  const target = beat.target ? byUid.get(beat.target).cell : null;
  return (
    <svg className="sq-layer sq-floor" viewBox={`0 0 ${arena.width} ${arena.height}`} style={{ '--c': colour }}>
      {[0, 1].map((side) => CELLS.map((cell) => {
        const unit = beat.units.find((u) => u.side === side && u.cell === cell);
        const on = side === beat.cellSide && lit.has(cell);
        const classes = [
          'sq-tile', side === 0 ? 'sq-tile--own' : 'sq-tile--foe',
          on && 'is-lit', on && cell === target && 'is-target',
          unit && beat.actor === unit.uid && 'is-acting', unit && !unit.alive && 'is-down',
        ].filter(Boolean).join(' ');
        return <Tile key={`${side}${cell}`} arena={arena} side={side} cell={cell} classes={classes} down={Boolean(unit && !unit.alive)} />;
      }))}
    </svg>
  );
}

/** The thread between Lovey and Dovey while they stand together. */
export function Bond({ arena, units }) {
  return units.filter((u) => u.alive && u.id === 'lovey').map((lovey) => {
    const dovey = units.find((u) => u.alive && u.id === 'dovey' && u.side === lovey.side && areAdjacent(u.cell, lovey.cell));
    if (!dovey) return null;
    const from = arena.unit(lovey);
    const to = arena.unit(dovey);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    return (
      <svg key={lovey.uid} className="sq-layer sq-bond" viewBox={`0 0 ${arena.width} ${arena.height}`}>
        <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} />
        <path className="sq-bond__heart" transform={`translate(${mid.x - 18} ${mid.y - 17})`} d="M18 33C-6 17 1 0 11 1c4 0 6 3 7 6 1-3 3-6 7-6 10-1 17 16-7 32Z" />
      </svg>
    );
  });
}
