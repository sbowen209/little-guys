/**
 * The page of a run. You are on the map, and the stage draws it: this is only the bar at the bottom, and a few words on the map.
 * A fight has Fight.jsx instead.
 */

import { useRef, useState } from 'react';
import { ALLIES, POTIONS } from '../data/allies.js';
import { HEROES } from '../data/heroes.js';
import { LEVELS, ZONE_NAMES } from '../data/swamp.js';
import { choices, isShamed, levelAbove } from '../rules/run.js';
import { badgeArt, enemyArt, folkArt, itemArt, smallZoneArt } from './art.js';
import { Carved, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Bait, Cast, Line } from './Line.jsx';
import { isBlow, placeOf } from './moments.js';
import { cardOf } from './props.js';
import { Hearts, Loot, Power, Sound, State, Vulnerable } from './Parts.jsx';
import { onScreen, tableIn, wordsIn } from './stage/layout.js';
import { Potions, Support } from './Support.jsx';
import { Clash } from './War.jsx';
import { aloud, question, rolled, story, victory, whyNotUp } from './words.js';

const labelOf = (choice, run) => ({
  roll: run.done.length ? 'Roll again' : 'Roll',
  across: 'Stay on this level',
  home: 'Go home',
  trader: 'Back to the trader',
  whirl: 'Whirlwind',
  milk: 'Drink the milk',
  guide: run.potion === 'intuition' && !(ALLIES[run.ally]?.guides && !run.used.guide) ? 'Drink Intuition' : 'Choose the way',
  tell: 'Ask Joyce',
  fence: 'Another Treasure',
  sense: 'Sense another',
  sense_more: 'Sense how much',
  sacrifice: 'Roll again for a Heart',
  reroll: run.luck > 1 ? `Roll it again (${run.luck})` : 'Roll it again',
  advance: run.level === 0 ? 'Enter the Swamp' : levelAbove(run) > LEVELS ? 'To the temple' : `Climb to level ${levelAbove(run)}`,
}[choice]);
/** These wait at the side, on a phone as a sign. */
const ASIDE = { reroll: 'luck', sacrifice: 'blood', trader: 'bag', whirl: 'wind', milk: 'milk', guide: 'map', tell: 'eye', fence: 'swap', sense: 'potion', sense_more: 'more' };
/** On a phone there is room for one word each. */
const SHORT = { roll: 'Roll', across: 'Stay', home: 'Home', advance: 'Climb' };
const COLOR = { roll: 'red', across: 'slate', home: 'slate', advance: 'green', trader: 'brown', reroll: 'gold', sacrifice: 'red', whirl: 'blue', milk: 'blue', guide: 'green', tell: 'violet', fence: 'blue', sense: 'green', sense_more: 'green', cast: 'red', let_go: 'slate', slip: 'slate', face: 'red', steer_0: 'slate', leave: 'slate', keep: 'slate', take: 'green', buy: 'green', rest: 'green', hide: 'green', retire: 'green', fork_across: 'slate', fork_advance: 'green' };

const PICTURES = { item: itemArt, folk: folkArt, badge: badgeArt, zone: smallZoneArt, enemy: (name) => enemyArt(name).src };
/** Among these no answer is the first one, so none is red. */
const EQUAL = ['ally', 'opponent', 'pick_treasure', 'riddle', 'trader', 'steer', 'where', 'call_fish'];

/** One answer: words on a plaque, or a card with what it is about. */
function Answer({ label, card, color, size, onClick }) {
  if (!card) return <Plaque size={size} color={color} onClick={onClick}>{label}</Plaque>;
  const { pictures, becomes, count, note, isHarm, isMap } = card;
  return (
    <button type="button" className="kt-plaque is-brown cl-card" onClick={onClick}>
      <span className={`cl-pics${isHarm ? ' is-harm' : ''}${isMap ? ' is-map' : ''}`}>{pictures.map(([kind, id], i) => <span key={kind + id}>{becomes && i > 0 && <i aria-hidden="true" />}<img src={PICTURES[kind](id)} alt="" draggable="false" />{count > 0 && <em aria-hidden="true">{count}</em>}</span>)}</span>
      <b>{label}</b>{note && <small>{note}</small>}
    </button>
  );
}

