/**
 * What comes out of the ground or lies on it: cracks, pillars of fire, bones, a pool of milk, rings
 * of sound, and the tracks of whoever is moved. It is drawn on the sand but behind every unit, so it
 * can be large and still hide nobody. Lightning comes down behind whoever it strikes, for the same reason. What lands
 * on a unit is in Strikes.jsx and Moments.jsx.
 */

import { memo } from 'react';
import { sideOf } from './layout.js';
import { LOOKS } from './looks.js';
import { Lightning, Uprush } from './Sky.jsx';
import { FIRE, FLAME, FLAME_IN, INK, QUILL, around, lightning, range } from './shapes.js';

/* ── PIECES ──────────────────────────────────────────────────────── */

/** Rings of sound, or of something dropped in water: those lie `flat`. */
const Rings = ({ at, tone, count = 3, flat }) => range(count).map((i) => <i key={i} className={`fx-sound ${flat ? 'fx-sound--flat' : ''}`} style={{ left: at.x, top: at.y + (flat ? 42 : -14), '--late': `${i * 0.13}s`, '--tone': tone }} />);
/** A pillar of fire out of a cell. `tall` is 1 for one that stands as high as a unit. */
const Pillar = ({ place: { x, y, scale }, tall, late = 0 }) => (
  <svg className="fx-pillar" viewBox="0 0 160 300" preserveAspectRatio="none" width={172 * scale} height={190 * tall * scale} style={{ left: x - 86 * scale, top: y + 54 * scale - 190 * tall * scale, '--late': `${late}s` }}>
    <path d="M84 2C98 44 90 78 112 116 120 100 128 92 130 70 148 108 156 160 150 214 148 250 142 276 134 294H26C16 270 6 242 8 204 10 172 24 152 24 116 36 128 42 136 48 152 58 108 48 60 84 2Z" fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="6" strokeLinejoin="round" /><path d="M82 82C94 122 92 142 108 176 116 168 120 160 122 150 132 180 130 220 122 292H38C30 254 26 222 34 192 42 198 48 204 52 212 62 174 60 126 82 82Z" fill={FIRE.inner} /><path d="M80 176C94 210 100 240 98 292H60C56 244 66 210 80 176Z" fill={FIRE.core} />
  </svg>
);
const SPUR = 'M-9 0C-13-34-8-74 2-112 0-122 8-132 16-124 26-126 28-114 20-108 18-70 18-34 12 0Z';
/** Quills on every side of someone. */
const Quills = ({ at, burst }) => (
  <svg className={`fx-bristle ${burst ? 'fx-bristle--burst' : ''}`} viewBox="0 0 320 320" style={{ left: at.x - 160, top: at.y - 164 }}>{range(18).map((i) => <path key={i} transform={`rotate(${i * 20 + (burst ? 10 : 0)} 160 160)`} d={i % 2 ? 'M160 4 172 92 160 108 148 92Z' : 'M160 26 171 96 160 108 149 96Z'} fill={i % 2 ? QUILL.light : QUILL.dark} stroke={QUILL.edge} strokeWidth="5" strokeLinejoin="round" />)}</svg>
);

/**
 * The tracks of whoever is moved from one cell to another, each mark after the last. `bend` leads
 * them round to one side, so that two who trade places do not walk over each other.
 */
