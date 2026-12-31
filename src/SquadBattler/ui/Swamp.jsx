/**
 * What only the creatures of the swamp bring along (src/Redux/data/creatures.js): what lives in somebody and circles their head, what surrounds a
 * champion, roots, and what they throw, shoot and breathe. Styles are in swamp.css. It keeps to the rules of strikes.css: only places, turns, sizes and
 * fades move, and whoever is hit stays in sight.
 */

import { assetUrl } from '../../utils/assets.js';
import { unitDef } from '../rules/simulate.js';
import { AcidRain, Breath, GreatLob, GrubFall, Jet, Stampede, Strand, Swarm } from './Mire.jsx';
import { eyesOf, standsOn } from './poses.js';
import { CRYSTAL, FEATHER, FIRE, FLAME, FLAME_IN, ICE, INK, SPARKLE, TOXIN, VENOM, around, range } from './shapes.js';

const RAY = { edge: '#12330a', body: '#7be021', core: '#f3ffd6' };
/** Decay's are black (the friend), with a rim of violet so that they can be seen at all. */
const DARK_RAY = { edge: '#7c3aed', body: '#0c0a09', core: '#2e1065' };

/* ── ON A UNIT ───────────────────────────────────────────────────── */

/** The Viralphage inside of somebody, small, round and round their head (the friend). With more than one of them each has its own place on the way round. */
const NTH = ['', 'is-second', 'is-third', 'is-fourth'];
export const Rider = ({ id, height, nth = 0 }) => <span className={`sw-rider ${NTH[nth]}`} style={{ bottom: height * 0.8 }}><i><img src={assetUrl(unitDef(id).art.replace('/images/', '/images/small/'))} alt="" draggable="false" /></i></span>;

const PIECES = {
  FIRE: (i) => <><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2.2" /><path d={FLAME_IN} transform="translate(0 3)" fill={i % 2 ? FIRE.inner : FIRE.core} /></>,
  WATER: (i) => <path d={CRYSTAL} transform="scale(0.72)" fill={i % 2 ? ICE.light : ICE.body} stroke={ICE.edge} strokeWidth="3" strokeLinejoin="round" />,
  SHADOW: (i) => <path d="M-13 12C-18-8-2-22 15-16 4-11-1-2 4 11-2 19-10 19-13 12Z" fill={i % 2 ? '#1a0b2e' : '#4c1d95'} stroke="#0c0616" strokeWidth="2.4" strokeLinejoin="round" />,
  SPIRIT: (i) => (i % 3 ? <path d={SPARKLE} transform="scale(1.35)" fill={i % 2 ? '#fff8dc' : '#ffe27a'} stroke="#a8760a" strokeWidth="1.8" strokeLinejoin="round" /> : <path d={FEATHER} transform="scale(1.1)" fill="#fffdf2" stroke="#a8760a" strokeWidth="1.8" strokeLinejoin="round" />),
  AIR: () => <path d="M3-18-9 2-1 3-6 18 10-3 2-4 8-17Z" fill="#fff27a" stroke="#6b5200" strokeWidth="2.4" strokeLinejoin="round" />,
};
/** What surrounds a champion at all times: flames, ice or lightning. Rocks are not behind it but go round it, see Rocks. */
export const Aura = ({ type, height }) => (type === 'EARTH' ? <Rocks height={height} /> : (
  <span className={`sw-aura is-${type.toLowerCase()}`} style={{ '--high': `${height}px` }} aria-hidden="true">
    <b />
    {range(10).map((i) => { const { x, y } = around(i, 10, 1, 0.4); return <i key={i} style={{ '--x': x.toFixed(2), '--y': y.toFixed(2), '--n': i }}><svg viewBox="-20 -24 40 48">{PIECES[type](i)}</svg></i>; })}
  </span>
));