/** What you found, large, on the spot where the badge came down. With `isGoing` it goes to your haul. */
function Found({ run, loot, isGoing }) {
  const { width, height } = useScreen();
  const place = placeOf(run);
  const { land, radius, clear, big, isNarrow } = tableIn(place, width, height);
  // CLEAR lies large in the corner, so what you found makes room for it.
  const at = !run.clear ? land : isNarrow ? { x: clear.x - big / 2 - radius * 1.1, y: clear.y } : { x: land.x, y: Math.min(land.y, clear.y - big / 2 - radius * 0.95) };
  // Whoever or whatever asks something stands on that spot, so it lies beside them.
  // On a phone lying down the question has the right half, so there it lies on the other side.
  const beside = !run.ask ? at : height < 480 ? { x: at.x - radius * 1.2, y: at.y - radius * 0.55 } : { x: at.x + radius * (isNarrow ? 1.35 : 1.25), y: at.y + radius * 0.3 };
  const { x, y, scale } = onScreen(place, beside, width, height);
  return <div className={`cl-found${isGoing ? ' is-going' : ''}`} style={{ left: x, top: y, '--thing': `${Math.round(radius * scale * (run.ask ? 0.72 : loot.length > 1 ? 0.85 : 1.15))}px`, '--gox': `${width * 0.86 - x}px`, '--goy': `${height - 50 - y}px` }}><Loot entries={loot.map(({ item, n }) => [item, n])} words /></div>;
}

/** What just happened, on a piece of leather. */
const Tale = ({ title, lines, note, big, atTop, hasCards, spot, children }) => (
  <Panel className={`cl-tale${children ? ' has-answers' : ''}${hasCards ? ' has-cards' : ''}${atTop ? ' at-top' : ''}${spot ? ` is-${spot.at}` : ''}`} style={spot?.y ? { top: spot.y } : undefined}>
    {/* In between there is little room, and the badge that was rolled lies right beside it. */}
    {(!spot || spot.at === 'low') && <Carved as="h2" size={big ? 30 : 24}>{title}</Carved>}
    {lines.map((line) => <p key={line}>{line}</p>)}
    {note && <p className="is-note">{note}</p>}
    {children}
  </Panel>
);

/** A die that decides something: whose it is, what its sides mean, and, once it lies still, what it was and what that means for you. */
const Rolled = ({ name, rule, value, isHit, verdict, ms, spot }) => (
  <Panel className={`cl-tale cl-rolled${isHit ? ' is-hit' : ''}${spot ? ` is-${spot.at}` : ''}`} style={{ '--ms': `${ms}ms`, ...(spot?.y ? { top: spot.y } : {}) }}>
    <Carved as="h2" size={24}>{name}</Carved>
    <p>{rule}</p>
    <p className="cl-result"><b>{value}</b>{verdict}</p>
  </Panel>
);

/** Five in a row have to fit on a phone. */
const castSize = (width, isSmall) => Math.min(isSmall ? 62 : 84, (width - 24) / 5 - 8);

/** Where the badge came down, in pixels. */
function clashAt(run, width, height) {
  const place = placeOf(run);
  const { land, radius } = tableIn(place, width, height);
  const { x, y } = onScreen(place, { x: land.x, y: land.y - radius * 0.5 }, width, height);
  return { left: x, top: y };
}

/** The name of a zone, when you come in. */
const Arrival = ({ title, lines, note, big }) => (
  <div className="cl-arrival"><Carved as="h2" size={big ? 46 : 32}>{title}</Carved>{lines.map((line) => <p key={line}>{line}</p>)}{note && <p className="is-note">{note}</p>}</div>
);

/** Over the board while you look around: drag to move. */
function Looking({ pan, onClose }) {
  const at = useRef(null);
  return (
    <div className="cl-looking" onPointerDown={(e) => { at.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (!at.current) return; pan(e.clientX - at.current[0], e.clientY - at.current[1]); at.current = [e.clientX, e.clientY]; }}
      onPointerUp={() => { at.current = null; }} onPointerCancel={() => { at.current = null; }} onWheel={(e) => pan(0, -e.deltaY)}>
      <Plaque color="slate" size={22} onClick={onClose} onPointerDown={(e) => e.stopPropagation()}>Back to the climb</Plaque>
    </div>
  );
}

