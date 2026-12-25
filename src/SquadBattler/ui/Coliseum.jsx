/**
 * The coliseum at midday: the Pet Battler's arena (src/Pets/ui/ArenaBackdrop.jsx), bent
 * round into a bowl. The same sky, trees, crowd, sandstone, teal band and sand, with
 * arches above the stands, awnings, gates in the wall and a banner for each side.
 *
 * It is drawn for any width and height, and only again when those change. With `cover` it fills
 * whatever it is in, as on the home page. In a fight each row of the crowd is a layer of its
 * own, so it can jump (the class is-roar, in fight.css) without the rest being drawn again.
 *
 * Bands, measured in the middle and from the top of the wall's foot at 240. Everything curves
 * down towards the sides, because the wall there is closer to you:
 *    0-84   sky, trees and the upper arches     84-158  stands
 *  158-168  parapet                            168-240  wall             240-    sand
 */

import { memo } from 'react';
import { assetUrl } from '../../utils/assets.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const arch = (x, half, top, low) => `M${x - half} ${low}V${top + half}A${half} ${half} 0 0 1 ${x + half} ${top + half}V${low}Z`;

const ARCADE = [30, 12];
const STANDS = [84, 18];
const PARAPET = [158, 34];
const WALL = [168, 37];
const SAND = [240, 62];
/** A line part of the way down the wall: 0 is its top, 1 the sand. */
const onWall = (t) => [WALL[0] + (SAND[0] - WALL[0]) * t, WALL[1] + (SAND[1] - WALL[1]) * t];

/** Curved lines for an arena this wide. A narrow one bends less, or its wall would dive. */
const curves = (width) => {
  const middle = width / 2;
  const bend = Math.min(1, middle / 800);
  /** The height of a curved line at x. `sag` is how much lower it is at the sides. */
  const bow = (x, y, sag) => y + sag * bend * ((x - middle) / middle) ** 2;
  const line = (y, sag) => `M0 ${y + sag * bend}Q${middle} ${y - sag * bend} ${width} ${y + sag * bend}`;
  /** The area between two curved lines, each as [y, sag]. */
  const band = ([top, topSag], [low, lowSag]) => `${line(top, topSag)}V${low + lowSag * bend}Q${middle} ${low - lowSag * bend} 0 ${low + lowSag * bend}Z`;
  return { middle, bow, line, band };
};

/** The cast of the original arena, in the good seats. The parapet crops them. x is from the middle. */
const CAST = [
  { src: '/images/characters/Gil.webp', x: -252, y: 76, w: 96, h: 104 },
  { src: '/images/characters/Castellan.webp', x: -188, y: 74, w: 84, h: 110 },
  { src: '/images/characters/shiva.webp', x: 116, y: 76, w: 94, h: 108, flip: true },
];
const SHIRTS = ['#8f8877', '#7c7565', '#a08d6d', '#9c9583', '#6a6354', '#b09a78'];
const ROWS = [{ y: 103, sag: 20, scale: 0.42 }, { y: 124, sag: 25, scale: 0.47 }, { y: 146, sag: 30, scale: 0.52 }];

function CrowdRow({ row, width, bow }) {
  const { y, sag, scale } = ROWS[row];
  return range(Math.ceil(width / 37) + 1).map((i) => {
    const x = 8 + i * 37 + (row % 2) * 18;
    const shirt = SHIRTS[(i * 5 + row * 2) % SHIRTS.length];
    return (
      <g key={i} transform={`translate(${x} ${bow(x, y, sag).toFixed(1)}) scale(${scale})`}>
        {(i * 7 + row) % 6 === 0 && <path d="M-19 34l-11-30M19 34l11-30" stroke="#b9ad95" strokeWidth="8" strokeLinecap="round" />}
        <path d="M-25 64c0-30 10-43 25-43s25 13 25 43z" fill={shirt} />
        <circle r="16" fill="#b9ad95" />
        <path d="M-16-3a16 16 0 0 1 32 0z" fill={(i + row) % 3 ? '#4c463b' : '#6e5a3c'} />
      </g>
    );
  });
}

function Gate({ x, half, bow }) {
  const low = bow(x, ...SAND) + 1;
  const top = bow(x, ...onWall(0.14));
  const bars = range(5).map((i) => x - half + (half * 2 * (i + 0.5)) / 5);
  return (
    <g>
      <path d={arch(x, half + 9, top - 9, low)} fill="#c9b589" stroke="#96855f" strokeWidth="2" />
      <path d={arch(x, half, top, low)} fill="#2a1f13" />
      <g stroke="#6b5a42" strokeWidth="4">
        {bars.map((bar) => <path key={bar} d={`M${bar} ${top + half * 0.35}V${low - 6}`} />)}
        <path d={`M${x - half} ${top + half + 6}H${x + half}M${x - half} ${low - 16}H${x + half}`} />
      </g>
    </g>
  );
}