const PRINTS = {
  /** Carried off by a cat. */
  paws: { step: 48, side: 17, fill: '#6b4218', d: 'M-9 6C-9-2 9-2 9 6 9 14-9 14-9 6ZM-13-5a4.500 5.500 0 1 0 .1 0ZM-4.500-12a4.500 5.500 0 1 0 .1 0ZM5-12a4.500 5.500 0 1 0 .1 0ZM13.500-5a4.500 5.500 0 1 0 .1 0Z' },
  /** Dragged off by the scruff: two lines in the sand. */
  skid: { step: 26, side: 17, fill: '#7a5228', d: 'M-5-15H5V15H-5Z', pairs: true },
  /** Thrown to where the other one stood. */
  scuff: { step: 34, side: 6, fill: '#e9cf9c', d: 'M-14 8C-20-2-10-12-2-9 4-17 17-11 14-2 20 6 10 13 4 9-2 14-11 14-14 8Z' },
};
function Tracks({ from, to, kind, bend = 0 }) {
  const { step, side, fill, d, pairs } = PRINTS[kind];
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const count = Math.max(2, Math.round(long / step));
  return range(count).flatMap((i) => {
    const t = (i + 0.5) / count;
    const off = Math.sin(t * Math.PI) * bend;
    return (pairs ? [-1, 1] : [i % 2 ? 1 : -1]).map((way) => (
      <svg key={`${i}${way}`} className="fx-print" viewBox="-22 -22 44 44" style={{ left: from.x + dx * t - (dy / long) * (off + way * side), top: from.y + 44 + dy * t + (dx / long) * (off + way * side) * 0.6, '--late': `${t * 0.34}s` }}>
        <path transform={`rotate(${turn})`} d={d} fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    ));
  });
}

/** How high the ground breaks open where a tremor comes up. */
const SPIKES = ['M-46 0-34-46-26-24-14-88-4-40 8-104 16-48 28-78 34-28 46 0Z', 'M-30 0-22-30-12-16-6-58 4-26 14-68 20-22 30 0Z'];
/**
 * Peanut's stomp: a wave along the ground to the column, then up out of every cell of it, from the target
 * outwards.
 */
