import { HEROES } from '../data/heroes.js';
import { HeroImage, Loot } from './Parts.jsx';
import { defeat } from './words.js';

const ENDS = {
  temple: { title: 'The temple!', text: (name) => `${name} opens the altar at the top of the Swamp and carries it all home.` },
  home: { title: 'Home safe', text: (name) => `${name} turns back while the going is good, and keeps everything.` },
  lost: { title: 'Knocked out', text: (name) => `${name} is out for the next cycle, and the haul is lost to the Swamp.` },
};

export default function Ending({ run, last, onAgain, onBack }) {
  const { title, text } = ENDS[run.end];
  const haul = Object.entries(run.haul);
  const how = run.end === 'lost' && last ? defeat(last) : null;
  const zones = Object.keys(run.cleared).length;
  return (
    <div className={`en-page is-${run.end}`}>
      <h1 className="ad-title">{title}</h1>
      <HeroImage id={run.hero} />
      <section>
        <p>{text(HEROES[run.hero].name)}</p>
        {how && <p className="is-note">{how}</p>}
        <p><b>{zones}</b> {zones === 1 ? 'zone' : 'zones'} cleared, <b>{run.wins}</b> {run.wins === 1 ? 'fight' : 'fights'} won.</p>
        {haul.length > 0 && <Loot entries={haul} words />}
        <div className="ad-actions">
          <button type="button" className="ad-btn is-quiet" onClick={onBack}>Menu</button>
          <button type="button" className="ad-btn is-large" autoFocus onClick={onAgain}>New climb</button>
        </div>
      </section>
    </div>
  );
}
