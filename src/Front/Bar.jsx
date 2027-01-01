/**
 * What the bar on top has in every game: the tree, which leads home, and the three places that belong to all of them.
 * Pet Battling and Mount Racing have their pages between the two (src/SquadBattler/ui/TopNav.jsx), and Gil has his (src/views/CharacterSheet.jsx).
 */
import { assetUrl } from '../utils/assets.js';
import { LINKS } from './routes.js';
import './bar.css';

export const LETTERS = 'https://fonts.googleapis.com/css2?family=Almendra+SC&display=block';
const SHARED = [['farm', 'The Farm'], ['codex', 'Codex'], ['records', 'Records']];

export const Tree = () => (
  <a className="fb-tree" href="#" aria-label="To the front page"><img src={assetUrl('/images/front/crest.webp')} alt="" draggable="false" /></a>
);

/** `now` is the one you are in: 'farm', 'codex' or 'records'. */
export const Shared = ({ now }) => (
  <nav className="fb-shared" aria-label="For all games">
    {SHARED.map(([id, name]) => <a key={id} href={LINKS[id]} aria-current={id === now ? 'page' : undefined}>{name}</a>)}
  </nav>
);

/** The whole bar, where there is nothing else on it. `isClear` lets the picture behind it through. */
export default function Bar({ name, now, isClear = false }) {
  return (
    <header className={`fb-bar ${isClear ? 'is-clear' : ''}`}>
      <link rel="stylesheet" href={LETTERS} />
      <Tree />
      {name && <strong>{name}</strong>}
      <Shared now={now} />
    </header>
  );
}
