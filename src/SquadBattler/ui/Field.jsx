/** What lies on the sand: the two grids, lit up to show who is acting and who is hit, and Lovey and Dovey's bond. */

import { memo } from 'react';
import { CELLS, areAdjacent } from '../rules/grid.js';
import { groundUnder } from '../rules/home.js';
import { isHelp } from './describe.js';
import { sideOf } from './layout.js';
import { HEX, HONEY, INK, PARTY } from './shapes.js';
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
  const down = beat.units.filter((u) => !u.alive && !u.swept).map((u) => `${u.side}${u.cell}`).sort().join(' ');
  const colour = helps(beat) ? HELP : SIDE[beat.actor ? sideOf(beat.actor) : 1];
  const aimed = byUid.get(beat.target);
  const target = aimed ? (aimed.wrapped ? aimed.out : aimed.cell) : null;
  const actor = beat.actor && byUid.get(beat.actor);
  const lit = beat.type === 'round' ? [] : beat.cells ?? [];
  return (
    <>
      <Slabs arena={arena} down={down} home={home} />
      {actor?.alive && !(actor.side === beat.cellSide && lit.includes(actor.cell)) && [...new Set([actor.cell, actor.also ?? actor.cell])].map((cell) => <Light key={cell} arena={arena} side={actor.side} cell={cell} kind="is-acting" />)}
      {[...new Set(lit)].map((cell) => <Light key={`${beat.cellSide}${cell}`} arena={arena} side={beat.cellSide} cell={cell} kind={cell === target ? 'is-lit is-target' : 'is-lit'} colour={colour} />)}
    </>
  );
}

/** How much of the sand between the frontlines a road takes, across, and how far it runs on past them. */
const [ROAD_WIDE, ROAD_LONG] = [0.62, 0.07];
/** With one squad above the other there is hardly any sand between them, so there it runs under the feet of both frontlines. */
const ROAD_WIDE_TALL = 1.9;
/** Where things lie on a road: `t` says where between the squads, 0 at yours and 1 at theirs, and `end` at which end. */
const roadOf = (arena) => {
  const [front, last] = arena.tall ? [[0, 1], [3, 2]] : [[0, 3], [0, 3]];
  const ends = [[7, 0], [9, 1]].map(([cell, n]) => [arena.corners(0, cell)[front[n]], arena.corners(1, cell)[last[n]]]);
  const at = (end, t) => [0, 1].map((i) => ends[end][0][i] + (ends[end][1][i] - ends[end][0][i]) * t);
  const past = (end, t) => { const [a, b] = [at(end, t), at(1 - end, t)]; return [0, 1].map((i) => a[i] + (a[i] - b[i]) * ROAD_LONG); };
  return {
    /** One of its colours, along the whole of it. */
    lane: (from, to) => pointsOf([past(0, from), past(0, to), past(1, to), past(1, from)]),
    /** A spot on it, this far along. */
    spot: (t, along) => { const [a, b] = [at(0, t), at(1, t)]; return [0, 1].map((i) => a[i] + (b[i] - a[i]) * along); },
  };
};
/** The colours of each kind of road, from one side to the other. */
const LANES = { rainbow: PARTY, honey: [HONEY.dark, HONEY.body, HONEY.light, HONEY.shine, HONEY.light, HONEY.body, HONEY.dark] };
/** Bits of comb in the honey: how far along, how far across, and how large. */
const COMB = [[0.08, 0.3, 0.8], [0.27, 0.72, 1], [0.46, 0.34, 0.9], [0.66, 0.7, 0.75], [0.86, 0.4, 1]];
/**
 * What lies on the sand between the squads: Stellar Peacock's rainbow and Honey Badger's honey. With more than one they share
 * the room. `roads` are words like 'honey' or 'rainbow fading', in one text, so it is only drawn again when that changes.
 */
export const Roads = memo(function Roads({ arena, roads }) {
  const kinds = roads.split(',').map((road) => road.split(' '));
  const count = kinds.length;
  const { lane, spot } = roadOf(arena);
  return (
    <svg className="sq-layer nw-road" viewBox={`0 0 ${arena.width} ${arena.height}`} aria-hidden="true">
      {kinds.map(([kind, fading], k) => {
        const lanes = LANES[kind];
        const across = arena.tall ? ROAD_WIDE_TALL : ROAD_WIDE;
        const wide = across / count;
        const start = (1 - across) / 2 + k * wide + (count > 1 ? (k - 0.5) * 0.08 : 0);
        const step = (wide * (count > 1 ? 0.94 : 1)) / lanes.length;
        return (
          <g key={k} className={fading ? 'is-fading' : ''}>
            <polygon points={lane(start - step * 0.35, start + step * (lanes.length + 0.35))} fill={kind === 'honey' ? HONEY.edge : INK} opacity="0.55" />
            {lanes.map((hex, i) => <polygon key={i} points={lane(start + i * step, start + (i + 1) * step)} fill={hex} />)}
            {kind === 'honey' && COMB.map(([along, across, size]) => { const [x, y] = spot(start + across * step * lanes.length, along); return <path key={along} d={HEX} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size} ${(size * 0.6).toFixed(2)})`} fill={HONEY.light} stroke={HONEY.dark} strokeWidth="5" strokeLinejoin="round" />; })}
          </g>
        );
      })}
    </svg>
  );
});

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
