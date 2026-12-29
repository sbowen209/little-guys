/**
 * Both rolls, as two war medallions. The ring is the measure: a full circle of light is all the Power of that side. The number
 * turns in the field like wheels, and stops one by one. Then the two ram each other, and the lower one cracks and drops away.
 */

import { useEffect, useRef, useState } from 'react';
import { kitArt } from './art.js';
import { carve, lettersReady } from './kit/carve.js';

/** 0 to 9 below each other, as a picture. One for each size and tone, and kept. */
const strips = new Map();
function stripOf(size, tone) {
  const key = `${size}|${tone}|${lettersReady() ? 0 : 1}`;
  if (strips.has(key)) return strips.get(key);
  const sharp = Math.min(window.devicePixelRatio || 1, 2);
  const [wide, high] = [Math.round(size * 0.56 * sharp), Math.round(size * sharp)];
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = high * 10;
  const c = canvas.getContext('2d');
  for (let i = 0; i < 10; i += 1) {
    const made = carve(String(i), size * 0.92 * sharp, tone, { tight: true });
    c.drawImage(made.canvas, (wide - made.width) / 2, high * (i + 0.86) - made.base);
  }
  const url = canvas.toDataURL();
  strips.set(key, url);
  return url;
}

function Wheels({ value, isLoose, size, tone }) {
  const digits = String(value || 0).padStart(3, '0').split('').map(Number);
  const lead = String(value || 0).length;
  const url = stripOf(size, tone);
  return (
    <span className={`wm-wheels${isLoose ? ' is-loose' : ''}`} style={{ '--h': `${size}px`, '--w': `${size * 0.56}px` }}>
      {digits.map((digit, i) => (!isLoose && i < 3 - lead ? null : <i key={i} style={{ backgroundImage: `url(${url})`, '--at': `${-digit * size}px`, '--wait': `${i * 60}ms`, '--spin': `${0.24 + i * 0.05}s`, animationDelay: isLoose ? `${-0.07 - i * 0.09}s` : undefined }} />))}
    </span>
  );
}

const Arc = ({ from = 0, much, className }) => <circle className={className} cx="50" cy="50" r="46.2" pathLength="100" style={{ strokeDasharray: `${Math.max(0, much * 100 - 0.01)} 100`, strokeDashoffset: -from * 100 }} />;

