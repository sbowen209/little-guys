/**
 * What the bar on top has in every game: the tree, which leads home, and the four places that belong to all of them.
 * Pet Battling and Mount Racing have their pages between the two (src/SquadBattler/ui/TopNav.jsx), and Gil has his (src/views/CharacterSheet.jsx).
 */
import { assetUrl } from '../utils/assets.js';
import { LINKS } from './routes.js';
import './bar.css';

export const LETTERS = 'https://fonts.googleapis.com/css2?family=Almendra+SC&display=block';
/** With a shorter name for phones. The tier list and the unit guide are here by name, so that they are never more than one press away (the owner). */
const SHARED = [['farm', 'The Farm', 'Farm'], ['tiers', 'Tier list', 'Tiers'], ['units', 'Unit guide', 'Units'], ['records', 'Records', 'Records']];

export const Tree = () => (
  <a className="fb-tree" href="#" aria-label="To the front page"><img src={assetUrl('/images/front/crest.webp')} alt="" draggable="false" /></a>
);

/** `now` is the one you are in: 'farm', 'tiers', 'units' or 'records'. */
export const Shared = ({ now }) => (
  <nav className="fb-shared" aria-label="For all games">
    {SHARED.map(([id, name, short]) => <a key={id} href={LINKS[id]} aria-current={id === now ? 'page' : undefined}><span className="fb-long">{name}</span><span className="fb-short">{short}</span></a>)}
  </nav>
);

/** The whole bar, where no game has one of its own. `pages` are those of this game, as [name, href], and `isClear` lets the picture behind it through. */
export default function Bar({ name, pages = [], now, isClear = false }) {
  return (
    <header className={`fb-bar ${isClear ? 'is-clear' : ''}`}>
      <link rel="stylesheet" href={LETTERS} />
      <Tree />
      {name && <strong>{name}</strong>}
      {pages.length > 0 && <nav className="fb-own" aria-label={name}>{pages.map(([page, href]) => <a key={href} href={href}>{page}</a>)}</nav>}
      <Shared now={now} />
    </header>
  );
}
