/** A page with little to say and a button: the move to the new address (Move.jsx), and when something is wrong (Catch.jsx). */
import { assetUrl } from '../utils/assets.js';
import { LETTERS } from './Bar.jsx';
import './bar.css';
import './move.css';

export const Page = ({ title, children }) => (
  <main className="mv">
    <link rel="stylesheet" href={LETTERS} />
    <div>
      <img src={assetUrl('/images/front/crest.webp')} alt="" draggable="false" />
      <h1>{title}</h1>
      {children}
    </div>
  </main>
);