/** One side. `mark` is the part of the ring where a roll does something more. */
export function Medallion({ who, power, value, isLoose, state, mark, size, isSmall }) {
  const share = value ? value / power : 0;
  const burns = !isLoose && value > 0 && share > 0.9;
  const dull = !isLoose && value > 0 && share < 0.06;
  const isIn = mark && !isLoose && value > 0 && share > mark[0] && share <= mark[1];
  return (
    <div className={`wm is-${who}${isLoose ? ' is-loose' : value ? ' is-still' : ''}${state ? ` has-${state}` : ''}${burns ? ' is-burning' : ''}${dull ? ' is-dull' : ''}${isSmall ? ' is-small' : ''}`} style={{ width: size, height: size }}>
      <div style={{ backgroundImage: `url(${kitArt(who === 'mine' ? 'medal-blue' : 'medal-red')})` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="wm-groove" cx="50" cy="50" r="46.2" />
          {mark && <Arc className={`wm-mark${isIn ? ' is-in' : ''}`} from={mark[0]} much={mark[1] - mark[0]} />}
          {isLoose ? <Arc className="wm-comet" much={0.3} /> : <Arc className="wm-light" much={share} />}
        </svg>
        {(isLoose || value > 0) && <Wheels value={value} isLoose={isLoose} size={Math.round(size * (isSmall ? 0.42 : 0.36))} tone={state === 'lost' ? 'grey' : 'gold'} />}
        <b className="wm-crack" style={{ backgroundImage: `url(${kitArt('crack')})` }} />
      </div>
    </div>
  );
}

/** Metal on metal. */
function Sparks({ delay, size }) {
  const canvas = useRef(null);
  useEffect(() => {
    const it = canvas.current;
    const c = it.getContext('2d');
    const sharp = Math.min(window.devicePixelRatio || 1, 2);
    it.width = size * 4 * sharp;
    it.height = size * 3 * sharp;
    c.scale(sharp, sharp);
    const start = performance.now() + delay;
    const all = Array.from({ length: 46 }, () => { const a = (Math.random() - 0.5) * 5.4 - Math.PI / 2; const s = size * (1.2 + Math.random() * 4.6); return { x: Math.cos(a) * s, y: Math.sin(a) * s, long: 0.25 + Math.random() * 0.5, w: 1 + Math.random() * 2.2 }; });
    let raf = 0;
    const draw = () => {
      const t = (performance.now() - start) / 1000;
      c.clearRect(0, 0, size * 4, size * 3);
      if (t > 0.8) return;
      raf = requestAnimationFrame(draw);
      if (t < 0) return;
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      const [cx, cy] = [size * 2, size * 1.5];
      if (t < 0.12) { const g = c.createRadialGradient(cx, cy, 0, cx, cy, size * 0.9); g.addColorStop(0, `rgba(255,244,210,${1 - t * 8})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(0, 0, size * 4, size * 3); }
      for (const one of all) {
        const life = 1 - t / one.long;
        if (life <= 0) continue;
        const at = (when) => [cx + one.x * when * (1 - when * 0.7), cy + one.y * when * (1 - when * 0.7) + 420 * when * when];
        c.strokeStyle = `rgba(255,${Math.round(150 + 100 * life)},${Math.round(60 + 120 * life * life)},${life})`;
        c.lineWidth = one.w * life + 0.4;
        c.beginPath();
        c.moveTo(...at(Math.max(0, t - 0.035)));
        c.lineTo(...at(t));
        c.stroke();
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [delay, size]);
  return <canvas ref={canvas} className="wm-sparks" style={{ width: size * 4, height: size * 3 }} aria-hidden="true" />;
}

export function War({ now, roll, scene, ability, size, ms }) {
  // The wheels are drawn once the letters are there.
  const [, setReady] = useState(false);
  useEffect(() => { let here = true; lettersReady()?.then(() => { if (here) setReady(true); }); return () => { here = false; }; }, []);
  const [mine, theirs] = [roll?.mine.power ?? now.power, roll?.theirs.power ?? now.against];
  const isOver = roll?.landed === 2;
  const state = (who) => (isOver && roll.winner && scene?.type !== 'verdict' ? (roll.winner === who ? 'won' : 'lost') : '');
  const other = roll && roll.theirs.rolls.length > 1 ? Math.min(...roll.theirs.rolls) : null;
  const type = scene?.type ?? 'rest';
  return (
    <div className={`wm-pair${scene?.close ? ' is-close' : ''}`} data-scene={type} data-winner={roll?.winner} data-from={scene?.i} style={{ '--ms': `${ms}ms`, '--size': `${size}px` }} aria-hidden="true">
      <Medallion who="mine" power={mine} value={roll?.landed >= 1 ? roll.mine.value : 0} isLoose={roll?.landed === 0} state={state('hero')} size={size} mark={ability.id === 'thorns' ? [0, Math.min(1, ability.upTo / mine)] : null} />
      {other !== null && <Medallion who="theirs" isSmall power={theirs} value={isOver ? other : 0} isLoose={!isOver} state={isOver ? 'lost' : ''} size={size * 0.56} />}
      <Medallion who="theirs" power={theirs} value={isOver ? roll.theirs.value : 0} isLoose={Boolean(roll) && !isOver} state={state('enemy')} size={size} mark={ability.id === 'heavy' ? [(ability.from - 1) / theirs, 1] : null} />
      {type === 'verdict' && <Sparks key={scene.i} delay={ms * (scene.close ? 0.58 : 0.985)} size={size} />}
    </div>
  );
}

/** One roll against a bramble, or against a Heart that tries to come back. */
export const Clash = ({ mine, theirs, lost, size }) => (
  <div className="wm-pair is-clash" data-scene="rest" aria-hidden="true">
    <Medallion who="mine" power={mine.power} value={mine.value} state={lost ? 'lost' : 'won'} size={size} />
    <Medallion who="theirs" power={theirs.power} value={theirs.value} state={lost ? 'won' : 'lost'} size={size} />
  </div>
);
