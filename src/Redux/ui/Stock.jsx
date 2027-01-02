/** Everything at home, and all there could be, each with a minus and a plus, and a number you can type (the owner, 31 December 2026). Sigils are counted on their own page, and only shown here. */
import { ItemIcon } from '../../Adventure/ui/Parts.jsx';
import { ITEMS } from '../../Adventure/data/items.js';
import { stockOf } from '../data/stock.js';
import Stepper from './Stepper.jsx';

function Elsewhere({ name, of, haul, onOpen }) {
  const have = of.filter((id) => haul[id]);
  return (
    <section>
      <h2>{name}</h2>
      <div className="rx-stock__other">
        {have.length ? <ul>{have.map((id) => <li key={id}><ItemIcon id={id} /><b>{ITEMS[id].tag}</b>{haul[id] > 1 && <small>{haul[id]}</small>}</li>)}</ul> : <p>None yet.</p>}
        <button type="button" onClick={onOpen}>{`Open ${name}`}</button>
      </div>
    </section>
  );
}

/** `onGo` leads to another page of The Farm. */
export default function Stock({ haul, onStock, onGo }) {
  return (
    <div className="rx-stock">
      <p className="is-note">What comes home from a run is added here. Press − or +, or type a number, to change it yourself.</p>
      {stockOf(haul).map(({ name, of, page }) => (page ? <Elsewhere key={name} name={name} of={of} haul={haul} onOpen={() => onGo(page)} /> : (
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
      )))}
    </div>
  );
}
