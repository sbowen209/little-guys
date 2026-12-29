/**
 * The page of a climb. Either the whole map is in view, and you choose, or you are in a zone, and three giant tokens say what you will do there.
 * What happens then shows itself over it, see Show.jsx, and moments.js says when. A fight has Fight.jsx instead.
 */

import { useEffect, useState } from 'react';
import { ALLIES } from '../data/allies.js';
import { HEROES } from '../data/heroes.js';
import { LEVELS } from '../data/swamp.js';
import { choices, isShamed, levelAbove, mayAdvance, unseen } from '../rules/run.js';
import { pictureUrl, smallZoneArt } from './art.js';
import Board from './Board.jsx';
import { Carved, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Bait, Cast, Line } from './Line.jsx';
import { AGAIN, isWide, nameOfPlace, placeOf } from './moments.js';
import { ASK_PICTURES, askPicture, cardOf, heroPicture } from './props.js';
import { Loot, Plate, Sound } from './Parts.jsx';
import { Roulette } from './Roulette.jsx';
import { Affix, Banner, BigHearts, Bush, Chest, Cleared, Defeated, Mini, Note, Onward, Sheet, Won } from './Show.jsx';
import Side from './Side.jsx';
import { War } from './War.jsx';
import { threeOf } from './wheels.js';
import { question, whyNotUp } from './words.js';
import ZoneSheet from './ZoneSheet.jsx';

/** The tokens lie there for a moment before the light goes round. */
const RESTS = 750;
/** And before chance decides who supports you, the camera goes out to the whole map. */
const GOES_OUT = 1500;
const labelOf = (choice, run) => ({
  roll: 'Go on',
  across: 'Stay on this level',
  home: 'Return home',
  trader: 'Back to the trader',
  whirl: 'Whirlwind',
  milk: 'Drink the milk',
  guide: run.potion === 'intuition' && !(ALLIES[run.ally]?.guides && !run.used.guide) ? 'Drink Intuition' : 'Choose the zone',
  tell: 'Ask Joyce',
  fence: 'Another Treasure',
  sense: 'Sense another',
  sense_more: 'Sense how much',
  sacrifice: 'Again, for a Heart',
  reroll: run.luck > 1 ? `Try your luck (${run.luck})` : 'Try your luck',
  advance: run.level === 0 ? 'Embark' : levelAbove(run) > LEVELS ? 'To the temple' : 'Explore deeper',
}[choice]);
const COLOR = { roll: 'green', across: 'slate', home: 'slate', advance: 'green', trader: 'brown', reroll: 'gold', sacrifice: 'red', whirl: 'blue', milk: 'blue', guide: 'brown', tell: 'violet', cast: 'green', let_go: 'slate', slip: 'slate', face: 'red', steer_0: 'slate', leave: 'slate', keep: 'slate', take: 'green', buy: 'green', rest: 'green', hide: 'green', retire: 'green', fork_across: 'slate', fork_advance: 'green' };
/** Among these no answer is the first one. */
const EQUAL = ['opponent', 'pick_treasure', 'riddle', 'trader', 'steer', 'where', 'call_fish'];

/** One answer: words on a plaque, or a card with what it is about. */
function Answer({ label, card, color, size, onClick }) {
  if (!card) return <Plaque size={size} color={color} onClick={onClick}>{label}</Plaque>;
  const { pictures, becomes, count, note, isMap } = card;
  return (
    <button type="button" className="kt-plaque is-brown cl-card" onClick={onClick}>
      <span className={`cl-pics${isMap ? ' is-map' : ''}`}>{pictures.map(([kind, id], i) => <span key={kind + id}>{becomes && i > 0 && <i aria-hidden="true" />}<img src={kind === 'zone' ? smallZoneArt(id) : pictureUrl([kind, id])} alt="" draggable="false" />{count > 0 && <em aria-hidden="true">{count}</em>}</span>)}</span>
      <b>{label}</b>{note && <small>{note}</small>}
    </button>
  );
}

/** Five in a row have to fit on a phone. */
const castSize = (width, isSmall) => Math.min(isSmall ? 56 : 84, (width - 60) / 5 - 8);

