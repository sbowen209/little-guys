/** Between cycles, and between the heroes of one: who can go, what everybody has brought home, the fishing log and what is half tamed. */
import { useState } from 'react';
import { Loot } from '../../Adventure/ui/Parts.jsx';
import FishLog from '../../Adventure/ui/FishLog.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { Runes } from '../../Runes/index.js';
import { HEROES } from '../data/heroes.js';
import { GAME, SUPPORTS } from '../data/things.js';
import { goersOf } from '../rules/book.js';
import FreeFishing from './FreeFishing.jsx';
import Levels from './Levels.jsx';
import Lineup from './Lineup.jsx';
import Stock from './Stock.jsx';
import Records, { RunTally } from './Tally.jsx';
import Taming from './Taming.jsx';
import Tiers from './Tiers.jsx';
import Upgrades from './Upgrades.jsx';
import { picture, thing } from './looks.js';

const HOW = { home: 'Home safe', lost: 'Defeated', saved: 'Defeated, and carried home' };
export function Row({ hero, end, haul, exp, zone, wins, isLost, isClear, prize, tally }) {
  return (
    <li className={isLost ? 'is-lost' : ''}>
      <img src={picture(HEROES[hero].art)} alt="" />
      <span><b>{HEROES[hero].name}</b><small>{isClear ? 'All the way to the Temple' : `${HOW[end]}. Zone ${zone}`}, {wins} {wins === 1 ? 'fight' : 'fights'} won.</small>{prize && <small className="rx-prize">{`The wheel: ${prize}`}</small>}</span>
      <Loot entries={[['exp', exp]]} /><Loot entries={Object.entries(haul)} crossed={isLost} />
      <RunTally tally={tally} isShort />
    </li>
  );
}

const TABS = { heroes: 'Heroes', loot: 'Everything home', levels: 'EXP and levels', past: 'Past cycles', records: 'Records', pond: 'Go fishing', fish: 'Fishing log', pets: 'Taming', upgrades: 'Upgrades', tiers: 'Tiers and units', runes: 'Runes' };
/** `sign` says which save this is. Without `onStartOver` it cannot be erased. */
export default function Lobby({ book, onBegin, onChoose, onMove, onPardon, onStartOver, onFish, onToggle, onStock, onExp, onBattle, onBack, sign = null }) {
  const { isNarrow, isLow } = useScreen();
  const isSmall = isNarrow || isLow;
  const [tab, setTab] = useState('heroes');
  const [isSure, setSure] = useState(false);
  const goers = goersOf(book);
  return (
    <div className={`rx-page rx-lobby ${tab === 'tiers' ? 'is-reading' : ''} ${tab === 'heroes' ? 'is-home' : ''}`}>
      <header>
        <div className="rx-name"><img src={thing('crest')} alt="" draggable="false" /><Carved as="h1" size={isSmall ? 34 : 62}>{GAME}</Carved></div>
        {sign}
        <p>Beta. Cycle {book.cycle}. {tab !== 'heroes' ? '' : goers.length ? 'Press a hero to leave them at home or take them along. The first one sets out first.' : 'Nobody goes yet. Press a hero to take them along.'}</p>
        <nav aria-label="What to look at">{Object.entries(TABS).map(([id, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}</nav>
      </header>
      <main>
        {tab === 'heroes' && (
          <Lineup book={book} isSmall={isSmall} onChoose={onChoose} onMove={onMove} onPardon={onPardon} />
        )}
        {tab === 'loot' && <Panel><Stock haul={book.haul} onStock={onStock} /></Panel>}
        {tab === 'levels' && <Panel><Levels book={book} onExp={onExp} /></Panel>}
        {tab === 'past' && <Panel>{book.past.length ? book.past.toReversed().map(({ cycle, rows }) => <section key={cycle} className="rx-past"><h2>Cycle {cycle}</h2><ul className="rx-rows">{rows.map((row) => <Row key={row.hero} {...row} />)}</ul></section>) : <p>The first cycle has not been yet.</p>}</Panel>}
        {tab === 'records' && <Panel><Records book={book} /></Panel>}
        {tab === 'pond' && <FreeFishing onFish={onFish} />}
        {tab === 'fish' && <Panel><FishLog log={book.log} haul={book.haul} /></Panel>}
        {tab === 'tiers' && <Tiers />}
        {tab === 'runes' && <Runes isInside />}
        {tab === 'pets' && <Panel><Taming book={book} /></Panel>}
        {tab === 'upgrades' && <Panel><p className="is-note">Switch on what you have. What each of them does is still to come.</p><Upgrades book={book} onToggle={onToggle} /></Panel>}
      </main>
      <footer>
        {onBack && <Plaque size={isSmall ? 17 : 20} onClick={onBack}>Menu</Plaque>}
        {/* The canon save cannot be erased from here. */}
        {!onStartOver ? null : isSure ? <><Plaque size={isSmall ? 17 : 20} color="red" onClick={() => { setSure(false); onStartOver(); }}>Erase everything</Plaque><Plaque size={isSmall ? 17 : 20} onClick={() => setSure(false)}>Keep it</Plaque></> : <Plaque size={isSmall ? 17 : 20} onClick={() => setSure(true)}>Start over</Plaque>}
        <Plaque color="red" size={isSmall ? 20 : 26} className="rx-tobattle" onClick={onBattle}>Free battle</Plaque>
        <Plaque color="green" size={isSmall ? 24 : 34} className="is-main" autoFocus disabled={!goers.length} onClick={onBegin}>Begin the cycle</Plaque>
      </footer>
    </div>
  );
}

/** Everybody has been. */
export function CycleOver({ book, onNext }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="rx-page rx-over">
      <header><Carved as="h1" size={isNarrow || isLow ? 34 : 60}>{`Cycle ${book.cycle} is over`}</Carved></header>
      <main><Panel><ul className="rx-rows">{book.rows.map((row) => <Row key={row.hero} {...row} />)}</ul><p className="is-note">Support this cycle: {Object.entries(book.supported).map(([hero, id]) => `${SUPPORTS[id].name} for ${HEROES[hero].name}`).join(', ')}.</p></Panel></main>
      <footer><Plaque color="green" size={isNarrow || isLow ? 24 : 34} className="is-main" autoFocus onClick={onNext}>Next cycle</Plaque></footer>
    </div>
  );
}