function Tremor({ arena, places, at }) {
  const ground = ({ x, y }) => ({ x, y: y + 44 });
  const run = lightning([at, places[0]].map(ground), 0.7);
  // Down the whole column, whichever way it lies on the screen.
  const spine = lightning([...places].sort((a, b) => a.y - b.y || a.x - b.x).map(ground), 0.8);
  return (
    <>
      {[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--thunder" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.1}s` }} />)}
      <svg className="sq-tremor" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g><path d={run} stroke="#facc15" strokeWidth="26" opacity="0.4" /><path d={run} stroke="#fff6c2" strokeWidth="8" /></g>
        <g><path d={spine} stroke="#38d6ff" strokeWidth="26" opacity="0.4" /><path d={spine} stroke="#e6fbff" strokeWidth="8" /></g>
      </svg>
      {places.map(({ x, y, scale }, i) => (
        <svg key={i} className="sq-spikes" viewBox="-60 -110 120 116" width={216 * scale} height={196 * scale} style={{ left: x - 108 * scale, top: y + 52 * scale - 186 * scale, '--late': `${0.16 + i * 0.07}s` }}>
          <path d={SPIKES[0]} fill="#facc15" stroke="#7a5200" strokeWidth="3" strokeLinejoin="round" /><path d={SPIKES[1]} fill="#fffbe0" />
        </svg>
      ))}
    </>
  );
}

/* ── ATTACKS, BY THEIR LOOK ──────────────────────────────────────── */

const GROUNDS = {
  tremor: Tremor,
  /** Emboar: flames left along the way of its charge. */
  trail: ({ at, to }) => {
    const [dx, dy] = [to.x - at.x, to.y - at.y];
    const long = Math.hypot(dx, dy) || 1;
    return range(6).map((i) => { const t = 0.12 + i * 0.13; const off = i % 2 ? 15 : -15; return <svg key={i} className="fx-ember" viewBox="-13 -20 26 38" style={{ left: at.x + dx * t - (dy / long) * off, top: at.y + dy * t + (dx / long) * off * 0.6 + 34, '--late': `${0.1 + i * 0.03}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; });
  },
  /** Thunder Mane: lightning on whoever it bites, and once, as Thunder Lion, on every enemy. */
  bolts: ({ arena, beat }) => <Lightning arena={arena} side={beat.cellSide} cells={beat.cells.filter((cell) => beat.units.some((u) => u.side === beat.cellSide && u.cell === cell))} />,
  /** Fruit Punch: the ground splits all along the column. */
  crack: ({ places }) => {
    const cells = [...places].sort((a, b) => a.y - b.y || a.x - b.x);
    const line = cells.flatMap(({ x, y }, i) => {
      const next = cells[i + 1];
      return [`${x - 34} ${y + 30}`, `${x + 24} ${y + 50}`, next && `${(x + next.x) / 2 - 26} ${(y + next.y) / 2 + 34}`, next && `${(x + next.x) / 2 + 16} ${(y + next.y) / 2 + 48}`].filter(Boolean);
    }).join('L');
    const splits = cells.map(({ x, y }) => `M${x - 34} ${y + 30}L${x - 70} ${y + 52}L${x - 88} ${y + 40}L${x - 118} ${y + 58}M${x + 24} ${y + 50}L${x + 62} ${y + 30}L${x + 84} ${y + 44}L${x + 120} ${y + 28}`).join('');
    return (
      <>
        <svg className="fx-crack" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={`M${line}${splits}`} stroke={INK} strokeWidth="24" /><path d={`M${line}${splits}`} stroke="#f43f5e" strokeWidth="10" /></svg>
        {[0, 1].map((i) => <i key={i} className="sq-shock sq-shock--pound" style={{ left: places[0].x, top: places[0].y + 44, '--late': `${i * 0.1}s` }} />)}
      </>
    );
  },
  /** Emboar's lance leaves fire in every cell it went through. */
  pillars: ({ places, at }) => [...places].sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).map((place, i) => <Pillar key={i} place={place} tall={1.18} late={0.16 + i * 0.07} />),
  /** Gore Boar: bones break out of the ground in every cell, one after another. */
  bones: ({ places }) => places.map((place, i) => {
    const { x, y, scale } = place;
    return (
      <svg key={i} className="fx-bones" viewBox="-100 -156 200 162" width={248 * scale} height={201 * scale} style={{ left: x - 124 * scale, top: y + 56 * scale - 194 * scale, '--late': `${0.08 + i * 0.08}s` }}>
        <g fill="#fff6df" stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d={SPUR} transform="translate(-6 0) scale(1.16)" /><path d={SPUR} transform="translate(-44 2) rotate(-26) scale(1)" /><path d={SPUR} transform="translate(42 2) rotate(20) scale(0.96)" /><path d={SPUR} transform="translate(-62 4) rotate(-48) scale(0.6)" /><path d={SPUR} transform="translate(60 4) rotate(42) scale(0.6)" /></g>
      </svg>
    );
  }),
  /** Weasel Wheeler: everyone's special charge goes down the drain, a whirlpool flat on the sand under it. */
  vortex: ({ at }) => <svg className="fx-vortex" viewBox="0 0 160 160" style={{ left: at.x - 145, top: at.y - 103 }}><g stroke={INK} strokeWidth="3" strokeLinejoin="round">{range(6).map((i) => <path key={i} transform={`rotate(${i * 60} 80 80)`} d="M80 80C88 44 118 26 154 38 122 50 104 66 80 80Z" fill={i % 2 ? '#38bdf8' : '#7c3aed'} />)}</g></svg>,
  /** Chupacabra: a light on whoever stands alone. */
  light: ({ to }) => <svg className="fx-spot" viewBox="0 0 240 560" style={{ left: to.x - 120, top: to.y - 500 }}><path d="M96 0h48l92 520c-20 22-212 22-232 0Z" fill="#fffbe0" opacity="0.72" /><ellipse cx="120" cy="522" rx="116" ry="32" fill="#fffef2" stroke="#ffe27a" strokeWidth="5" /></svg>,
  /** Quillbacabra: every quill stands up. */
  bristle: ({ at }) => <Quills at={at} />,
  /** Milk Truck: a pool of it under everyone who gets some. */
  puddle: ({ at, struck }) => struck.map(({ place }, i) => <svg key={i} className="fx-pool" viewBox="0 0 360 150" style={{ left: place.x, top: place.y + 46, '--size': place === at ? 1 : 0.62, '--late': `${place === at ? 0 : 0.14}s` }}><path d="M180 20C226 6 250 34 292 32 340 32 352 66 332 88 344 118 292 134 254 126 222 146 166 142 140 130 96 142 44 132 40 104 6 96 14 54 56 50 78 22 132 30 180 20Z" fill="#fff" stroke="#7f8fb8" strokeWidth="8" /><path d="M176 48C230 40 288 56 292 78S242 112 184 110 74 104 78 80 124 54 176 48Z" fill="#e8eefc" /></svg>),
  /** Cream Hog: a heap of cream behind everyone who gets some, the largest behind the one it is for. */
  cream: ({ struck, to }) => struck.map(({ place }, i) => {
    const main = place.x === to.x && place.y === to.y;
    const size = (main ? 1 : 0.7) * place.scale;
    return (
      <svg key={i} className="fx-cream" viewBox="0 0 200 180" width={262 * size} height={236 * size} style={{ left: place.x - 131 * size, top: place.y + 56 * place.scale - 232 * size, '--late': `${main ? 0 : 0.14}s` }} strokeLinejoin="round" strokeLinecap="round">
        <g stroke="#a3386f" strokeWidth="6"><path d="M22 176C0 170 2 136 28 132 60 122 140 122 172 132 198 136 200 170 178 176Z" fill="#fff3f8" /><path d="M44 134C24 128 28 98 52 94 76 86 124 86 148 94 172 98 176 128 156 134 130 142 70 142 44 134Z" fill="#ffc2de" /><path d="M66 96C50 90 54 66 74 62 88 58 112 58 126 62 146 66 150 90 134 96 116 102 84 102 66 96Z" fill="#fff3f8" /><path d="M84 64C74 44 92 34 92 12 112 22 128 44 116 64 108 70 92 70 84 64Z" fill="#ffc2de" /></g>
        <path d="M34 154C70 164 130 164 166 154M62 114C84 122 116 122 138 114" fill="none" stroke="#f7a1c8" strokeWidth="6" />
      </svg>
    );
  }),
  /** Hunting Fox: what it throws lands with a splash. */
  ripple: ({ places }) => <Rings at={places[0]} tone="#7dd3fc" flat />,
  rings: ({ at, tone }) => <Rings at={at} tone={tone} />,
  /** Lovey: the bubble comes down between them and bursts. */
  splash: ({ places }) => <Rings at={places[0]} tone="#38bdf8" count={3} flat />,
  /** Solar Mane: a sun on the sand, round the cell it leaps into. */
  sun: ({ places: [{ x, y, scale }] }) => <span className="fx-sun" style={{ left: x, top: y + 30, scale: `${scale} ${scale * 0.62}` }}><svg viewBox="-230 -230 460 460" strokeLinejoin="round"><path d={`M${range(32).map((i) => { const { x: px, y: py } = around(i, 32, i % 2 ? 150 : i % 4 ? 200 : 226); return `${px.toFixed(0)} ${py.toFixed(0)}`; }).join('L')}Z`} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="8" /><circle r="138" fill={FIRE.inner} /><circle r="92" fill={FIRE.core} /></svg></span>,
  /** Ironback Badger: a curtain of steel scales comes down behind everyone in the column. */
  curtain: ({ places }) => places.map(({ x, y, scale }, i) => (
    <svg key={i} className="fx-steel" viewBox="0 0 200 190" width={210 * scale} height={200 * scale} style={{ left: x - 105 * scale, top: y + 52 * scale - 200 * scale, '--late': `${0.04 + i * 0.06}s` }} stroke="#334155" strokeWidth="5" strokeLinejoin="round">
      {range(4).map((row) => range(row % 2 ? 5 : 4).map((n) => <path key={`${row}${n}`} transform={`translate(${(row % 2 ? 20 : 40) + n * 40} ${22 + row * 42})`} d="M-21-20H21V10L0 30-21 10Z" fill={(n + row) % 2 ? '#94a3b8' : '#cbd5e1'} />))}
    </svg>
  )),
};

/* ── PASSIVES, BY NAME ───────────────────────────────────────────── */

const MOMENTS = {
  /** Fruit Punch: a shock wave over the sand. */
  'Punch Drunk': ({ at }) => [0, 1].map((i) => <i key={i} className="sq-shock" style={{ left: at.x, top: at.y + 44, '--late': `${i * 0.14}s` }} />),
  /** Emboar: fire out of one cell, whether anyone stood there or not. */
  'Flame Geyser': ({ places: [place] }) => <Pillar place={place} tall={1.6} late={0.04} />,
  /** Cerberus: across the sand in a streak of fire. */
  Rivalry: ({ at, moved }) => <>{moved && <Tracks from={moved} to={at} kind="skid" />}{range(5).map((i) => <svg key={i} className="fx-ember fx-ember--big" viewBox="-13 -20 26 38" style={{ left: at.x + (i - 2) * 38, top: at.y + 40 - Math.abs(i - 2) * 4, '--late': `${i * 0.05}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="1.500" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>)}</>,
  /** Balto: ready before anyone else is. */
  'Bulky Beast': ({ at }) => <Rings at={at} tone="#fcd34d" count={2} />,
  Laughter: ({ at }) => <Rings at={at} tone="#f5c26b" count={2} />,
  /** The fish that nobody can ignore. */
  'Red Herring': ({ at }) => <Rings at={at} tone="#ff6fae" flat />,
  /** Caracalamity: off it goes. */
  'Nine Lives': ({ places: [place], moved }) => <>{moved && <Tracks from={moved} to={place} kind="paws" />}<Rings at={moved ?? place} tone="#ffd9a3" count={2} flat /></>,
  /** Somewhere else, and not in a straight line. */
  Disoriented: ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="scuff" bend={46} />,
  /** Fish Sticks: through the sand as if it were water. */
  'Lines up': ({ places: [place], moved }) => <>{moved && <Rings at={moved} tone="#7dd3fc" count={2} flat />}<Rings at={place} tone="#7dd3fc" count={2} flat /></>,
  /** Ironback Badger: over to where its ally fell. */
  'Hold the Line': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="paws" />,
  /** Royal Grouse calls, and there they are. */
  'Goose Goon': ({ places }) => places.map((place, i) => <Rings key={i} at={place} tone="#ffd23f" count={2} flat />),
  'Sonic Swan Song': ({ at }) => <Rings at={at} tone="#38bdf8" count={4} />,
  'Swapped places': ({ places: [a, b] }) => <><Tracks from={a} to={b} kind="scuff" bend={34} /><Tracks from={b} to={a} kind="scuff" bend={34} /></>,
  'Dragged away': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="skid" />,
  'Carried to the backline': ({ places: [place], moved }) => moved && <Tracks from={moved} to={place} kind="paws" />,
};

/** `moved` is the cell someone was just moved out of. */
function Behind({ arena, beat, moved }) {
  const { type, name, bolts } = beat;
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  const actor = byUid.get(beat.actor);
  if (!actor || !(type === 'impact' || type === 'effect' || type === 'storm')) return null;
  const at = arena.unit(actor);
  const centre = (cell) => arena.centre(beat.cellSide, cell);
  const look = type === 'impact' ? LOOKS[beat.move.vfx] : null;
  const Piece = look ? GROUNDS[look.behind] : type === 'effect' ? MOMENTS[name] : null;
  const sprung = type === 'impact' ? beat.hits.filter((h) => h.statuses.includes('sprung')) : [];
  /** Peanut calls its storm with a bolt that goes up. */
  const calls = type === 'impact' && beat.move.attack === 'storm';
  /** Lightning that helps strikes its own squad, and whoever called it hardest. */
  const helping = type === 'effect' && beat.cellSide === sideOf(beat.actor);
  if (!Piece && !sprung.length && !bolts && !calls) return null;
  const struck = beat.hits.map(({ uid }) => ({ place: uid === beat.actor ? at : arena.unit(byUid.get(uid)) }));
  return (
    <div className="sq-layer sq-behind">
      {bolts && <Lightning arena={arena} side={beat.cellSide} cells={bolts} warm={helping} main={type === 'storm'} blessed={actor.alive && helping ? [actor.cell] : []} />}
      {calls && <Uprush arena={arena} unit={actor} />}
      {Piece && <Piece arena={arena} beat={beat} at={at} to={byUid.has(beat.target) ? arena.unit(byUid.get(beat.target)) : at} places={(beat.cells ?? []).map(centre)} struck={struck} tone={look?.tone} moved={moved && centre(moved)} />}
      {sprung.map((h) => <Quills key={h.uid} at={arena.unit(byUid.get(h.uid))} burst />)}
    </div>
  );
}

export default memo(Behind);
