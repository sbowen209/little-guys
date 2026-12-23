// src/components/gil/art.jsx
// The sheet's drawn parts: affinity sigils, stained-glass petals, roses, the
// health vine and the brambles. Everything is SVG coloured from gil.css, and
// the glass is live — panes light as petals are collected.
import { AFFINITY_ORDER } from '../../data/gil/schools';

const rad = (deg) => (deg * Math.PI) / 180;
const f = (n) => Math.round(n * 10) / 10;

// ─────────────────────────── sigils ───────────────────────────

const SIGIL = {
  Earth: <><path d="M12 1.5C20.5 6 21 15.5 12 22.5 3 15.5 3.500 6 12 1.500Z" /><path className="cut" d="M12 7v15M12 12l4-3M12 16l-4-3" /></>,
  Water: <><path d="M12 1.500C16.500 8 19.500 11.500 19.500 15.200a7.500 7.500 0 0 1-15 0C4.500 11.500 7.500 8 12 1.500Z" /><path className="cut" d="M8 15.500a4 4 0 0 0 4 4" /></>,
  Air: <path className="line" d="M2 9h11.500a3.500 3.500 0 1 0-3.300-4.700M2 13.500h17a3 3 0 1 1-2.800 4M2 18h8.500a2.500 2.500 0 1 1-2.300 3.400" />,
  Fire: <><path d="M12.500 1.500C13.500 7 19.500 9 19.500 15.300A7.400 7.400 0 0 1 12 22.500a7.400 7.400 0 0 1-7.500-7.200C4.500 11 8 9.500 8.200 5.500 10 6.800 10.800 8.400 11 10 12.500 8 13 5 12.500 1.500Z" /><path className="cut" d="M12 20c-2.200-1.200-2.200-3.800 0-6" /></>,
  Spirit: <path d="M12 .800 14.600 9.400 23.200 12 14.600 14.600 12 23.200 9.400 14.600.800 12 9.400 9.400Z" />,
  Shadow: <path d="M16.500 2A10.300 10.300 0 1 0 16.500 22 8.600 8.600 0 1 1 16.500 2Z" />,
};

export function Sigil({ affinity, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`g-sigil aff-${affinity} ${className}`} aria-hidden="true">{SIGIL[affinity]}</svg>
  );
}

// ─────────────────────────── stained glass ───────────────────────────

// A pointed glass petal growing from the centre: widest two thirds of the way
// up, `half` degrees either side, then drawn in to an ogee tip.
function petalPath(r, half) {
  const w = r * 0.62 * Math.tan(rad(half));
  const side = (s) => [
    [s * w * 0.55, -r * 0.22], [s * w, -r * 0.4], [s * w, -r * 0.62],
    [s * w, -r * 0.83], [s * w * 0.2, -r * 0.85], [0, -r],
  ].map(([x, y]) => `${f(x)} ${f(y)}`);
  const [r1, r2, r3, r4, r5, tip] = side(1);
  const [l1, l2, l3, l4, l5] = side(-1);
  return `M0 0C${r1} ${r2} ${r3}C${r4} ${r5} ${tip}C${l5} ${l4} ${l3}C${l2} ${l1} 0 0Z`;
}

const RINGS = [330, 262, 194, 126]; // outermost first, so inner petals sit on top
const RING_PATHS = RINGS.map((r) => petalPath(r, 31));

// The great window behind Virgil: one petal per affinity, four panes deep. A
// pane lights for each petal held, so a full petal means an Advanced is ready.
export function RoseWindow({ petals }) {
  return (
    <svg viewBox="-370 -370 740 740" className="g-window" aria-hidden="true">
      <circle r="362" className="w-rim" />
      <circle r="342" className="w-back" />
      {AFFINITY_ORDER.map((a, i) => (
        <g key={`gap-${a}`} transform={`rotate(${i * 60 + 30})`}>
          <path d="M0 -170C20 -225 74 -262 84 -320A331 331 0 0 1 -84 -320C-74 -262 -20 -225 0 -170Z" className="w-lancet" />
        </g>
      ))}
      {AFFINITY_ORDER.map((a, i) => (
        <g key={a} transform={`rotate(${i * 60})`} className={`aff-${a}`}>
          {RING_PATHS.map((d, ring) => (
            <path key={ring} d={d} className={`pane r${ring} ${petals[a] >= 4 - ring ? 'lit' : ''}`} />
          ))}
        </g>
      ))}
      <circle r="44" className="w-hub" />
    </svg>
  );
}

