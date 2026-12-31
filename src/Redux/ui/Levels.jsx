/** Every hero and every pet you have, with the EXP they have earned, for you to change by hand (the owner, 31 December 2026). Their level goes by it. */
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { costOf, expOf, farmOf, levelOf } from '../rules/book.js';
import { picture } from './looks.js';
import Stepper from './Stepper.jsx';

export default function Levels({ book, onExp }) {
  const row = (id) => {
    const [exp, cost, { name, art }] = [expOf(book, id), costOf(id), HEROES[id] ?? unitDef(id)];
    return (
      <li key={id}>
        <span className="rx-stock__what"><img src={picture(art)} alt="" /></span>
        <span><b>{name}</b><small>{`Level ${levelOf(book, id)}, ${exp % cost} of ${cost} to the next`}</small><i style={{ '--to': `${((exp % cost) / cost) * 100}%` }} /></span>
        <Stepper of={`EXP of ${name}`} n={exp} onSet={(to) => onExp.set(id, to)} onAdd={(by) => onExp.add(id, by)} />
      </li>
    );
  };
  return (
    <div className="rx-stock rx-levels">
      <p className="is-note">All the EXP each of them has earned. Press − or +, or type a number, and the level goes along, up or down. Nobody goes below the level they began at.</p>
      <section><h2>Dark Stalkers</h2><ul>{HERO_IDS.map(row)}</ul></section>
      <section><h2>Pets</h2><ul>{farmOf(book).map(row)}</ul></section>
    </div>
  );
}