function Banner({ x, colour, dark, bow }) {
  const top = bow(x, ...onWall(0.04));
  const long = 50 + bow(x, 0, 14);
  return (
    <g>
      <path d={`M${x - 24} ${top}h48`} stroke="#6b5434" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 19} ${top + 2}h38v${long}l-19-13-19 13z`} fill={colour} />
      <path d={`M${x - 19} ${top + 2}h38v7h-38z`} fill={dark} />
      <path d={`M${x} ${top + 17}l9 10-9 10-9-10z`} fill="#fbe7b0" />
    </g>
  );
}

const Defs = () => (
  <defs>
    <linearGradient id="sqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fc4ee" /><stop offset="1" stopColor="#cfeaf5" /></linearGradient>
    <linearGradient id="sqArcade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe4c6" /><stop offset="1" stopColor="#cbb98f" /></linearGradient>
    <linearGradient id="sqStands" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b8069" /><stop offset="1" stopColor="#b3a788" /></linearGradient>
    <linearGradient id="sqWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecdfbf" /><stop offset="0.7" stopColor="#d8c8a2" /><stop offset="1" stopColor="#bba67c" /></linearGradient>
    <linearGradient id="sqColumn"><stop offset="0" stopColor="#cdbb92" /><stop offset="0.35" stopColor="#f6ecd2" /><stop offset="1" stopColor="#b5a077" /></linearGradient>
    <linearGradient id="sqSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6b888" /><stop offset="0.4" stopColor="#ead0a4" /><stop offset="1" stopColor="#f3dfbb" /></linearGradient>
    <radialGradient id="sqEdge" cx="50%" cy="56%" r="66%"><stop offset="0.62" stopColor="#5a3d18" stopOpacity="0" /><stop offset="1" stopColor="#5a3d18" stopOpacity="0.4" /></radialGradient>
  </defs>
);

/** Behind the crowd: sky, trees, the upper arches and the stands. `roof` is how far the sky goes up. */
function Behind({ width, roof, curve: { middle, bow, line, band } }) {
  const arches = Math.ceil(middle / 80);
  return (
    <>
      <rect y={-roof} width={width} height={130 + roof} fill="url(#sqSky)" />
      {range(Math.ceil(width / 41) + 1).map((i) => <circle key={i} cx={i * 41 + (i % 3) * 13} cy={74 + (i % 4) * 5} r={20 + (i % 5) * 5} fill={['#4a8f38', '#5aa544', '#3f7a2e', '#68b84e'][i % 4]} />)}
      {/* The openings of the arches are cut out, so the trees and sky show through. */}
      <path
        fill="url(#sqArcade)" fillRule="evenodd"
        d={band(ARCADE, STANDS) + range(arches * 2 + 1).map((i) => { const x = middle + (i - arches) * 80; return arch(x, 24, bow(x, ARCADE[0] + 9, ARCADE[1]), bow(x, STANDS[0] - 4, STANDS[1])); }).join('')}
      />
      <path d={line(...ARCADE)} fill="none" stroke="#fbf3dc" strokeWidth="7" />
      <path d={line(ARCADE[0] + 5, ARCADE[1])} fill="none" stroke="#a8956a" strokeWidth="2" />
      <path d={band(STANDS, PARAPET)} fill="url(#sqStands)" />
      {[[109, 23], [131, 28]].map(([y, sag]) => <path key={y} d={line(y, sag)} fill="none" stroke="#756b55" strokeWidth="3" opacity="0.6" />)}
    </>
  );
}

/** In front of the crowd: awnings, the cast, the wall and the sand. `ring` is the chalk round the fight. */
function InFront({ width, low, ring, tall, curve: { middle, bow, line, band } }) {
  const inside = (dx) => Math.abs(dx) < middle;
  const [half, top, foot] = [ring.height, ring.y - ring.height, ring.y + ring.height];
  return (
    <>
      {range(Math.ceil(width / 60)).map((i) => {
        const [from, to] = [i * 60, i * 60 + 60];
        const [a, b] = [bow(from, 82, 18), bow(to, 82, 18)];
        return <path key={i} d={`M${from} ${a}L${to} ${b}v11q-30 17-60 ${a - b}z`} fill={i % 2 ? '#f4ead0' : '#2f9c8f'} stroke="#1f5f58" strokeOpacity="0.25" />;
      })}
      {CAST.map(({ src, x, y, w, h, flip }) => (
        <image key={src} href={assetUrl(src)} x={middle + x} y={y} width={w} height={h} preserveAspectRatio="xMidYMax meet" style={flip ? { transformBox: 'fill-box', transformOrigin: 'center', transform: 'scaleX(-1)' } : undefined} />
      ))}

      <path d={band(PARAPET, WALL)} fill="#dccfab" />
      <path d={line(PARAPET[0] + 1, PARAPET[1])} fill="none" stroke="#fbf3dc" strokeWidth="4" />
      <path d={band(WALL, SAND)} fill="url(#sqWall)" />
      <path d={line(...WALL)} fill="none" stroke="#8f7e58" strokeWidth="4" opacity="0.7" />
      {[0.25, 0.62, 0.81].map((t) => <path key={t} d={line(...onWall(t))} fill="none" stroke="#b0a07b" strokeWidth="2" />)}
      <path d={band(onWall(0.4), onWall(0.52))} fill="#2f9c8f" opacity="0.75" />
      {range(12).flatMap((i) => [-1, 1].map((way) => way * (100 + i * 200))).filter(inside).map((dx) => {
        const x = middle + dx;
        const [high, foothold] = [bow(x, ...WALL), bow(x, ...SAND)];
        return (
          <g key={dx}>
            <rect x={x - 10} y={high} width="20" height={foothold - high + 2} fill="url(#sqColumn)" />
            <path d={`M${x - 15} ${high + 3}h30v7h-30zM${x - 15} ${foothold - 7}h30v9h-30z`} fill="#e9dcb9" stroke="#a8956a" />
          </g>
        );
      })}
      <Gate x={middle} half={44} bow={bow} />
      {[-600, 600].filter(inside).map((dx) => <Gate key={dx} x={middle + dx} half={34} bow={bow} />)}
      {[-400, -200].filter(inside).map((dx) => <Banner key={dx} x={middle + dx} colour="#2f8fe0" dark="#1b5f9c" bow={bow} />)}
      {[200, 400].filter(inside).map((dx) => <Banner key={dx} x={middle + dx} colour="#d8432e" dark="#8f2413" bow={bow} />)}

      {/* Sand: a chalk ring round the fight, and a mark in the middle of the line between the squads. */}
      <path d={`${line(...SAND)}V${low}H0Z`} fill="url(#sqSand)" />
      <path d={line(SAND[0] + 9, SAND[1])} fill="none" stroke="#7d5f36" strokeWidth="20" opacity="0.26" />
      <g fill="none" stroke="#cfae7c" opacity="0.6">
        {range(12).map((i) => { const t = i / 11; return <path key={i} d={line(276 + t * t * (low - 310), 56 * (1 - t))} strokeWidth={1.5 + t * 2.5} strokeDasharray={`${220 + i * 37} ${60 + i * 11}`} strokeDashoffset={i * 83} />; })}
      </g>
      <g fill="none" stroke="#fff8e6">
        <ellipse cx={middle} cy={ring.y} rx={middle - 14} ry={half} strokeWidth="6" opacity="0.55" />
        <path d={tall ? `M34 ${ring.y}H${middle - 84}M${middle + 84} ${ring.y}H${width - 34}` : `M${middle} ${top + 37}V${ring.y - 65}M${middle} ${ring.y + 59}V${foot - 43}`} strokeWidth="5" strokeDasharray="22 16" opacity="0.6" />
        <ellipse cx={middle} cy={ring.y - 3} rx="66" ry="42" strokeWidth="5" opacity="0.75" />
      </g>
      <g stroke="#fff8e6" strokeWidth="7" strokeLinecap="round" opacity="0.75" transform={`translate(${middle - 800} ${ring.y - 545})`}><path d="M776 522L826 564M824 522L774 564M779 553l10 10M821 553l-10 10" /></g>
    </>
  );
}

const BAND = { top: 70, height: 130 };

/**
 *   width, height   of the whole picture, in the arena's units (layout.js)
 *   sand            where the sand begins, in the middle
 *   ringY, ringHeight   the middle of the fight, and half its height
 */
function Coliseum({ cover = false, width = 1600, height = 900, sand = SAND[0], ringY = 545, ringHeight = 282, tall = false }) {
  const curve = curves(width);
  const lift = sand - SAND[0];
  const viewBox = `0 ${-lift} ${width} ${height}`;
  const behind = <Behind width={width} roof={Math.max(0, lift)} curve={curve} />;
  const front = <InFront width={width} low={height - lift} ring={{ y: ringY - lift, height: ringHeight }} tall={tall} curve={curve} />;
  const edge = <rect y={-lift} width={width} height={height} fill="url(#sqEdge)" />;
  if (cover) {
    return (
      <svg className="sq-backdrop" viewBox={viewBox} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <Defs />{behind}{ROWS.map((_, row) => <CrowdRow key={row} row={row} width={width} bow={curve.bow} />)}{front}{edge}
      </svg>
    );
  }
  return (
    <div className="sq-backdrop" aria-hidden="true">
      <svg viewBox={viewBox}><Defs />{behind}</svg>
      {ROWS.map((_, row) => (
        <svg key={row} className={`sq-crowd sq-crowd--${row}`} viewBox={`0 ${BAND.top} ${width} ${BAND.height}`} style={{ top: BAND.top + lift, height: BAND.height }}><CrowdRow row={row} width={width} bow={curve.bow} /></svg>
      ))}
      <svg viewBox={viewBox}>{front}{edge}</svg>
    </div>
  );
}

export default memo(Coliseum);
