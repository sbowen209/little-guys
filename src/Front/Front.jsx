/**
 * The front page: four windows side by side, one for each game, and whoever you meet there (the owner, 1 January 2027: "B: four windows").
 * It loads none of the games. What it says about them is from news.js, and the pictures come from tools/front_art.py.
 */
import { useState } from 'react';
import { assetUrl } from '../utils/assets.js';
import { LETTERS, Shared } from './Bar.jsx';
import { LINKS } from './routes.js';
import { newsOf, readDevice } from './news.js';
import './front.css';

/** `who` stands in this order from the back to the front. Where each of them stands is in front.css. */
const GAMES = [
  { id: 'adventure', name: 'Adventure', who: ['marinska', 'garou', 'renekton', 'remielle', 'shiva'] },
  { id: 'pets', name: 'Pet Battling', who: ['phoenix', 'punch', 'lovey', 'dovey', 'peanut', 'honey', 'fluffy', 'fuzzy', 'syrup'] },
  { id: 'racing', name: 'Mount Racing', who: ['fudgedale', 'beefcake', 'plum'] },
  { id: 'gil', name: 'Gil', who: ['gil'] },
];
const picture = (name) => assetUrl(`/images/front/${name}.webp`);

export default function Front() {
  const [news] = useState(() => newsOf(readDevice));
  return (
    <main className="fw">
      <link rel="stylesheet" href={LETTERS} />
      <header>
        <img src={picture('crest')} alt="" draggable="false" />
        <h1><span>Dark Stalkers</span></h1>
        <Shared />
      </header>
      <nav aria-label="Games">
        {GAMES.map(({ id, name, who }) => (
          <a key={id} href={LINKS[id]} className={`is-${id}`} draggable="false">
            <span>
              <i />
              {who.map((one) => <img key={one} className={`is-${one}`} src={picture(one)} alt="" draggable="false" />)}
              <b>{name}</b>
              <small>{news[id]}</small>
            </span>
          </a>
        ))}
      </nav>
    </main>
  );
}
