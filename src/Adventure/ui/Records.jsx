/** The record book: what everybody did in all cycles together. Whatever nobody has beaten, found or tamed yet is only a dark shape. */

import { TAMES } from '../data/asks.js';
import { FISH } from '../data/fish.js';
import { HEROES } from '../data/heroes.js';
import { ITEMS, SEXES, caughtAs } from '../data/items.js';
import { HERO_IDS } from '../rules/book.js';
import { TEMPLE } from '../rules/run.js';
import { ENEMY_NAMES, badgeArt, enemyArt, heroArt, itemArt, tokenArt } from './art.js';
import { Carved, Panel, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { shortName } from './words.js';

const FLOWERS = ['red_flower', 'blue_flower', 'yellow_flower', 'green_flower', 'black_flower', 'poison_poppy', 'tox_spewer', 'poison_thistlevine', 'toxic_thistlevine', 'pink_iris', 'face_melter', 'purple_death'];
/** So many cycles are told, the newest first. */
const TOLD = 12;
const count = (n) => n.toLocaleString('en');
const some = (n, one, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;

/** One picture with a name and a line. Until it `is` there it stays dark, and has no name. */
const Shape = ({ src, name, is, line, hides = true }) => (
  <li className={is ? '' : 'is-dark'}>
    <span className="rb-picture"><img src={src} alt="" loading="lazy" draggable="false" /></span>
    <b>{is || !hides ? name : '?'}</b>
    <small>{line}</small>
  </li>
);

/** So many in a row, on a wide screen and on a phone. */
const Shapes = ({ row = 8, narrow = 4, children }) => <ul className="rb-shapes" style={{ '--row': row, '--row-narrow': narrow }}>{children}</ul>;
const Sheet = ({ title, note, children }) => <Panel className="rb-sheet"><h2>{title}{note && <small>{note}</small>}</h2>{children}</Panel>;

export default function Records({ book, onClose }) {
  const { isNarrow } = useScreen();
  const { records, haul, past } = book;
  const sums = [
    ['explore', records.climbs, 'climb', 'climbs'], ['chest', records.temples, 'temple reached', 'temples reached'], ['fight', records.wins, 'fight won', 'fights won'],
    ['clear', records.cleared, 'zone cleared', 'zones cleared'], ['full', records.full, 'full clear', 'full clears'], ['figure', records.lost, 'knocked out', 'knocked out'],
  ];
  const beaten = ENEMY_NAMES.filter((name) => records.beaten[name]).length;
  /** Male and female are counted apart. Those from before that was so have neither. */
  const catches = Object.fromEntries(FISH.map(({ id }) => { const [m, f] = Object.keys(SEXES).map((sex) => haul[caughtAs(id, sex)] ?? 0); return [id, { m, f, all: m + f + (haul[id] ?? 0) }]; }));
  const caught = FISH.filter(({ id }) => catches[id].all).length;
  const picked = FLOWERS.filter((id) => haul[id]).length;
  return (
    <div className="cy-page rb-page" role="dialog" aria-label="The record book">
      <header><Carved as="h1" size={isNarrow ? 40 : 62}>Record book</Carved><Round icon="close" label="Close" onClick={onClose} /></header>
      <Panel className="rb-sums">
        <ul>{sums.map(([badge, n, one, many]) => <li key={badge} className={badge === 'figure' ? 'is-crossed' : ''}><span className="rb-picture"><img src={badgeArt(badge)} alt="" draggable="false" /></span><Carved size={isNarrow ? 26 : 34}>{count(n)}</Carved><small>{n === 1 ? one : many}</small></li>)}</ul>
      </Panel>
      <Sheet title="How high they came" note={book.difficulty ? `difficulty ${book.difficulty} is open` : null}>
        <Shapes row={5} narrow={3}>{HERO_IDS.map((id) => { const top = records.top[id]; return <Shape key={id} src={heroArt(id)} name={HEROES[id].name} is={Boolean(top)} hides={false} line={!top ? 'Not yet' : top >= TEMPLE ? 'The temple' : `Level ${top}`} />; })}</Shapes>
      </Sheet>
      <Sheet title="Beaten" note={`${beaten} of ${ENEMY_NAMES.length}`}>
        <Shapes>{ENEMY_NAMES.map((name) => <Shape key={name} src={enemyArt(name).src} name={shortName(name)} is={Boolean(records.beaten[name])} line={records.beaten[name] ? some(records.beaten[name], 'time') : 'Not yet'} />)}</Shapes>
      </Sheet>
      <Sheet title="Tamed" note={`${book.tamed.length} of ${Object.keys(TAMES).length}`}>
        <Shapes row={6} narrow={3}>{Object.entries(TAMES).map(([id, { name, need, art }]) => <Shape key={id} src={art ? tokenArt(art) : itemArt(ITEMS.fishing_lure.art)} name={name} is={book.tamed.includes(id)} hides={!book.taming[id]} line={book.tamed.includes(id) ? (id === 'lure' ? 'Whole' : 'Tamed') : `${book.taming[id] ?? 0} of ${need}`} />)}</Shapes>
      </Sheet>
      <Sheet title="Fish brought home" note={`${caught} of ${FISH.length}`}>
        <Shapes>{FISH.map(({ id }) => <Shape key={id} src={itemArt(ITEMS[id].art)} name={ITEMS[id].one} is={catches[id].all > 0} line={catches[id].all ? <>{count(catches[id].m)} male, {count(catches[id].f)} female{catches[id].all > catches[id].m + catches[id].f && <>, {count(catches[id].all - catches[id].m - catches[id].f)} not known</>}</> : 'None'} />)}</Shapes>
      </Sheet>
      <Sheet title="Flowers brought home" note={`${picked} of ${FLOWERS.length}`}>
        <Shapes row={6}>{FLOWERS.map((id) => <Shape key={id} src={itemArt(ITEMS[id].art)} name={ITEMS[id].one} is={Boolean(haul[id])} line={count(haul[id] ?? 0)} />)}</Shapes>
      </Sheet>
      <Sheet title="Cycles that are over" note={past.length > TOLD ? `the last ${TOLD} of ${past.length}` : null}>
        {past.length ? (
          <ol className="rb-past">{past.slice(-TOLD).reverse().map(({ cycle, went, wins, cleared }) => (
            <li key={cycle}>
              <b>Cycle {cycle}</b>
              <span>{HERO_IDS.filter((id) => went[id]).map((id) => <i key={id} className={went[id] === 'lost' ? 'is-lost' : ''} title={`${HEROES[id].name}: ${{ temple: 'reached the temple', home: 'came home', lost: 'knocked out', saved: 'carried home' }[went[id]]}`}><img src={heroArt(id)} alt={HEROES[id].name} /></i>)}</span>
              <small>{some(wins, 'fight')} won, {some(cleared, 'zone')} cleared{Object.values(went).includes('temple') ? ', and the temple' : ''}</small>
            </li>
          ))}</ol>
        ) : <p>The first one is still going on.</p>}
      </Sheet>
    </div>
  );
}
