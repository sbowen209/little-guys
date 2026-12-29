/**
 * Two rolls against each other, as two medallions: the blows of a fight, White Lightning, brambles. The ring is the measure: a full circle of light is
 * all the Power of that side. The numbers go round, slower and slower, until they stay. Whoever is higher shines, and the other one goes grey.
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

/** So quickly at first, in milliseconds a number, and so slowly at the end, as a part of all the time it takes. */
const QUICK = 65;
const LAST = 0.2;
/** A number from 1 to `power` that keeps changing while it is loose. With `slows` it takes longer and longer over each, for `ms`. They are any numbers: what it will be nobody can see. */
function useTumble(power, isLoose, slows, ms) {
  const [value, setValue] = useState(null);
  useEffect(() => {
    if (!isLoose || isStill()) return undefined;
    let timer = null;
    const began = performance.now();
    const next = () => {
      const p = Math.min(1, (performance.now() - began) / Math.max(1, ms));
      setValue(1 + Math.floor(Math.random() * power));
      timer = setTimeout(next, slows ? QUICK + (ms * LAST - QUICK) * p ** 2.4 : QUICK);
    };
    next();
    return () => clearTimeout(timer);
  }, [power, isLoose, slows, ms]);
  return isLoose && !isStill() ? value : null;
}

const Arc = ({ from = 0, much, className }) => <circle className={className} cx="50" cy="50" r="46.2" pathLength="100" style={{ strokeDasharray: `${Math.max(0, much * 100 - 0.01)} 100`, strokeDashoffset: -from * 100 }} />;

/** One side. `mark` is the part of the ring where a roll does something more. */
export function Medallion({ who, power, value, isLoose, slows = false, ms = 0, state, mark, size, isSmall }) {
  const loose = useTumble(power, isLoose, slows, ms);
  const shown = isLoose ? loose : value;
  const share = shown ? shown / power : 0;
  const isIn = mark && !isLoose && value > 0 && share > mark[0] && share <= mark[1];
  return (
    <div className={`wm is-${who}${isLoose ? ' is-loose' : value ? ' is-still' : ''}${isLoose && !slows ? ' is-quick' : ''}${state ? ` has-${state}` : ''}${isSmall ? ' is-small' : ''}`} style={{ width: size, height: size }}>
      <div style={{ backgroundImage: `url(${kitArt(who === 'mine' ? 'medal-blue' : 'medal-red')})` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="wm-groove" cx="50" cy="50" r="46.2" />
          {mark && <Arc className={`wm-mark${isIn ? ' is-in' : ''}`} from={mark[0]} much={mark[1] - mark[0]} />}
          <Arc className="wm-light" much={share} />
        </svg>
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
  const state = (who) => (isOver && roll.winner ? (roll.winner === who ? 'won' : 'lost') : '');
  const other = roll?.theirs.rolls?.length > 1 ? Math.min(...roll.theirs.rolls) : null;
  const isBlow = !roll?.label;
  const share = roll?.landed === undefined ? LANDS[0] : 1;
  return (
    <div className="wm-pair" aria-hidden="true">
      <Medallion who="mine" power={mine} value={roll && landed >= 1 ? roll.mine.value : 0} isLoose={Boolean(roll) && landed === 0} slows ms={ms * share} state={state('hero')} size={size} mark={isBlow && ability?.id === 'thorns' ? [0, Math.min(1, ability.upTo / mine)] : null} />
      {other !== null && <Medallion who="theirs" isSmall power={theirs} value={isOver ? other : 0} isLoose={!isOver} state={isOver ? 'lost' : ''} size={size * 0.56} />}
      <Medallion who="theirs" power={theirs} value={isOver ? roll.theirs.value : 0} isLoose={Boolean(roll) && !isOver} slows={landed === 1} ms={ms * share} state={state('enemy')} size={size} mark={isBlow && ability?.id === 'heavy' ? [(ability.from - 1) / theirs, 1] : null} />
    </div>
  );
}
