/**
 * Everything at the water, after the friend's notes of 29 December 2026. The Redux uses the same pages (src/Redux/ui/Water.jsx). First you choose a lure, and it stays on for all the fish. Each of them jumps out of
 * the pond. Then the fish is above and you are below, with your rolls in between, each on their own side. When what happens in a cast is in casting.js.
 */

import { useEffect, useState } from 'react';
import { BREAK, FISH, LURES, fishOf } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { TURNED, badgeArt, heroArt, itemArt, kitArt, showArt } from './art.js';
import { PAUSE, castPlan, nthOf, stateAt } from './casting.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { heroPicture } from './props.js';
import { LEAPS } from './roulette.js';
import { Token } from './Roulette.jsx';
import { Onward } from './Show.jsx';
import { rodToken } from './wheels.js';
import { happening } from './words.js';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pictureOf = (fish) => itemArt(ITEMS[fish].art);

/** How far this cast is. Every step of it is one time in the plan, so the page only draws when something happens. */
function useCast(cast, ms) {
  // The page stays for all casts at one fish, so this says of which cast it is.
  const [{ of, t }, setT] = useState({ of: null, t: 0 });
  useEffect(() => {
    if (!cast || !ms || isStill()) return undefined;
    const plan = castPlan(cast);
    // Pressing 2x elsewhere, or a slower show, stretches all of it alike.
    const share = ms / plan.ms;
    const times = [...plan.shows, ...(plan.again ? [plan.again.from, ...plan.again.shows] : []), plan.lays, ...plan.tells];
    const timers = times.map((at) => setTimeout(() => setT({ of: cast, t: at }), at * share));
    return () => timers.forEach(clearTimeout);
  }, [cast, ms]);
  if (!cast) return null;
  const plan = castPlan(cast);
  return stateAt(cast, isStill() || !ms ? plan.ms : of === cast ? t : 0, plan);
}

/** What was there last stays until there is something new, so that it can fade instead of being gone. */
function useHeld(value) {
  const [held, setHeld] = useState(value);
  if (value && value !== held) setHeld(value);
  return value || held;
}

/** One roll, in a circle. It is empty until its turn comes, swells, shows its number, and is as before. */
function Roll({ value, isShown, size, sides, state = '', isNumb }) {
  const held = useHeld(isShown && !isNumb ? value : null);
  return (
    <span className={`fs-roll${isShown ? ' is-shown' : ''}${state ? ` is-${state}` : ''}${isNumb ? ' is-numb' : ''}`} style={{ '--size': `${size}px` }}>
      <i><b>{held}</b></i><small>{isNumb ? 'missing' : `1 to ${sides}`}</small>
    </span>
  );
}

/** Both rows. Yours move under the ones they beat once all of them are there. */
function Rolls({ fish, cast, at, size, rods }) {
  const gap = size * 0.14;
  const mine = cast ? (at.isFirst ? cast.again.mine : cast.mine) : rods.map((sides) => ({ sides, rolls: [0], value: 0 }));
  const theirs = cast?.theirs ?? fishOf(fish).dice.map((sides) => ({ sides, value: 0 }));
  const spot = (i, many) => (i - (many - 1) / 2) * (size + gap);
  // Where each of yours goes: under the one it beats, and the others wherever there is still room.
  const room = Math.max(mine.length, theirs.length);
  const places = Array.from({ length: room }, (_, i) => i);
  const offset = Math.floor((room - theirs.length) / 2);
  const placeOfTheirs = (k) => spot(k + offset, room);
  const goes = {};
  if (at?.isLaid) {
    cast.pairs.forEach((mineAt, k) => { if (mineAt >= 0) goes[mineAt] = k + offset; });
    const free = places.filter((place) => !Object.values(goes).includes(place));
    mine.forEach((_, i) => { goes[i] ??= free.shift(); });
  }
  const beats = (i) => (at?.isLaid ? cast.pairs.indexOf(i) : -1);
  const told = at?.told ?? 0;
  const shown = at?.shown ?? 0;
  return (
    <div className="fs-rolls" style={{ height: size * 2 + 64 }} aria-hidden="true">
      <div>{theirs.map((one, k) => <span key={k} className="fs-place" style={{ left: `calc(50% + ${placeOfTheirs(k)}px)` }}><Roll value={one.value} sides={one.sides} size={size} isShown={shown > k} state={k < told ? (cast.pairs[k] >= 0 ? 'beaten' : 'free') : ''} /></span>)}</div>
      <div>{mine.map((one, i) => { const k = beats(i); return <span key={i} className="fs-place is-mine" style={{ left: `calc(50% + ${spot(goes[i] ?? i, room)}px)` }}><Roll value={one.value} sides={one.sides} size={size} isShown={shown > i} isNumb={Boolean(cast) && !one.rolls.length} state={at?.isLaid ? (k < 0 ? 'spare' : k < told ? 'won' : '') : ''} /></span>; })}</div>
    </div>
  );
}

