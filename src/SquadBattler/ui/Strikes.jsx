/**
 * How the pets of Conga fight: a mark for what each attack does to whoever it hits, and a passage for
 * what crosses the sand. looks.js says which move has which, and Fx.jsx draws them over the units.
 * What comes out of the ground is in Behind.jsx, behind the units.
 *
 * A move has one main picture on whoever it hits, and whatever else it throws flies outwards, clear
 * of the number that comes up there. Marks are drawn on a field of 180 by 180 with the hit in the
 * middle and the attacker to the left of it.
 */

import { Lightning } from './Sky.jsx';
import { CHUNK, DROPLET, FEATHER, FIRE, FLAME, FLAME_IN, INK, LEAF, PLATE, QUILL, SPARKLE, TUFT, around, hexagon, range, star } from './shapes.js';

/* ── SHARED PIECES ───────────────────────────────────────────────── */

const [WIDE_STAR, SMALL_STAR] = [star(11, 84, 50, 0.2), star(9, 56, 30, 0.5)];
/** The burst behind a comic punch. */
const Pow = ({ outer, inner }) => (
  <g className="fx-pow"><path d={WIDE_STAR} fill={outer} stroke={INK} strokeWidth="6" strokeLinejoin="round" /><path d={SMALL_STAR} fill={inner} /></g>
);
/** Pieces thrown out from the middle. */
const Scatter = ({ shape, count = 8, far = 70, size = 1, fill, stroke = INK, spin = 200 }) => (
  <g transform="translate(90 90)">{range(count).map((i) => {
    const { x, y } = around(i, count, far * (0.75 + ((i * 7) % 5) * 0.11), 0.4);
    return <path key={i} className="fx-bit" d={shape} fill={Array.isArray(fill) ? fill[i % fill.length] : fill} stroke={stroke} strokeWidth={2.8 / size} strokeLinejoin="round" style={{ '--x': `${x.toFixed(0)}px`, '--y': `${y.toFixed(0)}px`, '--spin': `${i % 2 ? spin : -spin}deg`, '--size': size }} />;
  })}</g>
);

/* A mouth. Its teeth point at each other, with room between them to see who is being bitten. */

