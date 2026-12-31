/**
 * Every support, with ten circles to the left of each that you switch on and off (the friend). What they do is decided outside of the game, and so is which of them you have:
 * none has a name yet, so all of them are blank.
 */
import { picture } from './looks.js';
import { SUPPORTS, SUPPORT_IDS, UPGRADES } from '../data/things.js';
import { isOn } from '../rules/book.js';

export default function Upgrades({ book, onToggle }) {
  return (
    <ul className="rx-upgrades">
      {SUPPORT_IDS.map((id) => {
        const { name, art } = SUPPORTS[id];
        const count = Array.from({ length: UPGRADES }, (_, at) => isOn(book, id, at)).filter(Boolean).length;
        return (
          <li key={id}>
            <span role="group" aria-label={`Upgrades of ${name}`}>{Array.from({ length: UPGRADES }, (_, at) => <button key={at} type="button" aria-pressed={isOn(book, id, at)} aria-label={`${name}, upgrade ${at + 1}`} title={`Upgrade ${at + 1}: not named yet`} onClick={() => onToggle(id, at)} />)}</span>
            <img src={picture(art)} alt="" />
            <b>{name}</b><small>{count ? `${count} of ${UPGRADES} on` : 'None on'}</small>
          </li>
        );
      })}
    </ul>
  );
}
