/** The page of a run: the board, your hero in the land they are in, and what you can do. A fight has Fight.jsx instead. */

import { useEffect, useRef, useState } from 'react';
import { HEROES } from '../data/heroes.js';
import { LEVELS, ZONES, ZONE_NAMES } from '../data/swamp.js';
import { KINDS, choices } from '../rules/run.js';
import { badgeArt, smallZoneArt, wideOf } from './art.js';
import Board from './Board.jsx';
import { HeroImage, Loot, Medal, MenuButton, Plate, Stand, Vulnerable } from './Parts.jsx';
import { aloud, story, victory } from './words.js';

const WAITING = {
  start: { title: 'The clearing', lines: ['Three paths lead into the Swamp. You never know which one you will end up on.'], loot: [] },
  zone: { title: 'What is here?', lines: ['Roll for Fight, Explore or Treasure.'], loot: [] },
  clear: { title: 'Zone clear', lines: ['Where to now?'], loot: [] },
};

const labelOf = (choice, run) => ({
  roll: 'Roll',
  across: 'Another zone here',
  home: 'Go home',
  advance: run.level === 0 ? 'Enter the Swamp' : run.level === LEVELS ? 'Go to the temple' : `Climb to level ${run.level + 1}`,
}[choice]);

/** The roll for a zone: the three badges flash by until one lands. */
function Spinner({ landed }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (landed) return undefined;
    const timer = setInterval(() => setAt((now) => (now + 1) % KINDS.length), 85);
    return () => clearInterval(timer);
  }, [landed]);
  return <div className={`cl-spin${landed ? ' has-landed' : ''}`}><img src={badgeArt(landed ?? KINDS[at])} alt="" /></div>;
}

/** The three badges of a zone. One that is done moves over to the right. */
const Badges = ({ done }) => KINDS.map((kind, i) => {
  const isDone = done.includes(kind);
  const place = KINDS.slice(0, i).filter((other) => done.includes(other) === isDone).length;
  return <img key={kind} className={`cl-badge${isDone ? ' is-done' : ''}`} style={{ '--place': place }} src={badgeArt(kind)} alt={`${kind}${isDone ? ', done' : ''}`} />;
});

const Tale = ({ badge, title, lines, loot, note }) => (
  <div className={`cl-tale${badge ? ' has-badge' : ''}`}>
    {badge && <img src={badgeArt(badge)} alt="" />}
    <h2>{title}</h2>
    {lines.map((line) => <p key={line}>{line}</p>)}
    {loot.length > 0 && <Loot entries={loot.map(({ item, n }) => [item, n])} words />}
    {note && <p className="is-note">{note}</p>}
  </div>
);

export default function Climb({ run, last, moment, choose, onBack }) {
  const map = useRef(null);
  /** You come back here from a fight you won. */
  const won = last?.choice === 'attack';
  const tale = won ? { badge: run.clear, ...victory(last) } : (last && story(last)) ?? WAITING[run.level === 0 ? 'start' : run.clear ? 'clear' : 'zone'];

  const open = choices(run);
  const main = open.includes('advance') ? 'advance' : open[0];
  const rest = open.filter((choice) => choice !== main);
  const haul = Object.entries(run.haul);
  const row = run.level ? ZONES.map((zone) => `${run.level}${zone}`) : ['start'];
  const rolling = moment?.kind === 'rolling' || moment?.kind === 'landed';

  return (
    <div className="cl-page">
      <aside><h1 className="ad-ink">The Swamp</h1><Board run={run} /></aside>

      <header>
        {run.level > 0 && <Medal word="Level" n={run.level} />}
        <span className="cl-where ad-ink">{run.level ? ZONE_NAMES[run.zone] : 'The clearing'}</span>
        <MenuButton onBack={onBack} />
      </header>

      <section className="cl-stage">
        {run.level > 0 && <Badges done={run.done} />}
        <Stand who="hero" wide={wideOf(run.hero)} className={moment?.kind === 'walking' ? 'is-walking' : 'is-arriving'} key={`${run.level}${run.zone}`} plate={
          <Plate name={HEROES[run.hero].name} hearts={run.hearts} full={HEROES[run.hero].hearts} power={run.power}>{run.vulnerable && <Vulnerable />}</Plate>
        }><HeroImage id={run.hero} className="does-breathe" /></Stand>
        {rolling && <Spinner landed={moment.what} />}
        {!moment && <Tale key={tale.title + tale.lines.join()} {...tale} />}
        {run.clear && !moment && <img className="cl-cleared" src={badgeArt(run.clear)} alt={run.clear === 'full' ? 'Full clear' : 'Clear'} />}
      </section>

      <p className="ad-hide" aria-live="polite">{moment ? '' : aloud(tale)}</p>

      <div className="cl-bag"><h2>Haul</h2>{haul.length ? <Loot entries={haul} /> : <p>Nothing yet</p>}</div>
      <nav className="ad-actions" aria-label="What to do">
        {rest.map((choice) => <button key={choice} type="button" className="ad-btn is-quiet" aria-disabled={Boolean(moment)} onClick={() => choose(choice)}>{labelOf(choice, run)}</button>)}
        <button key="main" type="button" className="ad-btn is-large" autoFocus={won} aria-disabled={Boolean(moment)} onClick={() => choose(main)}>{labelOf(main, run)}</button>
      </nav>

      <button type="button" className="cl-strip" onClick={() => map.current.showModal()}>
        {row.map((id) => <i key={id} className={id === `${run.level}${run.zone}` || id === 'start' ? 'is-here' : run.seen.includes(id) ? 'is-seen' : ''} style={{ backgroundImage: `url(${smallZoneArt(id)})` }} />)}
        <b>Map</b>
      </button>
      <dialog ref={map} className="cl-map" aria-label="Map" onClick={() => map.current.close()}>
        <Board run={run} />
        <button type="button" className="ad-btn">Back to the climb</button>
      </dialog>
    </div>
  );
}