/** A number from 0 to 1 that is always the same for the same two. */
const chance = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** From the shade to the light, for stone that is brown, grey or sandy. */
const STONE = [[[58, 45, 34], [222, 203, 170]], [[52, 47, 43], [206, 198, 186]], [[66, 46, 28], [228, 196, 148]]];
const shadeOf = (kind, light) => `rgb(${STONE[kind].reduce((dark, bright) => dark.map((n, k) => Math.round(n + (bright[k] - n) * light))).join(' ')})`;
/**
 * A broken stone: an uneven rim, a smaller uneven face on top of it, and a slope for every side between the two. Every slope is as light as it is turned
 * towards the light, that comes from the upper left. Returns { rim, faces: [{ d, fill }], cracks }.
 */
function stoneOf(n) {
  const sides = 8 + (n % 3);
  const flat = 0.74 + chance(n, 1) * 0.2;
  const ring = (far, uneven, dx, dy) => range(sides).map((i) => { const turn = ((i + chance(n, i + far) * 0.55) / sides) * Math.PI * 2; const r = far * (1 - uneven + chance(n * 3, i + far) * uneven * 2); return [Math.cos(turn) * r + dx, Math.sin(turn) * r * flat + dy]; });
  const [rim, top] = [ring(11, 0.13, 0, 0), ring(5.4, 0.26, -1.6, -2.4)];
  const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  const kind = n % STONE.length;
  const faces = range(sides).flatMap((i) => {
    const k = (i + 1) % sides;
    const middle = Math.atan2(rim[i][1] + rim[k][1], rim[i][0] + rim[k][0]);
    const light = 0.36 + 0.36 * Math.cos(middle + 2.2);
    // Each slope is broken in two, and no two are quite as light.
    return [[rim[i], rim[k], top[i]], [rim[k], top[k], top[i]]].map((points, half) => ({ d: path(points), fill: shadeOf(kind, Math.max(0.03, Math.min(0.92, light + (half ? 0.07 : -0.04) + (chance(n, i * 7 + half) - 0.5) * 0.14))) }));
  });
  const [a, b, c] = [top[1], top[4], rim[(5 + n) % sides]];
  return { rim: path(rim), faces: [...faces, { d: path(top), fill: shadeOf(kind, 0.86) }], cracks: `M${a.map((v) => (v * 0.8).toFixed(1)).join(' ')}L${((a[0] + b[0]) / 2 + 0.8).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}L${b.map((v) => v.toFixed(1)).join(' ')}L${c.map((v) => (v * 0.86).toFixed(1)).join(' ')}` };
}
const STONES = range(5).map((i) => stoneOf(i + 2));
/** Each has its own size, height, distance, pace and place on its way. The largest is a sixth as tall as a unit. */
const ORBIT = [[30, 0.2, 80, 8.5, 0], [16, 0.36, 94, 6.8, 0.31], [23, 0.52, 76, 7.6, 0.62], [13, 0.64, 90, 6.1, 0.15], [26, 0.74, 72, 9.2, 0.47], [15, 0.9, 80, 7.1, 0.8], [18, 0.12, 96, 7.9, 0.7], [11, 0.46, 100, 5.8, 0.92], [9, 0.8, 94, 6.4, 0.55]];
/** Half of the way they are in front of it and half behind, so they are drawn twice, and each time only seen for that half. */
export const Rocks = ({ height, front = false }) => (
  <span className={`sw-rocks ${front ? 'is-front' : ''}`} aria-hidden="true">
    {!front && <b />}
    {ORBIT.map(([size, high, far, pace, at], i) => {
      const { rim, faces, cracks } = STONES[i % STONES.length];
      return (
        <i key={i} style={{ bottom: height * high, width: size, height: size, margin: -size / 2, '--far': `${far}px`, '--deep': `${9 + (i % 3) * 3}px`, '--half': `${pace / 2}s`, '--from': `${(-at * pace).toFixed(2)}s` }}>
          <i><svg viewBox="-13 -13 26 26" strokeLinejoin="round"><path d={rim} fill="#2a2019" stroke="#1c1510" strokeWidth="1.5" />{faces.map(({ d, fill }, k) => <path key={k} d={d} fill={fill} stroke={fill} strokeWidth="0.35" />)}<path d={cracks} fill="none" stroke="#2a2019" strokeWidth="0.55" opacity="0.6" /></svg></i>
        </i>
      );
    })}
  </span>
);

