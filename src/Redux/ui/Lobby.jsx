/** Between cycles, and between the heroes of one: who can go, what everybody has brought home, the fishing log and what is half tamed. */
import { useState } from 'react';
import { Loot } from '../../Adventure/ui/Parts.jsx';
import FishLog from '../../Adventure/ui/FishLog.jsx';
import { Carved, Panel, Plaque, Round } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { shownAs } from '../../SquadBattler/ui/poses.js';
import { HEROES, LEVEL_COST } from '../data/heroes.js';
import { TAMES } from '../data/finds.js';
import { SUPPORTS } from '../data/things.js';
import { withMate } from '../rules/army.js';
import { goersOf, orderOf } from '../rules/book.js';
import FreeFishing from './FreeFishing.jsx';
import Tiers from './Tiers.jsx';
import { picture } from './looks.js';
import { nameOf } from './words.js';

const HOW = { home: 'Home safe', lost: 'Defeated', saved: 'Defeated, and carried home' };
export function Row({ hero, end, haul, exp, zone, wins, isLost }) {
  return (
    <li className={isLost ? 'is-lost' : ''}>
      <img src={picture(HEROES[hero].art)} alt="" />
      <span><b>{HEROES[hero].name}</b><small>{HOW[end]}. Zone {zone}, {wins} {wins === 1 ? 'fight' : 'fights'} won.</small></span>
      <Loot entries={[['exp', exp]]} /><Loot entries={Object.entries(haul)} crossed={isLost} />
    </li>
  );
}

const TABS = { heroes: 'Heroes', loot: 'Everything home', past: 'Past cycles', pond: 'Go fishing', fish: 'Fishing log', pets: 'Taming', tiers: 'Tiers and units' };
export default function Lobby({ book, onBegin, onChoose, onMove, onPardon, onStartOver, onFish, onBattle, onBack }) {
  const { isNarrow, isLow } = useScreen();
  const isSmall = isNarrow || isLow;
  const [tab, setTab] = useState('heroes');
  const [isSure, setSure] = useState(false);
  const haul = Object.entries(book.haul);
  const order = orderOf(book);
  const goers = goersOf(book);
  return (
    <div className={`rx-page rx-lobby ${tab === 'tiers' ? 'is-reading' : ''}`}>
      <header>
        <Carved as="h1" size={isSmall ? 34 : 62}>The Swamp</Carved>
        <p>Beta. Cycle {book.cycle}. {tab !== 'heroes' ? '' : goers.length ? 'Press a hero to leave them at home or take them along. The first one sets out first.' : 'Nobody goes yet. Press a hero to take them along.'}</p>
        <nav aria-label="What to look at">{Object.entries(TABS).map(([id, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}</nav>
      </header>
      <main>
        {tab === 'heroes' && (
          <ul className="rx-heroes">
            {order.map((id, at) => {
              const { name, art, wings } = HEROES[id];
              const isOut = book.out.includes(id);
              const turn = goers.indexOf(id) + 1;
              const now = book.heroes[id];
              return (
                <li key={id} className={turn ? '' : 'is-out'} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const who = e.dataTransfer.getData('text/plain'); if (order.includes(who)) onMove(who, at); }}>
                  <button type="button" className="rx-hero" disabled={isOut} aria-pressed={turn > 0} aria-label={`${name} goes`} draggable={!isOut} onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }} onClick={() => onChoose(id)}><img src={picture(art)} alt="" draggable="false" style={{ '--wings': wings }} /></button>
                  <b>{name}</b>
                  <small>{`Level ${now.level}, ${now.exp} of ${LEVEL_COST} EXP`}</small>
                  {isOut ? <><em>Sits this cycle out{book.kept[id] && ` with ${withMate(book.kept[id]).map(nameOf).join(' and ')}`}</em><Plaque size={isSmall ? 13 : 16} onClick={() => onPardon(id)}>Goes after all</Plaque></> : (
                    <div className="rx-turn">
                      <Round icon="back" label={`${name} earlier`} disabled={at === 0} onClick={() => onMove(id, at - 1)} />
                      {turn ? <strong aria-label={`Number ${turn}`}>{turn}</strong> : <em>At home</em>}
                      <Round icon="next" label={`${name} later`} disabled={at === order.length - 1} onClick={() => onMove(id, at + 1)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {tab === 'loot' && <Panel>{haul.length ? <Loot entries={haul} words /> : <p>Nothing yet. What comes home from a run is kept here.</p>}</Panel>}
        {tab === 'past' && <Panel>{book.past.length ? book.past.toReversed().map(({ cycle, rows }) => <section key={cycle} className="rx-past"><h2>Cycle {cycle}</h2><ul className="rx-rows">{rows.map((row) => <Row key={row.hero} {...row} />)}</ul></section>) : <p>The first cycle has not been yet.</p>}</Panel>}
        {tab === 'pond' && <FreeFishing onFish={onFish} />}
        {tab === 'fish' && <Panel><FishLog log={book.log} haul={book.haul} /></Panel>}
        {tab === 'tiers' && <Tiers />}
        {tab === 'pets' && <Panel><ul className="rx-taming">{Object.entries(TAMES).map(([id, { name, need }]) => { const n = book.taming[id] ?? 0; return <li key={id}><img src={picture(shownAs({ id }).art)} alt="" /><span><b>{name}</b><i style={{ '--to': `${(n / need) * 100}%`, '--from': `${(n / need) * 100}%` }}><u /></i><small>{n >= need ? 'Tame' : `${n} of ${need}`}</small></span></li>; })}</ul></Panel>}
      </main>
      <footer>
        {onBack && <Plaque size={isSmall ? 17 : 20} onClick={onBack}>Menu</Plaque>}
        {isSure ? <><Plaque size={isSmall ? 17 : 20} color="red" onClick={() => { setSure(false); onStartOver(); }}>Erase everything</Plaque><Plaque size={isSmall ? 17 : 20} onClick={() => setSure(false)}>Keep it</Plaque></> : <Plaque size={isSmall ? 17 : 20} onClick={() => setSure(true)}>Start over</Plaque>}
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