/** Where the gum ends at this place along the jaw. */
const rootAt = (x) => 74 - 38 * Math.sqrt(Math.max(0, 1 - ((x - 90) / 84) ** 2));
/** `tips` says how far down each tooth reaches, 0 for a gap. `jagged` ones are little bolts of lightning. */
const teeth = (tips, low, jagged) => {
  const y = (n) => (low ? 180 - n : n).toFixed(1);
  const step = 142 / tips.length;
  return tips.map((tip, i) => {
    if (!tip) return '';
    const [mid, half] = [19 + (i + 0.5) * step, step * 0.4];
    const root = rootAt(mid) - 8;
    if (!jagged) return `M${mid - half} ${y(root)}L${mid} ${y(tip)}L${mid + half} ${y(root)}Z`;
    const waist = root + (tip - root) * 0.55;
    return `M${mid - half} ${y(root)}L${mid - half * 0.9} ${y(waist + 5)}L${mid - half * 0.1} ${y(waist + 2)}L${mid - half * 0.5} ${y(tip + 4)}L${mid + half} ${y(waist - 9)}L${mid + half * 0.3} ${y(waist - 6)}L${mid + half} ${y(root)}Z`;
  }).join('');
};
const [GUM, LOW_GUM] = [(n) => n, (n) => 180 - n].map((y) => `M4 ${y(86)}C0 ${y(34)} 42 ${y(8)} 90 ${y(8)}S180 ${y(34)} 176 ${y(86)}L160 ${y(76)}C156 ${y(52)} 128 ${y(39)} 90 ${y(39)}S24 ${y(52)} 20 ${y(76)}Z`);
const MOUTHS = {
  even: [80, 94, 86, 86, 94, 80],
  canine: [74, 98, 76, 76, 98, 74],
  crooked: [84, 72, 98, 0, 88, 100, 70],
};
/** `flames` lick out of it. `at` is in seconds, for a second bite after the first. */
const Jaws = ({ gum, edge = INK, tooth = '#fffdf6', mouth = 'even', jagged, flames, at = 0, turn = 0, size = 1 }) => {
  const tips = MOUTHS[mouth];
  return (
    <g transform={`translate(90 90) rotate(${turn}) scale(${size}) translate(-90 -90)`} style={{ '--wait': `${at}s` }}>
      {[false, true].map((low) => (
        <g key={low} className={`fx-jaw ${low ? 'fx-jaw--low' : ''}`} stroke={edge} strokeWidth="5" strokeLinejoin="round">
          {flames && range(5).map((i) => { const lean = (i - 2) * 32 + (low ? 180 : 0); return <g key={i} transform={`rotate(${lean} 90 90) translate(90 6) scale(${i % 2 ? 1.5 : 1.9})`} stroke={FIRE.edge} strokeWidth="2.8"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} fill={FIRE.inner} stroke="none" /></g>; })}
          <path d={teeth(low ? [...tips].reverse() : tips, low, jagged)} fill={tooth} />
          <path d={low ? LOW_GUM : GUM} fill={gum} />
        </g>
      ))}
    </g>
  );
};
/** Claw marks, side by side, each torn from the top down. */
const Rakes = ({ count, colour, edge }) => {
  const step = 112 / count;
  return <g className="fx-rakes">{range(count).map((i) => { const x = 148 - i * step; const foot = 162 - (count - i) * 3; return <path key={i} d={`M${x} ${12 + i * 5}C${x - 16} 56 ${x - 40} 108 ${x - 56} ${foot} ${x - 24} 122 ${x + 2} 70 ${x} ${12 + i * 5}Z`} fill={colour} stroke={edge} strokeWidth="9" strokeLinejoin="round" style={{ '--n': i }} />; })}</g>;
};
/** A fist, or a boxing glove, from the attacker's side. */
const Fist = ({ glove }) => (
  <g className="fx-fist" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
    {glove
      ? <><path d="M8 72h42v46H8Z" fill="#fff6e6" /><path d="M48 62c8-16 28-22 48-18 20 4 28 20 26 38-2 22-18 34-40 34-16 0-30-6-34-18Z" fill="#e5322d" /><path d="M66 60c10-8 24-6 28 4" fill="none" stroke="#ffb1a8" strokeWidth="6" /><path d="M58 98c8 6 22 6 32 0" fill="none" /></>
      : <><path d="M-6 66h52v46H-6Z" fill="#4a4753" /><rect x="34" y="48" width="58" height="80" rx="18" fill="#6b6777" />{range(4).map((i) => <rect key={i} x={76 - Math.abs(i - 1.4) * 3} y={47 + i * 20} width="46" height="21" rx="10" fill="#8d899b" />)}<path d="M44 100c10-16 30-20 46-14 8 4 6 16-2 18-12 2-18 4-24 14Z" fill="#7b7788" /></>}
  </g>
);
/** Mad Cat's paw, claws out. It reaches in from the left, and `grab` brings it down from above. */
const TOES = [[116, 58, -40], [140, 77, -10], [140, 103, 14], [116, 124, 42]];
const Paw = ({ grab }) => (
  <g transform={grab ? 'translate(90 66) rotate(90) scale(0.72) translate(-104 -90)' : undefined}>
    <g className={`fx-paw ${grab ? 'fx-paw--grab' : ''}`} stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      {TOES.map(([x, y, turn]) => <path key={y} transform={`translate(${x} ${y}) rotate(${turn})`} d="M8-10C26-12 42-4 50 12 34 7 22 9 8 10Z" fill="#fffaf0" strokeWidth="5" />)}
      <path d="M-46 74C-16 72 14 72 40 66 56 46 84 38 106 46 132 56 140 74 140 91S130 128 106 136C82 142 56 134 40 116 14 110-16 110-46 108Z" fill="#f28c28" />
      <path d="M-24 74-16 91-24 108M6 72 15 91 6 110" fill="none" stroke="#7c3a0c" strokeWidth="9" />
      {TOES.map(([x, y]) => <ellipse key={y} cx={x} cy={y} rx="19" ry="15" fill="#ffb867" />)}
      <path d="M66 74c-10 10-10 26 0 36" fill="none" stroke="#7c3a0c" strokeWidth="8" />
    </g>
  </g>
);

/* ── MARKS ───────────────────────────────────────────────────────── */

