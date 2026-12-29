/**
 * The hauls, as he lays them out: a row for everyone who climbed. Whoever was knocked out has a red X, and so has everything they carried. This cycle, every one
 * before it, and what each of them has brought home over all cycles (the friend's notes, 29 December 2026).
 */

import { useState } from 'react';
import { PETS, TAMES } from '../data/asks.js';
import { HEROES } from '../data/heroes.js';
import { HERO_IDS, isCycleOver, standing, totals } from '../rules/book.js';
import { badgeArt, heroArt } from './art.js';
import { Carved, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Loot } from './Parts.jsx';

const SAYS = { ready: 'Has not climbed yet', out: 'Sits this cycle out' };
const ENDS = { temple: 'Reached the temple', home: 'Came home', lost: 'Knocked out', saved: 'Knocked out, and carried home' };
const count = (n, one, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
/** EXP first, and then the rest. */
const inOrder = ({ exp = 0, ...rest }) => [...(exp ? [['exp', exp]] : []), ...Object.entries(rest)];

function Row({ id, isLost, isWaiting, badge, title, note, exp, children }) {
  return (
    <section className={`${isLost ? 'is-lost' : ''}${isWaiting ? ' is-waiting' : ''}`}>
      <span className="cy-hero"><img src={heroArt(id)} alt="" /></span>
      <div><h2>{title}<small>{note}</small>{exp > 0 && <em>+{exp} EXP</em>}</h2>{children}</div>
      {badge && <img className="cy-badge" src={badgeArt(badge)} alt="" />}
    </section>
  );
}

/** One cycle. `how` says what somebody is up to who has no row in it. */
function Rows({ rows, how }) {
  return HERO_IDS.map((id) => {
    const row = rows.find(({ hero }) => hero === id);
    if (!row) { const { note, isLost, child, badge } = how(id); return <Row key={id} id={id} title={HEROES[id].name} note={note} isLost={isLost} isWaiting={!badge && !isLost} badge={badge}>{child}</Row>; }
    const lost = row.end === 'lost';
    const { exp = 0, ...haul } = row.haul;
    const things = Object.entries(haul);
    return (
      <Row key={id} id={id} isLost={lost} badge={lost ? null : row.end === 'temple' ? 'full' : 'clear'} title={HEROES[id].name} exp={(row.exp ?? 0) + (row.isEmpty || lost ? 0 : exp)}
        note={`${row.isEmpty && !lost ? 'Came home with nothing' : ENDS[row.end]}, level ${row.top}, ${count(row.wins, 'fight')} won`}>
        {things.length > 0 && <Loot entries={things} crossed={lost || row.isEmpty} />}
      </Row>
    );
  });
}

/** What each of them has brought home, over all cycles. */
function Totals({ book }) {
  const { heroes, before } = totals(book);
  const early = inOrder(before);
  return (
    <>
      <Panel className="cy-rows">{HERO_IDS.map((id) => <Row key={id} id={id} isWaiting={!heroes[id].climbs} title={HEROES[id].name} note={`Level ${book.heroes[id].level}, ${count(heroes[id].climbs, 'climb')}`}>{Object.keys(heroes[id].haul).length > 0 && <Loot entries={inOrder(heroes[id].haul)} />}</Row>)}</Panel>
      {early.length > 0 && <Panel className="cy-kept"><h2>From before it was written down who brought it</h2><Loot entries={early} /></Panel>}
    </>
  );
}

export default function Cycle({ book, onNext, onPardon, onClose }) {
  const { isNarrow, isLow } = useScreen();
  const isOver = isCycleOver(book);
  const { past } = book;
  /** Which one is open: past.length is the one that is going on. 'all' is all of them together. */
  const [at, setAt] = useState(past.length);
  const isAll = at === 'all';
  const isNow = at === past.length;
  const old = isAll || isNow ? null : past[at];
  const kept = inOrder(book.haul);
  const taming = Object.entries(book.taming).filter(([id]) => PETS.includes(id) || id === 'lure');
  const title = isAll ? 'Totals per hero' : isNow ? (isOver ? `Cycle ${book.cycle} is over` : `Cycle ${book.cycle}`) : `Cycle ${old.cycle}`;
  const size = isNarrow || isLow ? 17 : 20;
  return (
    <div className="cy-page" role="dialog" aria-label={title}>
      <header>
        {!isAll && <Round icon="back" label="The cycle before" aria-disabled={at === 0} className={at === 0 ? 'is-off' : ''} onClick={() => setAt(Math.max(0, at - 1))} />}
        <Carved as="h1" size={isNarrow ? 36 : isLow ? 34 : 58}>{title}</Carved>
        {!isAll && <Round icon="next" label="The cycle after" aria-disabled={isNow} className={isNow ? 'is-off' : ''} onClick={() => setAt(Math.min(past.length, at + 1))} />}
        {!isOver && <Round icon="close" label="Close" className="cy-close" onClick={onClose} />}
      </header>
      <nav className="cy-tabs" aria-label="Which cycle?">
        <Plaque size={size} color={isNow ? 'gold' : 'brown'} aria-pressed={isNow} onClick={() => setAt(past.length)}>This cycle</Plaque>
        {past.length > 0 && <Plaque size={size} color={old ? 'gold' : 'brown'} aria-pressed={Boolean(old)} onClick={() => setAt(old ? at : past.length - 1)}>Past cycles</Plaque>}
        <Plaque size={size} color={isAll ? 'gold' : 'brown'} aria-pressed={isAll} onClick={() => setAt('all')}>Totals per hero</Plaque>
      </nav>
      {isAll && <Totals book={book} />}
      {isNow && (
        <Panel className="cy-rows">
          <Rows rows={book.rows} how={(id) => { const is = standing(book, id); return { note: SAYS[is], isLost: is === 'out', child: is === 'out' && <Plaque size={17} color="green" className="cy-pardon" onClick={() => onPardon(id)}>Un-knockout</Plaque> }; }} />
        </Panel>
      )}
      {old && (
        <Panel className="cy-rows">
          <Rows rows={old.rows ?? []} how={(id) => { const how = old.went[id]; return { note: how ? ENDS[how] : 'Sat this cycle out', isLost: how === 'lost', badge: how && how !== 'lost' ? (how === 'temple' ? 'full' : 'clear') : null }; }} />
        </Panel>
      )}
      {old && !old.rows && Object.keys(old.haul).length > 0 && <Panel className="cy-kept"><h2>Brought home by all of them together</h2><Loot entries={inOrder(old.haul)} /></Panel>}
      {isNow && (kept.length > 0 || taming.length > 0 || book.stash) && (
        <Panel className="cy-kept">
          {kept.length > 0 && <><h2>Everything brought home</h2><Loot entries={kept} /></>}
          {taming.length > 0 && <p>{taming.map(([id, n]) => `${TAMES[id].name} ${book.tamed.includes(id) ? (id === 'lure' ? 'whole' : 'tamed') : `${n} of ${TAMES[id].need}`}`).join(' · ')}</p>}
          {book.stash && <p>Hidden at the Fishing Hole: {Object.keys(book.stash).length} {Object.keys(book.stash).length === 1 ? 'kind of thing' : 'kinds of things'}.</p>}
          {book.bonus > 0 && <p>Whoever climbs next starts with {book.bonus} more {book.bonus === 1 ? 'Heart' : 'Hearts'}.</p>}
        </Panel>
      )}
      {isOver && isNow && <Plaque color="red" size={28} className="is-main" onClick={onNext}>Next cycle</Plaque>}
    </div>
  );
}
