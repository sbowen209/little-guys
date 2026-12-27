/** The league: the ladder of ten lords by their season against each other, and everything about the one you select, beside it or in a sheet. */

import { useState } from 'react';
import { unitDef } from '../rules/simulate.js';
import { isOver, nextChallenge, scoreOf } from '../rules/league.js';
import { levelIn } from '../data/enemies.js';
import { averageLevel } from '../rules/levels.js';
import { LADDER, LORDS, faceOf, recordOf, stableOf } from '../data/lords.js';
import { ONE_COLUMN, useMedia } from './media.js';
import { ConfirmButton } from './Basics.jsx';
import { Crest, MiniGrid, Pips, Sprite } from './Parts.jsx';
import Sheet from './Sheet.jsx';
import MoveTeams from './MoveTeams.jsx';

const share = ({ won, lost }) => won / (won + lost);

/** The two ways to start over. Both also clear what is kept on this device. */
function ResetDialog({ shared, onReset, onClose }) {
  const choose = (everything) => { onReset(everything); onClose(); };
  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} className="sq-dialog" aria-labelledby="sq-reset-title" onClose={onClose}>
      <h2 id="sq-reset-title">Start over?</h2>
      <p><strong>Reset the league</strong> clears your open matches, your league results and their pages in the Codex.</p>
      <p><strong>Reset everything</strong> also clears your single fights. Your squad stays as it is.</p>
      <p className="sq-dialog__warning">{shared ? 'This clears the results for everyone who shares this save, and it cannot be undone.' : 'This cannot be undone.'}</p>
      <div className="sq-dialog__actions">
        <button type="button" className="sq-btn" onClick={onClose}>Cancel</button>
        <button type="button" className="sq-btn sq-btn--danger" onClick={() => choose(false)}>Reset the league</button>
        <button type="button" className="sq-btn sq-btn--danger" onClick={() => choose(true)}>Reset everything</button>
      </div>
    </dialog>
  );
}

/** Where you stand with a lord, in a word or two. */
const standing = (result, match) => {
  if (match) {
    const { own, lord } = scoreOf(match);
    return isOver(match) ? { text: `${own > lord ? 'Won' : 'Lost'} ${own}–${lord}, not saved`, tone: 'is-open' } : { text: `In play, ${own}–${lord}`, tone: 'is-open' };
  }
  if (!result) return { text: '', tone: '' };
  return result.won ? { text: 'Beaten', tone: 'is-won' } : { text: 'Not beaten yet', tone: 'is-lost' };
};

/** `next` marks the one to challenge now. */
function Rung({ rank, lord, record, result, match, next, chosen, onChoose }) {
  const { text, tone } = standing(result, match);
  return (
    <li>
      <button type="button" aria-pressed={chosen} className={`sq-rung ${chosen ? 'is-chosen' : ''} ${result?.won ? 'is-beaten' : ''}`} style={{ '--crest': lord.colour }} onClick={onChoose}>
        <span className="sq-rung__rank">{rank}</span>
        <span className="sq-rung__crest"><Crest lord={lord} small />{result?.won > 0 && <b aria-hidden="true">✓</b>}</span>
        <span className="sq-rung__name"><strong>{lord.name}</strong><span><i>{lord.edited ? 'Edited' : lord.region}</i> {next && !match ? <em>Next</em> : <span className={tone}>{text}</span>}</span></span>
        <span className="sq-rung__record" title={`Won ${record.won} and lost ${record.lost} of ${record.won + record.lost} matches against the rest of the league`}>
          <b>{record.won}–{record.lost}</b>
          <span className="sq-rung__bar"><span style={{ width: `${share(record) * 100}%` }} /></span>
        </span>
      </button>
    </li>
  );
}

function LordCard({ lord, rank, record, result, children }) {
  return (
    <section className="sq-lord" style={{ '--crest': lord.colour }} aria-label={lord.name}>
      <header>
        <Crest lord={lord} />
        <div>
          <h2>{lord.name}</h2>
          <p>{lord.style}</p>
        </div>
        <Sprite def={unitDef(faceOf(lord))} side={1} shown={200} className="sq-lord__portrait" />
      </header>
      <dl className="sq-lord__facts">
        <div><dt>Rank</dt><dd>{rank}</dd></div>
        <div><dt>Season record</dt><dd>{record.won}–{record.lost}</dd></div>
        <div><dt>Region</dt><dd>{lord.region}</dd></div>
        <div><dt>Average level</dt><dd>{averageLevel(stableOf(lord), (id) => levelIn(lord, id))}</dd></div>
        <div><dt>You against them</dt><dd>{result ? `${result.won}–${result.fought - result.won}` : '–'}</dd></div>
      </dl>
      <div className="sq-lord__teams">
        {lord.teams.slice(0, 2).map((team) => <MiniGrid key={team.name} cells={team.cells} ace={team.ace} side={1} levelOf={(id) => levelIn(team, id)} title={team.name} note={`Ace: ${unitDef(team.ace).name}`} />)}
      </div>
      {children}
      <details className="sq-lord__rules">
        <summary>How a league match works</summary>
        <p>You bring two squads against the lord&apos;s two teams, and choose which team each one meets.</p>
        <p>Each squad is given two of your pets at random that have to play. One of them is its Ace. You pick the other three, and a pet can only be in one of the two squads.</p>
        <p>In every game three of your squares are special, two good and one bad. You see them before you place your pets.</p>
        <p>At 1–1 there is a tiebreaker. Only its Ace is drawn. The other four places are free, for any of your pets.</p>
        <p>When the match is over, its most valuable pet is named, and you decide whether the match counts.</p>
      </details>
    </section>
  );
}

