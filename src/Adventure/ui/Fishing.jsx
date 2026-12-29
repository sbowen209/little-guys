/**
 * Everything at the water, after the friend's notes of 29 December 2026. First you choose a lure, and it stays on for all the fish. Each of them jumps out of
 * the pond. Then the fish is above and you are below, with your rolls in between, each on their own side. When what happens in a cast is in casting.js.
 */

import { useEffect, useState } from 'react';
import { BREAK, FISH, LURES, ROD, fishOf } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { TURNED, badgeArt, heroArt, itemArt, kitArt } from './art.js';
import { castPlan, stateAt } from './casting.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { heroPicture } from './props.js';
import { LEAPS } from './roulette.js';
import { Onward } from './Show.jsx';
import { happening } from './words.js';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pictureOf = (fish) => itemArt(ITEMS[fish].art);

/** How far this cast is. Every step of it is one time in the plan, so the page only draws when something happens. */
function useCast(cast, ms) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!cast || !ms || isStill()) return undefined;
    const plan = castPlan(cast);
    // Pressing 2x elsewhere, or a slower show, stretches all of it alike.
    const share = ms / plan.ms;
    const times = [...plan.shows, ...(plan.again ? [plan.again.from, ...plan.again.shows] : []), plan.lays, ...plan.tells];
    const timers = times.map((at) => setTimeout(() => setT(at), at * share));
    return () => timers.forEach(clearTimeout);
  }, [cast, ms]);
  if (!cast) return null;
  const plan = castPlan(cast);
  return stateAt(cast, isStill() || !ms ? plan.ms : t, plan);
}

/** One roll, in a circle. It is empty until its turn comes, swells, shows its number, and is as before. */
const Roll = ({ value, isShown, size, sides, state = '', isNumb, x = 0 }) => (
  <span className={`fs-roll${isShown ? ' is-shown' : ''}${state ? ` is-${state}` : ''}${isNumb ? ' is-numb' : ''}`} style={{ '--size': `${size}px`, transform: x ? `translateX(${x}px)` : undefined }}>
    <i>{isShown && !isNumb && <b>{value}</b>}</i><small>{isNumb ? 'missing' : `1 to ${sides}`}</small>
  </span>
);

