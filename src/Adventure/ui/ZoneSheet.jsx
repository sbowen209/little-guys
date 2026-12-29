/** What a zone can have in store: who you may have to fight, what an Explore and a Treasure can bring, its danger and its affix. Only for the levels, never for the temple. */

import { nameOf, says } from '../data/abilities.js';
import { inWords } from '../data/asks.js';
import { BADGES } from '../data/badges.js';
import { extraPower } from '../data/difficulty.js';
import { FINDS, PASSIVES } from '../data/finds.js';
import { ITEMS } from '../data/items.js';
import { FIGHTS, nameOfZone } from '../data/swamp.js';
import { badgeArt } from './art.js';
import { Tiny } from './Board.jsx';
import { Carved, Panel, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { sayFind, shortName, titleOfFind } from './words.js';

const dropOf = ({ item, n, d }) => `${n ?? `1 to ${d}`} ${n === 1 ? ITEMS[item].one : ITEMS[item].many}`;

export default function ZoneSheet({ id, run, onClose }) {
  const { isNarrow, isLow } = useScreen();
  // If something is wrong there, it has the fights and finds of another one.
  const table = run.as && id === `${run.level}${run.zone}` ? run.as : id;
  const affix = BADGES[run.badges?.[id]];
  const { name, says: danger } = PASSIVES[id[1]];
  return (
    <Panel className="zs-page" role="dialog" aria-label={`Level ${id[0]} - ${nameOfZone(id)}`}>
      <header><div><small>Level {id[0]}</small><Carved as="h2" size={isNarrow || isLow ? 28 : 34}>{nameOfZone(id)}</Carved></div><Round icon="close" label="Close" onClick={onClose} /></header>
      <div className="zs-all">
        {affix && <section className={`zs-affix is-${affix.kind}`}><img src={badgeArt(run.badges[id])} alt="" /><p><b>{affix.name}</b>{affix.says}</p></section>}
        <section className="zs-fights">
          <h3><img src={badgeArt('fight')} alt="" />Fight<small>one of these three</small></h3>
          <ul>{FIGHTS[table].map(({ name: who, power, hearts, ability, drop }) => (
            <li key={who}><Tiny name={who} /><div><p><b>{shortName(who)}</b><span>{power + extraPower(run.difficulty)} Power, {hearts} Hearts</span></p><p><em>{nameOf(ability.id)}:</em> {says(ability)} <small>Leaves {dropOf(drop)}.</small></p></div></li>
          ))}</ul>
        </section>
        <section className="zs-finds">
          <h3><img src={badgeArt('explore')} alt="" />Explore<small>one of these six</small></h3>
          <p className="zs-danger">{name === nameOfZone(id) ? danger : <><b>{name}.</b> {danger}</>}</p>
          <ul>{FINDS.explore[table].map((find, i) => <li key={i}><b>{titleOfFind({ what: 'explore', place: table, pick: i + 1 })}</b> {sayFind(find)}</li>)}</ul>
        </section>
        <section className="zs-finds">
          <h3><img src={badgeArt('treasure')} alt="" />Treasure<small>one of these six</small></h3>
          <ul className="is-short">{FINDS.treasure[table].map((find, i) => <li key={i}>{inWords(find)}</li>)}</ul>
        </section>
      </div>
    </Panel>
  );
}