function LordActions({ lord, match, onEnter, onEdit, onSettle, onDiscard }) {
  const score = match && scoreOf(match);
  return (
    <div className="sq-lord__actions">
      {!match && <button type="button" className="sq-btn sq-btn--go" onClick={() => onEnter(lord.id)}>Challenge {lord.name}</button>}
      {match && !isOver(match) && <button type="button" className="sq-btn sq-btn--go" onClick={() => onEnter(lord.id)}>Continue the match at {score.own}–{score.lord}</button>}
      {match && !isOver(match) && <ConfirmButton ask="Really discard it?" onConfirm={() => onDiscard(match)}>Discard match</ConfirmButton>}
      {match && isOver(match) && (
        <>
          <p>You {score.own > score.lord ? 'won' : 'lost'} this match {score.own}–{score.lord}. Should it count?</p>
          <button type="button" className="sq-btn sq-btn--go" onClick={() => onSettle(match)}>Save to the Codex</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onDiscard(match)}>Don&apos;t save it</button>
        </>
      )}
      <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onEdit(lord.id)}>Edit teams</button>
    </div>
  );
}

export default function LeagueScreen({ open, results, first, saved, workshop, onEnter, onEdit, onRenew, onTake, onSettle, onDiscard, onReset, onRecap, shared }) {
  const [resetting, setResetting] = useState(false);
  const [moving, setMoving] = useState(false);
  const [chosen, setChosen] = useState(() => first ?? nextChallenge(open, results).lord.id);
  const inSheet = useMedia(ONE_COLUMN);
  const [sheet, setSheet] = useState(false);
  const ladder = LADDER.map((lord) => ({ lord, record: recordOf(lord), result: results[lord.id], match: open[lord.id] }));
  const at = ladder.findIndex(({ lord }) => lord.id === chosen);
  const mine = LORDS.map(({ id }) => results[id]).filter(Boolean);
  const [won, fought] = ['won', 'fought'].map((key) => mine.reduce((n, r) => n + r[key], 0));
  const beaten = mine.filter((r) => r.won).length;
  const next = nextChallenge(open, results).lord.id;
  const choose = (id) => { setChosen(id); setSheet(true); };
  const close = () => setSheet(false);
  const actions = <LordActions key={chosen} lord={ladder[at].lord} match={ladder[at].match} onEnter={onEnter} onEdit={onEdit} onSettle={(match) => { close(); onSettle(match); }} onDiscard={(match) => { close(); onDiscard(match); }} />;

  return (
    <main className="sq-page">
      <header className="sq-pagehead">
        <h1>League</h1>
        <p><Pips count={beaten} of={LORDS.length} /> {beaten} of {LORDS.length} lords beaten</p>
        <p className="sq-pagehead__end">Your record <strong>{won}–{fought - won}</strong></p>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setMoving(true)}>Copy teams</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setResetting(true)}>Reset</button>
      </header>
      {resetting && <ResetDialog shared={shared} onReset={onReset} onClose={() => setResetting(false)} />}
      {moving && <MoveTeams text={workshop.write()} read={workshop.read} onTake={onTake} onClose={() => setMoving(false)} />}
      {saved && (
        <p className="sq-toast" role="status">Your match against {saved.name} is in the Codex. <button type="button" onClick={() => onRecap(saved.id)}>See the recap</button></p>
      )}
      {workshop.outdated && (
        <div className="sq-toast sq-league__new" role="status">
          <p><strong>Every lord has new teams.</strong> You edited {Object.keys(workshop.lords).length === 1 ? 'one of them' : `${Object.keys(workshop.lords).length} of them`} before that, so there you still see your own.</p>
          <button type="button" onClick={() => onRenew(false)}>Use the new teams</button>
          <button type="button" onClick={() => onRenew(true)}>Keep mine</button>
          <small>With the new ones, yours move to “My teams”, and nothing is lost.</small>
        </div>
      )}
      <p className="sq-league__what"><strong>The season:</strong> everyone in the league has fought everyone else twice, 18 matches each. Your own matches are not in it.{LORDS.some(({ edited }) => edited) && ' It was played with the original teams, not with your edits.'}</p>
      <div className="sq-league">
        <ol className="sq-ladder" aria-label="The league by record">
          {ladder.map(({ lord, ...rest }, i) => <Rung key={lord.id} rank={i + 1} lord={lord} {...rest} next={lord.id === next && beaten < LORDS.length} chosen={i === at} onChoose={() => choose(lord.id)} />)}
        </ol>
        {!inSheet && <LordCard key={chosen} rank={at + 1} {...ladder[at]}>{actions}</LordCard>}
      </div>
      {inSheet && sheet && <Sheet label={ladder[at].lord.name} onClose={close} footer={actions}><LordCard rank={at + 1} {...ladder[at]} /></Sheet>}
    </main>
  );
}