/** What lies open: the treasure map, the chest, or whoever fell. There is one treasure map on the page, by its key: so it stays open when a question follows on it. */
function openOf({ page, step, waits, again }, run, choose, goOn) {
  const foot = waits ? <Onward again={again} labelOf={(choice) => labelOf(choice, run)} onAgain={choose} onGo={goOn} /> : null;
  if (page.kind === 'chest') return <Chest key="chest" page={page} isOpen={step === 'reads' || !step}>{foot}</Chest>;
  if (page.kind === 'won') return <Won key="won" page={page}>{foot}</Won>;
  return <Sheet key="map" page={page}>{foot}</Sheet>;
}

/** A question, on the treasure map. */
function askingOf(run, last, open, choose, { width, isNarrow, isLow }) {
  const { ask } = run;
  const { title, just, lines, loot, labelOf: answerOf } = question(run, last?.page);
  const size = isNarrow || isLow ? 17 : 20;
  const again = open.filter((choice) => AGAIN.includes(choice));
  return (
    <Sheet key="map" isAsking className={`is-${ask.kind}`} just={just} page={{ title, picture: askPicture(run) ?? ASK_PICTURES[ask.kind], intro: null, lines, loot }}>
      {ask.kind === 'catch' && <Line on={ask.on} />}
      {ask.kind === 'catch' && ask.last && <div className="sh-cast"><Cast cast={ask.last} size={castSize(width, isNarrow || isLow) * 0.8} /></div>}
      <div className="cl-answers">
        {open.filter((choice) => !again.includes(choice)).map((choice, i) => <Answer key={choice} label={answerOf(choice)} card={cardOf(choice, run)} size={size} color={COLOR[choice] ?? (i || EQUAL.includes(ask.kind) ? 'brown' : 'green')} onClick={() => choose(choice)} />)}
        {again.map((choice) => <Plaque key={choice} size={size} color={COLOR[choice]} onClick={() => choose(choice)}>{labelOf(choice, run)}</Plaque>)}
      </div>
    </Sheet>
  );
}

/** The three of this zone, giant, and what can be done before the light goes round. If there is nothing, it goes by itself. */
function Three({ run, open, choose, isFresh }) {
  const more = open.filter((choice) => choice !== 'roll' && !(AGAIN.includes(choice) && !isFresh));
  const waits = more.length > 0;
  const { isNarrow, isLow } = useScreen();
  useEffect(() => {
    if (waits) return undefined;
    const timer = setTimeout(() => choose('roll'), RESTS);
    return () => clearTimeout(timer);
  }, [waits, choose]);
  return (
    <>
      <Roulette wheel={{ rows: [{ tokens: threeOf(run, placeOf(run)), pick: 0 }] }} caption />
      {waits && <nav className="cl-below">{more.map((choice) => <Plaque key={choice} color={COLOR[choice]} size={isLow ? 16 : isNarrow ? 18 : 20} onClick={() => choose(choice)}>{labelOf(choice, run)}</Plaque>)}<Plaque color="green" size={isLow ? 19 : isNarrow ? 22 : 26} className="is-main" autoFocus onClick={() => choose('roll')}>{labelOf('roll', run)}</Plaque></nav>}
    </>
  );
}

/** The whole map is in view: what you can do. A way that is not open says why. */
function Ways({ run, open, choose, setLeaving }) {
  const { isNarrow, isLow } = useScreen();
  const size = isNarrow || isLow ? 19 : 25;
  const button = (choice, more) => <Plaque key={choice} color={COLOR[choice]} size={size} onClick={() => choose(choice)} {...more}>{labelOf(choice, run)}</Plaque>;
  const aside = open.filter((choice) => !['advance', 'across', 'home'].includes(choice) && !AGAIN.includes(choice)).map((choice) => button(choice, { size: size * 0.85, className: 'is-aside' }));
  if (run.level === 0) return <nav className="cl-ways is-start">{aside}{button('advance', { size: size * 1.3, className: 'is-main', autoFocus: true })}</nav>;
  const shut = whyNotUp(run);
  const stays = run.mustStay && unseen(run).length ? 'The paths ahead have shifted: first you have to see another zone of this level.' : null;
  const why = shut ?? stays ?? (unseen(run).length ? null : 'You have seen all three zones of this level.');
  return (
    <nav className="cl-ways" aria-label="What next?">
      {!isLow && <Carved as="h2" size={isNarrow ? 26 : 34}>{run.clear === 'full' ? 'Full clear' : 'Zone clear'}</Carved>}
      {why && <p>{why}</p>}
      {aside}
      {button('advance', { className: 'is-main', 'aria-disabled': !open.includes('advance'), autoFocus: mayAdvance(run) })}
      {button('across', { 'aria-disabled': !open.includes('across') })}
      {button('home', { 'aria-disabled': !open.includes('home'), onClick: () => open.includes('home') && setLeaving(true) })}
    </nav>
  );
}

