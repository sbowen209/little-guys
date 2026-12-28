/** How hard the Swamp is: a medallion beside Climb, and what each step does. A step that is not open yet stays dark. */

import { useState } from 'react';
import { DIFFICULTY, MOST, saysAt } from '../data/difficulty.js';
import { Carved, Medal, Panel } from './kit/Kit.jsx';

const STEPS = Array.from({ length: MOST + 1 }, (_, step) => step);

export default function Difficulty({ open, chosen, onChoose, size, small }) {
  const [isShown, setShown] = useState(false);
  return (
    <div className="df-page">
      <button type="button" className="df-button" aria-expanded={isShown} aria-label={`Difficulty ${chosen}. What it does, and the others`} onClick={() => setShown(!isShown)}>
        <Medal color="red" braided size={size} className="ad-power"><Carved key={chosen} size={size * 0.4}>{chosen}</Carved><small>Difficulty</small></Medal>
      </button>
      {isShown && (
        <Panel className="df-says">
          <Carved as="h3" size={24}>{`Difficulty ${chosen}`}</Carved>
          <div role="radiogroup" aria-label="Difficulty">
            {STEPS.map((step) => (
              <button key={step} type="button" role="radio" aria-checked={step === chosen} aria-disabled={step > open} aria-label={step > open ? `Difficulty ${step}, not open yet` : `Difficulty ${step}`} onClick={() => onChoose(step)}>
                <Medal color={step === chosen ? 'red' : 'slate'} size={small ? 38 : 46}><Carved size={small ? 17 : 21} tone={step > open ? 'grey' : 'gold'}>{step}</Carved></Medal>
              </button>
            ))}
          </div>
          <ul>
            {!chosen && <li>{saysAt(0)}</li>}
            {Object.entries(DIFFICULTY).map(([step, { says }]) => <li key={step} className={chosen >= step ? '' : 'is-off'}><b>{step}</b>{says}</li>)}
          </ul>
          <p>{open === MOST ? 'Every step is open.' : `Reach the temple at difficulty ${open}, and ${open + 1} opens.`}</p>
        </Panel>
      )}
    </div>
  );
}
