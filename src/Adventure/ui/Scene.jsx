/**
 * The land behind everything, seen from the side: sky, a line of trees, water, and the ground you stand on. Drawn flat
 * with dark outlines, and dressed with the plants of the table it is made after. It fits any screen: every layer hangs
 * on the horizon and is as wide as it needs to be.
 */

import { memo } from 'react';
import { HEROES } from '../data/heroes.js';
import { TURNED, heroArt, propArt } from './art.js';
import { landOf } from './scenery.js';

const INK = '#24331f';

/** A tree whose crown is one shape with one outline: the same circles, first with a thick line and then without. */
const CROWNS = [
  [[150, 92, 66], [84, 122, 56], [216, 120, 58], [118, 160, 52], [184, 160, 54], [46, 162, 38], [256, 160, 38]],
  [[140, 80, 58], [200, 104, 60], [92, 118, 58], [150, 142, 58], [232, 150, 44], [56, 156, 42]],
];
function Tree({ leaf, trunk, kind = 0, className, style }) {
  const crown = CROWNS[kind];
  return (
    <svg className={className} style={style} viewBox="0 0 300 430" aria-hidden="true">
      <path d="M126 170c4 90-2 150-52 226 26-10 38-22 48-34-2 26-8 42-18 60 28-12 42-34 48-58 8 24 20 44 48 56-10-18-14-34-16-58 12 14 24 24 46 30-46-70-50-140-44-222z" fill={trunk[0]} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M160 190c4 80 6 130 26 190-22-24-32-60-34-96-2 40-6 70-16 96 4-60 6-110 4-190z" fill={trunk[1]} />
      <g stroke={INK} strokeWidth="15" fill={leaf[2]}>{crown.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
      <g fill={leaf[1]}>{crown.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
      <g fill={leaf[2]} opacity="0.55">{crown.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x + r * 0.1} cy={y + r * 0.52} r={r * 0.46} />)}</g>
      <g fill={leaf[0]}>{crown.slice(0, 5).map(([x, y, r]) => <circle key={`${x}${y}`} cx={x - r * 0.2} cy={y - r * 0.3} r={r * 0.5} />)}</g>
      <g fill="none" stroke={leaf[2]} strokeWidth="7" strokeLinecap="round"><path d="M62 196v44M88 206v66M108 204v34M206 206v58M232 200v78M254 192v36" /></g>
    </svg>
  );
}

/** A row of round trees that repeats. */
function Treeline({ colours }) {
  const hill = (list, fill) => <g fill={fill}>{list.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>;
  return (
    <svg className="sc-far" aria-hidden="true">
      <defs>
        <pattern id="sc-far" width="620" height="174" patternUnits="userSpaceOnUse">
          {hill([[0, 92, 58], [110, 70, 64], [230, 86, 60], [340, 66, 66], [460, 82, 62], [560, 74, 58], [620, 92, 58]], colours[0])}
          {hill([[50, 118, 56], [170, 106, 58], [290, 116, 54], [400, 106, 58], [515, 118, 54], [600, 120, 48], [-20, 120, 48]], colours[1])}
          {hill([[0, 156, 46], [90, 150, 44], [210, 152, 46], [330, 150, 46], [450, 154, 44], [560, 150, 44], [620, 156, 46]], colours[2])}
          <rect y="150" width="620" height="20" fill={colours[2]} />
        </pattern>
      </defs>
      <rect width="100%" height="170" fill="url(#sc-far)" />
    </svg>
  );
}

function Water({ colours }) {
  return (
    <div className="sc-water" style={{ background: `linear-gradient(${colours[0]}, ${colours[1]} 45%, ${colours[2]})` }}>
      <svg aria-hidden="true">
        <defs>
          <pattern id="sc-water" width="420" height="96" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#fff" strokeLinecap="round"><path d="M20 16h70M150 30h110M320 12h60M60 52h120M260 62h90M12 82h70M190 86h120" strokeWidth="4" strokeOpacity="0.55" /><path d="M110 18h26M380 44h30M210 50h20M110 84h40" strokeWidth="3" strokeOpacity="0.4" /></g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sc-water)" />
      </svg>
    </div>
  );
}

function Ground({ colours, paved }) {
  return (
    <div className="sc-ground">
      <svg className="sc-ground__edge" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 58C150 22 330 44 520 30S900 8 1080 26s350 34 520 8v56H0z" fill={colours[1]} />
        <path d="M0 58C150 22 330 44 520 30S900 8 1080 26s350 34 520 8" fill="none" stroke={INK} strokeWidth="6" vectorEffect="non-scaling-stroke" />
        <path d="M0 70C150 34 330 56 520 42S900 20 1080 38s350 34 520 8" fill="none" stroke={colours[0]} strokeWidth="9" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="sc-ground__body" style={{ background: `linear-gradient(${colours[1]}, ${colours[1]} 30%, ${colours[2]})` }}>
        <svg aria-hidden="true">
          <defs>
            <pattern id="sc-ground" width="460" height="230" patternUnits="userSpaceOnUse">
              {paved
                ? <g fill="none" stroke={colours[2]} strokeWidth="4" strokeOpacity="0.55"><path d="M0 40h460M0 118h460M0 200h460M90 40v78M260 40v78M400 40v78M30 118v82M190 118v82M340 118v82M130 0v40M320 0v40M110 200v30M280 200v30" /></g>
                : <g fill="none" strokeLinecap="round"><path d="M40 60l-9-19M46 60l1-24M53 60l9-17M250 40l-9-18M256 40l1-22M263 40l9-16M150 160l-9-19M156 160l1-24M163 160l9-17M370 190l-9-18M376 190l1-22M383 190l9-16M320 110l-7-14M325 110l1-17M331 110l7-13" stroke={colours[2]} strokeWidth="5" /><path d="M95 110h64M210 206h50M400 90h40M10 150h34" stroke={colours[0]} strokeWidth="7" strokeOpacity="0.6" /></g>}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sc-ground)" />
        </svg>
      </div>
    </div>
  );
}

