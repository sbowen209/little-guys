/** Between the games of a league match: build your squads and choose who they meet. */

import { useState } from 'react';
import { benchPet, fillSquads, isDecider, nextGame, opponentOf, placePet, scoreOf, shortSquads, squadHolding, swapOpponents } from '../rules/league.js';
import { sizeOf } from '../rules/formation.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { lordOf } from '../data/lords.js';
import { gameTitle, squadTitle } from './describe.js';
import SquadBoard from './SquadBoard.jsx';
import { ConfirmButton } from './Basics.jsx';
import { Crest, Sprite } from './Parts.jsx';

function GameTab({ match, index, shown, onShow }) {
  const squad = match.squads[index];
  const game = match.games[index];
  if (!squad) {
    return (
      <div className="sq-game is-closed">
        <span className="sq-game__text"><strong>{gameTitle(index)}</strong><span>Only if the match is 1–1</span></span>
      </div>
    );
  }
  const team = opponentOf(match, index);
  const state = game ? (game.won ? 'Won' : 'Lost') : <>{sizeOf(squad.cells)} of {TUNING.MAX_SQUAD}<span className="sq-wordy"> pets</span></>;
  return (
    <button type="button" role="radio" aria-checked={shown} className={`sq-game ${shown ? 'is-chosen' : ''} ${game ? 'is-played' : ''}`} onClick={onShow}>
      <span className="sq-game__faces">{squad.fixed.map((id) => <Sprite key={id} def={PETS[id]} side={0} />)}</span>
      <span className="sq-game__text">
        <strong>{gameTitle(index)}: {state}</strong>
        <span>{squadTitle(index)} against {team.name}</span>
      </span>
    </button>
  );
}

const pets = (n) => `${n} more pet${n > 1 ? 's' : ''}`;

export default function MatchScreen({ match, onChange, onFight, onDiscard, onBack }) {
  const next = nextGame(match);
  const [shown, setShown] = useState(next);
  const squad = match.squads[shown];
  const lord = lordOf(match.lord);
  const score = scoreOf(match);
  const short = shortSquads(match);

  const elsewhere = Object.fromEntries(PET_IDS.map((id) => [id, squadHolding(match, shown, id)]).filter(([, i]) => i >= 0).map(([id, i]) => [id, `In squad ${i + 1}`]));
  /** Runs a rule that may refuse, and hands its reason to the board. */
  const attempt = ({ match: changed, notice }) => {
    if (changed) onChange(changed);
    return notice;
  };

  /** The tiebreaker has no second drawn pet. */
  const other = squad.fixed.find((id) => id !== squad.ace);

  return (
    <main className="sq-page sq-page--board">
      <div className="sq-match">
        <header className="sq-match__lord" style={{ '--crest': lord.colour }}>
          <Crest lord={lord} small />
          <div>
            <h1>{lord.name}</h1>
            <p className="sq-match__links">
              <button type="button" className="sq-link" onClick={onBack}>The whole league</button>
              <ConfirmButton className="sq-link" ask="Really discard it?" onConfirm={onDiscard}>Discard match</ConfirmButton>
            </p>
          </div>
          <p className="sq-score" aria-label={`You ${score.own}, ${lord.name} ${score.lord}`}>{score.own}–{score.lord}</p>
        </header>
        <div className="sq-match__games" role="radiogroup" aria-label="Games in this match">
          {[0, 1, 2].map((index) => <GameTab key={index} match={match} index={index} shown={index === shown} onShow={() => setShown(index)} />)}
        </div>
      </div>

      <SquadBoard
        key={shown}
        title={squadTitle(shown)}
        cells={squad.cells}
        ace={squad.ace}
        fixed={squad.fixed}
        team={opponentOf(match, shown)}
        home={squad.home}
        elsewhere={elsewhere}
        onPlace={(id, cell) => attempt(placePet(match, shown, id, cell))}
        onRemove={(id) => attempt(benchPet(match, shown, id))}
        actions={(
          <>
            <button type="button" className="sq-btn sq-btn--go" disabled={short.length > 0} onClick={onFight}>Play {gameTitle(next).toLowerCase()}</button>
            <button type="button" className="sq-btn sq-btn--quiet" disabled={!short.length} onClick={() => onChange(fillSquads(match))}>Fill<span className="sq-wordy"> empty places</span></button>
            {!next && <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onChange(swapOpponents(match))}>Swap<span className="sq-wordy"> opponents</span></button>}
          </>
        )}
        status={(
          <>
            <strong>{PETS[squad.ace].name} is the Ace{other ? `, and ${PETS[other].name} has to play too` : ' and has to play'}.</strong>{' '}
            {short.length > 0
              ? `${short.map(({ index, short: n }) => `${squadTitle(index)} needs ${pets(n)}`).join('. ')}.`
              : isDecider(shown) ? 'The other four can be any of your pets.' : 'Move them wherever you like. A pet can only be in one of your two squads.'}
          </>
        )}
      />
    </main>
  );
}