export default function Climb({ run, last, moment, choose, hurry, looking, setLooking, pan, sound, onBack }) {
  const { isNarrow, isLow, width, height } = useScreen();
  const [isOpen, setOpen] = useState(false);
  /** Going home ends the climb, so it is asked once more. */
  const [isLeaving, setLeaving] = useState(false);
  /** You come back here from a fight you won. */
  const won = isBlow(last?.choice);
  const { ask } = run;
  const isBusy = Boolean(moment);
  const told = ask ? question(run, last) : won ? victory(last) : last ? story(last) : run.level === 0 ? { title: 'The clearing', place: true, lines: ['Three paths lead into the Swamp. You never know which one you will end up on.'], loot: [] } : null;
  const tale = moment || looking ? null : told;
  /** Loot speaks for itself: leather with nothing but a title on it says nothing. */
  const isPlain = Boolean(tale) && !ask && !tale.place && !tale.lines.length;

  const open = choices(run);
  /** Answers are on the leather with the question. Luck and a trader wait at the side. */
  const isAsking = Boolean(ask) && !moment && !looking;
  const answers = ask ? open.filter((choice) => !ASIDE[choice]) : [];
  const waiting = open.filter((choice) => ASIDE[choice] && !(ask && choice === 'trader'));
  // On a phone there is no side: with a question luck is one more answer.
  const aside = isNarrow && ask ? [] : waiting;
  const moves = open.filter((choice) => !answers.includes(choice) && !waiting.includes(choice));
  const main = moves.includes('advance') ? 'advance' : moves[0];
  /** Shiva wants a fight first, and so does the temple. On a phone CLEAR lies where this would stand, so there it goes with the words above. */
  const shut = !isBusy && !looking ? whyNotUp(run) : null;
  const note = isNarrow ? shut : null;
  const rest = moves.filter((choice) => choice !== main);
  const haul = Object.entries(run.haul);
  const hero = HEROES[run.hero];
  const now = moment?.now ?? run;
  const isSmall = isNarrow || isLow;
  const beat = moment?.kind === 'event' ? moment.beat : null;
  const clash = beat?.type === 'clash' ? beat : null;
  /** On a phone held upright words go where they cover the least. */
  const spotOf = () => (isNarrow && run.level > 0 ? wordsIn(placeOf(run), width, height, Boolean(run.clear || zoneBadge)) : null);
  /** The five potions, while one is rolled for, and until you go on. */
  const potion = beat?.what === 'potion' ? beat.id : !moment && !looking ? last?.beats.find(({ what }) => what === 'potion')?.id : null;
  const line = moment ? null : ask?.kind === 'catch' ? ask : null;
  // On a phone lying down the badges lie where it would stand, so there it shows beside the fish, and only while it is thrown.
  const cast = beat?.type === 'cast' ? beat : line?.last;
  /** The special badge that lies here, null without one, and undefined where there are none: in the clearing. */
  const zoneBadge = run.level > 0 ? run.badges?.[placeOf(run)] ?? null : undefined;
  /** Words need room. Without it what waits at the side is a sign, and what goes on is one word. */
  const hasRoom = !isSmall && width >= 1180;
  const asSigns = !hasRoom || (width < 1700 && aside.length + moves.length > 3);
  const isTight = !hasRoom && rest.length > 0;
  const button = (choice) => ({ color: COLOR[choice], 'aria-disabled': isBusy, 'aria-label': labelOf(choice, run), onClick: () => (choice === 'home' ? !isBusy && setLeaving(true) : choose(choice)), children: isTight ? SHORT[choice] : labelOf(choice, run) });
  const letters = isNarrow ? (width < 380 ? 20 : 22) * (rest.length > 1 && aside.length ? 0.86 : 1) : isLow ? 20 : 24;
  const signs = aside.map((choice) => <Round key={choice} icon={ASIDE[choice]} isOn={choice === 'sacrifice'} label={labelOf(choice, run)} aria-disabled={isBusy} onClick={() => choose(choice)} />);

  return (
    <div className={`cl-page${isBusy ? ' is-busy' : ''}${run.clear ? ' has-clear' : ''}${isAsking ? ' is-asking' : ''}${run.vulnerable || run.shell || run.potion || run.milk ? ' has-states' : ''}`}>
      {shut && !(note && tale) && <p className="cl-shut">{shut}</p>}
      {isBusy && <button type="button" className="cl-tap" onClick={hurry} aria-label="Go on" tabIndex={-1} />}
      {tale && !(isPlain && !note) && (tale.place ? <Arrival key={tale.title} {...tale} note={note} big={!isNarrow && !isLow} /> : <Tale key={tale.title + tale.lines.join()} {...tale} note={note} big={!isNarrow && !isLow} atTop={ask?.kind === 'ally'} spot={isNarrow && !ask && zoneBadge !== undefined ? wordsIn(placeOf(run), width, height, Boolean(run.clear || zoneBadge)) : null} hasCards={answers.some((choice) => cardOf(choice, run))}>{line && <Line on={line.on} />}{potion && <Potions got={potion} />}{ask && <div className="cl-answers">{answers.map((choice, i) => <Answer key={choice} label={tale.labelOf(choice)} card={cardOf(choice, run)} size={letters * 0.8} color={COLOR[choice] ?? (i || EQUAL.includes(ask.kind) ? 'brown' : 'red')} onClick={() => choose(choice)} />)}{isNarrow && waiting.map((choice) => <Plaque key={choice} size={letters * 0.8} color={COLOR[choice]} onClick={() => choose(choice)}>{labelOf(choice, run)}</Plaque>)}</div>}</Tale>)}
      {beat?.type === 'chance' && <Rolled key={moment.id ?? JSON.stringify(beat)} {...rolled(beat, run.zone)} ms={moment.ms} spot={spotOf()} />}
      {beat?.what === 'potion' && <Panel className="cl-tale cl-rolled"><Carved as="h2" size={24}>{`${ALLIES.jinney.name} rolls 1d5`}</Carved><Potions got={potion} ms={moment.ms} /></Panel>}
      {clash && <div className="cl-clash" key={clash.i} style={clashAt(run, width, height)}><Clash {...clash} size={isNarrow || isLow ? 74 : 104} /><p>{clash.i + 1} of {clash.count}</p></div>}
      {beat?.type === 'bait' && <div className="cl-clash" style={clashAt(run, width, height)}><Bait {...beat} size={isSmall ? 78 : 112} ms={moment.ms} /></div>}
      {cast && !looking && !(isLow && line) && <div className={`cl-clash is-line${moment ? '' : ' is-rest'}`} key={line ? 'rest' : 'cast'} style={isLow ? { left: '66%', top: '64%' } : clashAt(run, width, height)}><Cast cast={cast} size={castSize(width, isSmall)} ms={moment?.ms} /></div>}
      {!looking && told?.loot.length > 0 && (tale || ['throw', 'paths', 'flight'].includes(moment?.kind)) && <Found run={run} loot={told.loot} isGoing={isBusy} />}
      <p className="ad-hide" aria-live="polite">{tale ? aloud(tale) : ''}</p>

      {looking ? <Looking pan={pan} onClose={() => setLooking(false)} /> : (
        <footer className="cl-bar">
          <div className="cl-tools">
            {onBack && <Round icon="back" label="Menu" onClick={onBack} />}
            <Round icon="map" label="Look at the whole map" aria-disabled={isBusy} onClick={() => !isBusy && setLooking(true)} />
            {!isNarrow && !isLow && <Sound sound={sound} />}
            {run.ally && <Support key={run.ally} run={run} size={isLow ? 42 : isNarrow ? 40 : 54} />}
            {isLow && signs}
          </div>
          <div className="cl-hero">
            <Power value={now.power} size={isLow ? 54 : isNarrow ? 62 : 78} />
            <div><span className="cl-name"><Carved as="h1" size={isNarrow || isLow ? 20 : 25}>{hero.name}</Carved>{run.level > 0 && <span className="cl-where">{ZONE_NAMES[run.zone]} {run.level}</span>}{(run.vulnerable || run.shell || run.potion || run.milk > 0) && <span className="cl-states">{run.potion && <State kind="potion" title={POTIONS[run.potion].says}>{POTIONS[run.potion].name}</State>}{run.milk > 0 && <State kind="milk" title="A Heart back, in the Woods">Milk</State>}{run.vulnerable && <Vulnerable />}{run.shell && <State kind="shell" title="Takes the first blow of a fight for you">Shell</State>}</span>}</span><Hearts now={now.hearts} full={run.full} lost={moment?.beat?.type === 'hurt' ? moment.beat.n : 0} whose={hero.name} /></div>
          </div>
          <nav className="cl-actions" aria-label="What to do">
            {asSigns && !isLow && signs}
            {!asSigns && aside.map((choice) => <Plaque key={choice} size={letters * 0.8} {...button(choice)} />)}
            {rest.map((choice) => <Plaque key={choice} size={letters * 0.86} {...button(choice)} />)}
            {main && <Plaque key="main" size={letters * 1.12} className="is-main" autoFocus {...button(main)} />}
          </nav>
          <button type="button" className="cl-haul" onClick={() => haul.length && setOpen(true)} aria-label={`Your haul: ${haul.length} kinds of things`}>
            {haul.length ? <Loot entries={haul} /> : <span className="cl-none">Nothing found yet</span>}
          </button>
        </footer>
      )}
      {isLeaving && !isBusy && (
        <div className="cl-over" role="dialog" aria-label="Go home?" onClick={() => setLeaving(false)}>
          <Panel onClick={(e) => e.stopPropagation()}>
            <Carved as="h2" size={30}>Go home?</Carved>
            <p>{!haul.length ? `${hero.name} has found nothing yet, and this climb would be over.` : isShamed(run) ? `${hero.name} won no fight on this level, so everything stays behind.` : `${hero.name} keeps everything, and this climb is over.`}</p>
            {haul.length > 0 && <Loot entries={haul} crossed={isShamed(run)} />}
            <div className="cl-answers"><Plaque color="slate" size={22} onClick={() => setLeaving(false)}>Not yet</Plaque><Plaque color="red" size={22} onClick={() => { setLeaving(false); choose('home'); }}>Go home</Plaque></div>
          </Panel>
        </div>
      )}
      {isOpen && (
        <div className="cl-over" role="dialog" aria-label="Your haul" onClick={() => setOpen(false)}>
          <Panel><Carved as="h2" size={30}>Your haul</Carved><Loot entries={haul} words /><Plaque color="slate" size={20}>Close</Plaque></Panel>
        </div>
      )}
    </div>
  );
}