/** The temple at the top of the Swamp. */
const Temple = () => (
  <svg className="sc-temple" viewBox="0 0 900 420" aria-hidden="true">
    <g stroke={INK} strokeWidth="8" strokeLinejoin="round">
      <path d="M150 150L450 30l300 120z" fill="#cfc39a" /><path d="M190 150h520v34H190z" fill="#e6dbb4" />
      {[214, 318, 536, 640].map((x) => <path key={x} d={`M${x} 184h46v170h-46z`} fill="#dccf9f" />)}
      <path d="M382 184h136v170H382z" fill="#3a3324" />
      <path d="M150 354h600v24H150zM110 378h680v24H110zM66 402h768v24H66z" fill="#d3c694" />
    </g>
    <circle cx="450" cy="104" r="22" fill="#e5502e" stroke={INK} strokeWidth="7" /><circle cx="444" cy="98" r="7" fill="#ffc27a" />
    <g stroke="#7fa24d" strokeWidth="9" strokeLinecap="round" fill="none"><path d="M206 184c4 30-10 44 2 70M700 184c-6 40 8 50-4 84M352 150c0 20-8 26 0 44" /></g>
  </svg>
);

/** The cliff behind the lake, and the water that falls from it. */
const Cliff = () => (
  <svg className="sc-cliff" viewBox="0 0 700 330" aria-hidden="true">
    <g stroke={INK} strokeWidth="8" strokeLinejoin="round">
      <path d="M20 330C10 250 50 214 96 206c4-58 58-92 104-84 14-62 74-96 132-84 40-34 116-26 142 22 62-6 104 38 104 88 54 6 96 56 92 182z" fill="#a09a86" />
      <path d="M292 330V72c18-14 104-14 122 0v258z" fill="#6fd3e8" />
    </g>
    <path d="M60 330c0-50 30-84 72-88M150 200c20-38 50-50 82-46M470 330c-4-60 10-110 44-140M560 200c36 10 60 40 66 84M210 330c-4-40 10-70 40-84" fill="none" stroke="#7b7563" strokeWidth="9" strokeLinecap="round" />
    <path d="M118 208c18-8 44-6 58 4M210 124c26-10 60-8 74 2M430 62c20-6 38 0 46 8M540 152c14-2 30 4 36 12" fill="none" stroke="#7fb556" strokeWidth="17" strokeLinecap="round" />
    <path d="M314 84v240M340 78v250M368 82v246M394 90v236" stroke="#fff" strokeWidth="7" strokeOpacity="0.62" strokeLinecap="round" strokeDasharray="60 26" className="sc-falling" />
    <g fill="#fff" stroke={INK} strokeWidth="6">{[[282, 324, 24], [322, 330, 28], [364, 326, 30], [404, 330, 27], [434, 326, 20]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
  </svg>
);

const Cloud = ({ className }) => (
  <svg className={`sc-cloud ${className}`} viewBox="0 0 260 90" aria-hidden="true"><path d="M30 78a26 26 0 0 1 4-51 44 44 0 0 1 82-9 34 34 0 0 1 58 14 24 24 0 0 1 44 8 20 20 0 0 1 6 38z" fill="#fff" /></svg>
);

/** Left, height, how far down, and which crown. On a narrow screen the outer ones are cut off, which is fine. */
const TREES = [[-3, 60, 16, 0], [13, 42, 2, 1], [89, 46, 3, 0], [103, 64, 18, 1]];

function Scene({ place, bench = [], faded = false }) {
  const land = landOf(place);
  return (
    <div className={`sc-scene${faded ? ' is-faded' : ''}${land.lake ? ' has-lake' : ''}`} style={{ background: `linear-gradient(${land.sky[0]}, ${land.sky[1]} 46%)` }} aria-hidden="true">
      <div className="sc-sun" style={{ background: `radial-gradient(circle, #fff 0 22%, ${land.sky[2]} 30%, transparent 70%)` }} />
      <Cloud className="is-one" /><Cloud className="is-two" /><Cloud className="is-three" />
      <Treeline colours={land.far} />
      {place === 'goal' && <Temple />}
      {land.lake && <Cliff />}
      {land.water && <Water colours={land.water} />}
      <Ground colours={land.ground} paved={place === 'goal'} />
      {(land.trees ?? TREES).map(([x, tall, down, kind]) => <Tree key={x} kind={kind} leaf={land.leaf} trunk={land.trunk} className="sc-tree" style={{ '--x': x, '--tall': tall, '--down': down }} />)}
      <div className="sc-mist" style={{ '--mist': land.mist }} /><div className="sc-mist is-late" style={{ '--mist': land.mist }} />
      {land.props.map(([name, x, tall, down, turned]) => <img key={`${name}${x}`} className={`sc-prop${turned ? ' is-turned' : ''}`} src={propArt(name)} style={{ '--x': x, '--tall': tall, '--down': down }} alt="" />)}
      <div className="sc-bench">{bench.map((id) => <img key={id} className={TURNED.includes(id) ? 'is-turned' : ''} src={heroArt(id)} title={HEROES[id].name} alt="" />)}</div>
    </div>
  );
}

export default memo(Scene, (a, b) => a.place === b.place && a.faded === b.faded && String(a.bench) === String(b.bench));
