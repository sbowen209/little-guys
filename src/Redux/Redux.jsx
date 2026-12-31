/**
 * The Swamp, made anew: a hero and an army of farm pets on a path of twelve zones, with the Squad Battler's fights. A beta, on a page of its own.
 * The friend's guide and what the owner decided: docs/swamp-redux. Rules are in rules/, what there is to find and to fight in data/, all that shows in ui/.
 */
import { useState } from 'react';
import Net from './ui/Net.jsx';
import { useRedux } from './ui/useRedux.js';
import { Armies, Biomes } from './ui/Armies.jsx';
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

function Game({ onBack }) {
  const { book, run, go, ...more } = useRedux();
  /** A free battle lies over everything else, and a run waits for it. Not in the book: if it ever breaks, the way out is always to the rest. */
  const [isBattling, setBattling] = useState(false);
  const battle = () => setBattling(true);
  if (isBattling) return <FreeBattle book={book} onChange={more.battle} onBack={() => setBattling(false)} isWaiting={Boolean(run)} />;
  /** Back at the camp while a run goes on: it waits. */
  if (run) return <Zone key={`${run.hero}${run.count}`} run={run} go={go} book={book} onOver={() => { more.leave(); if (book.stage === 'run') more.send(); }} onMenu={onBack} onBattle={battle} />;
  if (book.pond && book.stage === 'lobby') return <Pond book={book} go={more.fish} onAgain={more.goFishing} onBack={more.goBack} />;
  if (book.stage === 'armies') return <Armies book={book} onChange={more.setArmies} onKeep={more.keepHome} onLetOut={more.letOut} onDeal={more.deal} onConfirm={more.confirm} onBack={() => more.back('lobby')} />;
  if (book.stage === 'biomes') return <Biomes book={book} onAssign={more.assign} onStart={more.send} onBack={() => more.back('armies')} />;
  if (book.stage === 'over' || book.stage === 'run') return <CycleOver book={book} onNext={more.turnOver} />;
  return <Lobby book={book} onBegin={more.begin} onChoose={more.choose} onMove={more.moveTo} onPardon={more.pardon} onStartOver={more.startOver} onFish={more.goFishing} onToggle={more.toggle} onStock={{ set: more.setStock, add: more.addStock }} onExp={{ set: more.setExp, add: more.addExp }} onBattle={battle} onBack={onBack} />;
}

export default function Redux({ onBack }) {
  return <div className="ad-root sq-root rx-root"><Net><Game onBack={onBack} /></Net></div>;
}
