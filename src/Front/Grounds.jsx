/** Free battle is in two games, with other creatures and other rules in each. This leads from one to the other, and is on both. */
import { GROUNDS } from './routes.js';
import './bar.css';

const NAMES = { coliseum: ['Coliseum', 'Farm and Kongan pets, by the rules of Pet Battling'], swamp: ['Swamp', "Everybody, by the swamp's rules"] };

export default function Grounds({ now }) {
  return (
    <nav className="fb-grounds" aria-label="Where to fight">
      {Object.entries(NAMES).map(([id, [name, about]]) => <a key={id} href={GROUNDS[id]} title={about} aria-current={id === now ? 'page' : undefined}>{name}</a>)}
    </nav>
  );
}