/** Both rows. Yours move under the ones they beat once all of them are there. */
function Rolls({ fish, cast, at, size }) {
  const gap = size * 0.14;
  const mine = cast ? (at.isFirst ? cast.again.mine : cast.mine) : ROD.map((sides) => ({ sides, rolls: [0], value: 0 }));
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

/** The fish and you. Without a cast nobody has rolled yet. */
function Duel({ run, moment, on, cast, nth, of, children }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const at = useCast(moment?.kind === 'cast' ? cast : null, moment?.ms) ?? (cast ? stateAt(cast, Infinity, castPlan(cast)) : null);
  const { fish } = on;
  const { name, says } = fishOf(fish);
  const size = Math.round(Math.min(isLow ? 50 : isNarrow ? 60 : 88, (width - (isNarrow ? 24 : 80)) / ROD.length / 1.14, height * 0.115));
  const picture = heroPicture(run);
  const isOver = at && at.told === cast.pairs.length;
  const end = moment?.kind === 'landed' ? cast.end : null;
  const flash = at && at.told > 0 && !isOver ? (cast.pairs[at.told - 1] >= 0 ? ' is-hit' : ' is-broken') : '';
  return (
    <div className={`fs-page${end ? ` has-${end}` : ''}`}>
      <div className="fs-fish">
        <State fish={fish} hp={at?.hp ?? on.hp} breaks={at?.breaks ?? on.breaks} />
        <span className={`fs-body${flash}`} key={at?.told ?? 'rests'}><img src={pictureOf(fish)} alt="" draggable="false" /></span>
      </div>
      <div className="fs-name"><Carved as="h2" size={(isLow ? 22 : isNarrow ? 26 : 34) * (name.length > 15 && !isNarrow ? 0.78 : 1)}>{name}</Carved><small>{`Fish ${nth} of ${of}`}</small><p>{says}</p></div>
      <Rolls fish={fish} cast={cast} at={at} size={size} />
      <p className={`fs-says${end === 'caught' ? ' is-good' : end ? ' is-bad' : ''}`}>{at?.isFirst && at.shown === ROD.length ? 'It makes you roll again.' : isOver ? happening({ type: 'cast', ...cast, fish }) : ''}</p>
      <img src={heroArt(picture)} alt="" className={`fs-hero${TURNED.includes(picture) ? ' is-turned' : ''}`} draggable="false" />
      {children}
    </div>
  );
}

/** It stirs, and stirs, and something jumps out. The stage draws the water, see stage.js. */
export function Pond({ beat, ms }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="fs-pond" style={{ '--ms': `${ms}ms`, '--leaps': `${ms * LEAPS}ms` }}>
      <small>{`Fish ${beat.nth} of ${beat.of}`}</small>
      <span className="fs-drops" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${(i - 6.5) * 9}deg`, '--far': 0.7 + ((i * 37) % 10) / 14, '--wide': 0.5 + ((i * 53) % 10) / 12 }} />)}</span>
      <img src={pictureOf(beat.fish)} alt="" draggable="false" />
      <Carved as="h2" size={isNarrow ? 44 : isLow ? 40 : 84}>{fishOf(beat.fish).name}</Carved>
    </div>
  );
}

/** What you have to choose from, large enough to see what it is. */
const Choice = ({ picture, name, says, onClick, autoFocus }) => (
  <button type="button" className="kt-plaque is-brown fs-choice" onClick={onClick} autoFocus={autoFocus}><img src={picture} alt="" draggable="false" /><b>{name}</b>{says && <small>{says}</small>}</button>
);

export function LureChoice({ run, open, choose }) {
  const { isNarrow, isLow } = useScreen();
  const { tries } = run.ask;
  return (
    <div className="fs-choose">
      <Panel role="group" aria-label="Which lure?">
        <Carved as="h2" size={isNarrow || isLow ? 28 : 44}>Which lure?</Carved>
        <p>{`${tries} fish will come, one after the other. The lure stays on for all of them.`}</p>
        <div className="fs-choices">
          {open.filter((choice) => LURES[choice.slice(5)]).map((choice, i) => { const { name, says, art } = LURES[choice.slice(5)]; return <Choice key={choice} picture={itemArt(art)} name={name} says={says} autoFocus={i === 0} onClick={() => choose(choice)} />; })}
          <Choice picture={badgeArt('fishing')} name="No lure" says="Any fish can come at any time." onClick={() => choose('lure_none')} />
        </div>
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

/** Between two casts there is a breath, and the next one goes by itself. The first one for every fish has a button. */
const BREATH = 650;

/** Nobody has rolled: the fish is on the line, and waits for you. */
export function OnTheLine({ run, last, choose }) {
  const { isNarrow, isLow } = useScreen();
  const { on, tries, of } = run.ask;
  const cast = last?.beats.findLast(({ type }) => type === 'cast');
  const goesOn = Boolean(cast) && !cast.end;
  useEffect(() => {
    if (!goesOn) return undefined;
    const timer = setTimeout(() => choose('cast'), BREATH);
    return () => clearTimeout(timer);
  }, [goesOn, on, choose]);
  return (
    <Duel run={run} on={on} cast={goesOn ? cast : null} nth={of - tries} of={of}>
      {!goesOn && <nav className="fs-go"><Plaque color="green" size={isNarrow || isLow ? 26 : 34} className="is-main" autoFocus onClick={() => choose('cast')}>Cast</Plaque></nav>}
    </Duel>
  );
}

/** A cast, or what came of the last one. */
export function Casting({ run, moment, labelOf, choose, goOn }) {
  const { isNarrow, isLow } = useScreen();
  const { beat, waits, again, kind } = moment;
  return (
    <Duel run={run} moment={moment} on={beat.on} cast={beat} nth={beat.nth} of={beat.of}>
      {kind === 'landed' && <div className="fs-end"><Carved as="h2" size={isNarrow ? 54 : isLow ? 44 : 96} tone={beat.end === 'caught' ? 'gold' : 'red'}>{beat.end === 'caught' ? 'Caught!' : 'It got away'}</Carved>{waits && <Onward again={again} labelOf={labelOf} onAgain={choose} onGo={goOn} />}</div>}
    </Duel>
  );
}