const DIAL_PETAL = petalPath(74, 25);

// The small window over an equipped school: eight panes and the count.
export function PetalDial({ count }) {
  return (
    <svg viewBox="-80 -80 160 160" className="g-dial" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={DIAL_PETAL} transform={`rotate(${i * 45})`} className={`pane ${i < count ? 'lit' : ''}`} />
      ))}
      <circle r="27" className="hub" />
      <text y="12" textAnchor="middle" className="num">{count}</text>
    </svg>
  );
}

// ─────────────────────────── roses ───────────────────────────

const FIVE = [0, 72, 144, 216, 288];

export function RoseShape({ bloomed = true }) {
  if (!bloomed) {
    return <g className="g-bud"><path d="M0 -11C8 -5 8 6 0 11C-8 6 -8 -5 0 -11Z" /><path className="sepal" d="M-8 9C-3 4 3 4 8 9C3 13 -3 13 -8 9Z" /></g>;
  }
  return (
    <g className="g-rose">
      {FIVE.map((d) => <ellipse key={d} cy="-9.500" rx="9.500" ry="8.500" transform={`rotate(${d})`} className="o" />)}
      {FIVE.map((d) => <ellipse key={d} cy="-5.500" rx="7" ry="6" transform={`rotate(${d + 36})`} className="m" />)}
      <circle r="5.500" className="c" />
      <path d="M-3.500 1.500A3.800 3.800 0 1 1 3 2.600M-1 .500A1.600 1.600 0 1 1 1.400 1.400" className="s" />
    </g>
  );
}

export function RoseIcon({ bloomed }) {
  return <svg viewBox="-20 -20 40 40" className="g-rose-icon" aria-hidden="true"><RoseShape bloomed={bloomed} /></svg>;
}

// Health as ten roses along a cane. Each is a tenth of the maximum, and the last
// one standing shrinks as it is worn down.
const VINE = Array.from({ length: 10 }, (_, i) => ({ x: 34 + i * 63.500, y: 30 + Math.sin(i * 1.35) * 8 }));
const CANE = `M0 34C${VINE.map((p, i) => {
  const next = VINE[i + 1] || { x: 640, y: 30 };
  return i === 0 ? `10 36 20 ${f(p.y)} ${f(p.x)} ${f(p.y)}S${f(next.x - 24)} ${f(next.y)} ${f(next.x)} ${f(next.y)}`
    : i < 9 ? `S${f(next.x - 24)} ${f(next.y)} ${f(next.x)} ${f(next.y)}` : '';
}).join('')}L640 32`;

