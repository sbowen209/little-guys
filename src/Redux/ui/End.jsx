/** Everything goes dark but the hero, in the middle, with what they found below. Crossed out if it is lost (the friend). */
import { Loot } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { HEROES } from '../data/heroes.js';
import { SUPPORTS } from '../data/things.js';
import { withMate } from '../rules/army.js';
import { picture } from './looks.js';
import { nameOf } from './words.js';

export default function End({ run, book, onOver }) {
  const { isNarrow, isLow } = useScreen();
  const { name, art } = HEROES[run.hero];
  const isLost = run.end === 'lost';
  const isGone = isLost && !run.saved;
  const ace = run.army.find((one) => one.ace)?.id;
  const haul = Object.entries(run.haul);
  const risen = run.hero === 'shiva' && run.army.find((one) => one.captain)?.falls >= 2;
  const text = !isLost ? `${name} comes home with everything.`
    : run.saved ? `${SUPPORTS[run.support].name} sees to the wounds. ${name} keeps everything, and can go again in the next cycle.`
      : `Everything on the way is lost, and ${name} sits out the next cycle${ace ? `, together with ${withMate(ace).map(nameOf).join(' and ')}` : ''}.`;
  return (
    <div className={`rx-end ${isLost ? 'is-lost' : ''}`}>
      <img src={picture(risen ? '/images/heroes/shiva_risen.webp' : art)} alt="" className="rx-end__hero" />
      <Carved as="h1" size={isNarrow ? 52 : isLow ? 38 : 88} tone={isLost ? 'red' : 'gold'}>{isLost ? 'Defeated' : 'Home safe'}</Carved>
      <Panel>
        <p>{text}</p>
        <Loot entries={[['exp', run.exp]]} words />
        {haul.length > 0 ? <Loot entries={haul} words crossed={isGone} /> : <p className="is-note">Nothing else was found.</p>}
        {run.news?.levels.map((level) => <p key={level} className="rx-end__level">{name} is level {level} now!</p>)}
        <p className="is-note">Zone {run.zone}, {run.wins} {run.wins === 1 ? 'fight' : 'fights'} won.</p>
      </Panel>
      <nav><Plaque color="green" size={isNarrow || isLow ? 24 : 32} className="is-main" autoFocus onClick={onOver}>{book.stage === 'over' ? 'How the cycle went' : 'Next hero'}</Plaque></nav>
    </div>
  );
}
