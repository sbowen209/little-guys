/** The fishing log: which fish have been caught, which have been perfect, and how strong each rod is. For the Swamp and for its Redux. `log` is from rules/angler.js. */
import { FISH } from '../data/fish.js';
import { ITEMS, SEXES, caughtAs } from '../data/items.js';
import { itemArt } from './art.js';

export default function FishLog({ log, haul = {} }) {
  const caught = FISH.filter(({ id }) => log.caught[id]).length;
  const perfect = FISH.filter(({ id }) => log.perfect[id]).length;
  return (
    <div className="fl-log">
      <p>{caught} of {FISH.length} caught, {perfect} of {FISH.length} perfect. A fish is perfect if you catch it without a single Break.</p>
      <ul>
        {FISH.map(({ id, name }) => {
          const sexes = Object.entries(SEXES).map(([sex, letter]) => [letter, haul[caughtAs(id, sex)] ?? 0]).filter(([, n]) => n);
          return (
            <li key={id} className={log.caught[id] ? '' : 'is-dark'}>
              <img src={itemArt(ITEMS[id].art)} alt="" loading="lazy" draggable="false" />
              <b>{log.caught[id] ? name : '?'}</b>
              <span><i className={log.caught[id] ? 'is-on' : ''}>Caught</i><i className={log.perfect[id] ? 'is-on is-perfect' : ''}>Perfect</i></span>
              {sexes.length > 0 && <small>{sexes.map(([letter, n]) => `${n} ${letter}`).join(', ')} at the farm</small>}
            </li>
          );
        })}
      </ul>
      <ol aria-label="Your rods">{log.rods.map((sides, i) => <li key={i}><small>Rod {i + 1}</small><b>1 to {sides}</b></li>)}</ol>
    </div>
  );
}
