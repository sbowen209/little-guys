/**
 * Two rolls against each other, as two medallions: the blows of a fight, White Lightning, brambles. While they roll, a light goes round the ring, always at the
 * same speed, and nothing else is there. Then it stops, and only then the number is there (the friend's notes, 29 December 2026). From then on the ring is the
 * measure: a full circle of light is all the Power of that side. Whoever is higher shines, and the other one goes grey.
 */

import { useEffect, useState } from 'react';
import { kitArt } from './art.js';
import { carve, lettersReady } from './kit/carve.js';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

function Digits({ value, size, tone }) {
  const url = stripOf(size, tone);
  return <span className="wm-digits" style={{ '--h': `${size}px`, '--w': `${size * 0.56}px` }}>{String(value).split('').map((digit, i) => <i key={i} style={{ backgroundImage: `url(${url})`, backgroundPositionY: `${-digit * size}px` }} />)}</span>;
}

const Arc = ({ from = 0, much, className }) => <circle className={className} cx="50" cy="50" r="46.2" pathLength="100" style={{ strokeDasharray: `${Math.max(0, much * 100 - 0.01)} 100`, strokeDashoffset: -from * 100 }} />;

/** One side. `mark` is the part of the ring where a roll does something more. */
export function Medallion({ who, power, value, isLoose, state, mark, size, isSmall }) {
  const shown = isLoose ? 0 : value;
  const share = shown ? shown / power : 0;
  const isIn = mark && shown > 0 && share > mark[0] && share <= mark[1];
  return (
    <div className={`wm is-${who}${isLoose ? ' is-loose' : shown ? ' is-still' : ''}${state ? ` has-${state}` : ''}${isSmall ? ' is-small' : ''}`} style={{ width: size, height: size }}>
      <div style={{ backgroundImage: `url(${kitArt(who === 'mine' ? 'medal-blue' : 'medal-red')})` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="wm-groove" cx="50" cy="50" r="46.2" />
          {mark && <Arc className={`wm-mark${isIn ? ' is-in' : ''}`} from={mark[0]} much={mark[1] - mark[0]} />}
          {shown > 0 && <Arc className="wm-light" much={share} />}
        </svg>
        {isLoose && <i className="wm-orbit" />}
        {shown > 0 && <Digits value={shown} size={Math.round(size * (isSmall ? 0.42 : 0.36))} tone={state === 'lost' ? 'grey' : 'gold'} />}
        {state === 'lost' && <b className="wm-crack" style={{ backgroundImage: `url(${kitArt('crack')})` }} />}
      </div>
    </div>
  );
}

/** When each of them stays, as a part of the time, for two rolls that are one moment. In a fight there is a moment for each: see scenes.js. */
const LANDS = [0.42, 0.62];
function useLanded(roll, ms) {
  const [landed, setLanded] = useState(0);
  const isOwn = roll && roll.landed === undefined;
  useEffect(() => {
    if (!isOwn || !ms) return undefined;
    const timers = LANDS.map((share, i) => setTimeout(() => setLanded(i + 1), share * ms));
    return () => timers.forEach(clearTimeout);
  }, [isOwn, ms]);
  return isOwn ? (isStill() || !ms ? 2 : landed) : roll?.landed ?? 0;
}

/** `roll` is that of a scene, or null while nobody has rolled. `ability` is the enemy's: a crushing blow and thorns show where on the ring they begin. */
export function War({ roll, now, ability, size, ms }) {
  // The numbers are drawn once the letters are there.
  const [, setReady] = useState(false);
  useEffect(() => { let here = true; lettersReady()?.then(() => { if (here) setReady(true); }); return () => { here = false; }; }, []);
  const landed = useLanded(roll, ms);
  const [mine, theirs] = [roll?.mine.power ?? now.power, roll?.theirs.power ?? now.against];
  const isOver = Boolean(roll) && landed === 2;
  /** Whether this side goes round still. In a dramatic moment theirs stays first. */
  const isLoose = (who) => Boolean(roll) && !isOver && !(landed === 1 && who === (roll.first ?? 'hero'));
  const state = (who) => (isOver && roll.winner ? (roll.winner === who ? 'won' : 'lost') : '');
  const other = roll?.theirs.rolls?.length > 1 ? Math.min(...roll.theirs.rolls) : null;
  const isBlow = !roll?.label;
  return (
    <div className="wm-pair" aria-hidden="true">
      <Medallion who="mine" power={mine} value={roll?.mine.value ?? 0} isLoose={isLoose('hero')} state={state('hero')} size={size} mark={isBlow && ability?.id === 'thorns' ? [0, Math.min(1, ability.upTo / mine)] : null} />
      {other !== null && <Medallion who="theirs" isSmall power={theirs} value={other} isLoose={isLoose('enemy')} state={isLoose('enemy') ? '' : 'lost'} size={size * 0.56} />}
      <Medallion who="theirs" power={theirs} value={roll?.theirs.value ?? 0} isLoose={isLoose('enemy')} state={state('enemy')} size={size} mark={isBlow && ability?.id === 'heavy' ? [(ability.from - 1) / theirs, 1] : null} />
    </div>
  );
}
