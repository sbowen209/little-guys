/**
 * The first page of the game and the two next to it, which are one place: the swamp at night, with the five under their tree. The title has one large button and three small ones.
 * It leads to who sets out, where the same five step forward, and to The Farm, where Belle has everything else (the owner, 1 January 2027: the page before was "too busy").
 * Pictures: tools/title_art.py. Where everybody stands on which screen: title.css.
 */
import { useState } from 'react';
import { HEROES, LEVEL_COST, LINEUP } from '../data/heroes.js';
import { ELSEWHERE, FARM, HUB_FARM, PAGES } from '../data/pages.js';
import { GAME } from '../data/things.js';
import { goersOf, voidLevelOf } from '../rules/book.js';
import { thing } from './looks.js';
import VoidSign from './Void.jsx';
import { nameOf } from './words.js';
import './title.css';

const LETTERS = 'https://fonts.googleapis.com/css2?family=Almendra+SC&display=block';
const NTH = ['first', 'second', 'third', 'fourth', 'fifth'];
const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);

export const Back = ({ children = 'Back', ...more }) => (
  <button type="button" className="tt-back" {...more}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>{children}</button>
);

/** The place itself. The five always stand in these places (the owner), and can only be pressed where you choose who goes. */
export function Scene({ book, at, onPress }) {
  const goers = goersOf(book);
  const isChoosing = at === 'who';
  return (<>
    <link rel="stylesheet" href={LETTERS} />
    <div className="tt-place" />
    <div className="tt-glow" />
    <img className="tt-tree" src={thing('title/tree')} alt="" draggable="false" />
    <div className="tt-mist is-back" />
    <ul className="tt-five" inert={!isChoosing}>
      {LINEUP.map((id) => {
        const { name } = HEROES[id];
        const { level, exp } = book.heroes[id];
        const turn = goers.indexOf(id);
        const isOut = book.out.includes(id);
        const kept = book.kept[id]?.map(nameOf);
        return (
          <li key={id} className={`is-${id} ${isChoosing && turn < 0 ? 'is-home' : ''}`}>
            <button type="button" aria-label={isOut ? `${name} sits this cycle out` : turn < 0 ? `${name} stays at home. Take along` : `${name} sets out ${NTH[turn]}. Leave at home`} onClick={() => onPress(id)}>
              <img src={thing(`title/${id}`)} alt="" draggable="false" />
            </button>
            <div>
              <strong>{isOut ? 'Sits out' : turn < 0 ? 'At home' : turn + 1}</strong>
              <b>{name}</b>
              {isOut && kept ? <small>with {listed(kept)}</small> : <small title={`${exp} of ${LEVEL_COST} EXP`}>{`Level ${level}`}<i style={{ '--exp': `${(exp / LEVEL_COST) * 100}%` }} /></small>}
            </div>
          </li>
        );
      })}
    </ul>
    <img className="tt-belle" src={thing('title/belle')} alt="" draggable="false" />
    <div className="tt-mist is-front" />
    <div className="tt-shade" />
  </>);
}

export function Title({ book, sign, onGo, onBattle, onBack }) {
  return (
    <main className="tt-view">
      {onBack && <Back onClick={onBack}>Menu</Back>}
      {sign}
      <h1 className="tt-name"><span>{GAME}</span></h1>
      <div className="tt-menu">
        <button type="button" className="tt-begin" autoFocus onClick={() => onGo('who')}>{`Begin cycle ${book.cycle}`}</button>
        <nav aria-label="More">
          <button type="button" onClick={onBattle}>Free battle</button>
          <button type="button" onClick={() => onGo('pond')}>Go fishing</button>
          <button type="button" onClick={() => onGo('farm')}>The Farm</button>
        </nav>
      </div>
    </main>
  );
}

/** Who sets out, and in which order. `asked` is a hero who fell in the last cycle, and who may go after all if the story allows it. With `isHub` the way back is in the bar above (src/Front/Bar.jsx). */
export function Who({ book, asked, onAsk, onPardon, onBegin, onGo, onVoid, isHub, sign }) {
  const goers = goersOf(book);
  const canCome = LINEUP.some((id) => !goers.includes(id) && !book.out.includes(id));
  const about = !goers.length ? 'Press whoever sets out first.' : canCome ? `Press a hero at home, and they set out ${NTH[goers.length]}.` : 'Press a hero to leave them at home.';
  return (
    <main className="tt-view">
      {isHub ? sign : <Back onClick={() => onGo('title')} />}
      <VoidSign level={voidLevelOf(book)} onVoid={onVoid} className="is-who" />
      <header className="tt-head"><h1>Who sets out?</h1>{isHub && <strong>Cycle {book.cycle}</strong>}<p role="status">{about}</p></header>
      <div className="tt-menu"><button type="button" className="tt-begin" autoFocus disabled={!goers.length} onClick={onBegin}>Set out</button></div>
      {asked && (
        <div className="tt-ask" role="dialog" aria-modal="true" aria-label={`${HEROES[asked].name} sits this cycle out`} onKeyDown={(e) => { if (e.key === 'Escape') onAsk(null); }}>
          <div>
            <p>{`${HEROES[asked].name} fell in the last cycle, and sits this one out${book.kept[asked] ? ` with ${listed(book.kept[asked].map(nameOf))}` : ''}.`}</p>
            <nav><button type="button" onClick={() => onAsk(null)}>Sits out</button><button type="button" className="tt-begin" autoFocus onClick={() => { onPardon(asked); onAsk(null); }}>Goes after all</button></nav>
          </div>
        </div>
      )}
    </main>
  );
}

export function Farm({ book, onGo, isHub }) {
  /** Nobody fishes in the middle of a cycle. */
  const isShut = (id) => id === 'pond' && book.stage !== 'lobby';
  return (
    <main className="tt-view">
      {!isHub && <Back autoFocus onClick={() => onGo('title')} />}
      <div className="tt-farm">
        <h1>The Farm</h1>
        {Object.entries(isHub ? HUB_FARM : FARM).map(([title, ids]) => (
          <section key={title}>
            <h2>{title}</h2>
            <nav aria-label={title}>{ids.map((id) => { const [name, what] = PAGES[id] ?? ELSEWHERE[id]; return <button key={id} type="button" disabled={isShut(id)} onClick={() => onGo(id)}>{name}<small>{isShut(id) ? 'After this cycle' : what}</small></button>; })}</nav>
          </section>
        ))}
      </div>
    </main>
  );
}

/** The stage they are all on. Who is asked about is kept here, as it is the five who are pressed and the page that asks. */
export default function Stage({ book, at, onChoose, onPardon, onBegin, onGo, onBattle, onBack, onVoid, sign, isHub = false, children }) {
  const [asked, setAsked] = useState(null);
  const press = (id) => (book.out.includes(id) ? setAsked(id) : onChoose(id));
  return (
    <div className="tt-stage" data-at={children ? 'page' : at}>
      <Scene book={book} at={at} onPress={press} />
      {at === 'title' && <Title book={book} sign={sign} onGo={onGo} onBattle={onBattle} onBack={onBack} />}
      {at === 'who' && <Who book={book} asked={asked} onAsk={setAsked} onPardon={onPardon} onBegin={onBegin} onGo={onGo} onVoid={onVoid} isHub={isHub} sign={sign} />}
      {at === 'farm' && <Farm book={book} onGo={onGo} isHub={isHub} />}
      {children}
    </div>
  );
}
