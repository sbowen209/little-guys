/** Records: a list of what each game has written down, at one address, with Shiva to receive you, as Belle does at The Farm. What is only about one game stays in its own menu too. */
import { assetUrl } from '../utils/assets.js';
import Bar from './Bar.jsx';
import { LINKS, PLACES } from './routes.js';
import './shelf.css';

const PARTS = {
  Adventure: [['Past cycles', 'Every run so far', PLACES.past], ['Best of all runs', 'Damage, bosses and KOs', PLACES.records]],
  'Pet Battling and Mount Racing': [['Saved fights', 'To read and to watch again', '#squad-battler-codex'], ['Past circuits', 'Every race that counted', '#racing-codex']],
  'From before': [['The first Swamp', 'As it was played in 2026', LINKS.oldSwamp], ['The first Pet Battler', 'One against one, on dice', LINKS.oldPets]],
};

export default function Shelf() {
  return (
    <div className="fs">
      <div className="fs-host"><img src={assetUrl('/images/redux/title/shiva.webp')} alt="" draggable="false" /></div>
      <Bar now="records" isClear />
      <main>
        <h1>Records</h1>
        {Object.entries(PARTS).map(([name, list]) => (
          <section key={name}>
            <h2>{name}</h2>
            <nav aria-label={name}>{list.map(([what, about, href]) => <a key={href} href={href}>{what}<small>{about}</small></a>)}</nav>
          </section>
        ))}
      </main>
    </div>
  );
}