/** Above its head: its HP, and under that its three Breaks. */
function State({ fish, hp, breaks }) {
  const full = Math.max(fishOf(fish).hp, hp);
  return (
    <div className="fs-state" role="img" aria-label={`${hp} of ${full} HP, and ${BREAK - breaks} of ${BREAK} Breaks left`}>
      <span className="fs-hp"><small>HP</small><i><b style={{ width: `${(hp / full) * 100}%` }} /></i><em>{hp}/{full}</em></span>
      <span className="fs-breaks"><small>Break</small>{Array.from({ length: BREAK }, (_, i) => <img key={i} src={kitArt('gem-blue')} alt="" className={i < BREAK - breaks ? '' : 'is-gone'} />)}</span>
    </div>
  );
}

/**
 * The fish and you: `hero` is { src, isTurned }, and `rods` how high each of your five rolls. Without a cast nobody has rolled yet. Without a `moment` nothing
 * happens, and the last cast lies there until the next one. There is one of these for each fish, by its key, from the first cast to the last: then nothing on it
 * is ever gone between two casts. The rolls fade and go back to their places, and everything else stays.
 */
export function Duel({ hero, rods, moment, on, cast, nth, of, children }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const at = useCast(moment?.kind === 'cast' ? cast : null, moment?.ms) ?? (cast ? stateAt(cast, Infinity, castPlan(cast)) : null);
  const { fish } = on;
  const { name, says } = fishOf(fish);
  const size = Math.round(Math.min(isLow ? 50 : isNarrow ? 60 : 88, (width - (isNarrow ? 24 : 80)) / rods.length / 1.14, height * 0.115));
  const isOver = at && at.told === cast.pairs.length;
  const end = moment?.kind === 'landed' ? cast.end : null;
  // Two names for one flash, so that a second one straight after the first still plays.
  const flash = at?.told > 0 ? `${cast.pairs[at.told - 1] >= 0 ? ' is-hit' : ' is-broken'}${at.told % 2 ? ' is-odd' : ''}` : '';
  const line = at?.isFirst && at.shown === rods.length ? 'It makes you roll again.' : isOver ? happening({ type: 'cast', ...cast, fish }) : '';
  const said = useHeld(line);
  return (
    <div className={`fs-page${end ? ` has-${end}` : ''}${end && !moment.waits ? ' is-leaving' : ''}`} style={end ? { '--ms': `${moment.ms}ms` } : undefined}>
      <div className="fs-fish">
        <State fish={fish} hp={at?.hp ?? on.hp} breaks={at?.breaks ?? on.breaks} />
        <span className={`fs-body${flash}`}><img src={pictureOf(fish)} alt="" draggable="false" /></span>
      </div>
      <div className="fs-name"><Carved as="h2" size={(isLow ? 22 : isNarrow ? 26 : 34) * (name.length > 15 && !isNarrow ? 0.78 : 1)}>{name}</Carved><small>{`Fish ${nth} of ${of}`}</small></div>
      <p className="fs-trait">{says}</p>
      <Rolls fish={fish} cast={cast} at={at} size={size} rods={rods} />
      <p className={`fs-says${end === 'caught' ? ' is-good' : end ? ' is-bad' : ''}${line ? '' : ' is-quiet'}`} aria-hidden={!line}>{said}</p>
      <img src={hero.src} alt="" className={`fs-hero${hero.isTurned ? ' is-turned' : ''}`} draggable="false" />
      {children}
    </div>
  );
}

const heroOf = (run) => { const picture = heroPicture(run); return { src: heroArt(picture), isTurned: TURNED.includes(picture) }; };

