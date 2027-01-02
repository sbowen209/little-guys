/** Between cycles: the title, who sets out, and every page of The Farm and of Records. And how a cycle went, once it is over. */
import { Loot } from '../../Adventure/ui/Parts.jsx';
import FishLog from '../../Adventure/ui/FishLog.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { idOf } from '../../Adventure/data/sigils.js';
import { Runes } from '../../Runes/index.js';
import { HEROES } from '../data/heroes.js';
import { PAGES } from '../data/pages.js';
import { SUPPORTS } from '../data/things.js';
import { sigilsOf } from '../rules/book.js';
import FreeFishing from './FreeFishing.jsx';
import Levels from './Levels.jsx';
import Stock from './Stock.jsx';
import Records, { RunTally } from './Tally.jsx';
import Taming from './Taming.jsx';
import Stage, { Back } from './Title.jsx';
import Upgrades from './Upgrades.jsx';
import { picture } from './looks.js';

const HOW = { home: 'Home safe', lost: 'Defeated', saved: 'Defeated, and carried home' };
export function Row({ hero, end, haul, exp, zone, wins, isLost, isClear, prize, tally, void: depth }) {
  return (
    <li className={isLost ? 'is-lost' : ''}>
      <img src={picture(HEROES[hero].art)} alt="" />
      <span><b>{HEROES[hero].name}</b><small>{isClear ? 'All the way to the Temple' : `${HOW[end]}. Zone ${zone}`}, {wins} {wins === 1 ? 'fight' : 'fights'} won.{depth ? ` Void Level ${depth}.` : ''}</small>{prize && <small className="rx-prize">{`The wheel: ${prize}`}</small>}</span>
      <Loot entries={[['exp', exp]]} /><Loot entries={Object.entries(haul)} crossed={isLost} />
      <RunTally tally={tally} isShort />
    </li>
  );
}

/**
 * Everything between two runs. `at` is where you are: on the title, where you choose who sets out, at The Farm, or on one of the pages (data/pages.js, and the pond).
 * `sign` says which save this is. `isHub` is for when all games are on one page: then there is no title here, and `onUp` leads back to where this page belongs.
 */
export default function Lobby({ book, at = 'title', onGo, onBegin, onChoose, onPardon, onFish, onToggle, onStock, onExp, onVoid, onBattle, onBack, onUp = () => onGo(at === 'pond' ? 'title' : 'farm'), isHub = false, sign = null }) {
  const stage = { book, at, onGo, onBegin, onChoose, onPardon, onVoid, onBattle, onBack, isHub, sign };
  if (at !== 'pond' && !PAGES[at]) return <Stage {...stage} />;
  return (
    <Stage {...stage}>
      <div className="rx-page rx-lobby">
        <Back autoFocus onClick={onUp} />
        <header><h1>{at === 'pond' ? 'Go fishing' : PAGES[at][0]}</h1></header>
        <main>
          {at === 'loot' && <Panel><Stock haul={book.haul} onStock={onStock} onGo={onGo} /></Panel>}
          {at === 'levels' && <Panel><Levels book={book} onExp={onExp} /></Panel>}
          {at === 'past' && <Panel>{book.past.length ? book.past.toReversed().map(({ cycle, rows }) => <section key={cycle} className="rx-past"><h2>Cycle {cycle}</h2><ul className="rx-rows">{rows.map((row) => <Row key={row.hero} {...row} />)}</ul></section>) : <p>The first cycle has not been yet.</p>}</Panel>}
          {at === 'records' && <Panel><Records book={book} /></Panel>}
          {at === 'pond' && (book.stage === 'lobby' ? <FreeFishing onFish={onFish} /> : <Panel><p>Nobody fishes here in the middle of a cycle. Come back when it is over.</p></Panel>)}
          {at === 'fish' && <Panel><FishLog log={book.log} haul={book.haul} /></Panel>}
          {at === 'sigils' && <Runes owned={sigilsOf(book)} onAdd={(name, by) => onStock.add(idOf(name), by)} />}
          {at === 'pets' && <Panel><Taming book={book} /></Panel>}
          {at === 'upgrades' && <Panel><p className="is-note">Switch on what you have. What each of them does is still to come.</p><Upgrades book={book} onToggle={onToggle} /></Panel>}
        </main>
      </div>
    </Stage>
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
