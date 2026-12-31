/** Fishing from the main menu (the friend, 30 December 2026): practice with any lure and any fish, or a few fish that count. */
import { useState } from 'react';
import { FISH } from '../../Adventure/data/fish.js';
import { LURES_HERE as LURES } from '../rules/water.js';
import { badgeArt, itemArt } from '../../Adventure/ui/art.js';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { PRACTICE_LURES } from '../rules/pond.js';
import { MEETS } from '../data/finds.js';

const Pick = ({ picture, name, isOn, onClick }) => <button type="button" className="rx-pick" aria-pressed={isOn} onClick={onClick}><img src={picture} alt="" /><b>{name}</b></button>;

export default function FreeFishing({ onFish }) {
  const { isNarrow, isLow } = useScreen();
  const [lure, setLure] = useState('none');
  const [fish, setFish] = useState(FISH[0].id);
  const [size, press] = isNarrow || isLow ? [24, 18] : [34, 24];
  const { says } = FISH.find(({ id }) => id === fish);
  return (
    <div className="rx-free">
      <Panel role="group" aria-label="Canon fishing">
        <Carved as="h2" size={size}>Canon fishing</Carved>
        <p>{`${['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][MEETS]} fish, one after the other, and all of it counts: what you catch goes home and in the log, and a new or a perfect one makes a rod stronger.`}</p>
        <nav><Plaque color="green" size={press} onClick={() => onFish('canon')}>Cast for real</Plaque></nav>
      </Panel>
      <Panel role="group" aria-label="Practice">
        <Carved as="h2" size={size}>Practice</Carved>
        <p>Choose a lure and a fish. Nothing is written down, and no fish comes home.</p>
        <h3>The lure</h3>
        <div className="rx-picks"><Pick picture={badgeArt('fishing')} name="No lure" isOn={lure === 'none'} onClick={() => setLure('none')} />{PRACTICE_LURES.map((id) => <Pick key={id} picture={itemArt(LURES[id].art)} name={LURES[id].name} isOn={lure === id} onClick={() => setLure(id)} />)}</div>
        <p className="is-note">{lure === 'none' ? 'Any fish can come at any time.' : LURES[lure].says}</p>
        <h3>The fish</h3>
        <div className="rx-picks">{FISH.map(({ id, name }) => <Pick key={id} picture={itemArt(id)} name={name} isOn={fish === id} onClick={() => setFish(id)} />)}</div>
        <p className="is-note">{says}</p>
        <nav><Plaque color="slate" size={press} onClick={() => onFish('practice', { lure, fish })}>Practice</Plaque></nav>
      </Panel>
    </div>
  );
}
