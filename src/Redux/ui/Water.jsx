/** The fishing hole: the Swamp's own pages (src/Adventure/ui/Fishing.jsx), played by rules/water.js. */
import { useCallback, useEffect, useState } from 'react';
import { PAUSE, castPlan } from '../../Adventure/ui/casting.js';
import { Duel, FishChoice, LureChoice, Pond, RodChoice } from '../../Adventure/ui/Fishing.jsx';
import { Roulette } from '../../Adventure/ui/Roulette.jsx';
import { Carved, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { growWheel, rodWheel, sexWheel } from '../../Adventure/ui/wheels.js';
import { FISH } from '../../Adventure/data/fish.js';
import { LURE } from '../../Adventure/data/fish.js';
import { CALLED, LURES_HERE, ownedBy } from '../rules/water.js';
import { Found } from '../../Adventure/ui/Show.jsx';
import { HEROES } from '../data/heroes.js';
import { EMBLEMS } from '../data/things.js';
import { Sign } from './Emblems.jsx';
import { picture } from './looks.js';

/** How long each of these stays, in milliseconds. A cast has its own plan. */
const TIMES = { pond: 4700, next: 4000, landed: 2300, rod: 3200, grow: 2900, sex: 3000, hooked: 2900 };
/** The page of the last fish has faded by then, so the next one can come. */
const SOON = 80;
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Water({ run, go }) {
  const { fishing } = run.here;
  const { isNarrow, isLow } = useScreen();
  const isSmall = isNarrow || isLow;
  /** What there is still to see, one after the other: { kind, ms, ... }. The rules are ahead of it. */
  const [queue, setQueue] = useState(() => (fishing.step === 'line' ? [] : []));
  const [now] = queue;
  /** The rods as they were before the wheel that is turning. */
  const [rods, setRods] = useState(run.log.rods);
  /** What is on the line, and whether it has been cast at once already. */
  const [on, setOn] = useState(fishing.on);
  const hero = { src: picture(HEROES[run.hero].art), isTurned: false };

  useEffect(() => {
    if (!now) return undefined;
    const timer = setTimeout(() => {
      if (now.kind === 'grow') setRods((all) => all.map((sides, i) => (i === now.upgrade.rod ? sides + now.upgrade.by : sides)));
      setQueue((all) => all.slice(1));
    }, now.ms * (isStill() ? 0.6 : 1));
    return () => clearTimeout(timer);
  }, [now]);

  const pond = useCallback((next) => { setOn(next.on); setQueue((all) => [...all, { kind: 'pond', ms: next.nth === 1 ? TIMES.pond : TIMES.next, beat: { fish: next.on.fish, nth: next.nth, of: next.of } }]); }, []);
  /** Does it, and shows what came of it. The next fish is only known once it has been asked for, so its picture comes after that. */
  const does = useCallback((what, args) => {
    const { water } = go(what, args);
    if (water?.cast) {
      const { cast, landed } = water;
      const shows = [{ kind: 'cast', ms: castPlan(cast).ms, cast }];
      if (cast.end) shows.push({ kind: 'landed', ms: TIMES.landed, cast });
      if (landed?.upgrade) shows.push({ kind: 'rod', ms: TIMES.rod, upgrade: landed.upgrade, fish: landed.fish }, { kind: 'grow', ms: TIMES.grow, upgrade: landed.upgrade });
      if (landed?.sex) shows.push({ kind: 'sex', ms: TIMES.sex, wheel: sexWheel(landed, Math.random) });
      setQueue(shows);
    } else if (water?.hooked) setQueue([{ kind: 'hooked', ms: TIMES.hooked, hooked: water.hooked, nth: water.nth }]);
    else if (water?.upgrade) setQueue([{ kind: 'grow', ms: TIMES.grow, upgrade: water.upgrade }]);
  }, [go]);

  // A fish that has just bitten jumps out of the water first. The rules put it on the line at once.
  const { step, nth } = fishing;
  const [met, setMet] = useState(nth);
  useEffect(() => {
    if (now || nth === met || step !== 'line') return undefined;
    const timer = setTimeout(() => { setMet(nth); pond(fishing); }, 0);
    return () => clearTimeout(timer);
  }, [now, nth, met, step, fishing, pond]);
  // The next cast, and the next fish, come by themselves.
  const { last } = fishing;
  const casts = !now && step === 'line' && nth === met && Boolean(last);
  const reels = !now && step === 'landed';
  useEffect(() => {
    if (!casts && !reels) return undefined;
    const timer = setTimeout(() => does(casts ? 'cast' : 'reel'), casts ? PAUSE : SOON);
    return () => clearTimeout(timer);
  }, [casts, reels, fishing, does]);

  const cast = now?.cast;
  /** The Bramblelure makes another one of them stronger with every fish, and that shows on it. */
  const helped = rods.map((sides, i) => (i === (fishing.rod ?? null) ? sides + LURE : sides));
  /** Nothing moves, and the fish is on the line. */
  const rests = !now && step === 'line' && nth === met;
  return (
    <div className="rx-water">
      {step === 'lure' && !now && <LureChoice tries={fishing.of} open={ownedBy(run).map((id) => `lure_${id}`)} lures={LURES_HERE} choose={(choice) => does('lure', { id: choice.slice(5) })} />}
      {step === 'fish' && !now && <FishChoice open={FISH.flatMap(({ id }, i) => (CALLED.includes(id) ? [`fish_${i}`] : []))} choose={(choice) => does('fish', { id: FISH[Number(choice.at(-1))].id })} />}
      {step === 'rod' && !now && <RodChoice fish={fishing.on.fish} rods={rods} choose={(at) => does('rod', { at })} />}
      {now?.kind === 'pond' && <Pond key={now.beat.nth} beat={now.beat} ms={now.ms} />}
      {/* One page for each fish, from the first cast to the last: nothing on it is gone between them. */}
      {(cast || rests) && (
        <Duel key={`fish${nth}`} hero={hero} rods={helped} nth={nth} of={fishing.of} moment={now} on={cast?.on ?? fishing.on ?? on} cast={cast ?? last}>
          {rests && !last && <nav className="fs-go"><Plaque color="green" size={isSmall ? 26 : 34} className="is-main" autoFocus onClick={() => does('cast')}>Cast</Plaque></nav>}
          {now?.kind === 'landed' && <div className="fs-end"><Carved as="h2" size={isSmall ? 50 : 96} tone={cast.end === 'caught' ? 'gold' : 'red'}>{cast.end === 'caught' ? (cast.on.breaks === 0 && cast.breaks === 0 ? 'Perfect!' : 'Caught!') : 'It got away'}</Carved></div>}
        </Duel>
      )}
      {/* Now and then something else comes up instead of a fish, and counts as one (the friend and the owner, 31 December 2026). */}
      {now?.kind === 'hooked' && (
        <div className="rx-hooked" role="status">
          <small>{`${now.nth} of ${fishing.of}`}</small>
          <Carved as="h2" size={isSmall ? 34 : 64} tone="gold">{now.hooked.emblem ? 'An emblem!' : 'Treasure!'}</Carved>
          <p>{now.hooked.emblem ? `${EMBLEMS[now.hooked.emblem].name}: ${EMBLEMS[now.hooked.emblem].says}` : 'No fish this time, but something else was on the hook.'}</p>
          {now.hooked.emblem ? <span className="rx-got rx-flag" style={{ '--hex': EMBLEMS[now.hooked.emblem].hex }}><Sign id={now.hooked.emblem} /></span> : <Found loot={now.hooked.loot} after={200} />}
        </div>
      )}
      {now?.kind === 'rod' && <Roulette key="rod" wheel={rodWheel(now.upgrade, rods, now.fish)} ms={now.ms} caption />}
      {now?.kind === 'grow' && <Roulette key="grow" wheel={growWheel(now.upgrade)} ms={now.ms} />}
      {now?.kind === 'sex' && <Roulette key="sex" wheel={now.wheel} ms={now.ms} caption />}
    </div>
  );
}
