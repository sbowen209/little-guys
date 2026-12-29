/** The haul, as he lays it out: a row for everyone who climbed. Whoever was knocked out has a red X, and so has everything they carried. */

import { TAMES } from '../data/asks.js';
import { HEROES } from '../data/heroes.js';
import { HERO_IDS, isCycleOver, standing } from '../rules/book.js';
import { badgeArt, heroArt } from './art.js';
import { Carved, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Loot } from './Parts.jsx';

const SAYS = { ready: 'Has not climbed yet', out: 'Sits this cycle out' };
const ENDS = { temple: 'Reached the temple', home: 'Came home', lost: 'Knocked out', saved: 'Knocked out, and carried home' };

export default function Cycle({ book, onNext, onClose }) {
  const { isNarrow } = useScreen();
  const isOver = isCycleOver(book);
  const kept = Object.entries(book.haul);
  const taming = Object.entries(book.taming);
  return (
    <div className="cy-page" role="dialog" aria-label={`Cycle ${book.cycle}`}>
      <header><Carved as="h1" size={isNarrow ? 40 : 62}>{isOver ? `Cycle ${book.cycle} is over` : `Cycle ${book.cycle}`}</Carved>{!isOver && <Round icon="close" label="Close" onClick={onClose} />}</header>
      <Panel className="cy-rows">
        {HERO_IDS.map((id) => {
          const row = book.rows.find(({ hero }) => hero === id);
          const how = standing(book, id);
          const lost = row?.end === 'lost';
          const isEmpty = lost || row?.isEmpty;
          const things = Object.entries(row?.haul ?? {});
          return (
            <section key={id} className={`${lost ? 'is-lost' : ''}${row ? '' : ' is-waiting'}`}>
              <span className="cy-hero"><img src={heroArt(id)} alt="" /></span>
              <div>
                <h2>{HEROES[id].name}<small>{row ? `${row.isEmpty && !lost ? 'Came home with nothing' : ENDS[row.end]}, level ${row.top}, ${row.wins} ${row.wins === 1 ? 'fight' : 'fights'} won` : SAYS[how]}</small></h2>
                {things.length > 0 && <Loot entries={things} crossed={isEmpty} />}
              </div>
              {row && !lost && <img className="cy-badge" src={badgeArt(row.end === 'temple' ? 'full' : 'clear')} alt="" />}
            </section>
          );
        })}
      </Panel>
      {(kept.length > 0 || taming.length > 0 || book.stash) && (
        <Panel className="cy-kept">
          {kept.length > 0 && <><h2>Everything brought home</h2><Loot entries={kept} /></>}
          {taming.length > 0 && <p>{taming.map(([id, n]) => `${TAMES[id].name} ${book.tamed.includes(id) ? (id === 'lure' ? 'whole' : 'tamed') : `${n} of ${TAMES[id].need}`}`).join(' · ')}</p>}
          {book.stash && <p>Hidden at the lake on level 3: {Object.keys(book.stash).length} {Object.keys(book.stash).length === 1 ? 'kind of thing' : 'kinds of things'}.</p>}
          {book.bonus > 0 && <p>Whoever climbs next starts with {book.bonus} more {book.bonus === 1 ? 'Heart' : 'Hearts'}.</p>}
        </Panel>
      )}
      {isOver && <Plaque color="red" size={28} className="is-main" onClick={onNext}>Next cycle</Plaque>}
    </div>
  );
}
