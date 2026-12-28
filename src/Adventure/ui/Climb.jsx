/**
 * The page of a run. You are on the map, and the stage draws it: this is only the bar at the bottom, and a few words on the map.
 * A fight has Fight.jsx instead.
 */

import { useRef, useState } from 'react';
import { HEROES } from '../data/heroes.js';
import { LEVELS, ZONE_NAMES } from '../data/swamp.js';
import { choices } from '../rules/run.js';
import { Carved, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Hearts, Loot, Power, Vulnerable } from './Parts.jsx';
import { aloud, story, victory } from './words.js';

const labelOf = (choice, run) => ({
  roll: run.done.length ? 'Roll again' : 'Roll',
  across: 'Stay on this level',
  home: 'Go home',
  advance: run.level === 0 ? 'Enter the Swamp' : run.level === LEVELS ? 'To the temple' : `Climb to level ${run.level + 1}`,
}[choice]);
const COLOR = { roll: 'red', across: 'slate', home: 'slate', advance: 'green' };

/** What just happened, on a piece of leather. Things you found lie on top of it, large. */
const Tale = ({ title, lines, loot, note, big }) => (
  <Panel className={`cl-tale${loot.length ? ' has-loot' : ''}`}>
    {loot.length > 0 && <Loot entries={loot.map(({ item, n }) => [item, n])} words className="cl-found" />}
    <Carved as="h2" size={big ? 30 : 24}>{title}</Carved>
    {lines.map((line) => <p key={line}>{line}</p>)}
    {note && <p className="is-note">{note}</p>}
  </Panel>
);

/** The name of a zone, when you come in. */
const Arrival = ({ title, lines, big }) => (
  <div className="cl-arrival"><Carved as="h2" size={big ? 46 : 32}>{title}</Carved>{lines.map((line) => <p key={line}>{line}</p>)}</div>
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

export default function Climb({ run, last, moment, choose, hurry, looking, setLooking, pan, onBack }) {
  const { isNarrow, isLow, width } = useScreen();
  const [isOpen, setOpen] = useState(false);
  /** You come back here from a fight you won. */
  const won = last?.choice === 'attack';
  const told = won ? victory(last) : last ? story(last) : run.level === 0 ? { title: 'The clearing', place: true, lines: ['Three paths lead into the Swamp. You never know which one you will end up on.'], loot: [] } : null;
  const tale = moment || looking ? null : told;

  const open = choices(run);
  const main = open.includes('advance') ? 'advance' : open[0];
  const rest = open.filter((choice) => choice !== main);
  const haul = Object.entries(run.haul);
  const hero = HEROES[run.hero];
  const isBusy = Boolean(moment);
  const letters = isNarrow ? (width < 380 ? 18 : 20) : isLow ? 19 : 24;

  return (
    <div className={`cl-page${isBusy ? ' is-busy' : ''}`}>
      {isBusy && <button type="button" className="cl-tap" onClick={hurry} aria-label="Go on" tabIndex={-1} />}
      {tale && (tale.place ? <Arrival key={tale.title} {...tale} big={!isNarrow && !isLow} /> : <Tale key={tale.title + tale.lines.join()} {...tale} big={!isNarrow && !isLow} />)}
      <p className="ad-hide" aria-live="polite">{tale ? aloud(tale) : ''}</p>

      {looking ? <Looking pan={pan} onClose={() => setLooking(false)} /> : (
        <footer className="cl-bar">
          <div className="cl-tools">
            <Round icon="back" label="Menu" onClick={onBack} />
            <Round icon="map" label="Look at the whole map" aria-disabled={isBusy} onClick={() => !isBusy && setLooking(true)} />
          </div>
          <div className="cl-hero">
            <Power value={run.power} size={isLow ? 54 : isNarrow ? 62 : 78} />
            <div><span className="cl-name"><Carved as="h1" size={isNarrow || isLow ? 20 : 25}>{hero.name}</Carved>{run.level > 0 && <span className="cl-where">{ZONE_NAMES[run.zone]} {run.level}</span>}</span><Hearts now={run.hearts} full={hero.hearts} whose={hero.name} />{run.vulnerable && <Vulnerable />}</div>
          </div>
          <nav className="cl-actions" aria-label="What to do">
            {rest.map((choice) => <Plaque key={choice} color={COLOR[choice]} size={letters * 0.86} aria-disabled={isBusy} onClick={() => choose(choice)}>{labelOf(choice, run)}</Plaque>)}
            <Plaque key="main" color={COLOR[main]} size={letters * 1.12} className="is-main" autoFocus aria-disabled={isBusy} onClick={() => choose(main)}>{labelOf(main, run)}</Plaque>
          </nav>
          <button type="button" className="cl-haul" onClick={() => haul.length && setOpen(true)} aria-label={`Your haul: ${haul.length} kinds of things`}>
            {haul.length ? <Loot entries={haul} /> : <span className="cl-none">Nothing found yet</span>}
          </button>
        </footer>
      )}
      {isOpen && (
        <div className="cl-over" role="dialog" aria-label="Your haul" onClick={() => setOpen(false)}>
          <Panel><Carved as="h2" size={30}>Your haul</Carved><Loot entries={haul} words /><Plaque color="slate" size={20}>Close</Plaque></Panel>
        </div>
      )}
    </div>
  );
}
