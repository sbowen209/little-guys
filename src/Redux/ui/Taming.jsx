/** Everybody who can be tamed, in four tiers that open one after the other (the friend: "as law"), and the two other bars that fill up from run to run. */
import { shownAs } from '../../SquadBattler/ui/poses.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { farmId } from '../data/creatures.js';
import { LURE_BAR, SPHINX, TAMES, TAME_TIERS, isTame, tamable } from '../data/finds.js';
import { petLevel } from '../rules/book.js';
import Bar from './Bar.jsx';
import { picture } from './looks.js';

export default function Taming({ book }) {
  const { taming } = book;
  const now = tamable({ taming });
  return (
    <div className="rx-tiers">
      {TAME_TIERS.map(({ name, need, of }) => {
        const isDone = of.every((id) => isTame(taming, id));
        const isOpen = isDone || of.some((id) => now.includes(id));
        return (
          <section key={name} className={isOpen ? '' : 'is-shut'}>
            <h2>{name}<small>{isDone ? 'All of them are tame' : isOpen ? `${need} points each. These are out there now.` : `${need} points each. They only show themselves once everybody before them is tame.`}</small></h2>
            <ul>{of.map((id) => {
              const n = taming[id] ?? 0;
              const isMine = isTame(taming, id);
              const note = !isMine ? null : unitDef(id).spans ? 'Tame. Too large for an army so far' : `Tame, level ${petLevel(book, farmId(id))} on the farm`;
              return <li key={id} className={isMine ? 'is-tame' : ''}><Bar src={picture(shownAs({ id }).art)} title={TAMES[id].name} from={n} to={n} need={need} note={note} /></li>;
            })}</ul>
          </section>
        );
      })}
      <section>
        <h2>Two more<small>They fill up along the way, too</small></h2>
        <ul>
          <li><Bar src={picture('/images/adventure/folk/sphinx.webp')} title="The Sphinx" from={taming.sphinx ?? 0} to={taming.sphinx ?? 0} need={SPHINX.need} note={(taming.sphinx ?? 0) >= SPHINX.need ? 'She trusts you' : null} /></li>
          <li><Bar src={picture('/images/adventure/items/bramblelure.webp')} title="Maiev Bramblelure" from={taming.lure ?? 0} to={taming.lure ?? 0} need={LURE_BAR.need} note={(taming.lure ?? 0) >= LURE_BAR.need ? 'Yours. Choose it at the water' : null} /></li>
        </ul>
      </section>
    </div>
  );
}
