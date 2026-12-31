/** Everything at home, and all there could be, each with a minus and a plus, and a number you can type (the owner, 31 December 2026). */
import { ItemIcon } from '../../Adventure/ui/Parts.jsx';
import { ITEMS } from '../../Adventure/data/items.js';
import { stockOf } from '../data/stock.js';
import Stepper from './Stepper.jsx';

export default function Stock({ haul, onStock }) {
  return (
    <div className="rx-stock">
      <p className="is-note">What comes home from a run is added here. Press − or +, or type a number, to change it yourself.</p>
      {stockOf(haul).map(({ name, of }) => (
        <section key={name}><h2>{name}</h2><ul>{of.map((id) => {
          const n = haul[id] ?? 0;
          const { one, tag } = ITEMS[id];
          return (
            <li key={id} className={n ? '' : 'is-none'}>
              <span className="rx-stock__what"><ItemIcon id={id} />{tag && <em aria-hidden="true">{tag}</em>}</span>
              <b>{one}</b>
              <Stepper of={one} n={n} onSet={(to) => onStock.set(id, to)} onAdd={(by) => onStock.add(id, by)} />
            </li>
          );
        })}</ul></section>
      ))}
    </div>
  );
}
