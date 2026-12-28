import { HEROES } from '../data/heroes.js';
import { NIGHT, zoneArt } from './art.js';
import { HeroImage, Loot } from './Parts.jsx';
import { defeat } from './words.js';

const ENDS = {
  temple: { title: 'You reached the temple', text: (name) => `${name} opens the chest at the top of the Swamp and carries it all home.` },
  home: { title: 'Home safe', text: (name) => `${name} turns back while the going is good, and keeps everything.` },
  lost: { title: 'Knocked out', text: (name) => `${name} is out for the next cycle, and the haul is lost to the Swamp.` },
};

export default function Ending({ run, last, onAgain, onBack }) {
  const { title, text } = ENDS[run.end];
  const haul = Object.entries(run.haul);
  const how = run.end === 'lost' && last ? defeat(last) : null;
  const zones = Object.keys(run.cleared).length;
  return (
    <main className={`ad-root ad-ending is-${run.end}`} style={{ '--ground': `url(${run.end === 'temple' ? zoneArt('goal') : NIGHT})` }}>
      <HeroImage id={run.hero} />
      <section>
        <h1>{title}</h1>
        <p>{text(HEROES[run.hero].name)}</p>
        {how && <p className="ad-note">{how}</p>}
        <p>{zones === 1 ? '1 zone' : `${zones} zones`} cleared, {run.wins === 1 ? '1 fight' : `${run.wins} fights`} won.</p>
        {haul.length > 0 && <Loot entries={haul} words />}
        <div className="ad-actions">
          <button type="button" className="ad-btn is-quiet" onClick={onBack}>Menu</button>
          <button type="button" className="ad-btn" onClick={onAgain}>New climb</button>
        </div>
      </section>
    </main>
  );
}
