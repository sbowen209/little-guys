/**
 * Fishing: the Bait Roll, a cast, and how things stand on the line. A cast is two rows of medallions, the fish's above yours. Each of
 * yours stands under the one it beats, and where none does the line takes a Break: a red gem.
 */

import { useEffect, useState } from 'react';
import { BAIT, BREAK, fishOf } from '../data/fish.js';
import { kitArt } from './art.js';
import { Medallion } from './War.jsx';

/** When what lies still, as a share of the moment. If the fish tangles the line there is one more throw in between. */
const STEPS = [0.2, 0.42, 0.62];
const TANGLED = [0.14, 0.3, 0.5, 0.66, 0.8];

/** How many of these times have passed. Without a moment it is all over. */
function useSteps(times, ms) {
  const [step, setStep] = useState(ms ? 0 : times.length);
  useEffect(() => {
    if (!ms) return undefined;
    const timers = times.map((share, i) => setTimeout(() => setStep(i + 1), share * ms));
    return () => timers.forEach(clearTimeout);
  }, [times, ms]);
  return ms ? step : times.length;
}

export function Bait({ value, wax, fish, size, ms }) {
  const step = useSteps(STEPS, ms);
  return (
    <div className="ln-bait">
      <Medallion who="mine" power={BAIT} value={step > 1 ? value : 0} isLoose={step < 2} state="" size={size} />
      <p style={{ opacity: step > 2 ? 1 : 0 }}>{wax > 0 && <small>and {wax} for the wax</small>}{fishOf(fish).name}</p>
    </div>
  );
}

export function Cast({ cast, size, ms = 0 }) {
  const { theirs, again } = cast;
  const step = useSteps(again ? TANGLED : STEPS, ms);
  // Tangled: first the throw it does not like, then the one that counts.
  const isFirst = Boolean(again) && step < 3;
  const isOver = step >= (again ? 5 : 3);
  const { mine } = isFirst ? again : cast;
  // Which die beats which shows only when all of them lie still. Until then yours lie in the order of the rod.
  const pairs = isOver ? cast.pairs : theirs.map((_, i) => i);
  const isMine = isFirst ? step >= 2 : step >= (again ? 4 : 2);
  // Dice of yours that beat nothing lie under what they could not beat, or beside the others.
  const spare = mine.map((_, i) => i).filter((i) => !pairs.includes(i));
  const under = pairs.map((at) => (at >= 0 ? at : spare.shift()));
  const yours = (at, state) => <Medallion key={isFirst} who="mine" power={mine[at].sides} value={isMine ? mine[at].value : 0} isLoose={!isMine && mine[at].rolls.length > 0} state={state} size={size} />;
  return (
    <div className="ln-cast" style={{ '--size': `${size}px` }} aria-hidden="true">
      {theirs.map((one, i) => {
        const isBeaten = pairs[i] >= 0;
        return (
          <div key={i} className={isOver ? (isBeaten ? 'is-beaten' : 'is-free') : ''}>
            <Medallion who="theirs" power={one.sides} value={step >= 1 ? one.value : 0} isLoose={step < 1} state={isOver ? (isBeaten ? 'lost' : 'won') : ''} size={size} />
            {yours(under[i], isOver ? (isBeaten ? 'won' : 'lost') : '')}
            {isOver && !isBeaten && <img src={kitArt('gem-red')} alt="" />}
          </div>
        );
      })}
      {spare.map((at) => <div key={`s${at}`} className="is-spare">{yours(at, isOver ? 'lost' : '')}</div>)}
    </div>
  );
}

/** What the fish has left, and what the line can still take. */
export function Line({ on }) {
  const full = Math.max(fishOf(on.fish).hp, on.hp);
  return (
    <div className="ln-state" role="img" aria-label={`${on.hp} of ${full} HP, and ${on.breaks} of ${BREAK} Breaks`}>
      <span><small>HP</small><span className="ln-hp">{Array.from({ length: full }, (_, i) => <img key={i} src={kitArt(i < on.hp ? 'gem-green' : 'gem-slate')} alt="" className={i < on.hp ? '' : 'is-gone'} />)}</span></span>
      <span><small>Line</small><span className="ln-rope">{Array.from({ length: BREAK }, (_, i) => <i key={i} className={i < on.breaks ? 'is-broken' : ''} />)}</span></span>
    </div>
  );
}
