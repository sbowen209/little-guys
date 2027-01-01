/**
 * The Swamp, made anew: a hero and an army of farm pets on a path of twelve zones, with the Squad Battler's fights. A beta, on a page of its own.
 * The friend's guide and what the owner decided: docs/swamp-redux. Rules are in rules/, what there is to find and to fight in data/, all that shows in ui/.
 */
import { useEffect, useState } from 'react';
import Bar from '../Front/Bar.jsx';
import { LINKS, PLACES, parentOf, placeOf } from '../Front/routes.js';
import { ELSEWHERE } from './data/pages.js';
import Net from './ui/Net.jsx';
import { useCanon } from './ui/useCanon.js';
import { useRedux } from './ui/useRedux.js';
import { Armies, Biomes } from './ui/Armies.jsx';
import CanonPage, { Mark, Sign } from './ui/Canon.jsx';
import FreeBattle from './ui/FreeBattle.jsx';
import Lobby, { CycleOver } from './ui/Lobby.jsx';
import Pond from './ui/Pond.jsx';
import Zone from './ui/Zone.jsx';
import '../Adventure/ui/kit/kit.css';
import '../Adventure/ui/base.css';
import '../Adventure/ui/climb.css';
import '../Adventure/ui/show.css';
import '../SquadBattler/ui/squad.css';
import '../SquadBattler/ui/pages.css';
import '../SquadBattler/ui/build.css';
import './ui/redux.css';
import './ui/depths.css';
import './ui/tally.css';
import './ui/stock.css';
import './ui/canon.css';
import './ui/hub.css';

/** What belongs to all games is open in the middle of a run too, and the run waits. */
const isShared = (at) => at !== 'who' && at !== 'title' && at !== 'battle';
/** Which of the three places for all games you are in. */
const partOf = (at) => (isShared(at) ? Object.keys(LINKS).find((id) => LINKS[id] === (at === 'farm' ? LINKS.farm : parentOf(at))) : undefined);

/**
 * Where you are between two runs: see Lobby. On the page of this game alone it begins with the title. Where all games are on one page every place has an address
 * (src/Front/routes.js), and the front page is the title.
 */
function usePlace(isHub) {
  const [own, setOwn] = useState('title');
  const [linked, setLinked] = useState(() => placeOf(window.location.hash));
  useEffect(() => {
    if (!isHub) return undefined;
    const follow = () => setLinked(placeOf(window.location.hash));
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [isHub]);
  return isHub ? [linked, (to) => { window.location.hash = to === 'title' ? '' : ELSEWHERE[to]?.[2] ?? PLACES[to]; }] : [own, setOwn];
}

function Game({ canon, isHub, at, setAt, onBack }) {
  const { book, run, go, ...more } = useRedux({ slot: canon.slot, load: canon.load, onKeep: canon.changed });
  /** A free battle lies over everything else, and a run waits for it. Not in the book: if it ever breaks, the way out is always to the rest. */
  const [isBattling, setBattling] = useState(false);
  const battle = () => setBattling(true);
  const isOpen = isHub && isShared(at);
  if (isBattling || at === 'battle') return <FreeBattle book={book} onChange={more.battle} onBack={() => (isBattling ? setBattling(false) : window.location.assign(parentOf('battle')))} isWaiting={Boolean(run)} />;
  /** Back at the camp while a run goes on: it waits. */
  if (run && !isOpen) return <Zone key={`${run.hero}${run.count}`} run={run} go={go} book={book} onOver={() => { more.leave(); if (book.stage === 'run') more.send(); }} onMenu={onBack} onBattle={battle} />;
  if (book.pond && book.stage === 'lobby') return <Pond book={book} go={more.fish} onAgain={more.goFishing} onBack={more.goBack} />;
  if (book.stage === 'armies' && !isOpen) return <Armies book={book} onChange={more.setArmies} onKeep={more.keepHome} onLetOut={more.letOut} onDeal={more.deal} onConfirm={more.confirm} onBack={() => { setAt('who'); more.back('lobby'); }} />;
  if (book.stage === 'biomes' && !isOpen) return <Biomes book={book} onAssign={more.assign} onStart={more.send} onBack={() => more.back('armies')} />;
  if ((book.stage === 'over' || book.stage === 'run') && !isOpen) return <CycleOver book={book} onNext={() => { setAt(isHub ? 'who' : 'title'); more.turnOver(); }} />;
  return <Lobby book={book} at={at} isHub={isHub} {...(isHub && { onUp: () => window.location.assign(parentOf(at)) })} onGo={setAt} onBegin={more.begin} onChoose={more.choose} onPardon={more.pardon} sign={<Sign canon={canon} />} onFish={more.goFishing} onToggle={more.toggle} onStock={{ set: more.setStock, add: more.addStock }} onExp={{ set: more.setExp, add: more.addExp }} onVoid={{ set: more.setVoid, add: more.addVoid }} onBattle={battle} onBack={onBack} />;
}

/** `isHub` is for the page with all games. Without it this is a page of its own (src/swampBeta.jsx), with its own title and no way to the others. */
export default function Redux({ isHub = false, onBack }) {
  const canon = useCanon();
  const [at, setAt] = usePlace(isHub);
  const { slot, turn, page } = canon;
  return (
    <div className={`av-root sq-root rx-root ${isHub ? 'is-hub' : ''}`}>
      <Net isShared={slot === 'canon'} onLetGo={canon.letRunGo}>
        {page ? <CanonPage canon={canon} /> : <Game key={`${slot}${turn}`} canon={canon} isHub={isHub} at={at} setAt={setAt} onBack={onBack} />}
        {isHub && <Bar name={isShared(at) ? null : 'Adventure'} now={partOf(at)} isClear />}
        {!page && slot === 'canon' && <Mark cloud={canon.cloud} />}
      </Net>
    </div>
  );
}