export default function Climb({ run, last, moment, choose, hurry, goOn, looking, setLooking, sound, onBack }) {
  const screen = useScreen();
  const { width, isNarrow, isLow } = screen;
  const isSmall = isNarrow || isLow;
  const [reading, setReading] = useState(null);
  /** Going home ends the climb, so it is asked once more. */
  const [isLeaving, setLeaving] = useState(false);
  const all = choices(run);
  // Support comes by itself: it is the first thing of every climb.
  const isDue = !moment && all[0] === 'support';
  useEffect(() => {
    if (!isDue) return undefined;
    const timer = setTimeout(() => choose('support'), GOES_OUT);
    return () => clearTimeout(timer);
  }, [isDue, choose]);

  const now = moment?.now ?? run;
  const place = moment?.now?.place ?? placeOf(run);
  const wide = looking || (moment ? moment.wide : isWide(run));
  const { kind, page, wheel } = moment ?? {};
  /** What can be used from the bottom left at this moment. */
  const open = moment ? (moment.waits ? moment.again : []) : isDue ? [] : all;
  const isResting = !moment && !isDue && !looking;
  const isReading = wide && (isResting || looking) ? reading : null;
  const hero = HEROES[run.hero];
  const haul = Object.entries(run.haul);
  const isBusy = Boolean(moment) && !moment.waits;
  const hasBoard = (wide && kind !== 'out') || kind === 'dive';
  const isDark = kind && !['out', 'dive', 'paths', 'walk', 'banner', 'back', 'defeated'].includes(kind);

  return (
    <div className={`cl-page${wide ? ' is-wide' : ''}`} data-kind={kind}>
      {hasBoard && <Board run={run} moment={moment} place={kind === 'dive' ? moment.to : place} reading={isReading} onRead={isResting || looking ? setReading : null} isLeaving={kind === 'dive'} />}
      {(isDark || (isResting && (run.ask || !wide))) && <div className={`sh-veil${isResting && !run.ask ? ' is-light' : ''}`} />}

      {/* What lies open stays there while chance has its say, or a Heart breaks. */}
      {page && !['bait', 'cast'].includes(kind) && openOf(moment, run, choose, goOn)}
      {page && !moment.step && !['bait', 'cast'].includes(kind) && <div className="sh-veil is-over" />}
      {kind === 'tokens' && <Roulette key={moment.nth} wheel={{ rows: [{ tokens: moment.tokens, pick: moment.pick }], rule: moment.why }} ms={moment.ms} isSettled={moment.isSettled} caption />}
      {kind === 'roulette' && <Roulette key={moment.nth} wheel={wheel} ms={moment.ms} isSettled={moment.isSettled} caption />}
      {kind === 'mini' && <Mini token={wheel.rows[0].tokens[wheel.rows[0].pick]} ms={moment.ms} />}
      {kind === 'harm' && (wheel ? <Roulette key={moment.nth} wheel={wheel} ms={moment.ms} isSettled><BigHearts n={moment.n} /><p className="ro-verdict is-bad is-now">{moment.text}</p></Roulette> : <Note isBad><BigHearts n={moment.n} /><p>{moment.text}</p></Note>)}
      {kind === 'gain' && (wheel ? <Roulette key={moment.nth} wheel={wheel} ms={moment.ms} isSettled><BigHearts n={moment.n} isGain /><p className="ro-verdict is-good is-now">{moment.text}</p></Roulette> : <Note isGood><BigHearts n={moment.n} isGain /><p>{moment.text}</p></Note>)}
      {kind === 'note' && <Note title={moment.title}><p>{moment.text}</p></Note>}
      {kind === 'banner' && <Banner key={moment.nth} {...moment} />}
      {kind === 'affix' && <Affix id={moment.id} />}
      {kind === 'bush' && <Bush enemy={moment.enemy} ms={moment.ms} />}
      {kind === 'clear' && <Cleared how={moment.how} />}
      {kind === 'defeated' && <Defeated picture={heroPicture(run, moment)} place={place} ms={moment.ms} />}
      {kind === 'clash' && <div className="ro-page is-small" key={moment.nth}><Carved as="h2" size={isSmall ? 26 : 36}>{`Bramble ${moment.beat.i + 1} of ${moment.beat.count}`}</Carved><War roll={{ ...moment.beat, winner: moment.beat.lost ? 'enemy' : 'hero' }} ms={moment.ms} size={isSmall ? 96 : 150} /></div>}
      {(kind === 'bait' || kind === 'cast') && <Sheet key="map" page={{ ...page, picture: kind === 'bait' ? ASK_PICTURES.fishing : page.picture, title: kind === 'bait' ? 'Fishing' : page.title, lines: [], intro: null }}><div className="sh-cast" key={moment.nth}>{kind === 'bait' ? <Bait {...moment.beat} size={isSmall ? 90 : 128} ms={moment.ms} /> : <Cast cast={moment.beat} size={castSize(width, isSmall)} ms={moment.ms} />}</div></Sheet>}

      {isResting && run.ask && askingOf(run, last, open, choose, screen)}
      {isResting && !run.ask && !wide && <Three key={`${place}${run.done.length}`} run={run} open={open} choose={choose} isFresh={!last} />}
      {isResting && !run.ask && wide && <Ways run={run} open={open} choose={choose} setLeaving={setLeaving} />}
      {isResting && !run.ask && wide && !isReading && !isLow && <p className="cl-hint">Press a zone to see what it can have in store.</p>}
      {isReading && <ZoneSheet key={isReading} id={isReading} run={run} onClose={() => setReading(null)} />}

      {isBusy && <button type="button" className="cl-tap" onClick={hurry} aria-label="Go on" tabIndex={-1} />}

      {/* Held upright the map has the names of the zones right below this, and your hero on it. */}
      <header className="cl-top">
        <Plate who="mine" name={hero.name} hearts={now.hearts} full={run.full} power={now.power} lost={kind === 'harm' ? moment.n : 0} gained={kind === 'gain' ? moment.n : 0} size={isNarrow ? 20 : isLow ? 20 : 30}>{!(hasBoard && isNarrow && !isLow) && <span className="cl-where">{nameOfPlace(place)}</span>}</Plate>
      </header>
      <div className="cl-tools">
        {onBack && <Round icon="back" label="Menu" onClick={onBack} />}
        {!wide && <Round icon="map" label="Look at the whole map" aria-disabled={!isResting && !moment?.waits} onClick={() => { if (isResting) { setReading(null); setLooking(true); } }} />}
        <Sound sound={sound} />
      </div>
      <Side run={run} haul={now.haul} open={open} onUse={choose} />
      {looking && <Plaque color="green" size={isSmall ? 20 : 24} className="cl-return" onClick={() => setLooking(false)}>Back</Plaque>}

      {isLeaving && isResting && (
        <div className="cl-over" role="dialog" aria-label="Return home?" onClick={() => setLeaving(false)}>
          <Panel onClick={(e) => e.stopPropagation()}>
            <Carved as="h2" size={30}>Return home?</Carved>
            <p>{!haul.length ? `${hero.name} has found nothing yet, and this climb would be over.` : isShamed(run) ? `${hero.name} won no fight on this level, so everything stays behind.` : `${hero.name} keeps everything, and this climb is over.`}</p>
            {haul.length > 0 && <Loot entries={haul} crossed={isShamed(run)} />}
            <div className="cl-answers"><Plaque color="slate" size={22} onClick={() => setLeaving(false)}>Not yet</Plaque><Plaque color="red" size={22} onClick={() => { setLeaving(false); choose('home'); }}>Return home</Plaque></div>
          </Panel>
        </div>
      )}
      <p className="ad-hide" aria-live="polite">{moment ? sayMoment(moment) : isResting && run.ask ? question(run, last?.page).lines.join(' ') : ''}</p>
    </div>
  );
}

/** For people who listen instead of look. */
function sayMoment({ kind, page, step, wheel, text, title, lines = [] }) {
  if (step === 'reads') return [page.title, page.intro, ...page.lines].filter(Boolean).join('. ');
  if (kind === 'roulette') return `${wheel.title} ${wheel.rule ?? ''} ${wheel.verdict ?? ''}`;
  return text ?? (title ? [title, ...lines].join('. ') : '');
}
