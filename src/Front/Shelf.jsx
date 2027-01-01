/** The Codex and Records for now: a list of what each game has of its own, at one address, with somebody to receive you, as Belle does at The Farm. Each gets a design of its own later (docs/darkstalkers/PLAN.md). */
import { assetUrl } from '../utils/assets.js';
import Bar from './Bar.jsx';
import { LINKS, PLACES } from './routes.js';
import './shelf.css';

const SHELVES = {
  codex: {
    title: 'The Codex',
    host: 'remielle',
    parts: {
      'Who is who': [['Pets and heroes', 'Of the farm, of Konga, and the five', '#squad-battler-units'], ['Swamp and poachers', 'Who waits there, and how strong', PLACES.tiers]],
      'How it all works': [['Tier list', 'How strong every pet is', '#squad-battler-tiers'], ['Rules', 'Types, roles and every status', '#squad-battler-rules']],
    },
  },
  records: {
    title: 'Records',
    host: 'shiva',
    parts: {
      Adventure: [['Past cycles', 'Every run so far', PLACES.past], ['Best of all runs', 'Damage, bosses and KOs', PLACES.records], ['Fishing log', 'Caught and perfected', PLACES.fish]],
      'Pet Battling and Mount Racing': [['Saved fights', 'To read and to watch again', '#squad-battler-codex'], ['Past circuits', 'Every race that counted', '#racing-codex']],
      'From before': [['The first Swamp', 'As it was played in 2026', LINKS.oldSwamp], ['The first Pet Battler', 'One against one, on dice', LINKS.oldPets]],
    },
  },
};

export default function Shelf({ of }) {
  const { title, host, parts } = SHELVES[of];
  return (
    <div className="fs">
      <div className="fs-host"><img src={assetUrl(`/images/redux/title/${host}.webp`)} alt="" draggable="false" /></div>
      <Bar now={of} isClear />
      <main>
        <h1>{title}</h1>
        {Object.entries(parts).map(([name, list]) => (
          <section key={name}>
            <h2>{name}</h2>
            <nav aria-label={name}>{list.map(([what, about, href]) => <a key={href} href={href}>{what}<small>{about}</small></a>)}</nav>
          </section>
        ))}
      </main>
    </div>
  );
}
