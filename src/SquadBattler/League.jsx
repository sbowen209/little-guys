/**
 * The league page. This file only moves between its screens: the ladder, a match, a fight and
 * its result. The rules are in rules/league.js and the lords in data/lords.js.
 */

import { useCallback, useState } from 'react';
import { simulate } from './rules/simulate.js';
import { isDecider, isOver, lineup, newMatch, nextGame, opponentOf, pinTeams, recordGame, scoreOf, wonMatch } from './rules/league.js';
import { LORDS, lordOf } from './data/lords.js';
import { matchMvp, mvpIn } from './rules/mvp.js';
import { matchEntry, mvpAwards } from './codex/entries.js';
import LeagueScreen from './ui/LeagueScreen.jsx';
import LordEditor from './ui/LordEditor.jsx';
import MatchScreen from './ui/MatchScreen.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';
import MvpCard from './ui/Mvp.jsx';
import { gameTitle, squadTitle } from './ui/describe.js';

const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

/** One line about what this game did to the match. */
const headlineOf = ({ match, index }) => {
  const lord = lordOf(match.lord);
  const { own, lord: theirs } = scoreOf(match);
  if (isOver(match)) return `You ${wonMatch(match) ? 'win' : 'lose'} the match against ${lord.name}, ${own}–${theirs}.`;
  if (isDecider(nextGame(match))) return `One game each. ${lord.name} brings five from both teams. Your Ace is drawn, and the other four are up to you.`;
  return `${gameTitle(index)} is ${own ? 'yours' : `${lord.name}'s`}. The match stands at ${own}–${theirs}.`;
};

/**
 *   store       the open matches (useLeagueStore.js)
 *   workshop    your own versions of the lords' teams (useWorkshop.js)
 *   results     the shared count of matches against each lord
 *   entries     what is in the Codex, to count MVP awards
 *   challenge   a lord to go straight to, from the home page
 *   onSave(entry, won)   writes a match to the Codex and counts it
 *   onRecap(id)          opens a page of the Codex
 */
export default function League({ store, workshop, results, entries, challenge, onSave, onReset, onRecap, shared }) {
  const { open, keep, discard } = store;
  const [lordId, setLordId] = useState(challenge);
  const [screen, setScreen] = useState(() => (challenge && open[challenge] && !isOver(open[challenge]) ? 'match' : 'ladder'));
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);
  const [saved, setSaved] = useState(null);

  const enter = (id) => {
    if (!open[id]) keep(newMatch(id, newSeed()));
    setLordId(id);
    setSaved(null);
    setScreen('match');
  };

  /** An open match goes on against the teams it began with, whatever becomes of them. */
  const holdOn = (ids) => { for (const id of ids) if (open[id] && !open[id].teams) keep(pinTeams(open[id])); };
  const edit = (id) => { setLordId(id); setSaved(null); setScreen('edit'); };
  const saveLord = (lord) => { holdOn([lordId]); workshop.saveLord(lordId, lord); };
  const revertLord = () => { holdOn([lordId]); workshop.revertLord(lordId); };
  /** Your edits were made before the league got new teams: keep them, or put them away among your own teams. */
  const renew = (keepMine) => { if (!keepMine) holdOn(Object.keys(workshop.lords)); workshop.renew(keepMine); };
  const takeTeams = (found) => { holdOn(Object.keys(found.lords)); workshop.take(found); };

  /** A finished match counts only when you say so. */
  const settle = (match) => {
    const made = matchEntry(match);
    onSave(made, wonMatch(match));
    setSaved(made.entry);
    drop(match);
  };
  const drop = (match) => {
    discard(match);
    setLordId(match.lord);
    setScreen('ladder');
  };

  /** The game is stored before it is shown, so closing the page halfway does not play it again. */
  const play = () => {
    const before = open[lordId];
    const index = nextGame(before);
    const sides = lineup(before, index);
    const seed = newSeed();
    const played = simulate({ ...sides, seed });
    const match = recordGame(before, { won: played.winner === 0, seed });
    setFight({ ...played, sides, match, index, home: before.squads[index].home, team: opponentOf(match, index), mvp: isOver(match) ? matchMvp(match) : null });
    keep(match);
    setScreen('fight');
  };

  const showResult = useCallback(() => setScreen('result'), []);
  const finish = useCallback((lastSpeed) => { setSpeed(lastSpeed); showResult(); }, [showResult]);

  if (screen === 'fight') {
    return <FightScreen key={fight.seed} fight={fight} team={fight.team} title={squadTitle(fight.index)} startSpeed={speed} onDone={finish} onLeave={showResult} />;
  }
  if (screen === 'result') {
    const { mvp } = fight;
    const before = mvp && mvpAwards(entries).find(([id]) => id === mvp.ranking[0].id);
    return (
      <ResultScreen
        fight={fight}
        team={fight.team}
        title={squadTitle(fight.index)}
        headline={headlineOf(fight)}
        mvp={mvpIn(mvp, fight.index, fight.stats)}
        award={mvp && <MvpCard mvp={mvp} foe={lordOf(fight.match.lord).name} times={(before?.[1] ?? 0) + 1} celebrate />}
      >
        {isOver(fight.match) ? (
          <>
            <button type="button" className="sq-btn sq-btn--go" onClick={() => settle(fight.match)}>Save to the Codex</button>
            <button type="button" className="sq-btn sq-btn--quiet" onClick={() => drop(fight.match)}>Don&apos;t save it</button>
          </>
        ) : (
          <button type="button" className="sq-btn sq-btn--go" onClick={() => setScreen('match')}>
            {isDecider(nextGame(fight.match)) ? 'Pick your tiebreaker squad' : 'On to game 2'}
          </button>
        )}
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('fight')}>Watch it again</button>
      </ResultScreen>
    );
  }
  if (screen === 'edit') return <LordEditor key={lordId} lord={lordOf(lordId)} lords={LORDS} teams={workshop.teams} playing={Boolean(open[lordId])} onSave={saveLord} onRevert={revertLord} onPick={edit} onClose={() => setScreen('ladder')} />;
  if (screen === 'match') {
    const match = open[lordId];
    return <MatchScreen key={`${lordId}${match.games.length}`} match={match} onChange={keep} onFight={play} onDiscard={() => drop(match)} onBack={() => setScreen('ladder')} />;
  }
  return <LeagueScreen open={open} results={results} first={lordId} saved={saved} onEnter={enter} onEdit={edit} workshop={workshop} onRenew={renew} onTake={takeTeams} onSettle={settle} onDiscard={drop} onReset={onReset} onRecap={onRecap} shared={shared} />;
}
