/**
 * The Swamp, made anew: a hero and an army of farm pets on a path of twelve zones, with the Squad Battler's fights. A beta, on a page of its own.
 * The friend's guide and what the owner decided: docs/swamp-redux. Rules are in rules/, what there is to find and to fight in data/, all that shows in ui/.
 */
import { useState } from 'react';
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

function Game({ canon, onBack }) {
  const { book, run, go, ...more } = useRedux({ slot: canon.slot, load: canon.load, onKeep: canon.changed });
  /** A free battle lies over everything else, and a run waits for it. Not in the book: if it ever breaks, the way out is always to the rest. */
  const [isBattling, setBattling] = useState(false);
  const battle = () => setBattling(true);
  /** Where you are between two runs: see Lobby. Kept here, so that whoever comes back from the armies or the pond is where they left from. */
  const [at, setAt] = useState('title');
  if (isBattling) return <FreeBattle book={book} onChange={more.battle} onBack={() => setBattling(false)} isWaiting={Boolean(run)} />;
  /** Back at the camp while a run goes on: it waits. */
  if (run) return <Zone key={`${run.hero}${run.count}`} run={run} go={go} book={book} onOver={() => { more.leave(); if (book.stage === 'run') more.send(); }} onMenu={onBack} onBattle={battle} />;
  if (book.pond && book.stage === 'lobby') return <Pond book={book} go={more.fish} onAgain={more.goFishing} onBack={more.goBack} />;
  if (book.stage === 'armies') return <Armies book={book} onChange={more.setArmies} onKeep={more.keepHome} onLetOut={more.letOut} onDeal={more.deal} onConfirm={more.confirm} onBack={() => { setAt('who'); more.back('lobby'); }} />;
  if (book.stage === 'biomes') return <Biomes book={book} onAssign={more.assign} onStart={more.send} onBack={() => more.back('armies')} />;
  if (book.stage === 'over' || book.stage === 'run') return <CycleOver book={book} onNext={() => { setAt('title'); more.turnOver(); }} />;
  return <Lobby book={book} at={at} onGo={setAt} onBegin={more.begin} onChoose={more.choose} onPardon={more.pardon} sign={<Sign canon={canon} />} onFish={more.goFishing} onToggle={more.toggle} onStock={{ set: more.setStock, add: more.addStock }} onExp={{ set: more.setExp, add: more.addExp }} onBattle={battle} onBack={onBack} />;
}

export default function Redux({ onBack }) {
  const canon = useCanon();
  const { slot, turn, page } = canon;
  return (
    <div className="ad-root sq-root rx-root">
      <Net isShared={slot === 'canon'} onLetGo={canon.letRunGo}>
        {page ? <CanonPage canon={canon} /> : <Game key={`${slot}${turn}`} canon={canon} onBack={onBack} />}
        {!page && slot === 'canon' && <Mark cloud={canon.cloud} />}
      </Net>
    </div>
  );
}