export function HealthVine({ hp, max }) {
  const roses = max ? (Math.max(0, Math.min(hp, max)) / max) * 10 : 0;
  return (
    <svg viewBox="0 0 640 60" className="g-vine" aria-hidden="true">
      <path d={CANE} className="cane" />
      {VINE.slice(0, 9).map((p, i) => (
        <path key={i} className="thorn" d={i % 2 ? 'M-5 0L2 -12L5 0Z' : 'M-5 0L2 12L5 0Z'} transform={`translate(${f(p.x + 31)} ${f((p.y + VINE[i + 1].y) / 2)})`} />
      ))}
      {VINE.slice(0, 9).map((p, i) => (
        <path key={`leaf${i}`} className="leaf" d="M0 0Q9 -11 21 -7Q14 5 0 0Z" transform={`translate(${f(p.x + 20)} ${f(p.y * 0.7 + VINE[i + 1].y * 0.3)}) scale(1 ${i % 2 ? -1 : 1})`} />
      ))}
      {VINE.map((p, i) => {
        const share = Math.max(0, Math.min(1, roses - i));
        return (
          <g key={i} transform={`translate(${f(p.x)} ${f(p.y)})`}>
            <g className="grow" style={{ transform: `scale(${share > 0 ? 0.75 + share * 0.65 : 1})` }}>
              <RoseShape bloomed={share > 0} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// ─────────────────────────── brambles ───────────────────────────

// Bramble hoops along the foot of the hero, drawn once from a fixed seed.
const BRAMBLES = (() => {
  let seed = 90211;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const canes = [];
  const blooms = [];
  for (let i = 0; i < 17; i += 1) {
    const w = 170 + r() * 230;
    const x0 = -120 + i * 104 + r() * 40;
    const h = 60 + r() * 135;
    const lean = (r() - 0.5) * 90;
    const at = (t) => {
      const u = 1 - t;
      return [
        u ** 3 * x0 + 3 * u * u * t * (x0 + w * 0.12 + lean) + 3 * u * t * t * (x0 + w * 0.88 + lean) + t ** 3 * (x0 + w),
        240 - 3 * u * t * h * 1.33,
      ];
    };
    let thorns = '';
    for (let t = 0.06; t < 0.95; t += 0.07 + r() * 0.05) {
      const [x, y] = at(t); const [nx, ny] = at(t + 0.01);
      const L = Math.hypot(nx - x, ny - y); const tx = (nx - x) / L; const ty = (ny - y) / L;
      const side = r() > 0.42 ? 1 : -1; const s = 9 + r() * 7;
      thorns += `M${f(x - tx * 5)} ${f(y - ty * 5)}L${f(x + ty * s * side + tx * 5)} ${f(y - tx * s * side + ty * 5)}L${f(x + tx * 5)} ${f(y + ty * 5)}Z`;
      if (r() > 0.7) {
        const lx = x - ty * 4 * side; const ly = y + tx * 4 * side; const ang = f(r() * 360);
        thorns += leaf(lx, ly, Number(ang), 15 + r() * 9);
      }
    }
    canes.push({
      d: `M${f(x0)} 240C${f(x0 + w * 0.12 + lean)} ${f(240 - h * 1.33)} ${f(x0 + w * 0.88 + lean)} ${f(240 - h * 1.33)} ${f(x0 + w)} 240`,
      thorns, width: f(4.500 + r() * 4),
    });
    if (h > 105) {
      const [x, y] = at(0.38 + r() * 0.24);
      const s = f(1 + r() * 0.7);
      // Virgil's stats sit over this stretch, so no rose opens behind them.
      if (x < 740 || x > 1300) blooms.push({ x: f(x), y: f(y), s });
    }
  }
  return { canes, blooms };
})();

function leaf(x, y, deg, s) {
  const a = rad(deg); const c = Math.cos(a); const n = Math.sin(a);
  const p = (u, v) => `${f(x + u * c - v * n)} ${f(y + u * n + v * c)}`;
  return `M${p(0, 0)}Q${p(s * 0.5, -s * 0.42)} ${p(s, 0)}Q${p(s * 0.5, s * 0.42)} ${p(0, 0)}Z`;
}

export function Brambles() {
  return (
    <svg viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" className="g-brambles" aria-hidden="true">
      {BRAMBLES.canes.map((c, i) => (
        <g key={i}><path d={c.d} fill="none" stroke="currentColor" strokeWidth={c.width} /><path d={c.thorns} fill="currentColor" /></g>
      ))}
      {BRAMBLES.blooms.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          <g className="veil-bud"><RoseShape bloomed={false} /></g>
          <g className="veil-bloom" style={{ transitionDelay: `${i * 60}ms` }}><RoseShape /></g>
        </g>
      ))}
    </svg>
  );
}

// ─────────────────────────── ally backdrops ───────────────────────────

const TEETH = Array.from({ length: 16 }, (_, i) => i * 22.500);

export function Motif({ kind }) {
  if (kind === 'none') return null;
  return (
    <svg viewBox="-200 -200 400 400" className="g-motif" aria-hidden="true">
      {kind === 'gear' && (
        <>
          {TEETH.map((d) => <path key={d} d="M-15 -160L-10 -194H10L15 -160Z" transform={`rotate(${d})`} />)}
          <path fillRule="evenodd" d="M0 -168A168 168 0 1 0 0 168 168 168 0 1 0 0 -168ZM0 -122A122 122 0 1 1 0 122 122 122 0 1 1 0 -122Z" />
          <circle r="104" />
        </>
      )}
      {kind === 'moon' && <><circle r="180" /><path className="shade" d="M60 -170A180 180 0 1 1 60 170 150 150 0 1 0 60 -170Z" /></>}
      {kind === 'gale' && (
        <g className="lines">
          <path d="M-196 -92H60a52 52 0 1 0-50-66" /><path d="M-196 -40H128a46 46 0 1 0-44-58" />
          <path d="M-196 14H150" /><path d="M-196 66H112a50 50 0 1 1-48 64" /><path d="M-196 118H0a34 34 0 1 1-32 44" />
        </g>
      )}
    </svg>
  );
}