const MARKS = {
  /** Fruit Punch: one heavy fist. */
  fist: () => <><Pow outer="#f43f5e" inner="#ffd9df" /><Fist /></>,
  /** Punchadillo: a boxing glove. */
  glove: () => <><Pow outer="#ffb020" inner="#fff6b8" /><Fist glove /><Scatter shape={SPARKLE} count={5} far={82} fill="#fff27a" /></>,
  /** Cerberus: a mouth on fire. */
  hellbite: () => <Jaws gum="#c2260c" tooth="#fff0d0" mouth="canine" flames size={0.86} />,
  /** Its special: both heads, one after the other. */
  twinbite: () => <><Jaws gum="#c2260c" tooth="#fff0d0" mouth="canine" flames size={0.84} turn={-26} /><Jaws gum="#7a1a03" tooth="#ffe3ad" mouth="canine" flames size={0.98} turn={24} at={0.3} /></>,
  /** Thunder Lion: teeth of lightning. */
  zapbite: () => <Jaws gum="#1c8fdc" tooth="#fff06a" jagged />,
  /** Terror Terrier: it bites and does not let go. */
  chomp: () => <g className="fx-shake"><Jaws gum="#7c3aed" mouth="canine" size={0.84} /></g>,
  /** Gnollbacabra: crooked yellow teeth. */
  gnash: () => <Jaws gum="#4b3a45" tooth="#f6d774" mouth="crooked" turn={-16} size={0.92} />,
  /** Chupacabra: four long fangs. */
  fangs: () => <><g className="fx-fangs" fill="#fff7e8" stroke="#5b0f1e" strokeWidth="6" strokeLinejoin="round"><path d="M48 12C66 34 66 66 58 96 46 72 36 42 48 12Z" /><path d="M132 12C114 34 114 66 122 96 134 72 144 42 132 12Z" /></g><g className="fx-fangs fx-fangs--low" fill="#fff7e8" stroke="#5b0f1e" strokeWidth="6" strokeLinejoin="round"><path d="M66 168C78 146 78 124 72 98 62 118 56 146 66 168Z" /><path d="M114 168C102 146 102 124 108 98 118 118 124 146 114 168Z" /></g></>,
  /** Balto: three claws, and for its special five of them in red. */
  claws: () => <Rakes count={3} colour="#fff" edge="#a2660f" />,
  rend: () => <Rakes count={5} colour="#fff" edge="#c81e33" />,
  /** Mad Cat: a swat, and for its special a paw from above that takes hold. */
  swat: () => <Paw />,
  grab: () => <Paw grab />,
  /** Gore Boar: tusks, all the way through. */
  tusks: () => <g className="fx-tusks" fill="#fffaf0" stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M-6 66C50 78 110 70 172 42 126 88 60 104-6 88Z" /><path d="M-6 116C50 106 110 116 172 142 122 144 56 142-6 136Z" /></g>,
  /** Malady Mallard: quick stabs of a beak, and a few feathers. */
  peck: () => <>{range(3).map((i) => <path key={i} className="fx-peck" d="M-18 66 60 82 100 92 58 102-18 112Z" fill="#ffb020" stroke={INK} strokeWidth="6" strokeLinejoin="round" style={{ '--n': i }} />)}<Scatter shape={FEATHER} count={4} far={84} size={1.3} fill={['#fff', '#f1d9d9']} spin={260} /></>,
  /** Emboar: it goes straight through, and the fire comes out on the other side. */
  flare: () => <g className="fx-flare">{[[14, 1.7], [166, 1.7], [46, 2.3], [134, 2.3], [90, 3]].map(([turn, size]) => <g key={turn} transform={`rotate(${turn} 74 92) translate(74 ${66 - size * 10}) scale(${size * 0.82} ${size})`} stroke={FIRE.edge} strokeWidth={5 / size} strokeLinejoin="round"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} fill={FIRE.inner} stroke="none" /></g>)}</g>,
  /** Hunting Fox: a thrown rock breaks. */
  rock: () => <><circle className="sq-hit__ring" cx="90" cy="90" r="42" stroke="#fffaf0" /><Scatter shape={CHUNK} count={7} far={78} size={1.5} fill={['#a08d78', '#7d6b57', '#c4b29b']} /></>,
  /** Dragon Turtle: its shell, plate against bone. */
  shell: () => <><g className="fx-pow"><path d={`${hexagon(82)}${hexagon(52)}`} fill="#8b5cf6" fillRule="evenodd" stroke={INK} strokeWidth="6" strokeLinejoin="round" /><path d={range(6).map((i) => { const [a, b] = [around(i, 6, 52, 0.5236), around(i, 6, 82, 0.5236)]; return `M${90 + a.x} ${90 + a.y}L${90 + b.x} ${90 + b.y}`; }).join('')} stroke={INK} strokeWidth="5" /></g><Scatter shape={PLATE} count={6} far={92} size={1.15} fill={['#a78bfa', '#ddd6fe']} /></>,
  /** Scruffy: a headbutt, mostly fur. */
  butt: () => <><path className="fx-pow" d={`${star(15, 86, 60, 0.1)}${star(13, 50, 38, 0.4)}`} fill="#efe9df" fillRule="evenodd" stroke="#4d453c" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={TUFT} count={6} far={92} size={1.5} fill={['#cfc7ba', '#8a847b']} stroke="#4d453c" spin={90} /></>,
  /** The sand jumps under Ground Pound. */
  crater: () => <Scatter shape={CHUNK} count={9} far={92} size={1.35} fill={['#c79a5c', '#8f6a39', '#e3c08a']} />,
  /** Mosstiff: a ball of moss, that sticks in clumps. */
  moss: () => <><g className="fx-splat">{[[54, 74, 0.86, -20], [126, 62, 0.78, 30], [100, 126, 1.05, 8]].map(([x, y, size, turn]) => <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}><path d="M0-32C12-34 18-24 28-22 38-14 30-4 36 6 34 20 22 20 14 30 2 36-6 26-18 28-32 26-28 12-36 4-38-10-26-12-24-24-14-34-8-28 0-32Z" fill="#4d9b3a" stroke="#1f4a17" strokeWidth="6" strokeLinejoin="round" /><path d="M-18-6c2-10 14-12 18-4M4 12c4-8 16-6 16 2M-14 14c2-5 8-5 11-1" fill="none" stroke="#a5e07c" strokeWidth="5" strokeLinecap="round" /></g>)}</g><Scatter shape={LEAF} count={6} far={90} size={1.2} fill={['#7ed957', '#b6ef8a']} stroke="#1f4a17" /></>,
  /** Milk Truck: a splash. */
  milk: () => <><path className="fx-splat" d="M90 30C97 50 107 38 114 48 117 60 137 50 136 65 132 79 152 82 142 95 130 104 140 122 125 124 112 120 108 142 95 137 85 130 73 147 65 134 63 120 40 129 41 112 46 100 26 94 38 82 51 77 40 57 55 55 70 59 66 39 78 42 85 45 86 38 90 30ZM90 66C76 64 66 76 68 90 66 104 80 112 92 110 106 112 114 100 111 88 114 74 102 64 90 66Z" fill="#fff" fillRule="evenodd" stroke="#7f8fb8" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={DROPLET} count={7} far={94} size={1.25} fill="#fff" stroke="#7f8fb8" /></>,
  /** Weasel Wheeler: the dark curls in. */
  shadow: () => <g className="fx-swirl" fill="#4c1d95" stroke={INK} strokeWidth="5" strokeLinejoin="round">{range(5).map((i) => <path key={i} transform={`rotate(${i * 72} 90 90)`} d="M88 92C90 54 124 34 158 46 126 54 112 74 98 96Z" />)}<circle cx="90" cy="90" r="13" fill="#c4b5fd" /></g>,
  /** Quillbacabra: they stay in. */
  quilled: () => range(5).map((i) => <g key={i} transform={`translate(${66 + (i % 3) * 26} ${66 + Math.floor(i / 3) * 40}) scale(1.150)`}><path className="fx-stick" d="M0 0-58-7-70 0-58 7Z" fill={QUILL.light} stroke={QUILL.edge} strokeWidth="4" strokeLinejoin="round" style={{ '--n': i }} /></g>),
  /** Terror Terrier's special: a fight in a cloud of dust. */
  tussle: () => (
    <><g className="fx-limbs" stroke={INK} strokeLinecap="round" strokeWidth="5" strokeLinejoin="round">{[[34, 48, -52], [148, 40, 44], [154, 128, 118], [30, 134, -122]].map(([x, y, turn]) => <path key={turn} transform={`translate(${x} ${y}) rotate(${turn})`} d="M-9 24V-8C-13-20 13-20 9-8V24Z" fill="#6d5a86" />)}</g><g className="fx-cloud">{range(8).map((i) => { const { x, y } = around(i, 8, 42); return <circle key={i} cx={90 + x} cy={90 + y} r={27 + (i % 3) * 5} fill="#f3e3c3" stroke={INK} strokeWidth="6" />; })}<circle cx="90" cy="90" r="47" fill="#f3e3c3" /><path d="M66 78c10-12 26-12 34 0s-4 26-16 22-6-18 6-16" fill="none" stroke="#c9a96f" strokeWidth="7" strokeLinecap="round" /></g><Scatter shape={SPARKLE} count={5} far={96} size={1.4} fill="#ffd83d" /></>
  ),
};

