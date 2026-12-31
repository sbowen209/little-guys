/**
 * The five on the home screen, standing together as in the friend's own picture (home-lineup.png), with Remielle in the place of the rabbit. Only how they stand is from there: the
 * background is the swamp (the owner, 31 December 2026: "I just wanted the lineup poses to mirror it"). Press somebody to leave them at home, and use the arrows to change who sets out
 * first. They always stand where they stand: the number says when each goes.
 */
import { Plaque, Round } from '../../Adventure/ui/kit/Kit.jsx';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { HEROES, LEVEL_COST, LINEUP } from '../data/heroes.js';
import { withMate } from '../rules/army.js';
import { goersOf, orderOf } from '../rules/book.js';
import { Banner } from './Emblems.jsx';
import { picture } from './looks.js';
import { nameOf } from './words.js';

/** How tall each is next to Shiva: as on the field. */
const sizeOf = (id) => (unitDef(id).size ?? 1) / unitDef('shiva').size;

/** How far each stands back, as a share of their height: the one in the middle the furthest, and those at the ends in front. */
const BACK = [0, 0.06, 0.09, 0.06, 0.015];

export default function Lineup({ book, isSmall, onChoose, onMove, onPardon }) {
  const order = orderOf(book);
  const goers = goersOf(book);
  return (
    <div className="rx-lineup">
      <Banner className="is-planted is-left" />
      <Banner className="is-planted is-right" />
      <ul>
        {LINEUP.map((id, place) => {
          const { name, art, wings } = HEROES[id];
          const at = order.indexOf(id);
          const isOut = book.out.includes(id);
          const turn = goers.indexOf(id) + 1;
          const { level, exp } = book.heroes[id];
          return (
            <li key={id} className={turn ? '' : 'is-out'} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const who = e.dataTransfer.getData('text/plain'); if (order.includes(who)) onMove(who, at); }}>
              <button type="button" className="rx-hero" disabled={isOut} aria-pressed={turn > 0} aria-label={`${name} goes`} title={isOut ? undefined : turn ? `Leave ${name} at home` : `Take ${name} along`} draggable={!isOut} onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }} onClick={() => onChoose(id)}><img src={picture(art)} alt="" draggable="false" style={{ '--wings': wings, '--size': sizeOf(id), '--back': BACK[place] }} /></button>
              <div>
                <b>{name}</b>
                <small title={`${exp} of ${LEVEL_COST} EXP`}>{`Level ${level}`}<i style={{ '--to': `${(exp / LEVEL_COST) * 100}%` }}><u /></i></small>
                {isOut ? <><em>Sits this cycle out{book.kept[id] && ` with ${withMate(book.kept[id]).map(nameOf).join(' and ')}`}</em><Plaque size={isSmall ? 13 : 16} onClick={() => onPardon(id)}>Goes after all</Plaque></> : (
                  <span className="rx-turn">
                    <Round icon="back" label={`${name} earlier`} disabled={at === 0} onClick={() => onMove(id, at - 1)} />
                    {turn ? <strong aria-label={`Number ${turn}`}>{turn}</strong> : <em>At home</em>}
                    <Round icon="next" label={`${name} later`} disabled={at === order.length - 1} onClick={() => onMove(id, at + 1)} />
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