/* ── ROOTS ───────────────────────────────────────────────────────── */

/** A point on a curve through these four. */
const along = ([a, b, c, d], t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t ** 2 * c[k] + t ** 3 * d[k]);
/**
 * A root as a shape: `wide` where it comes out of the ground, thinner and thinner, and with a `curl` at its tip, one way or the other. `shade` lies along its
 * lower side and `shine` along the upper one, and it has thorns, now on the one side and now on the other.
 */
function rootOf({ way, wide, curl }) {
  const points = range(19).map((i) => along(way, i / 18));
  let turn = Math.atan2(points[18][1] - points[17][1], points[18][0] - points[17][0]);
  for (let i = 0; i < 11; i += 1) { turn += curl * (0.32 + i * 0.05); const [x, y] = points.at(-1); const step = 5 * 0.9 ** i; points.push([x + Math.cos(turn) * step, y + Math.sin(turn) * step]); }
  const last = points.length - 1;
  /** Straight across it at a point, and half its width there. It is knotty: a little thicker here and there. */
  const across = (i) => { const [[ax, ay], [bx, by]] = [points[Math.max(0, i - 1)], points[Math.min(last, i + 1)]]; return Math.atan2(by - ay, bx - ax) + Math.PI / 2; };
  const half = (i) => ((wide / 2) * (1 - i / last) ** 0.7 + 0.8) * (1 + 0.13 * Math.sin(i * 2.1 + wide));
  const off = (i, share) => { const [x, y] = points[i]; return [x + Math.cos(across(i)) * half(i) * share, y + Math.sin(across(i)) * half(i) * share]; };
  const line = (list) => list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const run = (share, from = 0, to = last) => range(to - from + 1).map((i) => off(i + from, share));
  /** Which of its two sides is up. */
  const up = Math.sin(across(9)) < 0 ? 1 : -1;
  const thorns = [3, 6, 9, 12, 15].map((i, n) => {
    const sign = n % 2 ? 1 : -1;
    const [[ax, ay], [bx, by]] = [off(i, sign * 0.8), off(i + 1, sign * 0.8)];
    const lean = across(i) - sign * 0.35;
    const long = 4 + half(i) * 0.95;
    return `M${line([[ax, ay], [(ax + bx) / 2 + Math.cos(lean) * long * sign, (ay + by) / 2 + Math.sin(lean) * long * sign], [bx, by]])}Z`;
  });
  return { body: `M${line([...run(1), ...run(-1).reverse()])}Z`, shade: `M${line([...run(-up), ...run(-up * 0.1).reverse()])}Z`, shine: `M${line(run(up * 0.5, 1, last - 7))}`, thorns: thorns.join(''), base: way[0], leafAt: (t) => along(way, t) };
}
/** `leaves` are [how far along it, which way it points in degrees, its size]. The ground is at 0, and a unit stands in the middle. */
const ROOTS = {
  back: [
    { way: [[-44, 0], [-82, -30], [-38, -62], [-68, -90]], wide: 13, curl: -1, leaves: [[0.62, 205, 0.62]] },
    { way: [[46, 0], [84, -28], [42, -58], [72, -82]], wide: 13, curl: 1, leaves: [[0.66, -25, 0.6]] },
  ],
  // The last two lie across whoever stands there, above its bars, and hold on to it.
  front: [
    { way: [[-80, 6], [-106, -14], [-70, -34], [-94, -56]], wide: 12, curl: -1, leaves: [[0.7, 195, 0.66]] },
    { way: [[82, 6], [108, -12], [72, -32], [96, -52]], wide: 11.5, curl: 1, leaves: [[0.72, -20, 0.62]] },
    { way: [[-72, 3], [-50, -50], [-12, -8], [36, -34]], wide: 13.5, curl: -1, leaves: [[0.86, 70, 0.55]] },
    { way: [[72, 4], [58, -34], [20, -12], [-26, -34]], wide: 11.5, curl: 1, leaves: [[0.5, -100, 0.55]] },
  ],
};
const DRAWN_ROOTS = Object.fromEntries(Object.entries(ROOTS).map(([where, list]) => [where, list.map(({ leaves, ...one }) => { const root = rootOf(one); return { ...root, leaves: leaves.map(([t, turn, size]) => ({ at: root.leafAt(t), turn, size })) }; })]));
/** Roots that hold on to the ground round somebody's feet, some behind it and some before it. They do not sway along with whoever stands there. */
export const Vines = ({ front = false }) => (
  <svg className={`sw-vines ${front ? 'is-front' : ''}`} viewBox="-116 -112 232 132" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    {/* Brown where they come out of the ground, and moss further up. */}
    <defs><linearGradient id={`sw-moss-${front ? 'f' : 'b'}`} gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="-84"><stop offset="0" stopColor={front ? '#5e4327' : '#4a341d'} /><stop offset="0.42" stopColor={front ? '#6b6a34' : '#54552a'} /><stop offset="1" stopColor={front ? '#7f9a3e' : '#667f33'} /></linearGradient></defs>
    {!front && <ellipse className="sw-vines__glow" cy="4" rx="92" ry="15" fill="#a6e34a" />}
    {DRAWN_ROOTS[front ? 'front' : 'back'].map(({ body, shade, shine, thorns, base: [x, y], leaves }, n) => (
      <g key={n} className="sw-root" style={{ transformOrigin: `${x}px ${y}px`, '--n': front ? n + 2 : n }}>
        <g style={{ transformOrigin: `${x}px ${y}px` }}>
          <path d={thorns} fill={front ? '#c9b98a' : '#a3946a'} stroke="#17140a" strokeWidth="1.6" /><path d={body} fill={`url(#sw-moss-${front ? 'f' : 'b'})`} stroke="#17140a" strokeWidth="1.9" /><path d={shade} fill="#120f06" opacity="0.34" /><path d={shine} fill="none" stroke="#e3dca0" strokeWidth="1.1" strokeDasharray="9 3 4 3" opacity="0.5" />
          {leaves.map(({ at: [lx, ly], turn, size }, i) => <g key={i} transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${turn}) scale(${size})`}><g className="sw-leaf"><path d="M0 0C5-10 18-12 27-3 19 6 7 7 0 0Z" fill={front ? '#6d8a34' : '#546d29'} stroke="#17140a" strokeWidth="1.9" /><path d="M2-.5C10-3 17-4 24-3" fill="none" stroke="#c6dc82" strokeWidth="1.2" /></g></g>)}
        </g>
        {/* The ground it has broken open. */}
        <path d={`M${x - 13} ${y + 4}C${x - 11} ${y - 4} ${x - 5} ${y - 6} ${x} ${y - 4}S${x + 11} ${y - 4} ${x + 13} ${y + 4}C${x + 6} ${y + 8} ${x - 6} ${y + 8} ${x - 13} ${y + 4}Z`} fill="#5a4022" stroke="#24180b" strokeWidth="2.6" />
      </g>
    ))}
  </svg>
);

/* ── WHAT CROSSES THE FIELD ──────────────────────────────────────── */

const vars = (from, to, lift = 24) => ({ left: from.x, top: from.y - lift, '--tx': `${(to.x - from.x).toFixed(0)}px`, '--ty': `${(to.y - from.y).toFixed(0)}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x).toFixed(3)}rad` });
const GLOB = 'M20 1C28 8 40 12 38 24 36 38 22 40 13 36 2 32 1 20 7 12 11 7 16 8 20 1Z';
const Drop = ({ tone }) => <g stroke={tone.edge} strokeWidth="4" strokeLinejoin="round"><path d={GLOB} fill={tone.body} /><circle cx="15" cy="17" r="5" fill={tone.light} strokeWidth="2.5" /><circle cx="27" cy="27" r="3.5" fill={tone.light} strokeWidth="2.5" /></g>;
/** Lobbed high, so that it is in the air for longer than most (the friend). */
const HighLob = ({ from, to, tone = VENOM, late = 0 }) => <span className="sw-lob" style={{ ...vars(from, to), '--late': `${late}s` }}><svg viewBox="0 0 40 40"><Drop tone={tone} /></svg></span>;
/** Bog Bully: a cluster jumps from where it lay into its hand, and is hurled from there. What is left over when somebody has fallen comes right behind it. */
const Hurled = ({ arena, beat, byUid, to }) => {
  const by = arena.unit(byUid.get(beat.actor));
  const hand = { x: by.x, y: by.y - 104 * by.scale };
  return beat.from.map((cell, i) => {
    const from = arena.centre(1 - beat.cellSide, cell);
    const end = { x: to.x, y: to.y + 4 };
    return (
      <span key={cell} className="sw-hurled" style={{ left: from.x, top: from.y + 12, '--hx': `${(hand.x - from.x).toFixed(0)}px`, '--hy': `${(hand.y - from.y - 12).toFixed(0)}px`, '--tx': `${(end.x - from.x).toFixed(0)}px`, '--ty': `${(end.y - from.y - 12).toFixed(0)}px`, '--k': from.scale, '--late': `${i * 0.07}s` }}>
        <i><img src={assetUrl('/images/small/redux/units/toxic_cluster.webp')} alt="" draggable="false" /></i>
      </span>
    );
  });
};
/** And what is left of it when it lands: a splash, and small ones that fly off. */
const Splat = ({ to }) => (
  <>
    <svg className="sw-splat" viewBox="-80 -80 160 160" style={{ left: to.x, top: to.y + 2, '--k': to.scale }}>{range(9).map((i) => { const { x, y } = around(i, 9, 52 + ((i * 7) % 3) * 9, 0.2); return <path key={i} d={`M0 0L${(x * 0.92 - y * 0.13).toFixed(1)} ${(y * 0.92 + x * 0.13).toFixed(1)}A9 9 0 1 0 ${(x * 0.92 + y * 0.13).toFixed(1)} ${(y * 0.92 - x * 0.13).toFixed(1)}Z`} fill={TOXIN.body} stroke={TOXIN.edge} strokeWidth="4" strokeLinejoin="round" />; })}<circle r="30" fill={TOXIN.body} /><circle r="17" fill={TOXIN.light} /></svg>
    {range(8).map((i) => { const { x, y } = around(i, 8, 88, 0.6); return <i key={i} className="sw-bit" style={{ left: to.x, top: to.y, '--x': `${x.toFixed(0)}px`, '--y': `${(y * 0.7 - 30).toFixed(0)}px`, '--size': `${10 + ((i * 5) % 4) * 4}px` }} />; })}
  </>
);
/** A sneeze: a cone that opens over the whole enemy side. */
const Sneeze = ({ arena, beat, from }) => {
  const cells = beat.cells.map((cell) => arena.centre(beat.cellSide, cell));
  return range(26).map((i) => { const to = cells[i % cells.length]; const [dx, dy] = [((i * 37) % 70) - 35, ((i * 23) % 50) - 25]; return <span key={i} className="sw-spray" style={{ ...vars(from, { x: to.x + dx, y: to.y + dy }, 40), '--late': `${((i * 7) % 11) * 0.02}s`, '--size': 0.55 + ((i * 5) % 4) * 0.2 }}><svg viewBox="0 0 40 40"><Drop tone={VENOM} /></svg></span>; });
};
/** Spores that burst out all round it, and reach whoever it hits. */
const Nova = ({ arena, beat, byUid, from }) => (
  <>
    {range(18).map((i) => { const { x, y } = around(i, 18, 190 + ((i * 7) % 4) * 26); return <i key={i} className="sw-spore" style={{ ...vars(from, { x: from.x + x, y: from.y + y * 0.7 }, 20), '--late': `${(i % 3) * 0.03}s`, '--tone': beat.move.tint }} />; })}
    {beat.hits.filter(({ uid }) => standsOn(byUid.get(uid)) === beat.cellSide).flatMap(({ uid }) => range(3).map((i) => { const to = arena.unit(byUid.get(uid)); return <i key={`${uid}${i}`} className="sw-spore" style={{ ...vars(from, { x: to.x + (i - 1) * 22, y: to.y - 10 + (i % 2) * 18 }, 20), '--late': `${i * 0.04}s`, '--tone': beat.move.tint }} />; }))}
  </>
);
/** Into its new host. */
const MoveIn = ({ beat, byUid, from, to }) => <span className="sw-movein" style={vars(from, to, 30)}><img src={assetUrl(unitDef(byUid.get(beat.actor).id).art.replace('/images/', '/images/small/'))} alt="" draggable="false" /></span>;
/** Green light out of one of its eyes, straight, and gone at once. The next one comes out of another eye, and with ten of them that is a different one every time (the owner). */
const Beam = ({ arena, beat, byUid, to, wide = 1, tone: ray = RAY }) => {
  const eyes = eyesOf(arena, byUid.get(beat.actor));
  const eye = eyes[((beat.swing ?? 0) + beat.round) % eyes.length];
  const line = `M${eye.x.toFixed(0)} ${eye.y.toFixed(0)}L${to.x.toFixed(0)} ${(to.y + 6).toFixed(0)}`;
  return <svg className="sw-beam" viewBox={`0 0 ${arena.width} ${arena.height}`} strokeLinecap="round" fill="none">{[[ray === RAY ? ray.body : ray.edge, 32, ray === RAY ? 0.35 : 0.5], [ray.edge, 16], [ray.body, 11], [ray.core, 4.6]].map(([tone, thick, opacity]) => <path key={thick} d={line} pathLength="1" stroke={tone} strokeWidth={thick * wide} style={opacity && { '--full': opacity }} />)}</svg>;
};
const Arrow = ({ from, to }) => <svg className="sw-arrow" viewBox="-96 -14 112 28" style={vars(from, to)}><path d="M-92 0H4" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path d="M-90 0H4" stroke="#b98a52" strokeWidth="3.6" strokeLinecap="round" /><path d="M14 0-6-9-1 0-6 9Z" fill="#e8eef5" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" /><path d="M-94-9-78-2-94 0ZM-94 9-78 2-94 0Z" fill="#c8453a" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /></svg>;
/** A whip that uncoils on its way to them. */
const Whip = ({ arena, from, to }) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const line = `M${from.x.toFixed(0)} ${(from.y - 30).toFixed(0)}c${(dx * 0.25).toFixed(0)} ${(dy * 0.25 - 96).toFixed(0)} ${(dx * 0.55).toFixed(0)} ${(dy * 0.55 + 84).toFixed(0)} ${dx.toFixed(0)} ${(dy + 24).toFixed(0)}`;
  return <svg className="sw-whip" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none" strokeLinecap="round"><path d={line} pathLength="1" stroke="#3a1c0b" strokeWidth="13" /><path d={line} pathLength="1" stroke="#b56a34" strokeWidth="7" /></svg>;
};

/** A puff of smoke over every square, large enough to hide what happens in it. */
const Poofs = ({ arena, beat }) => beat.cells.map((cell, n) => { const { x, y, scale } = arena.centre(beat.cellSide, cell); return <svg key={cell} className="sw-poof" viewBox="-110 -110 220 220" style={{ left: x, top: y - 8, '--k': scale, '--late': `${(n % 3) * 0.03}s` }}><g fill="#efe6cf" stroke="#6f6246" strokeWidth="5">{range(8).map((i) => { const { x: cx, y: cy } = around(i, 8, 58, 0.3 + n); return <circle key={i} cx={cx} cy={cy} r={34 + ((i * 7) % 3) * 6} />; })}</g><circle r="66" fill="#fffaf0" /></svg>; });

const PASSAGES = {
  highlob: ({ from, to }) => <HighLob from={from} to={to} />,
  poofs: Poofs, hurled: (props) => <><Hurled {...props} /><Splat {...props} /></>, sneeze: Sneeze, nova: Nova, movein: MoveIn,
  ray: (props) => <Beam {...props} wide={0.7} />, beam: Beam,
  arrow: Arrow,
  arrows: ({ arena, beat, from }) => beat.cells.map((cell) => <Arrow key={cell} from={from} to={arena.centre(beat.cellSide, cell)} />),
  whip: Whip,
  blackbeam: (props) => <Beam {...props} tone={DARK_RAY} />,
  acid: AcidRain, stampede: Stampede, strand: Strand, breath: Breath, greatlob: GreatLob, jet: Jet, swarm: Swarm,
  grubfall: GrubFall,
};
/** Every passage here, by the name in looks.js. */
export function SwampPassage({ kind, ...props }) { const Piece = PASSAGES[kind]; return <Piece {...props} />; }

/* ── ON THE GROUND, AND PASSIVES ─────────────────────────────────── */

/** An axe that goes round and round over the cell it came down in. */
export const AxeWhirl = ({ places: [{ x, y, scale }] }) => <svg className="sw-axes" viewBox="-190 -190 380 380" style={{ left: x, top: y + 20, '--k': scale }}><g fill="none" strokeLinecap="round">{range(3).map((i) => <g key={i} transform={`rotate(${i * 120})`}><path d="M0-160A160 160 0 0 1 139-80" stroke={INK} strokeWidth="26" /><path d="M0-160A160 160 0 0 1 139-80" stroke="#dfe7ef" strokeWidth="16" /></g>)}</g></svg>;
/** Puddles on their way into a very large nose. */
export const Inhale = ({ at, places }) => places.map((place, i) => <img key={i} className="sw-inhale" src={assetUrl('/images/redux/puddle_poison.webp')} alt="" draggable="false" style={{ ...vars({ x: place.x, y: place.y + 40 }, { x: at.x, y: at.y - 20 }, 0), '--k': place.scale, '--late': `${i * 0.09}s` }} />);
/** The shot of a Bog Bat goes on from whoever it hit. */
export const Bounce = ({ arena, beat, byUid }) => { const from = beat.from && byUid.get(beat.from); return from ? <HighLob from={arena.unit(from)} to={arena.centre(beat.cellSide, beat.cells[0])} /> : null; };
/** Sparks of the Void where something is called up. */
export const Called = ({ places }) => places.flatMap(({ x, y, scale }, n) => range(8).map((i) => { const { x: dx, y: dy } = around(i, 8, 74 * scale, 0.2); return <svg key={`${n}${i}`} className="sw-void" viewBox="-14 -14 28 28" style={{ left: x, top: y + 24, '--x': `${dx.toFixed(0)}px`, '--y': `${(dy * 0.5 - 30).toFixed(0)}px`, '--late': `${i * 0.03}s` }}><path d={SPARKLE} fill={i % 2 ? RAY.body : RAY.core} stroke={RAY.edge} strokeWidth="2" /></svg>; }));