/** The mark a blow leaves. `kind` is a `strike` in looks.js. */
export const Strike = ({ kind }) => MARKS[kind]();

/* ── WHAT CROSSES THE SAND ───────────────────────────────────────── */

const LOBBED = {
  rock: <path d="M6 26 2 12 14 2 30 4 38 16 34 30 20 36Z" fill="#a08d78" stroke={INK} strokeWidth="4" strokeLinejoin="round" />,
  moss: <><circle cx="20" cy="20" r="16" fill="#4d9b3a" stroke="#1f4a17" strokeWidth="4" /><path d="M8 14c6 4 10 0 12-6M22 32c0-6 6-10 12-9M10 26c4-2 8 0 10 4" fill="none" stroke="#a5e07c" strokeWidth="4" strokeLinecap="round" /></>,
  milk: <><path d="M20 2C30 14 36 20 36 26A16 14 0 0 1 4 26C4 20 10 14 20 2Z" fill="#fff" stroke="#7f8fb8" strokeWidth="4" /><path d="M12 26c0 5 4 7 8 7" fill="none" stroke="#c9d3ea" strokeWidth="4" strokeLinecap="round" /></>,
};
/** Something thrown, in a curve. */
function Lob({ from, to, kind }) {
  return <span className="fx-lob" style={{ left: from.x, top: from.y - 24, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg viewBox="0 0 40 40">{LOBBED[kind]}</svg></span>;
}
/** Five quills at once. */
function Volley({ from, to }) {
  const turn = Math.atan2(to.y - from.y, to.x - from.x);
  return range(5).map((i) => <svg key={i} className="fx-dart" viewBox="0 0 80 14" style={{ left: from.x, top: from.y - 24 + (i - 2) * 15, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${turn}rad`, '--late': `${(i % 3) * 0.03}s` }}><path d="M2 7 58 2 78 7 58 12Z" fill={QUILL.light} stroke={QUILL.edge} strokeWidth="2.500" strokeLinejoin="round" /></svg>);
}
/** A dark bolt that spins as it flies. */
function Shade({ from, to }) {
  return <span className="fx-shade" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg viewBox="0 0 80 80">{range(4).map((i) => <path key={i} transform={`rotate(${i * 90} 40 40)`} d="M38 16C48 0 68 0 80 12 64 12 56 20 54 32Z" fill="#6d28d9" stroke={INK} strokeWidth="3.500" strokeLinejoin="round" />)}<circle cx="40" cy="40" r="22" fill="#4c1d95" stroke={INK} strokeWidth="4" /><circle cx="40" cy="40" r="9" fill="#c4b5fd" /></svg></span>;
}
/** Flames left along the way of a charge. */
function Trail({ from, to }) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  return range(6).map((i) => { const t = 0.12 + i * 0.13; const off = i % 2 ? 15 : -15; return <svg key={i} className="fx-ember" viewBox="-13 -20 26 38" style={{ left: from.x + dx * t - (dy / long) * off, top: from.y + dy * t + (dx / long) * off * 0.6 + 34, '--late': `${0.1 + i * 0.03}s` }}><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>; });
}
/** The cells of a line, from the one nearest to whoever attacks it. */
const inLine = (arena, { cells, cellSide }, from) => cells.map((cell) => arena.centre(cellSide, cell)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
/** A spear of fire. It turns in front of the row, and goes down the whole of it. */
function Lance({ arena, beat, from }) {
  const line = inLine(arena, beat, from);
  const [near, far] = [line[0], line.at(-1)];
  const long = Math.hypot(far.x - near.x, far.y - near.y) || 1;
  const [ux, uy] = [(far.x - near.x) / long, (far.y - near.y) / long];
  const start = { x: near.x - ux * 150 - from.x, y: near.y - uy * 150 - from.y };
  const down = Math.atan2(uy, ux);
  const out = Math.atan2(start.y, start.x);
  /** The short way round, so it never spins. */
  const turn = down + Math.atan2(Math.sin(out - down), Math.cos(out - down));
  return (
    <span className="fx-lance" style={{ left: from.x, top: from.y - 6, '--sx': `${start.x}px`, '--sy': `${start.y}px`, '--tx': `${far.x + ux * 60 - from.x}px`, '--ty': `${far.y + uy * 60 - from.y}px`, '--out': `${turn}rad`, '--down': `${down}rad` }}>
      <svg viewBox="-6 -4 332 98" strokeLinejoin="round"><path d="M0 45C30 34 34 14 66 20 100 2 160 12 224 22L318 45 224 68C160 78 100 88 66 70 34 76 30 56 0 45Z" fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="6" /><path d="M50 45C110 24 180 28 232 33L300 45 232 57C180 62 110 66 50 45Z" fill={FIRE.inner} /><path d="M120 45 236 39 288 45 236 51Z" fill={FIRE.core} /></svg>
    </span>
  );
}
/** Dragon Turtle's shell, down the row and back again. */
function Shell({ arena, beat, from }) {
  const line = inLine(arena, beat, from);
  const [near, far] = [line[0], line.at(-1)];
  return (
    <span className="fx-roll" style={{ left: from.x, top: from.y + 6, '--nx': `${near.x - from.x}px`, '--ny': `${near.y - from.y}px`, '--tx': `${far.x - from.x}px`, '--ty': `${far.y - from.y}px` }}>
      <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#5b2ea6" stroke={INK} strokeWidth="6" /><path d="M60 22 88 40V76L60 96 32 76V40Z" fill="#8b5cf6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />{range(6).map((i) => <path key={i} transform={`rotate(${i * 60} 60 60)`} d="M60 22V4M52 8 60-6 68 8Z" fill="#fde68a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />)}</svg>
    </span>
  );
}
const LANDED = star(11, 88, 54, 0.2);
/** A boxing glove for every cell of the grid, from above. Where someone stands, it lands with a burst. */
function Gloves({ arena, beat }) {
  return beat.cells.map((cell, i) => {
    const { x, y, scale } = arena.centre(beat.cellSide, cell);
    const hits = beat.units.some((u) => u.side === beat.cellSide && u.cell === cell && beat.hits.some((h) => h.uid === u.uid));
    return (
      <span key={cell} style={{ '--late': `${((i * 5) % 9) * 0.024}s` }}>
        {hits && <svg className="fx-landed" viewBox="0 0 180 180" width={158 * scale} height={158 * scale} style={{ left: x - 79 * scale, top: y - 74 * scale }}><path d={LANDED} fill="#ffb020" stroke={INK} strokeWidth="7" strokeLinejoin="round" /></svg>}
        <svg className="fx-drop" viewBox="0 0 90 120" width={82 * scale} height={110 * scale} style={{ left: x - 41 * scale, top: y - 56 * scale }}>
          <g stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M22 4h44v30H22Z" fill="#fff6e6" /><path d="M14 34h60c10 14 12 34 6 52-8 22-30 30-48 24C14 104 8 86 8 66c0-14 2-24 6-32Z" fill="#e5322d" /><path d="M22 58c-2 12 0 22 6 30" fill="none" stroke="#ffb1a8" strokeWidth="6" strokeLinecap="round" /></g>
        </svg>
      </span>
    );
  });
}
/** Lightning on every enemy at once. */
const Bolts = ({ arena, beat }) => <Lightning arena={arena} side={beat.cellSide} cells={beat.cells.filter((cell) => beat.units.some((u) => u.side === beat.cellSide && u.cell === cell))} />;
/** Special charge, pulled out of everyone who had any. */
function Siphon({ beat, byUid, arena, from }) {
  return beat.hits.filter((h) => byUid.get(h.uid).side === beat.cellSide).flatMap((h, n) => range(4).map((i) => {
    const at = arena.unit(byUid.get(h.uid));
    return <i key={`${h.uid}${i}`} className="fx-mote" style={{ left: at.x + ((i * 37) % 60) - 30, top: at.y + 20 - ((i * 23) % 50), '--tx': `${from.x - at.x}px`, '--ty': `${from.y - at.y}px`, '--late': `${n * 0.03 + i * 0.06}s` }} />;
  }));
}

/** Every passage in looks.js: what it needs is where it starts, where it is going, and the beat. */
const PASSAGES = {
  rock: ({ from, to }) => <Lob from={from} to={to} kind="rock" />,
  moss: ({ from, to }) => <Lob from={from} to={to} kind="moss" />,
  milk: ({ from, to }) => <Lob from={from} to={to} kind="milk" />,
  volley: Volley, shade: Shade, trail: Trail, lance: Lance, shell: Shell, gloves: Gloves, bolts: Bolts, siphon: Siphon,
};
export function Passage({ kind, arena, beat, byUid }) {
  const Piece = PASSAGES[kind];
  return <Piece arena={arena} beat={beat} byUid={byUid} from={arena.unit(byUid.get(beat.actor))} to={arena.unit(byUid.get(beat.target))} />;
}