/** Where a bubble rises, how large it is, and when: in shares of the whirl's width, pixels, and shares of the time before the fish jumps. */
const BUBBLES = [[-0.20, 26, 0.06], [0.14, 34, 0.16], [-0.05, 20, 0.26], [0.24, 24, 0.34], [-0.28, 30, 0.42], [0.04, 40, 0.5], [-0.13, 24, 0.6], [0.18, 30, 0.68]];
/** A whirl in the water comes up, a few bubbles rise from it, and the fish pops out (the owner, 29 December 2026). */
export function Pond({ beat, ms }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="fs-pond" style={{ '--ms': `${ms}ms`, '--leaps': `${ms * LEAPS}ms` }}>
      <small>{`Fish ${beat.nth} of ${beat.of}`}</small>
      <span className="fs-whirl" aria-hidden="true"><img src={showArt('whirlpool')} alt="" draggable="false" />{BUBBLES.map(([x, size, at]) => <i key={x} style={{ '--x': x, '--size': `${size}px`, '--at': at }} />)}</span>
      <span className="fs-drops" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${(i - 6.5) * 9}deg`, '--far': 0.7 + ((i * 37) % 10) / 14, '--wide': 0.5 + ((i * 53) % 10) / 12 }} />)}</span>
      <img src={pictureOf(beat.fish)} alt="" className="fs-jumps" draggable="false" />
      <Carved as="h2" size={isNarrow ? 44 : isLow ? 40 : 84}>{fishOf(beat.fish).name}</Carved>
    </div>
  );
}

/** What you have to choose from, large enough to see what it is. */
const Choice = ({ picture, name, says, onClick, autoFocus }) => (
  <button type="button" className="kt-plaque is-brown fs-choice" onClick={onClick} autoFocus={autoFocus}><img src={picture} alt="" draggable="false" /><b>{name}</b>{says && <small>{says}</small>}</button>
);

/** `lures` when a lure is something else somewhere (src/Redux). */
export function LureChoice({ tries, open, choose, lures = LURES }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="fs-choose">
      <Panel role="group" aria-label="Which lure?">
        <Carved as="h2" size={isNarrow || isLow ? 28 : 44}>Which lure?</Carved>
        <p>{`${tries} fish will come, one after the other. The lure stays on for all of them.`}</p>
        <div className="fs-choices">
          {open.filter((choice) => lures[choice.slice(5)]).map((choice, i) => { const { name, says, art } = lures[choice.slice(5)]; return <Choice key={choice} picture={itemArt(art)} name={name} says={says} autoFocus={i === 0} onClick={() => choose(choice)} />; })}
          <Choice picture={badgeArt('fishing')} name="No lure" says="Any fish can come at any time." onClick={() => choose('lure_none')} />
        </div>
      </Panel>
    </div>
  );
}

/** The first perfect one of a kind: all five rods, and you say which gets stronger. */
export function RodChoice({ fish, rods, choose }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="fs-choose">
      <Panel role="group" aria-label="Which rod gets stronger?">
        <Carved as="h2" size={isNarrow || isLow ? 26 : 42}>A perfect catch!</Carved>
        <p>{`Your first perfect ${fishOf(fish).name}. Choose a rod: it gets 1 to 4 stronger, for good.`}</p>
        <div className="fs-choices is-rods">{rods.map((sides, i) => <button key={i} type="button" className="kt-plaque is-brown fs-choice" autoFocus={i === 0} onClick={() => choose(i)}><Token token={rodToken(sides, i)} size={isNarrow || isLow ? 64 : 96} /><b>{`Rod ${i + 1}`}</b><small>{`rolls 1 to ${sides}`}</small></button>)}</div>
      </Panel>
    </div>
  );
}

export function FishChoice({ open, choose }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="fs-choose">
      <Panel role="group" aria-label="Which fish comes next?">
        <Carved as="h2" size={isNarrow || isLow ? 26 : 40}>The Koi remembers you</Carved>
        <p>You choose which fish comes next.</p>
        <div className="fs-choices is-many">{open.filter((choice) => choice.startsWith('fish_')).map((choice) => { const { id, name } = FISH[Number(choice.at(-1))]; return <Choice key={choice} picture={pictureOf(id)} name={name} onClick={() => choose(choice)} />; })}</div>
      </Panel>
    </div>
  );
}

/** A fish on the line, from the first cast to the last: nobody has rolled yet, a cast is on its way, or this is what came of the last one. */
export function OnTheLine({ run, last, moment, labelOf, choose, goOn }) {
  const { isNarrow, isLow } = useScreen();
  const cast = moment?.beat ?? last?.beats.findLast(({ type }) => type === 'cast');
  const on = moment ? cast.on : run.ask.on;
  const goesOn = !moment && Boolean(cast) && !cast.end;
  useEffect(() => {
    if (!goesOn) return undefined;
    const timer = setTimeout(() => choose('cast'), PAUSE);
    return () => clearTimeout(timer);
  }, [goesOn, on, choose]);
  return (
    <Duel hero={heroOf(run)} rods={run.fishing.rods} moment={moment} on={on} cast={moment || goesOn ? cast : null} nth={nthOf(run, moment)} of={moment ? cast.of : run.ask.of}>
      {!moment && !goesOn && <nav className="fs-go"><Plaque color="green" size={isNarrow || isLow ? 26 : 34} className="is-main" autoFocus onClick={() => choose('cast')}>Cast</Plaque></nav>}
      {moment?.kind === 'landed' && <div className="fs-end"><Carved as="h2" size={isNarrow ? 54 : isLow ? 44 : 96} tone={cast.end === 'caught' ? 'gold' : 'red'}>{cast.end === 'caught' ? 'Caught!' : 'It got away'}</Carved>{moment.waits && <Onward again={moment.again} labelOf={labelOf} onAgain={choose} onGo={goOn} />}</div>}
    </Duel>
  );
}
