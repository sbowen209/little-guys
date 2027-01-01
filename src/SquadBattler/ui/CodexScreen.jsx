/**
 * The Codex: every match and fight you saved, with its recap, ready to watch again. On a small
 * screen the list is a page of its own, and an entry opens over it.
 */

import { useState } from 'react';
import { mvpIn } from '../rules/mvp.js';
import { mvpAwards, scoreOfEntry } from '../codex/entries.js';
import { gameTitle, recapLine, squadTitle } from './describe.js';
import { RecapBoards, Timelines } from './Recap.jsx';
import FightScreen from './FightScreen.jsx';
import { ONE_COLUMN, useMedia } from './media.js';
import { Crest, Faces, MiniGrid, Sprite } from './Parts.jsx';
import MvpCard, { MvpShelf } from './Mvp.jsx';
import { unitDef } from '../rules/simulate.js';
import { lordOf } from '../data/lords.js';
import { PAGES } from '../routes.js';

const when = (at) => new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function EntryRow({ entry, shown, onShow }) {
  const { own, lost, won } = scoreOfEntry(entry);
  const lord = lordOf(entry.lord);
  const best = entry.mvp?.ranking[0];
  return (
    <button type="button" aria-pressed={shown} className={`sq-entry ${shown ? 'is-chosen' : ''}`} onClick={onShow}>
      {lord ? <span className="sq-entry__crest"><Crest lord={lord} small />{best && <span className="sq-entry__mvp" title={`MVP: ${unitDef(best.id).name}`}><Sprite def={unitDef(best.id)} side={0} /></span>}</span> : <Faces cells={Object.fromEntries(Object.entries(entry.games[0].foe.cells).slice(0, 1))} side={1} />}
      <span className="sq-entry__text">
        <strong>{entry.name}</strong>
        <time>{when(entry.at)}</time>
      </span>
      <b className={won ? 'is-won' : 'is-lost'}>{won ? 'Won' : 'Lost'}{entry.kind === 'league' ? ` ${own}–${lost}` : ''}</b>
    </button>
  );
}

/** `times` is how many MVP awards the best pet of this match had, up to and with this one. */
function Entry({ entry, times, canWatch, onWatch }) {
  const [index, setIndex] = useState(0);
  const [problem, setProblem] = useState(false);
  const game = entry.games[index];
  const { own, lost, won } = scoreOfEntry(entry);
  const league = entry.kind === 'league';
  const title = league ? squadTitle(index) : 'Your squad';
  const watchable = canWatch(entry.id, index);
  const [opening, setOpening] = useState(false);
  const watch = async () => {
    setOpening(true);
    const shown = await onWatch(entry, index, title);
    setOpening(false);
    setProblem(!shown);
  };

  return (
    <article className="sq-codex__entry">
      <header className="sq-verdict sq-verdict--entry">
        <div>
          <h2><span className={won ? 'is-won' : 'is-lost'}>{won ? 'Won' : 'Lost'}{league ? ` ${own}–${lost}` : ''}</span> against {entry.name}</h2>
          <p>{game.stats ? recapLine(game, game.foe.name) : `${title} ${game.won ? 'beat' : 'lost to'} ${game.foe.name}.`}</p>
          {game.odds !== undefined && <Timelines odds={game.odds} />}
        </div>
        {watchable && !problem && <div className="sq-verdict__actions"><button type="button" className={`sq-btn sq-btn--go ${opening ? 'is-busy' : ''}`} aria-busy={opening} onClick={watch}>{opening ? 'Opening…' : 'Watch this fight'}</button></div>}
      </header>
      {entry.mvp && <MvpCard mvp={entry.mvp} foe={entry.name} times={times} />}
      {entry.games.length > 1 && (
        <div className="sq-tabs" role="radiogroup" aria-label="Games in this match">
          {entry.games.map((g, i) => (
            <button key={i} type="button" role="radio" aria-checked={i === index} onClick={() => { setIndex(i); setProblem(false); }}>
              {gameTitle(i)} <b className={g.won ? 'is-won' : 'is-lost'}>{g.won ? 'Won' : 'Lost'}</b>
            </button>
          ))}
        </div>
      )}
      {game.stats
        ? <RecapBoards mvp={mvpIn(entry.mvp, index, game.stats)} stats={game.stats} rounds={game.rounds} titles={[title, game.foe.name]} />
        : (
          <div className="sq-codex__lineups">
            <MiniGrid cells={game.squad.cells} ace={game.squad.ace} side={0} title={title} />
            <MiniGrid cells={game.foe.cells} ace={game.foe.ace} side={1} title={game.foe.name} />
          </div>
        )}
      {(!watchable || problem) && (
        <p className="sq-codex__note">
          {game.stats ? 'There is no recording of this fight on this device any more, but the recap is safe.' : 'This was saved before there were recaps and recordings, so only the line-ups are left.'}
        </p>
      )}
    </article>
  );
}

export default function CodexScreen({ codex, first }) {
  const { entries, canWatch, watch } = codex;
  const [id, setId] = useState(first);
  const [replay, setReplay] = useState(null);
  const onePage = useMedia(ONE_COLUMN);
  const entry = entries.find((e) => e.id === id) ?? (onePage ? null : entries[0]);
  const show = (next) => {
    setId(next);
    if (onePage) window.scrollTo(0, 0);
  };

  /** Says whether there was anything to show. */
  const play = async (saved, index, title) => {
    const beats = await watch(saved.id, index);
    if (beats) setReplay({ beats, title, team: saved.games[index].foe, home: saved.games[index].squad.home });
    return Boolean(beats);
  };
  const close = () => setReplay(null);
  const awards = mvpAwards(entries);
  /** Newest first, so everything from this one on had happened by then. */
  const timesBy = ({ mvp }, at) => mvp && mvpAwards(entries.slice(at)).find(([pet]) => pet === mvp.ranking[0].id)?.[1];

  if (!entries.length) {
    return (
      <main className="sq-page">
        <h1>Saved fights</h1>
        <div className="sq-empty">
          <p>Nothing is written here yet. When a fight is over, choose <strong>Save to Records</strong>. You can then read its recap and watch it again whenever you like.</p>
          <a className="sq-btn sq-btn--go" href={PAGES.league}>Go to the league</a>
        </div>
      </main>
    );
  }
  return (
    <main className="sq-page">
      <h1 className="sq-hidden">Saved fights</h1>
      <div className="sq-codex">
        {!(onePage && entry) && (
          <nav className="sq-codex__list" aria-label="Saved fights">
            <h2>Saved fights <span>{entries.length}</span></h2>
            <MvpShelf awards={awards} />
            {entries.map((e) => <EntryRow key={e.id} entry={e} shown={e === entry} onShow={() => show(e.id)} />)}
          </nav>
        )}
        {entry && (
          <div>
            {onePage && <button type="button" className="sq-back" onClick={() => show(null)}>‹ All saved fights</button>}
            <Entry key={entry.id} entry={entry} times={timesBy(entry, entries.indexOf(entry))} canWatch={canWatch} onWatch={play} />
          </div>
        )}
      </div>
      {replay && <FightScreen fight={replay} team={replay.team} title={replay.title} startSpeed={1} onDone={close} onLeave={close} />}
    </main>
  );
}
