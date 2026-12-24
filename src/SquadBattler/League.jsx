/**
 * League matches. Like SquadBattler.jsx for single fights, this file only moves between
 * the screens. The rules are in rules/league.js and the lords in data/lords.js.
 */

import { useCallback, useState } from 'react';
import { simulate } from './rules/simulate.js';
import { isDecider, isOver, lineup, newMatch, nextGame, opponentOf, recordGame, scoreOf, wonMatch } from './rules/league.js';
import { lordOf, recordOf } from './data/lords.js';
import { useLeagueStore } from './useLeagueStore.js';
import LeagueScreen from './ui/LeagueScreen.jsx';
import MatchScreen from './ui/MatchScreen.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';
import { gameTitle, squadTitle } from './ui/describe.js';

const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

/** One line about what this game did to the match. */
const headlineOf = ({ match, index }, results) => {
  const lord = lordOf(match.lord);
  const { own, lord: theirs } = scoreOf(match);
  if (isOver(match)) {
    const { won, lost } = recordOf(lord, results);
    return `You ${wonMatch(match) ? 'win' : 'lose'} the match ${own}–${theirs}. ${lord.name} is now ${won}–${lost}.`;
  }
  if (isDecider(nextGame(match))) return `One game each. ${lord.name} brings five from both teams, and you get a new draw.`;
  return `${gameTitle(index)} is ${own ? 'yours' : `${lord.name}'s`}. The match stands at ${own}–${theirs}.`;
};

/** `results` is the shared count of matches against each lord. `onResult(lordId, won)` adds one to it. */
export default function League({ results, onResult, onBack, cloudStatus }) {
  const { open, log, keep, close } = useLeagueStore();
  const [screen, setScreen] = useState('table');
  const [lordId, setLordId] = useState(null);
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);

  const enter = (id) => {
    if (!open[id]) keep(newMatch(id, newSeed()));
    setLordId(id);
    setScreen('match');
  };

  /** The result is saved before the fight is shown, so leaving halfway does not undo a loss. */
  const play = () => {
    const before = open[lordId];
    const index = nextGame(before);
    const sides = lineup(before, index);
    const seed = newSeed();
    const played = simulate({ ...sides, seed });
    const match = recordGame(before, { won: played.winner === 0, seed });
    setFight({ ...played, sides, match, index, team: opponentOf(match, index) });
    if (isOver(match)) {
      close(match, lordOf(lordId).name);
      onResult(lordId, wonMatch(match));
    } else keep(match);
    setScreen('fight');
  };

  const showResult = useCallback(() => setScreen('result'), []);
  const finish = useCallback((lastSpeed) => { setSpeed(lastSpeed); showResult(); }, [showResult]);

  if (screen === 'fight') {
    return <FightScreen key={fight.seed} fight={fight} team={fight.team} startSpeed={speed} onDone={finish} onLeave={showResult} />;
  }
  if (screen === 'result') {
    const over = isOver(fight.match);
    const next = nextGame(fight.match);
    return (
      <ResultScreen fight={fight} team={fight.team} title={squadTitle(fight.index)} headline={headlineOf(fight, results)}>
        {over
          ? <button type="button" className="sq-btn sq-btn--go" onClick={() => setScreen('table')}>Back to the league</button>
          : <button type="button" className="sq-btn sq-btn--go" onClick={() => setScreen('match')}>{isDecider(next) ? 'Pick your tiebreaker squad' : 'On to game 2'}</button>}
        {over && <button type="button" className="sq-btn" onClick={() => enter(lordId)}>Rematch</button>}
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('fight')}>Watch this fight again</button>
      </ResultScreen>
    );
  }
  if (screen === 'match') {
    const match = open[lordId];
    return <MatchScreen key={`${lordId}${match.games.length}`} match={match} onChange={keep} onFight={play} onBack={() => setScreen('table')} />;
  }
  return <LeagueScreen open={open} log={log} results={results} onEnter={enter} onBack={onBack} cloudStatus={cloudStatus} />;
}
